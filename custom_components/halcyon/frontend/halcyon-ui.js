// Halcyon UI (2026-12-15): restyles Home Assistant's own pages (Settings, lists, History, Logbook, Profile, dialogs).
// The design is plain CSS in /halcyon_static/halcyon-ui.css, split into blocks headed  /*@ tag, tag */ .
// This file only hands each block to the shadow root of the elements it names, so the CSS can reach inside them.
// The CSS is re-read on every page load (a cheap 304 when unchanged) and kept in localStorage, so it applies
// before the network answers and edits to the CSS need no Home Assistant restart. A block headed /*@ * */ goes into
// every shadow root, and /*@ *-card */ into every card's (this replaces the card-mod plugin, 2026-12-15). v9 (2026-12-15): it also names the open dashboard on <html data-halcyon-page>, for CSS. Only acts with a Halcyon theme (2026-12-15: all four).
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
  const mark = () => {
    const d = document.documentElement;
    d.dataset.halcyonPage = location.pathname.split("/")[1] || "";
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
  const gate = () => {
    const h = document.querySelector("home-assistant")?.hass;
    if (!h) return;
    const on = /^Halcyon /.test(h.selectedTheme?.theme || h.themes?.theme || "");
    for (const sh of sheets.values()) sh.disabled = !on;
  };
  setInterval(gate, 4000);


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
