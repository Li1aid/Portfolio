// Only the outer document owns consent and the Google tag, including during a project transition.
(() => {
  'use strict';
  if (window !== window.top || location.origin !== 'https://aidenyang.me' ||
      document.getElementById('ay-privacy')) return;

  const id = 'G-12EQFYJ8FV';
  const key = 'ay:analytics:v1';
  const lifetime = 180 * 86400;
  const initialPath = location.pathname;
  const initialTitle = document.title;
  const canonical = path => location.origin + path.replace(/\/index\.html$/, '/');
  const entry = new URL(location.href);
  let current = {page_location: canonical(initialPath), page_title: initialTitle};
  let enabled = false;
  let loaded = false;

  // Never send arbitrary search strings, fragments, referrer paths or form values.
  function referringSite() {
    try {
      const url = new URL(document.referrer);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin + '/';
    } catch {}
    return '';
  }
  function campaign() {
    const fields = {
      source: ['resume', 'cv', 'linkedin', 'email', 'cover_letter', 'github', 'seek', 'indeed', 'site_check'],
      medium: ['pdf', 'document', 'social', 'email', 'referral', 'application', 'test'],
      name: ['portfolio', 'job_search', 'outreach', 'ga4_setup']
    };
    const result = {};
    for (const [field, allowed] of Object.entries(fields)) {
      const value = entry.searchParams.get(field === 'name' ? 'utm_campaign' : 'utm_' + field)?.toLowerCase();
      if (allowed.includes(value)) result['campaign_' + field] = value;
    }
    return result;
  }
  function gtag() { window.dataLayer.push(arguments); }
  function pageView(referrer) {
    if (!enabled) return;
    const page = {...current, page_referrer: referrer};
    gtag('set', page);
    gtag('event', 'page_view', page);
  }
  function start() {
    if (enabled) return;
    enabled = true;
    window['ga-disable-' + id] = false;
    if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      // Set global defaults before the tag can initialize its own destination.
      gtag('set', {
        ...current, page_referrer: referringSite(),
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_domain: 'none', cookie_expires: lifetime, cookie_update: false, ...campaign()
      });
      gtag('js', new Date());
      gtag('config', id, {send_page_view: false});
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(script);
    }
    pageView(referringSite());
  }
  function stop() {
    enabled = false;
    window['ga-disable-' + id] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      try { document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax'; } catch {}
    }
  }
  function watch(view) {
    // Do not read the chat event detail. Only count completed replies.
    view.addEventListener('chat:reply', () => {
      if (enabled) gtag('event', 'ai_chat_reply');
    });
    view.addEventListener('click', event => {
      if (!enabled) return;
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      if (link.protocol === 'mailto:') gtag('event', 'email_click');
      else if (link.origin === location.origin && link.pathname === '/resume.pdf') gtag('event', 'resume_click');
      else if (link.hostname === 'www.linkedin.com' || link.hostname === 'linkedin.com') gtag('event', 'linkedin_click');
    }, true);
    view.addEventListener('chat:resize', () => {
      if (view.document.querySelector('#chat.open')) collapse();
    });
  }
  function move(path, title) {
    const previous = current.page_location;
    if (canonical(path) === previous) return;
    current = {page_location: canonical(path), page_title: title};
    pageView(previous);
  }
  // Desktop opens a case study inside a same-origin frame. The gallery's
  // scroll positions and chapters also update history, but aren't new pages.
  document.addEventListener('projectready', event => {
    const frame = event.target;
    if (!frame.matches?.('iframe[data-project]') || !frame.contentDocument) return;
    watch(frame.contentWindow);
    move(frame.contentWindow.location.pathname, frame.contentDocument.title);
  }, true);
  window.addEventListener('popstate', () => {
    if (location.pathname === initialPath) move(initialPath, initialTitle);
  });

  const host = document.createElement('div');
  host.id = 'ay-privacy';
  if (canonical(initialPath) === location.origin + '/') host.setAttribute('home', '');
  const ui = host.attachShadow({mode: 'open'});
  ui.innerHTML = `
    <style>
      :host{all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483610;font:14px/1.4 'Helvetica Neue',Arial,sans-serif;color:#181816}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      section,button{pointer-events:auto}
      section{position:absolute;bottom:calc(clamp(66px,11.8svh,148px) + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);
        width:min(560px,calc(100% - 32px));background:#faf9f5;border:1px solid #18181626;box-shadow:0 5px 26px #1414141c;
        border-radius:14px;padding:14px 16px;max-height:74dvh;overflow:auto;overscroll-behavior:contain}
      .line,.actions{display:flex;align-items:center;gap:12px}
      .actions{gap:7px}
      p{margin:0}
      button{font:inherit;font-weight:550;cursor:pointer;min-height:40px;color:inherit;white-space:nowrap;
        padding:0 16px;border:1px solid #18181655;border-radius:30px;background:transparent}
      button:hover,button[aria-pressed=true]{color:#fff;background:#181816}
      :focus-visible{outline:3px solid #2247c9;outline-offset:2px}
      a,summary{color:inherit;text-underline-offset:3px}
      summary{cursor:pointer;text-decoration:underline;width:fit-content}
      details{margin-top:6px;font-size:13px}
      details p{margin:9px 0 0}
      #settings{position:absolute;right:env(safe-area-inset-right);top:65%;display:grid;place-items:center;
        width:30px;padding:0;border:0;border-radius:20px 0 0 20px;background:#faf9f5ed;color:#353531;box-shadow:0 1px 6px #18181620}
      #settings:hover,#settings:focus-visible{background:#f2c12e;color:#181816}
      @media(max-width:580px){
        section{bottom:calc(68px + env(safe-area-inset-bottom));padding:12px 14px}
        .line{display:block}.actions{margin-top:10px}.actions button{flex:1;min-height:42px}
      }
      @media(max-width:580px) and (min-height:620px) {
        :host([home]) section{top:calc(8.6svh + env(safe-area-inset-top));bottom:auto}
      }
      @media(max-height:450px){section{bottom:12px;max-height:calc(100dvh - 24px)}}
    </style>
    <button id="settings" type="button" title="Analytics preferences" aria-label="Analytics preferences" aria-controls="preferences" hidden>
      <svg width="17" height="18" viewBox="0 0 20 21" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M10 2 2.8 5v5c0 4.2 3.1 7.1 7.2 9 4.1-1.9 7.2-4.8 7.2-9V5Z"/><path d="m6.5 10 2.4 2.5 4.9-5"/>
      </svg>
    </button>
    <section id="preferences" aria-label="Analytics cookies" hidden>
      <div class="line">
        <p>May I use Google Analytics cookies to see how people find and explore my work?</p>
        <div class="actions">
          <button type="button" id="decline">Decline</button>
          <button type="button" id="allow">Allow</button>
        </div>
      </div>
      <details>
        <summary>What I measure</summary>
        <p>With your permission, Google Analytics measures visits, approximate location, time on pages, clicks on my résumé, email and LinkedIn links, and the number of AI replies. I don’t send chat text to Analytics or use this data for ads.</p>
        <p>The site works either way. This browser remembers your choice for 180 days. Use the shield at the right edge to change it anytime. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p>
      </details>
    </section>`;
  const panel = ui.querySelector('section');
  const settings = ui.getElementById('settings');
  const allow = ui.getElementById('allow');
  const decline = ui.getElementById('decline');
  function collapse() {
    panel.hidden = true;
    settings.hidden = false;
    ui.querySelector('details').open = false;
  }
  function openPanel() {
    settings.hidden = true;
    panel.hidden = false;
    allow.setAttribute('aria-pressed', String(enabled));
    decline.setAttribute('aria-pressed', String(!enabled));
    decline.focus({preventScroll:true});
  }
  function choose(choice) {
    const keyboard = ui.activeElement?.matches(':focus-visible');
    try { localStorage.setItem(key, JSON.stringify({choice, until: Date.now() + lifetime * 1000})); } catch {}
    collapse();
    if (choice === 'yes') start();
    else stop();
    if (keyboard) settings.focus({preventScroll:true});
  }
  function restore() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    if (saved?.until > Date.now() && ['yes','no'].includes(saved.choice)) {
      collapse();
      if (saved.choice === 'yes') start();
      else if (enabled) stop();
    } else {
      if (enabled) stop();
      if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') collapse();
      else { panel.hidden = false; settings.hidden = true; }
    }
  }
  settings.onclick = openPanel;
  allow.onclick = () => choose('yes');
  decline.onclick = () => choose('no');
  ui.addEventListener('keydown', event => {
    if (panel.hidden && !['Enter', ' '].includes(event.key)) return;
    event.stopPropagation();
    if (event.key === 'Escape') { collapse(); settings.focus({preventScroll:true}); }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      const alreadyEnabled = enabled;
      restore();
      if (enabled && alreadyEnabled) pageView('');
    }
  });
  document.body.append(host);
  watch(window);
  restore();
})();
