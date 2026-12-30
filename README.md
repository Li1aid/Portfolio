# aidenyang.me

Bilingual portfolio of **Xuejian (Aiden) Yang**, Design Engineer in Sydney — with an AI assistant that answers questions about the work.

<img src="Assets/this-site.svg" width="720">

**Live:** [aidenyang.me](https://aidenyang.me) · EN / 中文
**Case study:** [aidenyang.me/projects/this-site.html](https://aidenyang.me/projects/this-site.html)

## What's in it

- **Homepage** — one horizontal timeline: design work in the blue lane, shipped products in the red lane. Scrolling zooms and pans the whole strip; a pixel knight is pushed along by the playhead.
- **Interactive case studies** — [all eight projects](https://aidenyang.me/works.html) have a miniature you can turn and inspect, plus a working demo.
- **AI assistant** — a chat widget grounded in `knowledge.md`, running on a Cloudflare Worker. Usage is billed by the configured AI provider.
- **Bilingual** — every piece of copy carries `data-en` / `data-zh`; the toggle swaps them in place.

## How it works

```
GitHub Pages (this repo)  ──►  static HTML / CSS / JS, no build step
Cloudflare Worker (worker/) ──►  proxies the OpenAI API (DeepSeek for mainland China) · logs chats to D1 · admin behind Cloudflare Access
```

- **Front-end** — vanilla HTML/CSS/JS, no build step. Case studies share `projects/case.css`; the chat bar is `chat.js` + `chat.css` on every page.
- **Chatbot** — `knowledge.md` is the single source of truth for what it may say; conversations are stored in D1 and purged after 30 days.
- **Status badge** — the "open to work" pill reads `status.json`, editable from the Worker admin panel.

## Layout

```
index.html · style.css · script.js    homepage
projects/                             one html/css/js set per case study
Assets/                               posters and images
knowledge.md                          chatbot knowledge base
worker/                               Cloudflare Worker (deployed separately)
sitemap.xml · robots.txt              SEO
```

## Develop

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local site](http://127.0.0.1:8000/). HTTP lets the browser load models and textures from the same origin.

### Miniatures

`gallery.js` loads Three.js when a model comes into focus. The main timeline, the project pages and the full-screen viewer each use a single renderer. The scene files live in `scenes/`. Each thumbnail in `Assets/mini/thumb/` and its full-size preview in `Assets/mini/` show the same camera view as the live model.

ANNO and Vivid use Blender exports. After replacing either GLB, update its lossless archive with `gzip -9 -n -c model/ANNO.glb > model/ANNO.glb.gz` or the equivalent command for `Vivid.glb`. The loader keeps the GLB as a fallback. Browsers without WebGL 2 show a render of the same miniature.

### Chat

Worker:

```bash
cd worker
npm install
npm test          # offline mocked Worker tests
npm run dev       # local
npm run deploy    # production
```

`npm run deploy` rebuilds `src/knowledge.js` from `knowledge.md` first, so the chatbot never drifts from the site copy. Set `OPENAI_API_KEY` as a Cloudflare Worker secret (e.g. `npx wrangler secret put OPENAI_API_KEY`); never commit or expose it to the browser. The default model is `gpt-6-luna`, configured by `OPENAI_MODEL` in `worker/wrangler.toml`. Confirm model entitlement in the OpenAI API organization before deploying. The existing `DEEPSEEK_API_KEY` remains in use only for mainland China; other unsupported locations are blocked using Cloudflare country metadata. No upstream failure automatically switches providers.

## Adding copy in both languages

```html
<p data-en="English text" data-zh="中文文本">English text</p>
```

## Contact

aidenyang5995@gmail.com · [LinkedIn](https://www.linkedin.com/in/aiden-yang-ty)

© 2026 Xuejian (Aiden) Yang
