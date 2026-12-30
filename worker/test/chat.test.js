import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";

let id = 0;
function request(country = "AU", messages = [{role: "user", content: "Hello"}], path = "/", ip = "test-" + ++id) {
  const req = new Request("https://ai.aidenyang.me" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
    body: JSON.stringify({messages, session_id: "mock-session"}),
  });
  Object.defineProperty(req, "cf", { value: { country, city: "Mock city" } });
  return req;
}
const env = { OPENAI_API_KEY: "mock-openai-key", DEEPSEEK_API_KEY: "mock-regional-key" };
const response = (content = "I can help.", reason = "stop") =>
  Response.json({ choices: [{ message: { content }, finish_reason: reason }] });

test("OpenAI route preserves the chat contract, system prompt, role safety, truncation and logging", async t => {
  const calls = [];
  let bound;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({url, options});
    return response();
  });
  const messages = Array.from({length: 22}, (_, i) => ({
    role: i === 21 ? "system" : i % 2 ? "assistant" : "user",
    content: i === 21 ? "a".repeat(4100) : String(i),
  }));
  const db = { prepare: () => ({ bind: (...args) => {
    bound = args;
    return { run: async () => ({}) };
  } }) };
  const res = await worker.fetch(request("AU", messages, "/?force=cn"), {...env, DB: db});
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {reply: "I can help.", provider: "openai"});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.openai.com/v1/chat/completions");
  assert.equal(calls[0].options.headers.Authorization, "Bearer mock-openai-key");
  const body = JSON.parse(calls[0].options.body);
  assert.equal(body.model, "gpt-6-luna");
  assert.equal(body.max_completion_tokens, 900);
  assert.equal(body.store, false);
  assert.equal(body.reasoning_effort, "none");
  assert.equal(body.messages.length, 21);
  assert.equal(body.messages[0].role, "system");
  assert.match(body.messages[0].content, /You ARE Aiden Yang/);
  assert.equal(body.messages[1].content, "2");
  assert.equal(body.messages[20].role, "user");
  assert.equal(body.messages[20].content.length, 4000);
  assert.equal(bound[4], "AU");
  assert.equal(bound[6], "openai");
});

test("mainland China retains its regional route and ignores public force override", async t => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.deepseek.com/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer mock-regional-key");
    return response("你好。");
  });
  const res = await worker.fetch(request("CN", undefined, "/?force=us"), env);
  assert.deepEqual(await res.json(), { reply: "你好。", provider: "deepseek" });
});

test("unsupported and unknown locations do not reach an upstream API", async t => {
  const forbiddenFetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("unexpected fetch"); });
  for (const country of ["HK", "MO", "RU", "UA", "XX", "T1", ""]) {
    const res = await worker.fetch(request(country, undefined, "/?force=us"), env);
    assert.equal(res.status, 403, country);
  }
  assert.equal(forbiddenFetch.mock.callCount(), 0);
});

test("configurable model is used without forcing model-specific options on other models", async t => {
  t.mock.method(globalThis, "fetch", async (_, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.model, "gpt-5-mini");
    assert.equal("reasoning_effort" in body, false);
    return response("Okay.");
  });
  assert.equal((await worker.fetch(request(), {...env, OPENAI_MODEL: "gpt-5-mini"})).status, 200);
});

test("failed OpenAI request cannot fall back to another provider or leak upstream body", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("private upstream message", {status: 429}));
  const res = await worker.fetch(request(), env);
  assert.equal(res.status, 502);
  const body = await res.text();
  assert.doesNotMatch(body, /private upstream message|mock-openai-key/);
  assert.equal(fetch.mock.callCount(), 1);
});

test("missing key, invalid and empty upstream response fail closed", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response(""));
  assert.equal((await worker.fetch(request(), {})).status, 502);
  assert.equal(fetch.mock.callCount(), 0);
  assert.equal((await worker.fetch(request(), env)).status, 502);
  t.mock.method(globalThis, "fetch", async () => new Response("not-json"));
  assert.equal((await worker.fetch(request(), env)).status, 502);
});

test("hard Chinese reply cap and existing per-IP minute rate limit", async t => {
  t.mock.method(globalThis, "fetch", async () => response("我是Aiden。".repeat(100)));
  const first = await worker.fetch(request("AU", undefined, "/", "rate-test"), env);
  assert.equal(first.status, 200);
  assert.ok((await first.json()).reply.length <= 350);
  for (let i = 1; i < 15; i++) {
    assert.equal((await worker.fetch(request("AU", undefined, "/", "rate-test"), env)).status, 200);
  }
  const blocked = await worker.fetch(request("AU", undefined, "/", "rate-test"), env);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("Retry-After")) > 0);
});

test("admin remains access protected", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("unexpected fetch"); });
  const res = await worker.fetch(new Request("https://ai.aidenyang.me/admin"), env);
  assert.equal(res.status, 403);
  assert.equal(fetch.mock.callCount(), 0);
});
