// Halcyon UI: restyles Home Assistant's own pages (Settings, lists, History, Logbook, Profile, dialogs, menus).
// The design is plain CSS in /halcyon_static/halcyon-ui.css, split into blocks headed  /*@ tag, tag */ .
// This file only hands each block to the shadow root of the elements it names, so the CSS can reach inside them.
// The CSS is re-read on every page load (a cheap 304 when unchanged) and kept in localStorage, so it applies
// before the network answers and edits to the CSS need no restart. A block headed /*@ * */ goes into every shadow
// root, and /*@ *-card */ into every card's. It also names the open dashboard on <html data-halcyon-page>, for CSS.
(() => {
  if (window.__halcyonUI) return;
  window.__halcyonUI = true;
  // Kill switch for one browser: localStorage["halcyon-ui-off"] = "1" (then reload)
  if (localStorage.getItem("halcyon-ui-off")) return;

  // Which dashboard is open, for CSS: <html data-halcyon-page="...">, and <html data-halcyon-kiosk> on wall panels.
  // Kiosk: the address decides. A page opened with ?kiosk is in kiosk; while it is, every page it moves to keeps ?kiosk
  // in the address, so a reload stays in kiosk. An address without ?kiosk opens normally.
  sessionStorage.removeItem("halcyon-kiosk"); // 1.1.0 and older kept kiosk per tab, even after the address changed
  let kiosk = new URLSearchParams(location.search).has("kiosk");
  const looks = {}; // dashboard -> its own theme (see paintLook)
  try { for (const p of (new URL(import.meta.url).searchParams.get("themes") || "").split(",")) { const i = p.indexOf("="); if (i > 0) looks[p.slice(0, i)] = p.slice(i + 1); } } catch {}
  const page = () => location.pathname.split("/")[1] || "";
  // The person's own theme; before Home Assistant connects, the one it saved in this browser
  const mine = (h) => {
    if (h) return h.selectedTheme?.theme || h.themes?.default_theme || "";
    try { return JSON.parse(localStorage.getItem("selectedTheme") || "null")?.theme || ""; } catch (e) { return ""; }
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
  mark();
  window.addEventListener("location-changed", mark);
  window.addEventListener("popstate", mark);

  const SRC = "/halcyon_static/halcyon-ui.css";
  const KEY = "halcyon-ui-css";
  const sheets = new Map(); // tag -> CSSStyleSheet

  // Other code (Lit, card-mod) sometimes replaces a shadow root's sheet list. A small setter on that one root
  // puts our sheets back at the end every time, so they stay and still come last.
  const ASS = Object.getOwnPropertyDescriptor(ShadowRoot.prototype, "adoptedStyleSheets");
  const adopt = (el, sh) => {
    const r = el.shadowRoot;
    if (!r) return;
    let mine = r.__halcyonSheets;
    if (!mine) {
      mine = r.__halcyonSheets = [];
      if (ASS?.set) Object.defineProperty(r, "adoptedStyleSheets", {
        configurable: true,
        get() { return ASS.get.call(this); },
        set(v) { ASS.set.call(this, [...[...v].filter((s) => !mine.includes(s)), ...mine]); },
      });
    }
    // Home Assistant's Energy panel: flag its page frame, so the Energy rules can't touch a user's own view with the same path
    if (el.localName === "hui-root" && el.getRootNode()?.host?.localName === "ha-panel-energy") el.setAttribute("halcyon-energy", "");
    if (mine.includes(sh)) return;
    mine.push(sh);
    r.adoptedStyleSheets = [...r.adoptedStyleSheets];
  };

  // Halcyon's own cards and pop-up are not Lit elements, so the hook below misses them; they call this when they build
  // their shadow root (a card made later, such as the panel inside the pop-up, would otherwise miss the shared rules)
  const style = (el) => {
    if (!el.shadowRoot) return;
    const sh = sheets.get(el.localName);
    if (sh) adopt(el, sh);
    if (el.localName.endsWith("-card") && sheets.has("*-card")) adopt(el, sheets.get("*-card"));
    if (sheets.has("*")) adopt(el, sheets.get("*"));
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
        const sh = sheets.get(el.localName);
        if (sh) adopt(el, sh);
        if (el.localName.endsWith("-card") && sheets.has("*-card")) adopt(el, sheets.get("*-card"));
        if (el.shadowRoot) { if (sheets.has("*")) adopt(el, sheets.get("*")); visit(el.shadowRoot); }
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
      const sh = sheets.get(this.localName);
      if (sh && root === this.shadowRoot) adopt(this, sh);
      if (this.localName.endsWith("-card") && sheets.has("*-card") && root === this.shadowRoot) adopt(this, sheets.get("*-card"));
      const all = sheets.get("*");
      if (all && root === this.shadowRoot) adopt(this, all);
      if (this.localName === "ha-control-circular-slider" && root === this.shadowRoot) dotArcs(root);
      return root;
    };
    walk();
  });

  const parse = (text) => {
    const map = new Map();
    for (const part of text.split("/*@").slice(1)) {
      const end = part.indexOf("*/");
      const body = part.slice(end + 2);
      for (const tag of part.slice(0, end).split(",").map((s) => s.trim()).filter(Boolean)) map.set(tag, (map.get(tag) || "") + body);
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
      try { const c = JSON.parse(localStorage.getItem(LOOK + page()) || "null"); if (c?.name === name && c.css) look.replaceSync(c.css); } catch (e) {}
      return;
    }
    const t = h.themes.themes[name], dark = !!h.themes.darkMode, key = t ? name + "|" + dark : "none";
    if (key === lookKey) return;
    lookKey = key;
    if (!t) { look.replaceSync(""); return; }
    const vars = { ...t, ...(t.modes?.[dark ? "dark" : "light"] || t.modes?.dark || t.modes?.light || {}) };
    const css = `:root{${Object.entries(vars).filter(([k, v]) => k !== "modes" && /^[\w-]+$/.test(k) && (typeof v === "string" || typeof v === "number") && !/[{};]/.test(String(v)))
      .map(([k, v]) => `--${k}:${v} !important`).join(";")};color-scheme:${dark ? "dark" : "light"}}`;
    try { look.replaceSync(css); localStorage.setItem(LOOK + page(), JSON.stringify({ name, css })); } catch (e) { look.replaceSync(""); }
  }
  gate();
  const early = setInterval(() => gate() && clearInterval(early), 250);
  setInterval(gate, 4000);
  window.addEventListener("location-changed", () => setTimeout(gate));
  window.addEventListener("popstate", () => setTimeout(gate));

  // Phone layout for a dashboard, set in its own config (raw configuration editor):  halcyon: { phone_nav: [home, camera] }
  // On phones Home Assistant's top bar goes, and a floating bar at the bottom switches between those views (true: every
  // view with an icon). While editing, the top bar comes back. Only with a Halcyon theme on the page.
  const PHONE = matchMedia("(max-width: 640px)");
  const navEl = document.createElement("nav");
  navEl.id = "halcyon-nav"; navEl.setAttribute("aria-label", "Views");
  const navCss = document.createElement("style");
  navCss.textContent = `#halcyon-nav { position:fixed; left:50%; bottom:max(10px, calc(env(safe-area-inset-bottom) - 12px)); transform:translateX(-50%); z-index:4; display:none; gap:6px; padding:7px;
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
  const navOf = (d) => { try { return JSON.parse(localStorage.getItem(NAV + d) || "null"); } catch (e) { return null; } };
  navEl.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-path]"); if (!b) return;
    history.pushState(null, "", b.dataset.path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    setTimeout(phoneNav, 50);
  });
  let navKey = "";
  function phoneNav() {
    const h = document.querySelector("home-assistant")?.hass;
    const root = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root");
    const dash = page(), cfg = root?.lovelace?.config;
    let views = navOf(dash);
    if (cfg) { // the configuration decides once it is there, and the copy in this browser follows it
      const want = cfg.halcyon?.phone_nav;
      views = want ? (cfg.views || []).map((v, i) => ({ path: v.path || String(i), icon: v.icon, name: v.title || v.path || "" }))
        .filter((v) => v.icon && (want === true || (Array.isArray(want) && want.includes(v.path)))) : null;
      if (views && Array.isArray(want)) views.sort((x, y) => want.indexOf(x.path) - want.indexOf(y.path));
      if (views?.length) localStorage.setItem(NAV + dash, JSON.stringify(views)); else { views = null; localStorage.removeItem(NAV + dash); }
    }
    const on = !!views && /^Halcyon /.test(window.__halcyonTheme(h)) && location.pathname.split("/")[1] === dash;
    const cur = location.pathname.split("/")[2] || views?.[0]?.path || "";
    const key = on ? views.map((v) => v.path + v.icon).join(",") + "|" + dash : "";
    if (key !== navKey) { navKey = key; navEl.innerHTML = on ? views.map((v) => `<button data-path="/${dash}/${v.path}${location.search.includes("kiosk") ? "?kiosk" : ""}" data-v="${v.path}" aria-label="${v.name}" title="${v.name}"><ha-icon icon="${v.icon}"></ha-icon></button>`).join("") : ""; }
    navEl.classList.toggle("show", on && PHONE.matches);
    navEl.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === cur));
    root?.toggleAttribute("halcyon-phone-nav", on);
    return !!root;
  }
  window.addEventListener("location-changed", () => setTimeout(phoneNav, 60));
  window.addEventListener("popstate", () => setTimeout(phoneNav, 60));
  PHONE.addEventListener("change", phoneNav);
  // every frame until the dashboard is on screen (so the top bar never shows first), then every 2 s
  const navEarly = () => { if (!phoneNav() || !document.querySelector("home-assistant")?.hass) requestAnimationFrame(navEarly); };
  navEarly();
  setInterval(phoneNav, 2000);
  // a theme picked in any menu: Home Assistant stores it a moment later, then a page that follows it ("match") repaints
  window.addEventListener("settheme", () => { setTimeout(gate, 100); setTimeout(gate, 700); }, true);


  const cached = localStorage.getItem(KEY);
  if (cached) apply(cached);
  fetch(SRC, { cache: "no-cache" })
    .then((r) => (r.ok ? r.text() : null))
    .then((t) => {
      if (!t || t === cached) return;
      localStorage.setItem(KEY, t);
      apply(t);
    })
    .catch(() => {});
})();
