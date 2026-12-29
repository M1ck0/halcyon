// Halcyon UI: restyles Home Assistant's own pages (Settings, lists, History, Logbook, Profile, dialogs, menus).
// The design is plain CSS in /halcyon_static/halcyon-ui.css, split into blocks headed  /*@ tag, tag */ .
// This file only hands each block to the shadow root of the elements it names, so the CSS can reach inside them.
// The CSS is re-read on every page load (a cheap 304 when unchanged) and kept in localStorage, so it applies
// before the network answers. After an edit, reload Halcyon, which makes its smaller copy again. A block headed /*@ * */ goes into every shadow
// root, and /*@ *-card */ into every card's. It also names the open dashboard on <html data-halcyon-page>, for CSS.
(() => {
  if (window.__halcyonUI) return;
  window.__halcyonUI = true;
  // This browser's storage, when it has one that works. Storage that is blocked, missing or full (a private window, a kiosk app,
  // a full disk) must never stop Halcyon: reading gives nothing, and what can't be written is skipped
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked or full */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch { /* blocked */ } },
  };
  // Kill switch for one browser: localStorage["halcyon-ui-off"] = "1" (then reload)
  if (store.get("halcyon-ui-off")) return;

  // Which dashboard is open, for CSS: <html data-halcyon-page="...">, and <html data-halcyon-kiosk> on wall panels.
  // Kiosk: the address decides. A page opened with ?kiosk is in kiosk; while it is, every page it moves to keeps ?kiosk
  // in the address, so a reload stays in kiosk. An address without ?kiosk opens normally.
  try { sessionStorage.removeItem("halcyon-kiosk"); } catch { /* no storage */ } // 1.1.0 and older kept kiosk per tab, even after the address changed
  let kiosk = new URLSearchParams(location.search).has("kiosk");
  // Which dashboards get Halcyon's header (the pill bar of views, the round buttons) and its theme menu: the ones that are
  // Halcyon's own, meaning their configuration has a halcyon: key, a Halcyon dashboard strategy or any Halcyon card.
  // Another dashboard keeps Home Assistant's own header. Option "Style every dashboard" (scope=all in this address) turns that off.
  // Home Assistant's own Energy page, kiosk mode and Halcyon's other pages are not affected.
  let scopeAll = false;
  let barOnly = false; // option "Style Home Assistant's own pages" off (pages=off in this address): only the bottom bar on phones is left
  let bars = "scrollbars-off"; // option "Show scrollbars" (bars=on in this address): which of the style sheet's two blocks about them is used
  let yes = [], no = []; // dashboards the person named: always Halcyon's, never Halcyon's (options "yes" and "no" in this address)
  try {
    const q = new URL(import.meta.url).searchParams;
    scopeAll = q.get("scope") === "all"; barOnly = q.get("pages") === "off"; if (q.get("bars") === "on") bars = "scrollbars-on"; yes = (q.get("yes") || "").split(",").filter(Boolean); no = (q.get("no") || "").split(",").filter(Boolean);
  } catch {}
  const OWN = "halcyon-own:", ownSeen = new WeakMap();
  // true / false once the dashboard's configuration is there, undefined before; the answer is kept in this browser per dashboard
  // so the next load decides at once (a dashboard never seen before counts as Halcyon's until its configuration arrives)
  const ownDash = (root) => {
    if (!root) return true;
    const page = location.pathname.split("/")[1] || "", cached = store.get(OWN + page);
    if (root.getRootNode()?.host?.localName === "ha-panel-energy") return !barOnly;
    if (no.includes(page)) return false;
    if (scopeAll || yes.includes(page) || new URLSearchParams(location.search).has("kiosk")) return true;
    const l = root.lovelace, cfg = l && (l.rawConfig || l.config);
    if (!cfg || (l.urlPath || "lovelace") !== page) return cached === null ? true : cached === "1";
    let v = ownSeen.get(cfg);
    if (v === undefined) {
      v = !!(l.config?.halcyon || cfg.halcyon || /custom:halcyon/.test(JSON.stringify(cfg)));
      ownSeen.set(cfg, v);
      store.set(OWN + page, v ? "1" : "0");
    }
    return v;
  };
  if (!barOnly) window.__halcyonOwn = ownDash;
  const looks = {}; // dashboard -> its own theme (see paintLook)
  if (!barOnly) try { for (const p of (new URL(import.meta.url).searchParams.get("themes") || "").split(",")) { const i = p.indexOf("="); if (i > 0) looks[p.slice(0, i)] = p.slice(i + 1); } } catch {}
  const page = () => location.pathname.split("/")[1] || "";
  // The person's own theme; before Home Assistant connects, the one it saved in this browser
  const mine = (h) => {
    if (h) return h.selectedTheme?.theme || h.themes?.default_theme || "";
    try { return JSON.parse(store.get("selectedTheme") || "null")?.theme || ""; } catch (e) { return ""; }
  };
  // The dashboard's own theme. "match" follows the person's style: a Halcyon theme as it is, and a theme from another set
  // the Halcyon theme with the same style name ("Acme Condensed" gives "Halcyon Condensed"), else Halcyon Modern.
  // So the theme menu changes these pages too, whichever set of themes it picks from.
  const lookOf = (h) => {
    const v = looks[page()];
    if (v !== "match") return v || "";
    const m = mine(h), all = h?.themes?.themes;
    if (/^Halcyon /.test(m)) return m;
    const style = m.split(" ").slice(1).join(" ");
    return style && (!all || all["Halcyon " + style]) ? "Halcyon " + style : "Halcyon Modern";
  };
  // The theme that rules the open page: the dashboard's own when it has one, else the person's. Cards and the menu ask this.
  window.__halcyonTheme = (h) => lookOf(h) || mine(h) || h?.themes?.theme || "";
  // true when the page keeps a theme of its own that the menu can't change ("match" follows the menu)
  window.__halcyonOwnTheme = () => !!looks[page()] && looks[page()] !== "match";
  const mark = () => {
    const d = document.documentElement, page = location.pathname.split("/")[1] || "";
    d.dataset.halcyonPage = page;
    if (new URLSearchParams(location.search).has("kiosk")) kiosk = true;
    else if (kiosk) history.replaceState(history.state, "", location.pathname + (location.search ? location.search + "&kiosk" : "?kiosk") + location.hash);
    if (kiosk) d.dataset.halcyonKiosk = "1"; else delete d.dataset.halcyonKiosk;
  };
  if (!barOnly) {
    mark();
    window.addEventListener("location-changed", mark);
    window.addEventListener("popstate", mark);
  }

  const SRC = "/halcyon_static/halcyon-ui.css";
  const KEY = "halcyon-ui-css";
  const sheets = new Map(); // tag -> CSSStyleSheet

  // Other code (Lit, card-mod) sometimes replaces a shadow root's sheet list. A small setter on that one root
  // puts our sheets back at the end every time, so they stay and still come last.
  const ASS = Object.getOwnPropertyDescriptor(ShadowRoot.prototype, "adoptedStyleSheets");
  const adopt = (el, ...shs) => {
    const r = el.shadowRoot;
    shs = shs.filter(Boolean);
    if (!r || !shs.length) return;
    let mine = r.__halcyonSheets;
    if (!mine) {
      mine = r.__halcyonSheets = [];
      if (ASS?.set) Object.defineProperty(r, "adoptedStyleSheets", {
        configurable: true,
        get() { return ASS.get.call(this); },
        set(v) { ASS.set.call(this, [...[...v].filter((s) => !mine.includes(s)), ...(this.__halcyonOff ? [] : mine)]); },
      });
    }
    // Home Assistant's Energy panel: flag its page frame, so the Energy rules can't touch a user's own view with the same path
    if (el.localName === "hui-root" && el.getRootNode()?.host?.localName === "ha-panel-energy") el.setAttribute("halcyon-energy", "");
    if (el.localName === "hui-root") r.__halcyonOff = ownDash(el) === false;
    const add = shs.filter((sh) => !mine.includes(sh));
    if (!add.length) return;
    mine.push(...add); // in one go: each time the list is set, the browser works out the element's styles again
    r.adoptedStyleSheets = [...r.adoptedStyleSheets];
  };

  // A dashboard's header is styled only when the dashboard is Halcyon's: look again after each draw, as its configuration
  // can arrive after the header is first drawn, and the person can move to another dashboard without a new header
  customElements.whenDefined("hui-root").then((cls) => {
    const proto = cls.prototype, updated = proto.updated;
    if (proto.__halcyonScope) return;
    proto.__halcyonScope = true;
    proto.updated = function (ch) {
      updated?.call(this, ch);
      const r = this.shadowRoot;
      if (!r?.__halcyonSheets) return;
      const off = ownDash(this) === false;
      if (off !== !!r.__halcyonOff) { r.__halcyonOff = off; r.adoptedStyleSheets = [...r.adoptedStyleSheets]; }
    };
  });

  // the sheets an element of this name gets: its own block, the cards' one and the one for every element
  const sheetsFor = (tag) => [sheets.get(tag), tag.endsWith("-card") ? sheets.get("*-card") : undefined, sheets.get("*")];

  // Halcyon's own cards and pop-up are not Lit elements, so the hook below misses them; they call this when they build
  // their shadow root (a card made later, such as the panel inside the pop-up, would otherwise miss the shared rules)
  const style = (el) => {
    if (!el.shadowRoot) return;
    adopt(el, ...sheetsFor(el.localName));
  };
  window.__halcyonStyle = style;

  // Dot style, Home Assistant's round thermostat slider: it draws a value as one dash along the arc. CSS can't split a dash,
  // so each value arc also gets that dash written out as dots every 18px along the path (--dots, --doff), in step with the
  // dotted track. Only the Dot style's CSS uses them; every other style keeps Home Assistant's own dash.
  const PITCH = 18;
  const dotArc = (p) => {
    const da = (p.getAttribute("stroke-dasharray") || "").split(/[\s,]+/).map(Number), off = Number(p.getAttribute("stroke-dashoffset")) || 0;
    if (!(da[0] > 0)) { p.style.setProperty("--dots", da.join(" ") || "none"); p.style.setProperty("--doff", off); return; }
    const k0 = Math.ceil(-off / PITCH - 1e-6), k1 = Math.floor((da[0] - off) / PITCH + 1e-6);
    if (k1 < k0) { p.style.setProperty("--dots", "0 999999"); p.style.setProperty("--doff", 1); return; }
    p.style.setProperty("--dots", Array(k1 - k0 + 1).fill("0 " + PITCH).join(" ") + " 0 999999");
    p.style.setProperty("--doff", -k0 * PITCH);
  };
  const dotArcs = (root) => {
    // The first render sets the arcs' attributes before they join the page, so watch for them being added too
    new MutationObserver(() => root.querySelectorAll(".arc").forEach(dotArc))
      .observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["stroke-dasharray", "stroke-dashoffset"] });
    root.querySelectorAll?.(".arc").forEach(dotArc);
  };

  // Elements already on the page when a block arrives: one walk through every shadow root
  const walk = () => {
    const visit = (root) => {
      for (const el of root.querySelectorAll("*")) {
        if (el.shadowRoot) { adopt(el, ...sheetsFor(el.localName)); visit(el.shadowRoot); }
      }
    };
    visit(document);
  };

  // New elements: Home Assistant's components all build their shadow root through one shared Lit base method
  // (createRenderRoot). Wrapping that once styles every new element the moment its root exists.
  // (Patching each element's connectedCallback does not work: the browser keeps the one it saw at definition.)
  customElements.whenDefined("ha-icon").then((cls) => {
    let base = null;
    for (let p = cls.prototype; p && p !== HTMLElement.prototype; p = Object.getPrototypeOf(p)) {
      if (Object.prototype.hasOwnProperty.call(p, "createRenderRoot")) base = p;
    }
    if (!base || base.__halcyonUI) return;
    base.__halcyonUI = true;
    const orig = base.createRenderRoot;
    base.createRenderRoot = function () {
      const root = orig.call(this);
      if (root === this.shadowRoot) adopt(this, ...sheetsFor(this.localName));
      if (!barOnly && this.localName === "ha-control-circular-slider" && root === this.shadowRoot) dotArcs(root);
      return root;
    };
    walk();
  });

  // Which elements a header in the style sheet names. "bottom-bar" is the dashboard's bar on phones, a part of hui-root that stays
  // when the pages aren't styled; "bottom-bar-alone" is what it needs then, without the rest of the header's styling
  const named = (t) => {
    if (t === "bottom-bar" || (barOnly && t === "bottom-bar-alone")) return ["hui-root"];
    if (barOnly || t === "bottom-bar-alone") return [];
    return t === bars ? [":root", "*"] : t.startsWith("scrollbars-") ? [] : [t];
  };
  const parse = (text) => {
    const map = new Map();
    for (const part of text.split("/*@").slice(1)) {
      const end = part.indexOf("*/");
      const body = part.slice(end + 2);
      const tags = part.slice(0, end).split(",").map((s) => s.trim()).filter(Boolean);
      for (const tag of tags.flatMap(named)) map.set(tag, (map.get(tag) || "") + body);
    }
    return map;
  };

  const apply = (text) => {
    const map = parse(text);
    for (const [tag, sh] of sheets) if (!map.has(tag)) sh.replaceSync("");
    for (const [tag, css] of map) {
      let sh = sheets.get(tag);
      if (!sh) { sh = new CSSStyleSheet(); sheets.set(tag, sh); }
      try { sh.replaceSync(css); } catch (e) { console.warn("halcyon-ui", tag, e); }
      if (tag === ":root" && !document.adoptedStyleSheets.includes(sh)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sh];
    }
    requestAnimationFrame(walk);
    setTimeout(walk, 1500);
    gate();
  };

  // Only with a Halcyon theme (any theme named "Halcyon ..."); another theme turns every block off
  // Before Home Assistant connects there is no hass yet: the theme HA saved in this browser decides, so another
  // theme's styling never shows for the first seconds. Checked every 250 ms until hass is there, then every 4 s.
  const gate = () => {
    const h = document.querySelector("home-assistant")?.hass;
    const name = window.__halcyonTheme(h);
    const on = /^Halcyon /.test(name);
    for (const sh of sheets.values()) sh.disabled = !on;
    paintLook(h);
    return !!h;
  };

  // Dashboards with a theme of their own (the integration's options, in this script's address: ?themes=page=Theme,...).
  // A theme is the person's choice in Home Assistant, for every page; on those dashboards a sheet on top sets the
  // dashboard's theme instead (in light or dark as the person chose), and leaving them takes it away again.
  const look = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, look];
  let lookKey = "";
  // The sheet is also kept in this browser, so the next load paints it at once: without that, cards drew first with the
  // person's own theme and moved a little when the dashboard's theme arrived a second or two later.
  const LOOK = "halcyon-look:";
  function paintLook(h) {
    const name = lookOf(h);
    if (!name) { if (lookKey) { lookKey = ""; look.replaceSync(""); } return; }
    if (!h?.themes?.themes) { // not connected yet: the copy from the last visit
      if (lookKey) return;
      lookKey = "cached";
      try { const c = JSON.parse(store.get(LOOK + page()) || "null"); if (c?.name === name && c.css) look.replaceSync(c.css); } catch (e) {}
      return;
    }
    const t = h.themes.themes[name], dark = !!h.themes.darkMode, key = t ? name + "|" + dark : "none";
    if (key === lookKey) return;
    lookKey = key;
    if (!t) { look.replaceSync(""); return; }
    const vars = { ...t, ...(t.modes?.[dark ? "dark" : "light"] || t.modes?.dark || t.modes?.light || {}) };
    const css = `:root{${Object.entries(vars).filter(([k, v]) => k !== "modes" && /^[\w-]+$/.test(k) && (typeof v === "string" || typeof v === "number") && !/[{};]/.test(String(v)))
      .map(([k, v]) => `--${k}:${v} !important`).join(";")};color-scheme:${dark ? "dark" : "light"}}`;
    try { look.replaceSync(css); store.set(LOOK + page(), JSON.stringify({ name, css })); } catch (e) { look.replaceSync(""); }
  }
  gate();
  const early = setInterval(() => gate() && clearInterval(early), 250);
  // (a page in a tab nobody looks at waits, and looks again as soon as it shows)
  setInterval(() => document.hidden || gate(), 4000);
  document.addEventListener("visibilitychange", () => document.hidden || gate());
  window.addEventListener("location-changed", () => setTimeout(gate));
  window.addEventListener("popstate", () => setTimeout(gate));

  // Phone layout for a dashboard, set in its own config (raw configuration editor):  halcyon: { phone_nav: [home, camera] }
  // On phones Home Assistant's top bar goes, and a floating bar at the bottom switches between those views (true: every
  // view with an icon). While editing, the top bar comes back. Only with a Halcyon theme on the page.
  const PHONE = matchMedia("(max-width: 640px)");
  const navEl = document.createElement("nav");
  navEl.id = "halcyon-nav"; navEl.setAttribute("aria-label", "Views");
  const navCss = document.createElement("style");
  navCss.textContent = /* css */ `#halcyon-nav { position:fixed; left:50%; bottom:max(10px, calc(env(safe-area-inset-bottom) - 12px)); transform:translateX(-50%); z-index:4; display:none; gap:6px; padding:7px;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-surface, #151922) 97%, transparent);
      /* a see-through surface (Glass) would let the page read through the bar: blur it */
      -webkit-backdrop-filter:blur(calc(22px * var(--halcyon-blur, 1))) saturate(1.4); backdrop-filter:blur(calc(22px * var(--halcyon-blur, 1))) saturate(1.4);
      border:var(--halcyon-line-width, 1px) solid color-mix(in srgb, var(--halcyon-hi, #fff) 8%, transparent); box-shadow:0 14px 40px color-mix(in srgb, var(--halcyon-lo, #000) 45%, transparent); }
    #halcyon-nav.show { display:flex; }
    #halcyon-nav button { width:54px; height:54px; border:0; border-radius:var(--halcyon-circle, 50%); background:none; color:var(--halcyon-muted, #8a93a5); display:grid; place-items:center;
      cursor:pointer; -webkit-tap-highlight-color:transparent; transition:background .2s, color .2s; --mdc-icon-size:24px; padding:0; }
    #halcyon-nav button.on { background:var(--halcyon-nav-on, var(--halcyon-accent, #8e9dff)); color:var(--halcyon-nav-on-ink, var(--halcyon-ink, #0f1222)); }`;
  document.head.appendChild(navCss);
  document.body.appendChild(navEl);
  // The views of each dashboard with a bottom bar, kept in this browser, so the next load hides the top bar and draws the
  // bar from the first frame instead of after the dashboard's configuration arrives
  const NAV = "halcyon-phone-nav:";
  const navOf = (d) => { try { return JSON.parse(store.get(NAV + d) || "null"); } catch (e) { return null; } };
  navEl.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-path]"); if (!b) return;
    history.pushState(null, "", b.dataset.path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    setTimeout(phoneNav, 50);
  });
  let navKey = "";
  // The last dashboard with a bar, and the pages its Welcome card's bell opens: the bar stays there too, leading back to it
  let last = null;
  const bells = (cfg) => [...JSON.stringify(cfg).matchAll(/"bell":"(\/[^"?#]+)/g)].map((m) => m[1]);
  function phoneNav() {
    const h = document.querySelector("home-assistant")?.hass;
    const root = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root");
    const dash = page();
    // Right after a move the address is already the new page while the old dashboard is still on screen: its views are not this page's
    const stale = !!root?.lovelace && (root.lovelace.urlPath || "lovelace") !== dash;
    const cfg = stale ? null : root?.lovelace?.config;
    let views = navOf(dash);
    // Only dashboards have a bar: not Settings or another page, whatever an earlier version kept for it in this browser
    if (views && h?.panels && h.panels[dash]?.component_name !== "lovelace") { views = null; store.del(NAV + dash); }
    if (cfg) { // the configuration decides once it is there, and the copy in this browser follows it
      const want = cfg.halcyon?.phone_nav;
      views = want ? (cfg.views || []).map((v, i) => ({ path: v.path || String(i), icon: v.icon, name: v.title || v.path || "" }))
        .filter((v) => v.icon && (want === true || (Array.isArray(want) && want.includes(v.path)))) : null;
      if (views && Array.isArray(want)) views.sort((x, y) => want.indexOf(x.path) - want.indexOf(y.path));
      if (views?.length) store.set(NAV + dash, JSON.stringify(views)); else { views = null; store.del(NAV + dash); }
      if (!views) last = null; else if (last?.cfg !== cfg) last = { cfg, dash, bells: bells(cfg) };
      if (last) last.views = views;
    }
    const bell = !barOnly && !views && !cfg && !!last?.bells.includes(location.pathname);
    if (bell) views = last.views;
    const to = bell ? last.dash : dash;
    const room = bell && PHONE.matches ? "92px" : ""; // so the page's end can scroll clear of the bar
    if (document.documentElement.style.getPropertyValue("--halcyon-nav-space") !== room) document.documentElement.style.setProperty("--halcyon-nav-space", room);
    const on = !!views && /^Halcyon /.test(window.__halcyonTheme(h));
    const cur = location.pathname.split("/")[2] || views?.[0]?.path || "";
    const key = on ? views.map((v) => v.path + v.icon).join(",") + "|" + to : "";
    if (key !== navKey) {
      navKey = key;
      navEl.replaceChildren();
      if (on) for (const v of views) { // built with setAttribute, so a title or icon from a shared dashboard can't add markup
        const b = document.createElement("button"), ic = document.createElement("ha-icon");
        b.setAttribute("data-path", `/${to}/${v.path}${location.search.includes("kiosk") ? "?kiosk" : ""}`);
        b.setAttribute("data-v", v.path);
        b.setAttribute("aria-label", v.name);
        b.setAttribute("title", v.name);
        ic.setAttribute("icon", v.icon);
        b.append(ic);
        navEl.append(b);
      }
    }
    // while editing, Home Assistant's own tab bar (with "+") is at the bottom instead, so this one steps aside
    navEl.classList.toggle("show", on && PHONE.matches && !root?.lovelace?.editMode);
    navEl.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === cur));
    if (!stale) root?.toggleAttribute("halcyon-phone-nav", on);
    return !!root;
  }
  window.addEventListener("location-changed", () => setTimeout(phoneNav, 60));
  window.addEventListener("popstate", () => setTimeout(phoneNav, 60));
  PHONE.addEventListener("change", phoneNav);
  // every frame until the dashboard is on screen (so the top bar never shows first), then every 2 s
  const navEarly = () => { if (!phoneNav() || !document.querySelector("home-assistant")?.hass) requestAnimationFrame(navEarly); };
  navEarly();
  setInterval(() => document.hidden || phoneNav(), 2000);
  document.addEventListener("visibilitychange", () => document.hidden || phoneNav());
  // a theme picked in any menu: Home Assistant stores it a moment later, then a page that follows it ("match") repaints
  window.addEventListener("settheme", () => { setTimeout(gate, 100); setTimeout(gate, 700); }, true);


  const cached = store.get(KEY);
  if (cached) apply(cached);
  fetch(SRC, { cache: "no-cache" })
    .then((r) => (r.ok ? r.text() : null))
    .then((t) => {
      if (!t || t === cached) return;
      apply(t); // shown first, then kept: where storage is full, the new styling still shows, where it stayed the old copy for ever
      store.set(KEY, t);
    })
    .catch(() => {});
})();

// Card editor preview at the real size. Home Assistant draws the preview in whatever width its box has (about 400 px), so a card
// that changes with its width (3 tiles a row on the page, 2 in the box) looks different and spills over its rows. Here the
// preview section gets the width it would have on a mobile, tablet, desktop or wide screen, and is scaled down to fit the box.
(() => {
  if (new URL(import.meta.url).searchParams.get("pages") === "off") return; // the pages, and so the editor, are left as they are
  const KEY = "halcyon-preview-size";
  // (this block is its own scope: it has its own copy of the storage that never throws)
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked or full */ } } };
  // Home Assistant's own screen sizes (the Screen condition): mobile under 768 px, tablet to 1023, desktop to 1279, wide from 1280.
  // Each previews at a typical screen of its range, or at this screen's own width when this screen is of that size.
  const SIZES = [["mobile", "mdi:cellphone", "Mobile", 0, 390], ["tablet", "mdi:tablet", "Tablet", 768, 820], ["desktop", "mdi:monitor", "Desktop", 1024, 1200], ["wide", "mdi:monitor-screenshot", "Wide", 1280, 1600]];
  const sizeOf = (w) => SIZES.reduce((hit, x) => (w >= x[3] ? x[0] : hit), "mobile");
  const auto = () => sizeOf(innerWidth);
  const saved = () => { const v = store.get(KEY); return v === "phone" ? "mobile" : SIZES.some((x) => x[0] === v) ? v : null; };
  const deepFind = (root, sel) => {
    const hit = root.querySelector(sel);
    if (hit) return hit;
    for (const el of root.querySelectorAll("*")) { const f = el.shadowRoot && deepFind(el.shadowRoot, sel); if (f) return f; }
    return null;
  };
  // how wide one section is on a screen this wide, by the same rules as the sections view
  const sectionWidth = (size, span) => {
    const view = deepFind(document.querySelector("home-assistant").shadowRoot, "hui-sections-view");
    const cs = view && getComputedStyle(view);
    const num = (v, d) => parseFloat(v) || d;
    const minW = num(cs?.getPropertyValue("--column-min-width"), 320), maxW = num(cs?.getPropertyValue("--column-max-width"), 500);
    const gap = num(cs?.getPropertyValue("--column-gap"), 8), pad = 32;
    const maxCols = view?.lovelace?.config?.views?.[view.index]?.max_columns || 4;
    // the size this screen is: the width a section of this span has on the page behind the dialog
    if (view && size === sizeOf(innerWidth)) {
      const same = [...view.shadowRoot.querySelectorAll("hui-section")].find((x) => (x.config?.column_span || 1) === (span || 1));
      if (same) return Math.round(same.getBoundingClientRect().width);
    }
    // a screen of that size, less the sidebar it shows there (Home Assistant hides it under 870 px; folded it is 56 px)
    const screen = SIZES.find((x) => x[0] === size)[4], side = document.querySelector("home-assistant")?.hass?.dockedSidebar;
    const W = screen - (screen < 870 || side === "always_hidden" ? 0 : side === "auto" ? 56 : 256);
    const cols = Math.max(1, Math.min(maxCols, Math.floor((W - pad + gap) / (minW + gap))));
    const colW = Math.min(maxW, (W - pad - (cols - 1) * gap) / cols), s = Math.min(span || 1, cols);
    return Math.round(s * colW + (s - 1) * gap);
  };
  const TIP = `<ha-icon icon="mdi:cursor-default-click-outline"></ha-icon><span><b>Tip:</b> click a device or any part of the card below to go straight to its setting.</span>`;
  // and what can be dragged on this card, if anything (the card says: hxDrags)
  const DRAG_TIP = { device: "Drag a device onto another to change their order.", part: "Drag a part up or down to move it.", both: "Drag a device or a part of the card onto another to change their order." };
  addEventListener("halcyon-preview-part", (e) => fit(e.detail));
  const fit = (dlg) => {
    const root = dlg.shadowRoot, pv = root?.querySelector(".element-preview");
    const sec = pv?.querySelector(":scope > hui-section");
    if (!sec) { pv?.querySelector(".hx-size")?.remove(); pv?.querySelector(".hx-tipb")?.remove(); return; }
    // a card that finishes drawing after this ran (pictures, a late state), or a preview box that gets its phone height
    // limit later, changes the sizes: fit again then. Settles at once:
    // the size it reaches is the one it was fitted for, and the zoom is rounded so it can't creep
    if (!sec.__hxRO) { sec.__hxRO = new ResizeObserver(() => requestAnimationFrame(() => fit(dlg))); sec.__hxRO.observe(sec); sec.__hxRO.observe(pv); }
    const ro = sec.__hxRO;
    // over a Halcyon card's preview: a banner saying its parts can be clicked to find their setting
    let tip = pv.querySelector(":scope > .hx-tipb");
    if (/^custom:halcyon-/.test(dlg._cardConfig?.type || "")) {
      if (!tip) {
        tip = document.createElement("div"); tip.className = "hx-tipb";
        tip.innerHTML = TIP;
      }
      if (tip.nextElementSibling !== sec) sec.before(tip);
      if (!tip.__hxSeen) { tip.__hxSeen = true; ro.observe(tip); } // (its text wraps once styled: fit again then)
    } else { tip?.remove(); tip = null; }
    let bar = pv.querySelector(":scope > .hx-size");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hx-size";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "Preview size");
      for (const [id, icon, label, from, typical] of SIZES) {
        const b = document.createElement("button"), next = SIZES[SIZES.findIndex((x) => x[0] === id) + 1];
        b.type = "button"; b.dataset.size = id; b.setAttribute("aria-label", label);
        b.title = `${label}: ${next ? (from ? `${from} to ${next[3] - 1} px` : `under ${next[3]} px`) : `${from} px and wider`} (shown at ${id === sizeOf(innerWidth) ? innerWidth : typical} px)`;
        b.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span>${label}</span>`;
        b.addEventListener("click", () => { store.set(KEY, id); fit(dlg); });
        bar.append(b);
      }
      // a card with parts that turn on and off can be previewed as it is now, with everything on, or with everything off,
      // to style both; only the preview pretends (its taps are off meanwhile), nothing is sent to a device
      const states = document.createElement("div");
      states.className = "hx-states"; states.setAttribute("role", "group"); states.setAttribute("aria-label", "Preview as");
      for (const [id, label, tip] of [["", "Now", "As your devices are now"], ["on", "On", "As if every device were on"], ["off", "Off", "As if every device were off"]]) {
        const b = document.createElement("button");
        b.type = "button"; b.dataset.state = id; b.title = tip; b.innerHTML = `<b>${label}</b>`;
        b.addEventListener("click", () => { dlg._hxState = id; fit(dlg); });
        states.append(b);
      }
      bar.append(states);
      const st = document.createElement("style");
      st.textContent = /* css */ `.hx-size { display:flex; width:max-content; max-width:100%; margin:0 auto 12px; padding:3px; gap:2px; border-radius:999px; background:color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
        .hx-size button { display:inline-flex; align-items:center; gap:6px; height:32px; padding:0 12px; border:0; border-radius:999px; background:none; color:var(--halcyon-text-2, var(--primary-text-color)); font:inherit; font-size:13px; cursor:pointer; --mdc-icon-size:18px; }
        .hx-size button[aria-pressed=true] { background:var(--card-background-color, #fff); color:var(--primary-text-color); font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.18); }
        .hx-size button:focus-visible { outline:2px solid var(--primary-color); outline-offset:1px; }
        .hx-size + hui-section, .element-preview > hui-section { margin-inline:auto; }
        .hx-tipb { display:flex; align-items:center; gap:12px; box-sizing:border-box; width:100%; margin:0 0 14px; padding:11px 14px; border-radius:calc(14px * var(--halcyon-round, 1));
          font-size:13px; line-height:1.4; color:var(--halcyon-text, var(--primary-text-color)); --mdc-icon-size:22px;
          background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, transparent); border:1px solid color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 38%, transparent); }
        .hx-tipb ha-icon { flex:none; color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color))); }
        .hx-tipb b { font-weight:600; }
        .hx-tipb.part { flex-wrap:wrap; row-gap:8px; } .hx-tipb.part > span:not(.hx-pst) { flex:1 1 auto; }
        .hx-pst { display:flex; flex-wrap:wrap; gap:2px; padding:3px; border-radius:18px; background:color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
        .hx-pst button { height:30px; padding:0 12px; border:0; border-radius:999px; background:none; color:var(--primary-text-color); font:inherit; font-size:12.5px; font-weight:500; cursor:pointer; }
        .hx-pst button:hover { background:color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
        .hx-pst button[aria-pressed=true] { background:var(--card-background-color, #fff); color:var(--primary-text-color); font-weight:650; box-shadow:0 1px 3px rgba(0,0,0,.25); }
        .hx-pst button:focus-visible { outline:2px solid var(--primary-color); outline-offset:1px; }
        .content { container-type:inline-size; }
        /* beside the form: never taller than the dialog shows, the card scaled to fit, so its end is never under the buttons */
        .content > .element-preview { max-height:max(300px, calc(100dvh - 250px)); overflow:hidden !important; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; }
        /* a narrow dialog (a phone): the preview first, above the form, a little under half the screen tall with the whole card
           scaled into it, so it is in view while you edit and never scrolls inside itself */
        @container (max-width: 640px) {
          .content > .element-preview { order:-1; position:static !important; flex-basis:100%; max-height:46dvh; overflow:hidden !important;
            margin:0 0 12px !important; padding:10px !important; border-radius:20px !important; }
          .hx-size { margin-bottom:8px; } .hx-size button { height:28px; padding:0 10px; font-size:12px; }
          .hx-tipb { margin-bottom:8px; padding:8px 12px; font-size:12px; }
        }
        @container (max-width: 440px) { .hx-size span { display:none; } .hx-size button { padding:0 12px; } }
        /* a preview too narrow for the names (a tablet): icons only, the names stay in the tooltip and for screen readers */
        .hx-size.icons span { display:none; } .hx-size.icons button { padding:0 12px; }
        .hx-states { display:flex; gap:2px; margin-inline-start:4px; padding-inline-start:6px; border-inline-start:1px solid color-mix(in srgb, var(--primary-text-color) 14%, transparent); }
        .hx-states[hidden] { display:none; } .hx-states b { font-weight:inherit; }
        .hx-pretend { pointer-events:none; }`;
      bar.prepend(st);
      pv.prepend(bar);
      new ResizeObserver(() => fit(dlg)).observe(pv);
    }
    const size = saved() || auto();
    for (const b of bar.querySelectorAll("button[data-size]")) b.setAttribute("aria-pressed", String(b.dataset.size === size));
    // on and off: only for cards that have them; the Halcyon cards in the preview are told which to show
    const cards = [], walk = (r) => { for (const el of r.querySelectorAll("*")) { if (el.constructor?.hasStates !== undefined || "hxState" in el) cards.push(el); if (el.shadowRoot && !el.localName.startsWith("halcyon-")) walk(el.shadowRoot); } };
    walk(sec); if (sec.shadowRoot) walk(sec.shadowRoot);
    // the part open in the form (the editor tells us): its area outlined, and its states offered in the banner
    const own = cards.find((el) => el.localName?.startsWith("halcyon-")), C = own?.constructor, part0 = dlg._hxPart && C?.previewParts?.[dlg._hxPart];
    const part = part0 && { ...part0, states: typeof part0.states === "function" ? part0.states(own._c) : part0.states };
    for (const el of cards) if (el.localName?.startsWith("halcyon-")) { if (part) el.setAttribute("hx-part", dlg._hxPart); else el.removeAttribute("hx-part"); }
    const can = cards.some((el) => el.constructor?.hasStates) || !!part?.states, state = can ? dlg._hxState || "" : "", sb = bar.querySelector(".hx-states");
    if (tip) {
      const key = part?.states ? dlg._hxPart + "|" + state + "|" + part.states.length : "", drag = (!key && DRAG_TIP[own?.hxDrags]) || "";
      if (tip._key !== key + drag) {
        tip._key = key + drag;
        tip.classList.toggle("part", !!key);
        tip.innerHTML = !key ? TIP.replace("</span>", drag && ` ${drag}</span>`) : `<ha-icon icon="mdi:eye-outline"></ha-icon><span><b>${dlg._hxPart}</b> is outlined below. See it as</span>
          <span class="hx-pst" role="group" aria-label="Preview ${dlg._hxPart} as">${part.states.map(([id, label]) => `<button type="button" data-st="${id}" aria-pressed="${id === state}">${label}</button>`).join("")}</span>`;
        for (const b of tip.querySelectorAll("button[data-st]")) b.addEventListener("click", () => { dlg._hxState = b.dataset.st; fit(dlg); });
      }
    }
    if (sb) { sb.hidden = !cards.some((el) => el.constructor?.hasStates); for (const b of sb.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.state === state)); }
    for (const el of cards) if ("hxState" in el && el.hxState !== state) el.hxState = state;
    sec.classList.toggle("hx-pretend", !!state);
    const w = sectionWidth(size, dlg._params?.sectionConfig?.column_span);
    const ps = getComputedStyle(pv), room = pv.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    // names only when all four fit; otherwise icons
    bar.classList.remove("icons");
    if (bar.scrollWidth > room) bar.classList.add("icons");
    sec.style.setProperty("width", w + "px", "important");
    sec.style.setProperty("max-width", "none", "important");
    // fit the width, and where the preview has a height limit (a narrow dialog) the height too, so the whole card shows
    let z = Math.min(1, room / w);
    const maxH = parseFloat(ps.maxHeight);
    if (Number.isFinite(maxH)) {
      // layout sizes, not on-screen ones: the dialog scales up as it opens, which would make the card look smaller than it is.
      // offsetHeight is the card's height before its zoom; the room is what the sizes and the banner above it leave
      const h = sec.offsetHeight;
      let above = 0;
      for (let k = pv.firstElementChild; k && k !== sec; k = k.nextElementSibling) {
        const ks = getComputedStyle(k);
        if (ks.display !== "none") above += k.offsetHeight + parseFloat(ks.marginTop) + parseFloat(ks.marginBottom);
      }
      const roomH = maxH - parseFloat(ps.paddingTop) - parseFloat(ps.paddingBottom) - above;
      if (h > 0) z = Math.min(z, roomH / h);
    }
    // rounded, and left alone when it hasn't changed: a zoom off in the fifth decimal resizes the card a hair, which would fit again
    const zz = String(Math.max(0.3, Math.floor(z * 100) / 100));
    if (sec.style.zoom !== zz) sec.style.setProperty("zoom", zz);
    bar.dataset.width = w;
  };
  customElements.whenDefined("hui-dialog-edit-card").then((cls) => {
    const p = cls.prototype;
    if (p.__halcyonPreview) return;
    p.__halcyonPreview = true;
    const orig = p.updated;
    p.updated = function (changed) {
      orig?.call(this, changed);
      requestAnimationFrame(() => fit(this));
    };
  });
})();
