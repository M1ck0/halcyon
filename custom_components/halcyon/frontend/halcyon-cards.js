// Halcyon cards: ready-made dashboard cards in the Halcyon style. They show up in "Add card" with a visual editor.
// Welcome, Weather, Devices, Room, Climate, Media, Modes, Energy, Sensor, People, Security, Light, Agenda, Camera and Vacuum, plus the Halcyon pop-up. They work with any theme and look their best with a Halcyon one.
// Plain custom elements: each card redraws only when one of its own entities changes, and has no load animations.
(() => {
  if (window.__halcyonCards) return;
  window.__halcyonCards = true;

  const DOCS = "https://github.com/M1ck0/halcyon#cards";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (v, d = NaN) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
  const fmt = (n, d = 0) => (Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
  const ids = (list) => (list || []).map((x) => (typeof x === "string" ? x : x?.entity)).filter(Boolean);
  const item = (x) => (typeof x === "string" ? { entity: x } : x || {});
  const partOfDay = (h) => (h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 21 ? "evening" : "night");

  const WX_TEXT = { "clear-night": "Clear", cloudy: "Cloudy", exceptional: "Unusual", fog: "Fog", hail: "Hail", lightning: "Thunder",
    "lightning-rainy": "Storms", partlycloudy: "Partly cloudy", pouring: "Heavy rain", rainy: "Rain", snowy: "Snow", "snowy-rainy": "Sleet",
    sunny: "Sunny", windy: "Windy", "windy-variant": "Windy" };
  const WX_ICON = { "clear-night": "mdi:weather-night", cloudy: "mdi:weather-cloudy", exceptional: "mdi:alert-circle-outline", fog: "mdi:weather-fog",
    hail: "mdi:weather-hail", lightning: "mdi:weather-lightning", "lightning-rainy": "mdi:weather-lightning-rainy", partlycloudy: "mdi:weather-partly-cloudy",
    pouring: "mdi:weather-pouring", rainy: "mdi:weather-rainy", snowy: "mdi:weather-snowy", "snowy-rainy": "mdi:weather-snowy-rainy",
    sunny: "mdi:weather-sunny", windy: "mdi:weather-windy", "windy-variant": "mdi:weather-windy-variant" };
  const WX_SKY = { sunny: "day", partlycloudy: "day", "clear-night": "night", cloudy: "cloud", fog: "cloud", exceptional: "cloud", windy: "cloud",
    "windy-variant": "cloud", rainy: "rain", pouring: "rain", "snowy-rainy": "rain", hail: "rain", snowy: "snow", lightning: "storm", "lightning-rainy": "storm" };

  // Weather videos: 12 s silent loops served with Halcyon, each with a still frame for loading, battery saver and reduced motion
  const CLIPS = "/halcyon_static/weather/";
  const wxClip = (st, night) => ({ sunny: night ? "night" : "sun", "clear-night": "night", partlycloudy: night ? "cloudnight" : "pcloud",
    cloudy: night ? "cloudnight" : "cloud", fog: "fog", rainy: "rain", pouring: "rain", "lightning-rainy": "cloudnight", lightning: "cloudnight",
    snowy: "snow", "snowy-rainy": "snow", hail: "snow", windy: "wind", "windy-variant": "wind" })[st] || (night ? "cloudnight" : "cloud");

  // Shared look. Halcyon themes set the --halcyon-* values; any other theme falls back to Home Assistant's own.
  const BASE = `
    :host { display:block; height:100%; }
    ha-card { height:100%; box-sizing:border-box; position:relative; overflow:hidden; isolation:isolate; font-family:var(--halcyon-font, inherit); }
    button { font:inherit; color:inherit; background:none; border:0; padding:0; margin:0; cursor:pointer; text-align:left; -webkit-tap-highlight-color:transparent; }
    button:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-2px; border-radius:inherit; }
    .muted { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .disp { font-family:var(--halcyon-font-display, inherit); letter-spacing:var(--halcyon-display-spacing, -.02em); }
    .bubble { width:40px; height:40px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:20px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-text-2, var(--primary-text-color)); }
    .on .bubble, .bubble.on { background:var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, #fff); }
    .sky { color:#fff; }
    .sky .muted { color:rgba(255,255,255,.78); }
    .glass { background:rgba(255,255,255,.14); border:1px solid rgba(255,255,255,.2); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
    .empty { padding:20px; }
    .oops { padding:16px 20px; display:grid; gap:4px; }
    .oops b { color:var(--error-color, #db4437); }
    .oops small { color:var(--halcyon-muted, var(--secondary-text-color)); }
  `;
  // Skies drawn in CSS: no photos to download or license
  const SKY = `
    .bg { position:absolute; inset:0; z-index:-1; background:var(--sky); }
    .bg::before { content:""; position:absolute; width:var(--orb-size, 110px); height:var(--orb-size, 110px); right:28px; top:22px; border-radius:50%; background:var(--orb); filter:blur(2px); box-shadow:var(--glow); }
    .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(0,0,0,.32), transparent 75%), linear-gradient(0deg, rgba(0,0,0,.25), transparent 50%); }
    .morning { --sky:linear-gradient(165deg, #ffd2a8 0%, #f39b86 38%, #7d74c4 100%); --orb:radial-gradient(circle, #fff7dd 0 34%, #ffd48a 62%, transparent 70%); --glow:0 0 90px 30px rgba(255,214,150,.45); }
    .day { --sky:linear-gradient(165deg, #8fd0ff 0%, #4f97e6 48%, #2c5cb8 100%); --orb:radial-gradient(circle, #fffbe8 0 32%, #ffe58a 60%, transparent 70%); --glow:0 0 110px 40px rgba(255,240,170,.45); }
    .evening { --sky:linear-gradient(165deg, #ffb070 0%, #d1607d 42%, #4b3c8f 100%); --orb:radial-gradient(circle, #ffe9c4 0 30%, #ff9f5a 60%, transparent 70%); --glow:0 0 100px 36px rgba(255,150,90,.45); }
    .night { --sky:radial-gradient(1.5px 1.5px at 12% 22%, #fff 60%, transparent), radial-gradient(1px 1px at 28% 64%, #fff 60%, transparent),
        radial-gradient(1.2px 1.2px at 44% 30%, #fff 60%, transparent), radial-gradient(1px 1px at 58% 74%, #dfe6ff 60%, transparent),
        radial-gradient(1.4px 1.4px at 70% 46%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 82%, #fff 60%, transparent),
        radial-gradient(1px 1px at 6% 80%, #cfd8ff 60%, transparent), linear-gradient(165deg, #26306a 0%, #121638 55%, #0a0c22 100%);
      --orb:radial-gradient(circle at 38% 38%, #f4f2ea 0 40%, #cfcbbd 62%, transparent 70%); --glow:0 0 60px 10px rgba(210,215,255,.22); --orb-size:76px; }
    .cloud { --sky:linear-gradient(165deg, #a9b6c8 0%, #74839a 50%, #4a566b 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(255,255,255,.55), transparent 65%); --glow:none; }
    .rain { --sky:linear-gradient(165deg, #6d7f99 0%, #47566f 50%, #2b3447 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(220,230,255,.35), transparent 65%); --glow:none; }
    .snow { --sky:linear-gradient(165deg, #e4edf7 0%, #a9bcd4 50%, #6f829f 100%); --orb:radial-gradient(circle, rgba(255,255,255,.8), transparent 65%); --glow:none; }
    .storm { --sky:linear-gradient(165deg, #4c4f6e 0%, #2d2f47 50%, #17182a 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(190,170,255,.35), transparent 65%); --glow:none; }
  `;

  // Entity ids by domain, shared by every card. Home Assistant hands all cards the same object on each update, so the
  // first card that asks does the work; the index is rebuilt only when entities are added or removed.
  let IDX = { states: null, reg: null, n: -1, by: new Map() };
  const byDomain = (h) => {
    if (IDX.states === h.states) return IDX.by;
    const keys = Object.keys(h.states);
    if (IDX.reg !== h.entities || IDX.n !== keys.length) {
      const by = new Map();
      for (const id of keys) { const d = id.slice(0, id.indexOf(".")); let l = by.get(d); if (!l) by.set(d, (l = [])); l.push(id); }
      IDX = { states: h.states, reg: h.entities, n: keys.length, by };
    } else IDX.states = h.states;
    return IDX.by;
  };
  const ADOPT = "adoptedStyleSheets" in ShadowRoot.prototype && "replaceSync" in CSSStyleSheet.prototype;
  const SHEETS = new Map(); // kind of card -> its parsed styles
  const DOT = (el) => (el.localName === "input" ? 10 : el.classList.contains("slider") ? 13 : 11);
  // "Halcyon Weather card" from halcyon-weather-card, for messages
  const cardName = (tag) => "Halcyon " + tag.replace(/^halcyon-/, "").replace(/-card$/, "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) + " card";
  // Options every card takes, besides the ones in its editor
  const SHARED = ["type", "color", "color_ink", "css", "more_info", "grid_options", "view_layout", "layout_options", "visibility", "card_mod"];
  const schemaFields = (schema, out = []) => {
    for (const f of schema || []) { if (f.name) out.push(f); if (f.schema) schemaFields(f.schema, out); }
    return out;
  };
  const near = (a, b) => { // true when a and b are at most two edits apart, such as forcast and forecast
    if (Math.abs(a.length - b.length) > 2) return false;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length] <= 2;
  };
  const warned = new Set();
  // Checks a card's settings against its editor. A main device of the wrong kind (a light given to the weather card)
  // stops the card with a clear message, which Home Assistant shows in place of the card. Other entities of an
  // unexpected kind, and an option name one or two letters off a real one, get a hint in the console, since the card
  // would otherwise ignore them without a word.
  const checkConfig = (cls, tag, c) => {
    let fields;
    try { fields = schemaFields(cls.getConfigForm?.()?.schema); } catch { return; }
    if (!fields?.length) return;
    for (const f of fields) {
      const want = f.selector?.entity?.domain, v = c[f.name];
      if (!want || v == null) continue;
      const domains = [want].flat();
      for (const id of [v].flat()) {
        if (typeof id !== "string" || !id.includes(".")) continue;
        const d = id.slice(0, id.indexOf("."));
        if (domains.includes(d)) continue;
        const msg = `${f.name}: ${id} is a ${d} entity, and this card expects ${domains.map((x) => "a " + x).join(" or ")} entity`;
        // the card's main device of the wrong kind can't be drawn; anywhere else the card may still cope, so only hint
        if (f.required && f.name === "entity" && !domains.includes("sensor")) throw new Error(msg);
        if (!warned.has(tag + msg)) { warned.add(tag + msg); console.warn(`Halcyon: ${cardName(tag)}: ${msg}.`); }
      }
    }
    const known = new Set([...fields.map((f) => f.name), ...SHARED, ...(cls.options || [])]);
    for (const key of Object.keys(c)) {
      if (known.has(key) || key.length < 4) continue;
      const guess = [...known].find((k) => near(key, k));
      if (!guess || warned.has(tag + key)) continue;
      warned.add(tag + key);
      console.warn(`Halcyon: ${cardName(tag)} doesn't know the option "${key}". Did you mean "${guess}"?`);
    }
  };
  class HalcyonCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      window.__halcyonStyle?.(this); // the theme's shared card rules (halcyon-ui.js), also for cards made later
      this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
      this.shadowRoot.addEventListener("change", (ev) => this._change(ev));
      // range inputs keep their value in --p, so a theme can draw the filled part itself
      this.shadowRoot.addEventListener("input", (ev) => { if (ev.target.type === "range") ev.target.style.setProperty("--p", ev.target.value + "%"); });
    }
    setConfig(config) {
      if (!config) throw new Error("Invalid configuration");
      this._check?.(config);
      checkConfig(this.constructor, this.localName, config);
      this._c = { ...config };
      this._sig = null;
      this._paint();
    }
    set hass(hass) {
      this._h = hass;
      this._paint();
    }
    get hass() { return this._h; }
    getCardSize() { return 3; }
    _s(id) { return id ? this._h?.states[id] : undefined; }
    _name(id, over) { const s = this._s(id); return over || s?.attributes.friendly_name || id; }
    // a name without its room in front ("Living Room Fan" in the living room is "Fan"), for cards that show the room anyway
    _short(id, over, ...rooms) {
      const n = this._name(id, over); if (over) return n;
      const reg = this._h?.entities?.[id], dev = this._h?.devices?.[reg?.device_id], area = this._h?.areas?.[reg?.area_id || dev?.area_id]?.name;
      for (const r of [...rooms, area]) {
        if (r && n.toLowerCase().startsWith(r.toLowerCase() + " ")) { const t = n.slice(r.length + 1).trim(); if (t) return t[0].toUpperCase() + t.slice(1); }
      }
      return n;
    }
    _state(s) { if (!s) return "–"; try { return this._h.formatEntityState(s); } catch { return s.state; } }
    _deps() { return []; }
    _extra() { return ""; }
    _paint() {
      if (!this._h || !this._c) return;
      const sig = this._deps().map((id) => { const s = this._s(id); return s ? s.state + "|" + s.last_updated : "-"; }).join(",")
        + "|" + this._extra() + "|" + (this._h.themes?.darkMode ? 1 : 0) + "|" + this._h.locale?.language;
      if (sig === this._sig) return;
      this._sig = sig;
      // `css:` in a card's config is added last, so users can restyle any card without card-mod
      // color: in any card's config is its own accent (tiles that are on, buttons, bars)
      const col = this._c.color ? `:host { --halcyon-on:${this._c.color}; --halcyon-accent:${this._c.color}; --halcyon-on-ink:${this._c.color_ink || "#111"}; }` : "";
      const own = col + (this._c.css || ""), r = this.shadowRoot, html = this._safeHtml();
      if (!ADOPT) { r.innerHTML = `<style>${BASE}${this.constructor.css || ""}${own}</style><ha-card>${html}</ha-card>`; }
      else {
        // The card's styles are parsed once per kind of card and shared by every copy; only a card's own color and css get a sheet of their own
        let sh = SHEETS.get(this.constructor);
        if (!sh) { sh = new CSSStyleSheet(); sh.replaceSync(BASE + (this.constructor.css || "")); SHEETS.set(this.constructor, sh); }
        if (!this._own) this._own = new CSSStyleSheet();
        if (this._ownCss !== own) { this._ownCss = own; try { this._own.replaceSync(own); } catch { this._own.replaceSync(""); } }
        const list = r.adoptedStyleSheets;
        if (list[0] !== sh || list[1] !== this._own) r.adoptedStyleSheets = [sh, this._own, ...list.filter((s) => s !== sh && s !== this._own)];
        r.innerHTML = `<ha-card>${html}</ha-card>`;
      }
      this.shadowRoot.querySelectorAll("ha-state-icon").forEach((el) => { el.hass = this._h; el.stateObj = this._s(el.dataset.e); });
      // Sliders keep --n, the number of whole dots that fit across them (the Dot style draws them as dots), so the lit part
      // always ends between two dots, never across one
      if (!this._ro) this._ro = new ResizeObserver((es) => { for (const e of es) e.target.style.setProperty("--n", Math.max(4, Math.round(e.target.clientWidth / DOT(e.target)))); });
      this._ro.disconnect();
      this.shadowRoot.querySelectorAll(".slider, .vol > .bar, input.vol").forEach((el) => this._ro.observe(el));
    }
    // A card that fails to draw shows what went wrong in its place, instead of staying blank (logged once per message)
    _safeHtml() {
      try { return this._html(); } catch (err) {
        const name = cardName(this.localName), msg = String(err?.message || err);
        if (this._oops !== msg) { this._oops = msg; console.error(`Halcyon: ${name} could not be drawn.`, err); }
        return `<div class="oops" role="alert"><b>${esc(name)} could not be drawn</b><span>${esc(msg)}</span>`
          + `<small>Check the card's settings. If they look right, run Halcyon.report() in the browser console and add it to an issue.</small></div>`;
      }
    }
    // The message for an entity the card was given that Home Assistant doesn't have
    _missing(id) { return `<div class="empty muted">${esc(id || "No entity")} is not in Home Assistant. Check the ID, or pick it in the card editor.</div>`; }
    _redraw() { this._sig = null; this._paint(); }
    _fire(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true })); }
    // Tapping opens the Halcyon pop-up; more_info: home-assistant in a card's config opens Home Assistant's own instead
    _more(id) { if (!id) return; if (this._c?.more_info === "home-assistant") this._fire("hass-more-info", { entityId: id, halcyon: true }); else popup(id); }
    _nav(path) { if (!path) return; history.pushState(null, "", path); this._fire("location-changed", { replace: false }); window.dispatchEvent(new CustomEvent("location-changed")); }
    _call(service, data) { const [d, s] = service.split("."); return this._h.callService(d, s, data); }
    _toggle(id) {
      const d = id.split(".")[0], s = this._s(id);
      if (["light", "switch", "fan", "input_boolean", "cover", "media_player", "humidifier", "siren", "automation", "valve"].includes(d)) return this._call(`${d}.toggle`, { entity_id: id });
      if (d === "lock") return this._call(s?.state === "locked" ? "lock.unlock" : "lock.lock", { entity_id: id });
      if (d === "scene" || d === "script") return this._call(`${d}.turn_on`, { entity_id: id });
      if (d === "button" || d === "input_button") return this._call(`${d}.press`, { entity_id: id });
      return this._more(id);
    }
    _isOn(s) { return !!s && ["on", "open", "opening", "unlocked", "playing", "heat", "cool", "heat_cool", "auto", "dry", "fan_only", "cleaning"].includes(s.state); }
    _click(ev) {
      const el = ev.composedPath().find((n) => n.dataset?.act);
      if (!el) return;
      const { act, e, path, svc, data } = el.dataset;
      if (act === "more") this._more(e);
      else if (act === "toggle") this._toggle(e);
      else if (act === "nav") this._nav(path);
      else if (act === "call") this._call(svc, { entity_id: e, ...(data ? JSON.parse(data) : {}) });
      else this._act?.(act, el);
    }
    _change() {}
    _icon(id, cls = "") { return `<ha-state-icon class="${cls}" data-e="${esc(id)}"></ha-state-icon>`; }
    _pick(domains, test = () => true) {
      const h = this._h;
      if (!h?.states) return [];
      const by = byDomain(h);
      return domains.flatMap((d) => by.get(d) || []).filter((id) => test(h.states[id]));
    }
  }
  const stub = (hass, domains, test = () => true) =>
    Object.values(hass?.states || {}).filter((s) => domains.includes(s.entity_id.split(".")[0]) && test(s)).map((s) => s.entity_id);
  const isTemp = (s) => s.attributes.device_class === "temperature";

  // ---------- Welcome: greeting, date or clock, a summary line, a few chips and what's playing, on a sky that follows the time of day (or your own picture)
  class WelcomeCard extends HalcyonCard {
    static getStubConfig(hass) {
      return { type: "custom:halcyon-welcome-card", weather: stub(hass, ["weather"])[0],
        entities: [stub(hass, ["sensor"], isTemp)[0], stub(hass, ["alarm_control_panel"])[0], stub(hass, ["lock"])[0]].filter(Boolean) };
    }
    static getConfigForm() {
      return { schema: [
        { name: "name", selector: { text: {} } },
        { name: "clock", selector: { boolean: {} } },
        { name: "weather", selector: { entity: { domain: "weather" } } },
        { name: "message", selector: { text: { multiline: true } } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "media", selector: { entity: { multiple: true, domain: "media_player" } } },
        { name: "media_title", selector: { text: {} } },
        { name: "image", selector: { text: {} } },
      ], computeLabel: (s) => ({ name: "Name (empty: your first name)", clock: "Show the time", weather: "Weather", message: "Message (empty: a summary of your home)",
        entities: "Chips", media: "Players for the panel on the right (optional)", media_title: "Panel title (empty: Now playing)", image: "Background picture (optional URL)" })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: 4, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return 5; }
    connectedCallback() { clearInterval(this._t); this._t = setInterval(() => this._paint(), 30 * 1000); }
    disconnectedCallback() { clearInterval(this._t); }
    _deps() { return [this._c.weather, ...ids(this._c.entities), ...ids(this._c.media), ...(this._c.message ? [] : this._pick(["light"]))]; }
    _extra() { const d = new Date(); return this._c.clock ? d.getHours() + ":" + d.getMinutes() : d.getHours() + "|" + d.getDate(); }
    _summary() {
      const w = this._s(this._c.weather), parts = [];
      if (w) parts.push(`It's ${fmt(num(w.attributes.temperature), 0)}° and ${(WX_TEXT[w.state] || w.state).toLowerCase()} outside.`);
      const lights = this._pick(["light"], (s) => s.state === "on").length;
      parts.push(lights ? `${lights} ${lights === 1 ? "light is" : "lights are"} on.` : "All the lights are off.");
      return parts.join(" ");
    }
    // up to three players that have something on, with their artwork
    _panel() {
      const list = ids(this._c.media).map((id) => this._s(id)).filter((s) => s && s.attributes.media_title && !["off", "unavailable", "unknown", "standby"].includes(s.state)).slice(0, 3);
      if (!list.length) return "";
      return `<div class="panel"><div class="ph"><ha-icon icon="mdi:play-circle-outline"></ha-icon>${esc(this._c.media_title || "Now playing")}</div>${list.map((s) => {
        const a = s.attributes, pic = a.entity_picture_local || a.entity_picture;
        const ep = [a.media_season != null ? `S${a.media_season}` : "", a.media_episode != null ? `E${a.media_episode}` : ""].filter(Boolean).join(" · ");
        const sub = ep || a.media_artist || a.media_series_title || a.media_album_name || a.app_name || "";
        return `<button class="pr" data-act="more" data-e="${esc(s.entity_id)}"><span class="pp">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="mdi:play"></ha-icon>`}</span>
          <span class="px"><b>${esc(a.media_title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}<small class="pa">${esc(s.state === "playing" ? "Playing" : this._state(s))} · ${esc(this._name(s.entity_id))}</small></span></button>`; }).join("")}</div>`;
    }
    _html() {
      const now = new Date(), h = now.getHours(), lang = this._h.locale?.language || navigator.language;
      const greet = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night";
      const name = this._c.name ?? (this._h.user?.name || "").split(" ")[0];
      const date = now.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
      // the time with AM/PM (where the language uses it) kept small on the same line
      const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).formatToParts(now)
        .map((x) => (x.type === "dayPeriod" ? `<small>${esc(x.value)}</small>` : esc(x.value))).join("");
      const title = `${greet}${name ? `, ${esc(name)}` : ""}`;
      const chips = (this._c.entities || []).map(item).filter((x) => x.entity).map((x) => `
        <button class="chip" data-act="more" data-e="${esc(x.entity)}">${this._icon(x.entity)}
          <span><b>${esc(this._state(this._s(x.entity)))}</b><small>${esc(this._name(x.entity, x.name))}</small></span></button>`).join("");
      const bg = this._c.image ? ` style="background-image:url('${esc(this._c.image)}'); background-size:cover; background-position:center"` : "";
      const panel = this._panel();
      return `<div class="wrap sky ${partOfDay(h)}${this._c.image ? " photo" : ""}${panel ? " has-panel" : ""}"><div class="bg"${bg}></div>
        <div class="row"><div class="top"><div class="date muted">${esc(date)}</div>
          ${this._c.clock ? `<h1 class="disp clock">${time}</h1><div class="greet disp">${title}</div>` : `<h1 class="disp">${title}</h1>`}
          <p>${esc(this._c.message || this._summary())}</p></div>${panel}</div>
        ${chips ? `<div class="chips">${chips}</div>` : ""}</div>`;
    }
  }
  WelcomeCard.css = SKY + `
    ha-card { container-type:inline-size; }
    @container (max-width:520px) { .bg::before { --orb-size:70px; right:-14px; top:-14px; } .night .bg::before, .bg.night::before { --orb-size:54px; } .panel { display:none; } }
    .photo .bg::before, .has-panel .bg::before { display:none; }
    .photo .bg::after { background:linear-gradient(90deg, rgba(13,16,22,.9) 0%, rgba(13,16,22,.65) 40%, rgba(13,16,22,.12) 100%), linear-gradient(0deg, rgba(13,16,22,.72) 0%, transparent 45%); }
    .wrap { position:relative; height:100%; min-height:220px; box-sizing:border-box; padding:calc(24px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:20px; }
    .row { display:flex; justify-content:space-between; align-items:flex-start; gap:24px; }
    .top { min-width:0; }
    .date { font-size:15px; }
    /* sizes follow the card's own width (cqi), so a narrow card on a wide screen still fits */
    h1 { margin:6px 0 10px; font-size:clamp(26px, 7.5cqi, 50px); line-height:1.05; font-weight:650; }
    h1.clock { font-size:clamp(40px, 15cqi, 84px); margin-bottom:0; font-variant-numeric:tabular-nums; white-space:nowrap; }
    h1.clock small { font-size:.32em; font-weight:600; margin-left:.25em; letter-spacing:0; }
    .greet { font-size:20px; font-weight:600; margin:2px 0 8px; }
    p { margin:0; font-size:16px; max-width:46ch; color:rgba(255,255,255,.9); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .panel { flex:none; width:min(290px, 40%); box-sizing:border-box; padding:12px; border-radius:calc(20px * var(--halcyon-round, 1));
      background:rgba(10,13,20,.42); border:1px solid rgba(255,255,255,.14); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
    .ph { display:flex; align-items:center; gap:6px; margin:0 2px 8px; font-size:12px; font-weight:600; color:rgba(255,255,255,.8); --mdc-icon-size:15px; }
    .pr { display:flex; align-items:center; gap:11px; width:100%; padding:5px; box-sizing:border-box; border-radius:calc(13px * var(--halcyon-round, 1)); color:#fff; }
    .pr:hover { background:rgba(255,255,255,.1); }
    .pp { flex:none; width:38px; height:56px; border-radius:calc(8px * var(--halcyon-round, 1)); overflow:hidden; background:rgba(255,255,255,.1); display:grid; place-items:center; --mdc-icon-size:18px; }
    .pp img { width:100%; height:100%; object-fit:cover; display:block; }
    .px { min-width:0; display:flex; flex-direction:column; gap:1px; }
    .px b { font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .px small { font-size:12px; color:rgba(255,255,255,.78); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .px .pa { font-size:11.5px; color:rgba(255,255,255,.55); }
    /* one row of chips: those that don't fit are left out whole instead of being cut in half */
    .chips { display:flex; flex-wrap:wrap; gap:12px; max-height:56px; overflow:hidden; }
    .chip { box-sizing:border-box; height:56px; display:flex; align-items:center; gap:12px; padding:10px 18px 10px 10px; border-radius:calc(20px * var(--halcyon-round, 1)); --mdc-icon-size:17px;
      border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }
    .chip:hover { background:rgba(255,255,255,.1); }
    .chip ha-state-icon { width:34px; height:34px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:rgba(255,255,255,.12); color:#fff; }
    .chip b { display:block; font-size:16px; font-weight:650; line-height:1.2; } .chip small { display:block; font-size:13px; line-height:1.2; color:rgba(255,255,255,.78); }
  `;

  // ---------- Weather: the sky of the current condition, the temperature and the next five days, or a compact line
  class WeatherCard extends HalcyonCard {
    static options = ["videos"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-weather-card", entity: stub(hass, ["weather"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "weather" } } }, { name: "name", selector: { text: {} } },
        { name: "forecast", selector: { boolean: {} } }, { name: "video", selector: { boolean: {} } }, { name: "image", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Weather", name: "Name", forecast: "Show the next five days (off: one compact line)",
          video: "Weather video behind the card (off: a drawn sky)", image: "Background picture (optional URL, replaces the video)" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a weather entity"); }
    getGridOptions() { return { columns: 12, rows: 4, min_columns: 6, min_rows: 2 }; }
    getCardSize() { return 5; }
    connectedCallback() { this._sub(); this._vid?.play().catch(() => {}); }
    disconnectedCallback() { this._unsub?.then((u) => u()).catch(() => {}); this._unsub = null; }
    set hass(h) { super.hass = h; if (!this._unsub && this.isConnected) this._sub(); }
    // The card is redrawn when the weather changes. The video element is kept and moved into the new card in the
    // same step, so it plays on without restarting; a new one is made only when the clip itself changes.
    _paint() {
      super._paint();
      const bg = this.shadowRoot.querySelector(".bg[data-clip]");
      if (!bg) return;
      let v = this._vid;
      if (!v || v.dataset.src !== bg.dataset.clip) {
        v = document.createElement("video");
        v.muted = v.loop = v.autoplay = v.playsInline = v.disablePictureInPicture = true;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("disableremoteplayback", ""); v.setAttribute("aria-hidden", "true");
        v.preload = "auto"; v.dataset.src = v.src = bg.dataset.clip;
        this._vid = v;
      }
      if (v.parentNode !== bg) bg.prepend(v);
      if (v.paused) v.play().catch(() => {});
    }
    _sub() {
      if (!this._h || !this._c?.entity || this._unsub) return;
      this._unsub = this._h.connection.subscribeMessage((m) => { this._fc = m.forecast; this._redraw(); },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: this._c.entity });
      this._unsub.catch(() => { this._unsub = null; });
    }
    _deps() { return [this._c.entity]; }
    _extra() { return new Date().getHours(); }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const a = s.attributes, h = new Date().getHours(), lang = this._h.locale?.language || navigator.language, compact = this._c.forecast === false;
      let sky = WX_SKY[s.state] || "cloud";
      if (sky === "day") sky = partOfDay(h) === "night" ? "night" : partOfDay(h);
      const today = this._fc?.[0];
      const facts = [today ? `H ${fmt(num(today.temperature), 0)}° · L ${fmt(num(today.templow), 0)}°` : "",
        !compact && a.humidity != null ? `Humidity ${fmt(num(a.humidity), 0)}%` : "",
        a.wind_speed != null ? `Wind ${fmt(num(a.wind_speed), 0)} ${esc(a.wind_speed_unit || "")}` : ""].filter(Boolean).join(" · ");
      const clip = !this._c.image && this._c.video !== false ? wxClip(s.state, partOfDay(h) === "night") : "", own = this._c.videos?.[clip];
      const bg = this._c.image ? ` style="background-image:url('${esc(this._c.image)}'); background-size:cover; background-position:center"`
        : clip ? ` data-clip="${esc(own || CLIPS + "wx-" + clip + ".mp4")}"${own ? "" : ` style="background-image:url('${CLIPS}wx-${clip}.jpg')"`}` : "";
      const icon = `<ha-icon class="big ${["sunny", "partlycloudy"].includes(s.state) && sky !== "night" ? "sun" : ""}" icon="${WX_ICON[s.state] || "mdi:weather-cloudy"}"></ha-icon>`;
      const cls = `wrap sky ${sky}${this._c.image ? " photo" : clip ? " film" : ""}`, name = esc(this._c.name || a.friendly_name), cond = esc(WX_TEXT[s.state] || s.state);
      if (compact) return `<div class="${cls} compact" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div><div class="muted">${name} · ${cond}</div><div class="t disp">${fmt(num(a.temperature), 0)}°</div><div class="muted small">${facts}</div></div>${icon}</div>`;
      const days = (this._fc || []).slice(0, 5).map((f) => `<div class="d"><small>${esc(new Date(f.datetime).toLocaleDateString(lang, { weekday: "short" }))}</small>
          <ha-icon icon="${WX_ICON[f.condition] || "mdi:weather-cloudy"}"></ha-icon><b>${fmt(num(f.temperature), 0)}°</b><small>${fmt(num(f.templow), 0)}°</small></div>`).join("");
      return `<div class="${cls}" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div class="now"><div><div class="muted">${name}</div>
          <div class="t disp">${fmt(num(a.temperature), 0)}°</div><div class="c">${cond}</div>
          <div class="muted small">${facts}</div></div>${icon}</div>
        ${days ? `<div class="days glass">${days}</div>` : ""}</div>`;
    }
  }
  WeatherCard.css = SKY + `
    .bg::before { display:none; }
    .photo .bg::after, .film .bg::after { background:linear-gradient(90deg, rgba(13,16,22,.78) 0%, rgba(13,16,22,.35) 60%, rgba(13,16,22,.15) 100%), linear-gradient(0deg, rgba(13,16,22,.5), transparent 60%); }
    .film .bg { background-color:#1a2130; background-size:cover; background-position:center; }
    .bg video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
    .film.storm .bg::before { display:block; inset:0; width:auto; height:auto; border-radius:0; filter:none; box-shadow:none; z-index:1;
      background:radial-gradient(80% 90% at 65% 10%, rgba(215,225,255,.85), rgba(170,185,255,.2) 60%, transparent); opacity:0; animation:halcyon-bolt 9s linear infinite; }
    @keyframes halcyon-bolt { 0%, 84%, 100% { opacity:0; } 85% { opacity:.9; } 86% { opacity:.15; } 87.5% { opacity:.7; } 90% { opacity:0; } }
    @media (prefers-reduced-motion: reduce) { .bg video { display:none; } .film.storm .bg::before { animation:none; } }
    .wrap { position:relative; height:100%; min-height:140px; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:16px; cursor:pointer; }
    .wrap > div:not(.bg) { text-shadow:0 1px 12px rgba(0,0,0,.35); }
    .now { display:flex; justify-content:space-between; gap:12px; }
    .t { font-size:clamp(48px, 6vw, 68px); font-weight:600; line-height:1; margin:6px 0 4px; }
    .c { font-size:18px; font-weight:600; margin-bottom:4px; }
    .small { font-size:13px; }
    .big { --mdc-icon-size:64px; flex:none; filter:drop-shadow(0 6px 18px rgba(0,0,0,.25)); }
    .big.sun { color:#ffc46b; }
    .compact { flex-direction:row; align-items:center; }
    .compact .t { font-size:44px; font-weight:650; margin:4px 0; }
    .days { display:grid; grid-template-columns:repeat(5, 1fr); gap:4px; padding:10px 6px; border-radius:calc(18px * var(--halcyon-round, 1)); }
    .d { display:flex; flex-direction:column; align-items:center; gap:4px; --mdc-icon-size:24px; }
    .d small { font-size:12px; color:rgba(255,255,255,.78); } .d b { font-size:15px; }
  `;

  // ---------- Room: temperature and humidity, and a toggle for each device
  // On: the whole tile takes the theme's highlight; running devices get their own colour (Room and Devices cards)
  const TILE_ON = `
    .tog { transition:background .25s, color .25s; }
    .tog.on { background:var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, #111); box-shadow:var(--halcyon-on-shadow, none); }
    .tog.on .bubble { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }
    .tog.on ha-state-icon { color:inherit; }
    .tog.on .muted { color:inherit; opacity:.72; }
    .tog.on.k-climate { background:linear-gradient(160deg, #238690 0%, #1b7f9e 100%); color:#fff; }
    .tog.on.k-fan, .tog.on.k-humidifier { background:linear-gradient(160deg, #2d8960 0%, #1f8f63 100%); color:#fff; }
    .tog.on.k-vacuum, .tog.on.k-lawn_mower, .tog.on.k-valve { background:linear-gradient(160deg, #447cc0 0%, #2f5fd0 100%); color:#fff; }
    .tog.on.k-media_player { background:linear-gradient(160deg, #be5974 0%, #c0365e 100%); color:#fff; }
    .tog.on.k-lock, .tog.on.k-binary_sensor { background:linear-gradient(160deg, #bd6039 0%, #c44d28 100%); color:#fff; }
    .tog.on.k-cover { background:color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 26%, var(--halcyon-surface-2, rgba(127,127,127,.12))); color:inherit; }
  `;

  class RoomCard extends HalcyonCard {
    static getStubConfig(hass) {
      return { type: "custom:halcyon-room-card", name: "Living room", icon: "mdi:sofa-outline", temperature: stub(hass, ["sensor"], isTemp)[0],
        entities: stub(hass, ["light", "switch", "fan"]).slice(0, 4) };
    }
    static getConfigForm() {
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { type: "grid", name: "", schema: [{ name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          { name: "humidity", selector: { entity: { domain: "sensor", device_class: "humidity" } } }] },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "navigation_path", selector: { text: {} } },
      ], computeLabel: (s) => ({ name: "Name", icon: "Icon", temperature: "Temperature", humidity: "Humidity", entities: "Devices",
        navigation_path: "Open this page when the name is tapped (optional)" })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: "auto", min_columns: 6 }; }
    _deps() { return [this._c.temperature, this._c.humidity, ...ids(this._c.entities)]; }
    _html() {
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const on = list.filter((x) => this._isOn(this._s(x.entity))).length;
      const t = this._s(this._c.temperature), hu = this._s(this._c.humidity);
      const sub = [t ? `${fmt(num(t.state), 1)}°` : "", hu ? `${fmt(num(hu.state), 0)}%` : ""].filter(Boolean).join(" · ");
      const head = this._c.navigation_path ? `data-act="nav" data-path="${esc(this._c.navigation_path)}"` : this._c.temperature ? `data-act="more" data-e="${esc(this._c.temperature)}"` : "";
      const tiles = list.map((x) => { const s = this._s(x.entity); return `
        <div class="tog k-${esc(x.entity.split(".")[0])} ${this._isOn(s) ? "on" : ""}" title="${esc(this._name(x.entity, x.name))}">
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="On or off">${this._icon(x.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name, this._c.name))}</b><small class="muted">${esc(this._state(s))}</small></button></div>`; }).join("");
      return `<div class="wrap ${on ? "lit" : ""}">
        <button class="head" ${head}><span class="bubble ${on ? "on" : ""}"><ha-icon icon="${esc(this._c.icon || "mdi:sofa-outline")}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(this._c.name || "Room")}</b><small class="muted">${sub || "&nbsp;"}</small></span>
          <span class="count muted">${list.length ? (on ? `${on} on` : "All off") : ""}</span></button>
        <div class="grid">${tiles}</div></div>`;
    }
  }
  RoomCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:14px; }
    .wrap.lit { background:radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--halcyon-on, var(--state-active-color, #ffc107)) 16%, transparent), transparent 60%); }
    .head { display:flex; align-items:center; gap:12px; width:100%; }
    .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
    .tx b { font-size:17px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tx small { font-size:13px; }
    .count { font-size:13px; flex:none; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:8px; }
    .tog { display:flex; align-items:center; gap:10px; padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); min-width:0; }
    .tog .bubble { width:40px; height:40px; --mdc-icon-size:18px; background:var(--halcyon-surface, rgba(127,127,127,.14)); }
    .tog .tx b { font-size:14px; font-weight:600; } .tog .tx small { font-size:12px; }
    ${TILE_ON}
    .tog:active { transform:scale(.98); }
    .tog .tx { text-align:left; }
  `;

  // ---------- Climate: a dial with the target, the room temperature, +/- and the modes (an arc, or a ring of ticks)
  class ClimateCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-climate-card", entity: stub(hass, ["climate"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "climate" } } }, { name: "name", selector: { text: {} } },
        { name: "dial", selector: { select: { mode: "dropdown", options: [{ value: "arc", label: "Arc with a knob" }, { value: "ticks", label: "Ring of ticks, room temperature in the middle" }] } } }],
        computeLabel: (s) => ({ entity: "Thermostat or air conditioner", name: "Name", dial: "Dial" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a climate entity"); }
    getGridOptions() { return { columns: 6, rows: 5, min_columns: 6, min_rows: 4 }; }
    getCardSize() { return 6; }
    _deps() { return [this._c.entity]; }
    _act(act, el) {
      const s = this._s(this._c.entity); if (!s) return;
      const a = s.attributes, step = num(a.target_temp_step, this._h.config.unit_system.temperature === "°F" ? 1 : 0.5), d = act === "up" ? step : act === "down" ? -step : 0;
      if (act === "mode") return this._call("climate.set_hvac_mode", { entity_id: this._c.entity, hvac_mode: el.dataset.mode });
      if (!d) return;
      if (a.temperature != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, temperature: num(a.temperature) + d });
      if (a.target_temp_low != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, target_temp_low: num(a.target_temp_low) + d, target_temp_high: num(a.target_temp_high) + d });
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      if (this._c.dial === "ticks") return this._ticks(s);
      const a = s.attributes, lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), dual = a.temperature == null && a.target_temp_low != null;
      const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN;
      const act = a.hvac_action || s.state, mode = s.state;
      const tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : mode === "off" ? "off" : "idle";
      // 270° arc: 0 at the bottom left, 1 at the bottom right
      const R = 80, C = 2 * Math.PI * R, arc = C * 0.75;
      const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
      const pos = (v) => { const ang = (135 + 270 * f(v)) * Math.PI / 180; return [100 + R * Math.cos(ang), 100 + R * Math.sin(ang)]; };
      const from = dual ? f(target) : 0, to = dual ? f(target2) : f(target);
      // an arc from t0 to t1 (0 to 1 along the 270°), drawn clockwise
      const at = (t) => { const g = (135 + 270 * t) * Math.PI / 180; return `${(100 + R * Math.cos(g)).toFixed(2)} ${(100 + R * Math.sin(g)).toFixed(2)}`; };
      const seg = (t0, t1) => `M ${at(t0)} A ${R} ${R} 0 ${(t1 - t0) * 270 > 180 ? 1 : 0} 1 ${at(t1)}`;
      const dot = (v) => Number.isFinite(v) ? (([x, y]) => `<circle class="knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>`)(pos(v)) : "";
      const cur = num(a.current_temperature);
      const modes = (a.hvac_modes || []).slice(0, 5).map((m) => `<button class="mode ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}" title="${esc(MODE[m] || m)}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon></button>`).join("");
      return `<div class="wrap ${tone}">
        <button class="name" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(ACT[a.hvac_action] || MODE[mode] || mode)}</small></button>
        <div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true" style="--g:${(arc / 30).toFixed(3)};--o:${((from * arc) % (arc / 30)).toFixed(3)}">
            <path class="track" d="${seg(0, 1)}"/>
            ${mode === "off" ? "" : `${to > from ? `<path class="val" d="${seg(from, to)}"/>` : ""}${dot(target)}${dot(target2)}`}
          </svg>
          <div class="mid"><div class="tgt disp ${dual && mode !== "off" ? "dual" : ""}">${mode === "off" ? "Off" : dual ? `${fmt(target, Number.isInteger(target) ? 0 : 1)}–${fmt(target2, Number.isInteger(target2) ? 0 : 1)}<span>°</span>` : `${fmt(target, 1)}<span>°</span>`}</div>
            <div class="muted"><ha-icon icon="mdi:home-thermometer-outline"></ha-icon> ${fmt(cur, 1)}°</div></div>
          <button class="pm minus" data-act="down" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>
          <button class="pm plus" data-act="up" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button></div>
        <div class="modes">${modes}</div></div>`;
    }
    // A ring of ticks lit up to the target, a dot at the room temperature, and labelled mode buttons
    _ticks(s) {
      const a = s.attributes, lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), mode = s.state, off = mode === "off";
      const dual = a.temperature == null && a.target_temp_low != null;
      const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN, cur = num(a.current_temperature);
      const act = a.hvac_action || mode, tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : off ? "off" : "idle";
      const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
      const at = (t, r) => { const g = (135 + 270 * t) * Math.PI / 180; return [120 + r * Math.cos(g), 120 + r * Math.sin(g)]; };
      const N = 54, a0 = dual ? f(target) : 0, a1 = dual ? f(target2) : f(target);
      let ticks = "";
      for (let i = 0; i < N; i++) { const t = i / (N - 1), [x1, y1] = at(t, 98), [x2, y2] = at(t, 112);
        ticks += `<line class="${!off && t >= a0 - 1e-6 && t <= a1 + 1e-6 ? "lit" : ""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
      const [cx, cy] = at(f(cur), 105);
      const area = (() => { const e = this._h.entities?.[this._c.entity], dv = this._h.devices?.[e?.device_id], id = e?.area_id || dv?.area_id; return this._h.areas?.[id]?.name || ""; })();
      const order = ["heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
      const list = [...order.filter((m) => (a.hvac_modes || []).includes(m)).slice(0, 3), ...((a.hvac_modes || []).includes("off") ? ["off"] : [])];
      const set = !Number.isFinite(target) ? "" : dual ? `Set to ${fmt(target, 1)}–${fmt(target2, 1)}°` : `Set to ${fmt(target, 1)}°`;
      return `<div class="tk ${tone}${off ? " is-off" : ""}">
        <button class="hd" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><span class="muted">${esc(area)}</span></button>
        <div class="td"><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="face" cx="120" cy="120" r="86"/>${ticks}${Number.isFinite(cur) ? `<circle class="cur" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6"/>` : ""}</svg>
          <div class="tt"><small>${esc(MODE[mode] || mode)} · Inside</small><b class="disp">${fmt(cur, 1)}°</b><span>${esc(set)}</span></div></div>
        ${off ? "" : `<div class="pm2"><button data-act="down" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button><button data-act="up" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button></div>`}
        <div class="hv" style="--n:${list.length || 1}">${list.map((m) => `<button class="m-${esc(m)} ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon>${esc(MODE[m] || m)}</button>`).join("")}</div></div>`;
    }
  }
  const ACT = { heating: "Heating", cooling: "Cooling", idle: "Idle", off: "Off", drying: "Drying", fan: "Fan", preheating: "Preheating", defrosting: "Defrosting" };
  const MODE = { off: "Off", heat: "Heat", cool: "Cool", heat_cool: "Heat/Cool", auto: "Auto", dry: "Dry", fan_only: "Fan" };
  const MI = { off: "mdi:power", heat: "mdi:fire", cool: "mdi:snowflake", heat_cool: "mdi:sun-snowflake-variant", auto: "mdi:thermostat-auto", dry: "mdi:water-percent", fan_only: "mdi:fan" };
  ClimateCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:6px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .heat { --tone:var(--state-climate-heat-color, #ff8a3d); } .cool { --tone:var(--state-climate-cool-color, #4aa3ff); } .off { --tone:var(--halcyon-muted, #888); }
    .name { display:flex; flex-direction:column; } .name b { font-size:17px; font-weight:650; } .name small { font-size:13px; }
    .dial { position:relative; flex:1; min-height:170px; display:grid; place-items:center; }
    .dial svg { width:min(100%, 230px); height:auto; max-height:100%; }
    .track, .val { fill:none; stroke-width:14; stroke-linecap:round; }
    .track { stroke:color-mix(in srgb, currentColor 13%, transparent); }
    .val { stroke:var(--tone); }
    .knob { fill:#fff; stroke:var(--tone); stroke-width:5; }
    .mid { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; pointer-events:none; }
    .tgt { font-size:44px; font-weight:600; line-height:1; font-variant-numeric:tabular-nums; white-space:nowrap; } .tgt span { font-size:24px; vertical-align:top; }
    .tgt.dual { font-size:30px; letter-spacing:-.02em; } .tgt.dual span { font-size:18px; }
    .mid .muted { font-size:14px; display:flex; align-items:center; gap:4px; --mdc-icon-size:16px; }
    .pm { position:absolute; bottom:4px; width:42px; height:42px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .minus { left:calc(50% - 74px); } .plus { right:calc(50% - 74px); }
    .modes { display:flex; justify-content:center; gap:8px; }
    .mode { width:44px; height:40px; border-radius:calc(12px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:19px; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .mode.on { background:var(--tone); color:#fff; }
    .tk { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:10px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .tk.heat { --tone:#ff9a52; } .tk.cool { --tone:#6cb6ff; }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; width:100%; }
    .hd b { font-size:19px; font-weight:650; } .hd span { font-size:14px; }
    .td { position:relative; flex:1; min-height:0; display:grid; place-items:center; }
    .td svg { height:100%; width:100%; max-height:260px; }
    .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 45%, transparent); stroke-width:3.2; stroke-linecap:round; }
    .td line.lit { stroke:var(--tone); }
    .is-off .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 28%, transparent); }
    .td .face { fill:var(--halcyon-surface-2, rgba(127,127,127,.08)); stroke:color-mix(in srgb, currentColor 6%, transparent); }
    .td .cur { fill:var(--halcyon-text, var(--primary-text-color)); stroke:var(--ha-card-background, var(--card-background-color, #1c1c1c)); stroke-width:3; }
    .tt { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; }
    .tt small { text-transform:uppercase; letter-spacing:.12em; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt b { font-size:46px; font-weight:700; letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
    .tt span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .is-off .tt b { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pm2 { display:flex; justify-content:center; gap:16px; }
    .pm2 button { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; border:1px solid color-mix(in srgb, currentColor 14%, transparent); --mdc-icon-size:20px; }
    .hv { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:8px; margin-top:auto; container-type:inline-size; }
    .hv button { height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-weight:600; font-size:14px;
      display:flex; align-items:center; justify-content:center; gap:6px; --mdc-icon-size:17px; min-width:0; padding:0 6px; white-space:nowrap; }
    @container (max-width: 340px) { .hv button ha-icon { display:none; } }
    .hv button ha-icon { opacity:.75; } .hv button.on ha-icon { opacity:1; }
    .hv button.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .hv .m-heat.on { background:#ff9a52; color:#24140a; } .hv .m-cool.on { background:#6cb6ff; color:#0a1624; }
  `;

  // ---------- Media: artwork, title, progress and controls
  class MediaCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-media-card", entity: stub(hass, ["media_player"], (s) => s.state === "playing")[0] || stub(hass, ["media_player"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "media_player" } } }, { name: "name", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Player", name: "Name" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a media player"); }
    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }
    _deps() { return [this._c.entity]; }
    _change(ev) { if (ev.target.classList.contains("vol")) this._call("media_player.volume_set", { entity_id: this._c.entity, volume_level: ev.target.value / 100 }); }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const a = s.attributes, off = ["off", "unavailable", "standby"].includes(s.state), playing = s.state === "playing";
      const pic = a.entity_picture_local || a.entity_picture;
      const title = a.media_title || (off ? "Off" : "Nothing playing"), sub = a.media_artist || a.media_album_name || a.app_name || a.media_series_title || "";
      const dur = num(a.media_duration), pos = num(a.media_position);
      const pct = dur > 0 && Number.isFinite(pos) ? Math.min(100, pos / dur * 100) : 0;
      const b = (svc, icon, label, cls = "") => `<button class="ctl ${cls}" data-act="call" data-svc="media_player.${svc}" data-e="${esc(this._c.entity)}" aria-label="${label}"><ha-icon icon="${icon}"></ha-icon></button>`;
      return `<div class="wrap ${pic ? "art" : ""}">${pic ? `<div class="blur" style="background-image:url('${esc(pic)}')"></div>` : ""}
        <button class="cover" data-act="more" data-e="${esc(this._c.entity)}">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="mdi:music-note-outline"></ha-icon>`}</button>
        <div class="info"><button class="who muted" data-act="more" data-e="${esc(this._c.entity)}">${this._icon(this._c.entity)} ${esc(this._name(this._c.entity, this._c.name))}</button>
          <div class="title disp">${esc(title)}</div><div class="sub muted">${esc(sub)}</div>
          ${pct ? `<div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>` : ""}
          <div class="row">${off ? b("turn_on", "mdi:power", "Turn on") : `${b("media_previous_track", "mdi:skip-previous", "Previous")}${b("media_play_pause", playing ? "mdi:pause" : "mdi:play", playing ? "Pause" : "Play", "main")}${b("media_next_track", "mdi:skip-next", "Next")}
            ${a.volume_level != null ? `<input class="vol" type="range" min="0" max="100" value="${Math.round(num(a.volume_level) * 100)}" style="--p:${Math.round(num(a.volume_level) * 100)}%" aria-label="Volume">` : ""}`}</div></div></div>`;
    }
  }
  MediaCard.css = `
    .wrap { position:relative; height:100%; box-sizing:border-box; padding:16px; display:flex; gap:18px; align-items:center; }
    .blur { position:absolute; inset:-30px; z-index:-1; background-size:cover; background-position:center; filter:blur(36px) saturate(1.4); opacity:.55; }
    .art { color:#fff; } .art::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg, rgba(0,0,0,.55), rgba(0,0,0,.25)); }
    .art .muted { color:rgba(255,255,255,.75); }
    .cover { flex:none; width:clamp(96px, 30%, 150px); aspect-ratio:1; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center;
      background:var(--halcyon-surface-2, rgba(127,127,127,.15)); box-shadow:0 12px 30px rgba(0,0,0,.3); --mdc-icon-size:40px; }
    .cover img { width:100%; height:100%; object-fit:cover; display:block; }
    .info { min-width:0; flex:1; display:flex; flex-direction:column; gap:4px; }
    .who { display:flex; align-items:center; gap:6px; font-size:13px; --mdc-icon-size:16px; }
    .title { font-size:20px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sub { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .bar { height:4px; border-radius:2px; background:rgba(127,127,127,.3); margin:8px 0 2px; overflow:hidden; } .bar i { display:block; height:100%; background:currentColor; border-radius:2px; }
    .row { display:flex; align-items:center; gap:6px; margin-top:6px; }
    .ctl { flex:none; width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:22px; }
    .ctl:hover { background:rgba(127,127,127,.15); }
    .ctl.main { width:48px; height:48px; background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:26px; }
    .art .ctl.main { background:#fff; color:#111; }
    /* the slider shrinks first and is left out when there's no room for it */
    .row { min-width:0; container-type:inline-size; } .vol { min-width:0; }
    @container (max-width:190px) { .vol { display:none; } }
    .vol { flex:1; max-width:160px; height:36px; margin-left:8px; accent-color:currentColor; cursor:pointer; }
  `;

  const MODE_ICONS = [[/home|welcome|arriv/i, "mdi:home-heart"], [/movie|cinema|tv|film/i, "mdi:movie-open-outline"], [/night|sleep|bed/i, "mdi:weather-night"],
    [/away|leav|out/i, "mdi:door-open"], [/morning|wake/i, "mdi:weather-sunset-up"], [/dinner|eat|cook/i, "mdi:silverware-fork-knife"], [/relax|chill|read/i, "mdi:sofa-outline"],
    [/party/i, "mdi:party-popper"], [/work|focus/i, "mdi:laptop"], [/clean/i, "mdi:broom"], [/off|all off/i, "mdi:power"]];
  // ---------- Modes: big buttons for scenes, scripts and switches, or for each option of a dropdown helper
  class ModesCard extends HalcyonCard {
    static getStubConfig(hass) {
      const sel = stub(hass, ["input_select", "select"], (s) => /mode/i.test(s.entity_id))[0];
      return sel ? { type: "custom:halcyon-modes-card", title: "Modes", entity: sel, columns: 2 } : { type: "custom:halcyon-modes-card", entities: stub(hass, ["scene", "script"]).slice(0, 4) };
    }
    static getConfigForm() {
      return { schema: [{ name: "title", selector: { text: {} } },
        { name: "entities", selector: { entity: { multiple: true, domain: ["scene", "script", "input_boolean", "switch", "automation", "button", "input_button"] } } },
        { name: "entity", selector: { entity: { domain: ["input_select", "select"] } } },
        { name: "subtitles", selector: { text: { multiline: true } } },
        { name: "columns", selector: { number: { min: 1, max: 6, mode: "slider" } } }],
        computeLabel: (s) => ({ title: "Title (optional)", entities: "Scenes, scripts or switches", entity: "Or a dropdown helper: one button for each option, the current one lit",
          subtitles: "A line under each button (optional, one line per button)", columns: "Buttons per row (empty: all in one row)" })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: 2, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity, ...ids(this._c.entities)]; }
    _act(act, el) { if (act === "opt") this._call(`${this._c.entity.split(".")[0]}.select_option`, { entity_id: this._c.entity, option: el.dataset.o }); }
    _html() {
      const subs = String(this._c.subtitles || "").split("\n").map((x) => x.trim());
      const guess = (n) => MODE_ICONS.find(([k]) => k.test(n))?.[1];
      const btn = (on, attrs, icon, name, sub) => `<button class="m ${on ? "on" : ""}" ${attrs}><span class="bubble">${icon}</span><span class="mt"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
      const sel = this._s(this._c.entity);
      const buttons = sel
        ? (sel.attributes.options || []).map((o, i) => btn(sel.state === o, `data-act="opt" data-o="${esc(o)}"`, `<ha-icon icon="${esc(guess(o) || "mdi:circle-medium")}"></ha-icon>`, o, subs[i]))
        : (this._c.entities || []).map(item).filter((x) => x.entity).map((x, i) => {
          const s = this._s(x.entity), on = ["switch", "input_boolean", "automation"].includes(x.entity.split(".")[0]) && s?.state === "on";
          const ic = x.icon || s?.attributes.icon || guess(this._name(x.entity, x.name));
          return btn(on, `data-act="toggle" data-e="${esc(x.entity)}"`, ic ? `<ha-icon icon="${esc(ic)}"></ha-icon>` : this._icon(x.entity), this._name(x.entity, x.name), x.secondary ?? subs[i]); });
      if (!buttons.length) return `<div class="empty muted">Add some scenes or scripts, or pick a dropdown helper</div>`;
      const n = Math.max(1, Math.min(6, num(this._c.columns) || 2)), cols = this._c.columns ? ` cols c${n}" style="--cols:${n}` : "";
      return `${this._c.title ? `<div class="h disp">${esc(this._c.title)}</div>` : ""}<div class="row${cols}">${buttons.join("")}</div>`;
    }
  }
  ModesCard.css = `
    ha-card { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; container-type:inline-size; }
    .h { font-size:18px; font-weight:650; padding:0 2px; }
    /* many buttons in a narrow card: icon over a one-line name, so nothing spills out of its button */
    @container (max-width:380px) { .row.cols.c3 .m, .row.cols.c4 .m, .row.cols.c5 .m, .row.cols.c6 .m { flex-direction:column; justify-content:center; text-align:center; gap:4px; padding:8px 6px; } }
    @container (max-width:560px) { .row.cols.c4 .m, .row.cols.c5 .m, .row.cols.c6 .m { flex-direction:column; justify-content:center; text-align:center; gap:4px; padding:8px 6px; } }
    @container (max-width:380px) { .row.cols.c3 .m .mt { align-items:center; max-width:100%; } }
    @container (max-width:560px) { .row.cols.c4 .m .mt, .row.cols.c5 .m .mt, .row.cols.c6 .m .mt { align-items:center; max-width:100%; } }
    .row.cols .m .mt b { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
    @container (max-width:560px) { .row.cols.c4 .m .mt small, .row.cols.c5 .m .mt small, .row.cols.c6 .m .mt small { display:none; } }
    .row { flex:1; display:grid; grid-auto-flow:column; grid-auto-columns:minmax(120px, 1fr); gap:10px; overflow-x:auto; scrollbar-width:none; }
    .m { display:flex; flex-direction:column; justify-content:space-between; gap:12px; padding:12px; border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); min-height:84px; min-width:0; }
    .row.cols { grid-auto-flow:row; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:minmax(48px, 1fr); overflow:visible; }
    .row.cols .m { flex-direction:row; align-items:center; justify-content:flex-start; gap:12px; min-height:48px; padding:10px 16px; }
    .row.cols .bubble { width:auto; height:auto; background:none; color:inherit; }
    .mt { display:flex; flex-direction:column; min-width:0; line-height:1.25; }
    .mt b { font-size:15px; font-weight:600; }
    .mt small { font-size:12.5px; font-weight:500; color:var(--halcyon-muted, var(--secondary-text-color)); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .m.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); box-shadow:var(--halcyon-on-shadow, none); } .m.on .bubble { background:rgba(255,255,255,.22); color:inherit; }
    .row.cols .m.on .bubble { background:none; }
    .m.on .mt small { color:inherit; opacity:.85; }
    .m:active { transform:scale(.98); }
  `;

  // ---------- Energy: today or this week, a bar for each day or hour, the cost, and which devices used it (Home Assistant's long-term statistics)
  const E_COLORS = ["var(--halcyon-accent, var(--primary-color))", "#3ec46d", "#f5a524", "#e5484d", "#4aa3ff", "#b27cff"];
  class EnergyCard extends HalcyonCard {
    static options = ["statistic"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-energy-card", entity: stub(hass, ["sensor"], (s) => s.attributes.device_class === "energy")[0], power: stub(hass, ["sensor"], (s) => s.attributes.device_class === "power")[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "sensor", device_class: "energy" } } },
        { name: "power", selector: { entity: { domain: "sensor", device_class: "power" } } }, { name: "name", selector: { text: {} } },
        { name: "devices", selector: { entity: { multiple: true, domain: "sensor", device_class: "energy" } } },
        { name: "price", selector: { number: { min: 0, max: 10, step: 0.001, mode: "box" } } }],
        computeLabel: (s) => ({ entity: "Energy meter (kWh)", power: "Power now (optional)", name: "Name", devices: "Devices to list underneath (their own energy sensors, optional)",
          price: "Price per kWh (optional, shows what it cost)" })[s.name] };
    }
    _check(c) { if (!c.entity && !c.statistic) throw new Error("Pick an energy sensor"); }
    getGridOptions() { return { columns: 6, rows: 6, min_columns: 6, min_rows: 4 }; }
    getCardSize() { return 7; }
    _deps() { return [this._c.entity, this._c.power, ...ids(this._c.devices)]; }
    _extra() { return `${this._range || "week"}|${this._st?.at || 0}`; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 10 * 60 * 1000) { this._at = t; this._load(); } }
    _act(act, el) { if (act === "range") { this._range = el.dataset.r; this._redraw(); } }
    async _load() {
      const main = this._c?.statistic || this._c?.entity; if (!main || !this._h) return;
      const list = [main, ...ids(this._c.devices)], d0 = new Date(); d0.setHours(0, 0, 0, 0);
      // the month so far, and at least the last week
      const from = new Date(d0); from.setDate(1); if (d0 - from < 7 * 864e5) from.setTime(d0.getTime() - 7 * 864e5);
      const q = (start, period) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), statistic_ids: list, period, types: ["change"], units: { energy: "kWh" } });
      try { const [day, hour] = await Promise.all([q(from, "day"), q(d0, "hour")]); this._st = { day, hour, at: Date.now() }; } catch { this._st = { day: {}, hour: {}, at: Date.now() }; }
      this._paint();
    }
    _sum(rows, from, to = Infinity) { return (rows || []).filter((r) => { const t = new Date(r.start).getTime(); return t >= from && t < to; }).reduce((a, r) => a + Math.max(0, num(r.change, 0)), 0); }
    _html() {
      const lang = this._h.locale?.language || navigator.language, range = this._range || "week", st = this._st, main = this._c.statistic || this._c.entity;
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const mon = new Date(d0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
      const month = new Date(d0); month.setDate(1);
      const since = range === "day" ? d0.getTime() : mon.getTime();
      const rows = st?.day?.[main] || [];
      const total = range === "day" ? this._sum(st?.hour?.[main], since) : this._sum(rows, since);
      let bars;
      if (range === "day") {
        const hr = st?.hour?.[main] || [], now = new Date().getHours(), vals = Array.from({ length: 24 }, (_, i) => { const r = hr.find((x) => new Date(x.start).getHours() === i); return r ? Math.max(0, num(r.change, 0)) : null; });
        const max = Math.max(0.001, ...vals.map((v) => v || 0));
        bars = `<div class="bars day">${vals.map((v, i) => `<div class="bar ${i === now ? "now" : ""} ${v == null ? "none" : ""}"><i style="--h:${v == null ? 0 : Math.max(3, v / max * 100).toFixed(1)}%"></i><span>${i % 6 === 0 ? i : ""}</span></div>`).join("")}</div>`;
      } else {
        const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(d0); d.setDate(d.getDate() - 6 + i); const r = rows.find((x) => new Date(x.start).toDateString() === d.toDateString()); return { d, v: r ? Math.max(0, num(r.change, 0)) : null }; });
        const max = Math.max(0.001, ...days.map((x) => x.v || 0));
        bars = `<div class="bars">${days.map((x, i) => `<div class="bar ${i === 6 ? "now" : ""} ${!x.v ? "none" : ""}"><small>${x.v ? fmt(x.v, 1) : ""}</small><i style="--h:${x.v ? Math.max(3, x.v / max * 100).toFixed(1) : 60}%"></i><span>${esc(x.d.toLocaleDateString(lang, { weekday: "short" }))}</span></div>`).join("")}</div>`;
      }
      const p = this._s(this._c.power), w = num(p?.state);
      const chips = [range === "day" ? "Today" : `Since ${mon.toLocaleDateString(lang, { weekday: "short" })}`, p && Number.isFinite(w) ? `<i></i>${w >= 1000 ? fmt(w / 1000, 2) + " kW" : fmt(w, 0) + " W"} now` : ""].filter(Boolean);
      let cost = "";
      if (num(this._c.price) > 0) {
        const cur = new Intl.NumberFormat(lang, { style: "currency", currency: this._h.config.currency || "EUR" }), pr = num(this._c.price);
        cost = `<div class="cost muted">${esc(cur.format(total * pr))} ${range === "day" ? "today" : "this week"} · ${esc(cur.format(this._sum(rows, month.getTime()) * pr))} this month</div>`;
      }
      const devs = ids(this._c.devices).map((id) => ({ id, v: range === "day" ? this._sum(st?.hour?.[id], since) : this._sum(st?.day?.[id], since) })).sort((a, b) => b.v - a.v).slice(0, 4);
      const users = devs.length ? `<div class="eu">${devs.map((x, i) => `<button class="u" data-act="more" data-e="${esc(x.id)}"><i style="background:${E_COLORS[i]}"></i><span>${esc(this._name(x.id))}</span><b>${fmt(x.v, 2)} kWh</b><em>${total > 0 ? fmt(Math.min(100, x.v / total * 100), 0) + "%" : "–"}</em></button>`).join("")}</div>` : "";
      return `<div class="wrap"><div class="hd"><button class="t disp" data-act="more" data-e="${esc(this._c.entity || "")}">${esc(this._c.name || "Energy")}</button>
          <div class="seg">${[["day", "Day"], ["week", "Week"]].map(([k, l]) => `<button class="${range === k ? "on" : ""}" data-act="range" data-r="${k}">${l}</button>`).join("")}</div></div>
        <div class="kwh"><b class="disp">${st ? fmt(total, 2) : "–"}</b><span>kWh</span>${chips.map((c, i) => `<em class="${i ? "now" : ""}">${c}</em>`).join("")}</div>
        ${cost}${bars}${users}</div>`;
    }
  }
  EnergyCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .hd { display:flex; align-items:center; justify-content:space-between; gap:12px; }
    .t { font-size:19px; font-weight:650; }
    .seg { display:flex; padding:4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .seg button { min-height:40px; padding:6px 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .seg button.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); font-weight:600; }
    .kwh { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; }
    .kwh b { font-size:42px; font-weight:700; letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
    .kwh span { font-size:17px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .kwh em { font-style:normal; font-size:13px; line-height:28px; height:28px; padding:0 11px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
      color:var(--halcyon-muted, var(--secondary-text-color)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .kwh em i { display:inline-block; width:6px; height:6px; border-radius:50%; background:var(--success-color, #3ec46d); margin-right:6px; vertical-align:middle; position:relative; top:-1px; }
    .cost { font-size:13.5px; margin-top:-4px; }
    .bars { flex:1; min-height:64px; display:flex; align-items:stretch; gap:10px; }
    .bars.day { gap:3px; }
    .bar { flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:6px; min-width:0; }
    .bar i { width:100%; height:var(--h); border-radius:calc(10px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 36%, transparent); }
    .bars.day .bar i { border-radius:calc(4px * var(--halcyon-round, 1)); }
    .bar.now i { background:var(--halcyon-accent, var(--primary-color)); }
    .bar.none i { background:transparent; border:1.5px dashed color-mix(in srgb, currentColor 14%, transparent); box-sizing:border-box; }
    .bar span { font-size:12px; height:14px; line-height:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .bar small { font-size:11px; font-variant-numeric:tabular-nums; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .bar.now small { color:inherit; font-weight:600; }
    .eu { display:grid; gap:8px; padding-top:12px; border-top:1px solid color-mix(in srgb, currentColor 8%, transparent); }
    .u { display:grid; grid-template-columns:8px 1fr auto 40px; align-items:center; gap:10px; font-size:14px; width:100%; }
    .u i { width:8px; height:8px; border-radius:50%; } .u span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .u b { font-weight:600; font-variant-numeric:tabular-nums; } .u em { font-style:normal; text-align:right; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
  `;

  // ---------- Sensor: a value with a line of the last hours (long-term statistics, or the history if there are none)
  class SensorCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-sensor-card", entity: stub(hass, ["sensor"], isTemp)[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { name: "hours", selector: { number: { min: 1, max: 168, mode: "box" } } }],
        computeLabel: (s) => ({ entity: "Sensor", name: "Name", icon: "Icon", hours: "Hours to show (default 24)" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a sensor"); }
    getGridOptions() { return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 }; }
    _deps() { return [this._c.entity]; }
    _extra() { return this._pts ? this._pts.length + ":" + this._pts.at(-1) : "-"; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
    async _load() {
      const id = this._c?.entity; if (!id || !this._h) return;
      const hours = num(this._c.hours, 24), start = new Date(Date.now() - hours * 3600e3).toISOString();
      try {
        const r = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: [id], period: hours > 48 ? "day" : "hour", types: ["mean", "state"] });
        let pts = (r[id] || []).map((x) => num(x.mean ?? x.state)).filter(Number.isFinite);
        if (pts.length < 3) {
          const hr = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true });
          pts = (hr[id] || []).map((x) => num(x.s)).filter(Number.isFinite);
        }
        this._pts = pts; this._paint();
      } catch { this._pts = []; this._paint(); }
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const pts = [...(this._pts || []), num(s.state)].filter(Number.isFinite);
      let path = "", area = "";
      if (pts.length > 1) {
        const lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo;
        // a value that never changed is a calm line in the middle, not one lying on the bottom edge
        const xy = pts.map((v, i) => [(i / (pts.length - 1)) * 100, span ? 36 - ((v - lo) / span) * 30 - 3 : 20]);
        path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
        area = `${path} L100 40 L0 40 Z`;
      }
      const unit = s.attributes.unit_of_measurement || "", v = num(s.state);
      const value = Number.isFinite(v) ? `${fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0)}<small>${esc(unit)}</small>` : esc(this._state(s));
      return `<button class="wrap" data-act="more" data-e="${esc(this._c.entity)}">
        <div class="top"><span class="bubble">${this._c.icon ? `<ha-icon icon="${esc(this._c.icon)}"></ha-icon>` : this._icon(this._c.entity)}</span>
          <span class="muted n">${esc(this._name(this._c.entity, this._c.name))}</span></div>
        <div class="v disp">${value}</div>
        ${path ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${area}"/><path class="l" d="${path}" vector-effect="non-scaling-stroke"/></svg>` : ""}</button>`;
    }
  }
  SensorCard.css = `
    .wrap { position:relative; width:100%; height:100%; box-sizing:border-box; padding:14px 16px; display:flex; flex-direction:column; gap:6px; overflow:hidden; }
    .top { display:flex; align-items:center; gap:10px; position:relative; z-index:1; } .bubble { width:34px; height:34px; --mdc-icon-size:18px; }
    .n { font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .v { font-size:30px; font-weight:600; line-height:1.1; position:relative; z-index:1; font-variant-numeric:tabular-nums; } .v small { font-size:15px; font-weight:500; margin-left:3px; opacity:.7; }
    svg { position:absolute; left:0; right:0; bottom:0; width:100%; height:max(22px, min(38%, calc(100% - 96px))); }
    .wrap { padding-bottom:28px; } /* room for the graph on a short card (22px tall there); on a taller card the words sit well above it */
    .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 18%, transparent); }
    .l { fill:none; stroke:var(--halcyon-accent, var(--primary-color)); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
  `;

  // ---------- People: who is home
  class PeopleCard extends HalcyonCard {
    static getStubConfig(hass) { const p = stub(hass, ["person"]); return { type: "custom:halcyon-people-card", entities: (p.length ? p : stub(hass, ["device_tracker"])).slice(0, 4) }; }
    static getConfigForm() {
      return { schema: [{ name: "entities", selector: { entity: { multiple: true, domain: ["person", "device_tracker"] } } }],
        computeLabel: () => "People" };
    }
    getGridOptions() { return { columns: 6, rows: 3, min_columns: 6, min_rows: 3 }; }
    _deps() { return ids(this._c.entities); }
    _html() {
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const home = list.filter((x) => this._s(x.entity)?.state === "home").length;
      const people = list.map((x) => { const s = this._s(x.entity), n = this._name(x.entity, x.name), at = s?.state === "home", pic = s?.attributes.entity_picture;
        const where = at ? "Home" : s?.state === "not_home" ? "Away" : this._state(s);
        return `<button class="p ${at ? "home" : ""}" data-act="more" data-e="${esc(x.entity)}"><span class="av">${pic ? `<img src="${esc(pic)}" alt="">` : esc(n.trim().charAt(0).toUpperCase())}<i></i></span>
          <b>${esc(n.split(" ")[0])}</b><small class="muted">${esc(where)}</small></button>`; }).join("");
      return `<div class="wrap"><div class="h"><b class="disp">People</b><span class="muted">${list.length ? (home ? `${home} home` : "Nobody home") : ""}</span></div><div class="row">${people}</div></div>`;
    }
  }
  PeopleCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
    .h { display:flex; justify-content:space-between; align-items:baseline; } .h b { font-size:17px; font-weight:650; } .h span { font-size:13px; }
    .row { display:flex; gap:14px; overflow-x:auto; scrollbar-width:none; }
    .p { display:flex; flex-direction:column; align-items:center; gap:3px; min-width:64px; }
    .av { position:relative; width:52px; height:52px; border-radius:50%; display:grid; place-items:center; font-size:20px; font-weight:650;
      background:color-mix(in srgb, currentColor 14%, transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); filter:grayscale(1); opacity:.7; }
    .av img { width:100%; height:100%; border-radius:50%; object-fit:cover; }
    .av i { position:absolute; right:-2px; bottom:-2px; width:13px; height:13px; border-radius:50%; background:var(--halcyon-muted, #888); box-shadow:0 0 0 3px var(--ha-card-background, var(--card-background-color, #fff)); }
    .home .av { filter:none; opacity:1; box-shadow:0 0 0 2px var(--halcyon-on, var(--primary-color)); }
    .home .av i { background:var(--success-color, #3ec46d); }
    .p b { font-size:14px; font-weight:600; } .p small { font-size:12px; }
  `;

  // ---------- Security: the alarm with arm buttons (or a summary when there is none), the state of each thing you watch, and one action button
  const BAD_CLASS = ["door", "window", "opening", "garage_door", "problem", "smoke", "moisture", "gas", "safety", "tamper", "carbon_monoxide"];
  class SecurityCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-security-card", alarm: stub(hass, ["alarm_control_panel"])[0],
      entities: [...stub(hass, ["lock"]).slice(0, 2), ...stub(hass, ["binary_sensor"], (s) => ["door", "window", "opening", "motion", "garage_door"].includes(s.attributes.device_class)).slice(0, 2)] }; }
    static getConfigForm() {
      return { schema: [{ name: "alarm", selector: { entity: { domain: "alarm_control_panel" } } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "message", selector: { text: {} } },
        { name: "action", selector: { entity: { domain: ["switch", "input_boolean", "light", "script", "scene", "button", "input_button", "lock", "camera"] } } }],
        computeLabel: (s) => ({ alarm: "Alarm (optional)", entities: "What to watch: locks, doors, windows, cameras, servers", message: "Second line (optional)",
          action: "A button at the bottom (optional)" })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    _deps() { return [this._c.alarm, this._c.action, ...ids(this._c.entities)]; }
    _act(act, el) {
      if (act !== "arm") return;
      const a = this._s(this._c.alarm); if (!a) return;
      if (a.attributes.code_format) return this._more(this._c.alarm); // needs a code: Home Assistant's own keypad
      this._call(`alarm_control_panel.${el.dataset.svc}`, { entity_id: this._c.alarm });
    }
    // bad: open, unlocked or a problem; ok: closed, locked or running; idle: off or missing
    _look(s) {
      if (!s) return "idle";
      const d = s.entity_id.split(".")[0];
      if (["unlocked", "open", "opening", "jammed", "triggered", "problem"].includes(s.state) || (d === "binary_sensor" && s.state === "on" && BAD_CLASS.includes(s.attributes.device_class))) return "bad";
      if (["binary_sensor", "lock", "cover"].includes(d)) return "ok";
      return ["off", "unavailable", "unknown", "idle", "standby"].includes(s.state) ? "idle" : "ok";
    }
    _html() {
      const a = this._s(this._c.alarm), st = a?.state || "";
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const issues = list.filter((x) => this._look(this._s(x.entity)) === "bad").length;
      const rows = list.map((x) => { const s = this._s(x.entity), k = this._look(s);
        return `<button class="r" data-act="more" data-e="${esc(x.entity)}"><span class="ic ${k}">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity)}</span>
          <span class="n">${esc(this._name(x.entity, x.name))}</span><b class="${k}"><i></i>${esc(this._state(s))}</b></button>`; }).join("");
      let head;
      if (a) {
        const AL = { disarmed: ["Disarmed", "mdi:shield-off-outline", "off"], armed_home: ["Armed at home", "mdi:shield-home", "on"], armed_away: ["Armed away", "mdi:shield-lock", "on"],
          armed_night: ["Armed for the night", "mdi:shield-moon", "on"], armed_vacation: ["Armed, on holiday", "mdi:shield-airplane", "on"], arming: ["Arming", "mdi:shield-sync", "warn"],
          pending: ["Pending", "mdi:shield-alert-outline", "warn"], triggered: ["Triggered", "mdi:bell-ring", "alert"] }[st] || [this._state(a), "mdi:shield-outline", "off"];
        const btn = (svc, label, on) => `<button class="arm ${on ? "on" : ""}" data-act="arm" data-svc="${svc}">${label}</button>`;
        head = `<button class="al ${AL[2]}" data-act="more" data-e="${esc(this._c.alarm)}"><span class="shield"><ha-icon icon="${AL[1]}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(AL[0])}</b><small class="muted">${esc(this._c.message || (list.length ? (issues ? `${issues} open` : "Everything is closed") : this._name(this._c.alarm)))}</small></span></button>
          <div class="arms">${btn("alarm_disarm", "Off", st === "disarmed")}${btn("alarm_arm_home", "Home", st === "armed_home")}${btn("alarm_arm_away", "Away", st === "armed_away")}${btn("alarm_arm_night", "Night", st === "armed_night")}</div>`;
      } else {
        head = `<div class="al"><span class="lk ${issues ? "warn" : ""}"><ha-icon icon="${issues ? "mdi:shield-alert-outline" : "mdi:shield-check-outline"}"></ha-icon></span>
          <span class="tx"><b class="disp">${issues ? `${issues} ${issues === 1 ? "needs" : "need"} a look` : "All secure"}</b><small class="muted">${esc(this._c.message || (issues ? "Something is open" : "Everything is closed"))}</small></span></div>`;
      }
      const ac = this._c.action, as = this._s(ac);
      let action = "";
      if (ac) {
        const d = ac.split(".")[0], n = this._name(ac), onoff = ["switch", "input_boolean", "light", "camera"].includes(d);
        const label = d === "lock" ? (as?.state === "locked" ? `Unlock ${n}` : `Lock ${n}`) : onoff ? `Turn ${n} ${this._isOn(as) || as?.state === "recording" || as?.state === "streaming" ? "off" : "on"}` : n;
        action = `<button class="wide" data-act="toggle" data-e="${esc(ac)}">${this._icon(ac)}${esc(label)}</button>`;
      }
      return `<div class="wrap">${head}<div class="list">${rows}</div>${action}</div>`;
    }
  }
  SecurityCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .al { display:flex; align-items:center; gap:14px; text-align:left; }
    .shield { width:52px; height:52px; flex:none; border-radius:calc(18px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:28px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .al.on .shield { background:var(--success-color, #3ec46d); color:#fff; } .al.warn .shield { background:var(--warning-color, #f5a524); color:#fff; } .al.alert .shield { background:var(--error-color, #e5484d); color:#fff; }
    .lk { width:52px; height:52px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:24px; background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .lk.warn { background:var(--warning-color, #f5a524); color:#fff; }
    .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:19px; font-weight:650; } .tx small { font-size:14px; }
    .arms { display:grid; grid-template-columns:repeat(4, 1fr); gap:4px; padding:4px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .arm { height:40px; border-radius:calc(10px * var(--halcyon-round, 1)); text-align:center; font-size:13px; font-weight:600; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .arm.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    /* rows that don't fit wrap into a hidden second column, so a row is shown whole or not at all */
    .list { flex:1; display:flex; flex-direction:column; flex-wrap:wrap; align-content:flex-start; column-gap:40px; row-gap:4px; min-height:0; overflow:hidden; }
    .list > * { flex:none; width:100%; }
    .r { display:grid; grid-template-columns:30px 1fr auto; align-items:center; gap:12px; min-height:40px; width:100%; font-size:15px; }
    .n { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ic { width:30px; height:30px; border-radius:calc(10px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:17px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .ic.ok { color:var(--success-color, #3ec46d); }
    .ic.bad { color:var(--halcyon-warn, var(--warning-color, #f5a524)); background:color-mix(in srgb, var(--halcyon-warn, var(--warning-color, #f5a524)) 14%, transparent); }
    .r b { display:inline-flex; align-items:center; gap:7px; font-size:14px; font-weight:500; white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .r b i { width:7px; height:7px; border-radius:50%; background:currentColor; opacity:.5; }
    .r b.ok { color:var(--halcyon-text, var(--primary-text-color)); }
    .r b.ok i { background:var(--success-color, #3ec46d); opacity:1; box-shadow:0 0 0 3px color-mix(in srgb, var(--success-color, #3ec46d) 15%, transparent); }
    /* "needs a look" stays amber even in themes without colour, so it never looks like "all good" */
    .r b.bad { color:var(--halcyon-warn, var(--warning-color, #f5a524)); } .r b.bad i { background:var(--halcyon-warn, var(--warning-color, #f5a524)); opacity:1; }
    .wide { margin-top:auto; height:46px; flex:none; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); border:1px solid color-mix(in srgb, currentColor 18%, transparent);
      display:flex; align-items:center; justify-content:center; gap:8px; font-weight:600; font-size:14px; --mdc-icon-size:18px; text-align:center; }
    .wide:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
  `;

  // ---------- Light: a big brightness slider and a few colours
  class LightCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-light-card", entity: stub(hass, ["light"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "light" } } }, { name: "name", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Light", name: "Name" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a light"); }
    getGridOptions() { return { columns: 6, rows: 3, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity]; }
    _act(act, el) { if (act === "color") this._call("light.turn_on", { entity_id: this._c.entity, rgb_color: JSON.parse(el.dataset.rgb) }); }
    _paint() {
      super._paint();
      const bar = this.shadowRoot.querySelector(".slider");
      if (!bar || bar.__wired) return;
      bar.__wired = true;
      const set = (ev, done) => {
        const r = bar.getBoundingClientRect(), p = Math.round(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * 100);
        bar.style.setProperty("--p", p + "%"); bar.querySelector("b").textContent = p + "%";
        if (done) this._call(p ? "light.turn_on" : "light.turn_off", { entity_id: this._c.entity, ...(p ? { brightness_pct: p } : {}) });
      };
      bar.addEventListener("pointerdown", (ev) => { bar.setPointerCapture(ev.pointerId); bar.__drag = true; set(ev); });
      bar.addEventListener("pointermove", (ev) => { if (bar.__drag) set(ev); });
      bar.addEventListener("pointerup", (ev) => { if (bar.__drag) { bar.__drag = false; set(ev, true); } });
      bar.addEventListener("pointercancel", () => { bar.__drag = false; this._redraw(); });
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const on = s.state === "on", pct = on ? Math.round(num(s.attributes.brightness, 255) / 2.55) : 0;
      const rgb = s.attributes.rgb_color, col = on && rgb ? `rgb(${rgb.join(",")})` : "var(--halcyon-on, var(--state-light-active-color, #ffc94d))";
      // the label on the fill: dark on a light colour, light on a dark one; on the bare track, the normal text colour
      const lum = rgb ? 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] : null;
      const ink = pct < 18 ? "inherit" : lum == null ? "var(--halcyon-on-ink, #111)" : lum > 150 ? "#111" : "#fff";
      const modes = s.attributes.supported_color_modes || [];
      const colors = modes.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m))
        ? [[255, 180, 107], [255, 228, 196], [255, 255, 255], [120, 170, 255], [190, 130, 255], [255, 110, 160]].map((c) => `<button class="sw" data-act="color" data-rgb="[${c}]" style="background:rgb(${c})" aria-label="Colour"></button>`).join("") : "";
      return `<div class="wrap ${on ? "on" : ""}" style="--lc:${col}">
        <div class="top"><button class="bubble" data-act="toggle" data-e="${esc(this._c.entity)}" aria-label="On or off">${this._icon(this._c.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${on ? "On" : "Off"}</small></button></div>
        <div class="slider" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--p:${pct}%;--ink:${ink}"><i></i><b>${pct}%</b></div>
        ${colors ? `<div class="sws">${colors}</div>` : ""}</div>`;
    }
  }
  LightCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:14px; }
    .top { display:flex; align-items:center; gap:12px; } .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .on .bubble { background:var(--lc); color:#1a1a1a; box-shadow:0 0 24px color-mix(in srgb, var(--lc) 55%, transparent); }
    .tx { display:flex; flex-direction:column; } .tx b { font-size:17px; font-weight:650; } .tx small { font-size:13px; }
    .slider { position:relative; flex:1; min-height:52px; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; cursor:pointer; touch-action:none;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .slider i { position:absolute; inset:0 auto 0 0; width:var(--p); background:var(--lc); opacity:.9; }
    .slider b { position:absolute; left:16px; top:50%; transform:translateY(-50%); font-size:15px; font-weight:650; color:var(--ink, inherit); }
    .sws { display:flex; gap:10px; } .sw { width:36px; height:36px; flex:none; border-radius:50%; box-shadow:inset 0 0 0 1px rgba(0,0,0,.12); }
  `;

  // ---------- Agenda: the next events from one or more calendars
  class AgendaCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-agenda-card", entities: stub(hass, ["calendar"]).slice(0, 2) }; }
    static getConfigForm() {
      return { schema: [{ name: "entities", selector: { entity: { multiple: true, domain: "calendar" } } }, { name: "days", selector: { number: { min: 1, max: 30, mode: "box" } } }],
        computeLabel: (s) => ({ entities: "Calendars", days: "Days ahead (default 7)" })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    _deps() { return ids(this._c.entities); }
    _extra() { return this._ev ? this._ev.length + ":" + (this._ev[0]?.summary || "") : "-"; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 10 * 60 * 1000) { this._at = t; this._load(); } }
    async _load() {
      const cals = ids(this._c?.entities); if (!cals.length || !this._h) return;
      const start = new Date(), end = new Date(Date.now() + num(this._c.days, 7) * 864e5);
      const q = `start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      const all = await Promise.all(cals.map((c, i) => this._h.callApi("GET", `calendars/${c}?${q}`).then((r) => r.map((e) => ({ ...e, cal: i }))).catch(() => [])));
      const when = (x) => new Date(x.dateTime || x.date || x);
      this._ev = all.flat().sort((a, b) => when(a.start) - when(b.start)).slice(0, 6).map((e) => ({ summary: e.summary, cal: e.cal, s: when(e.start), e: when(e.end), allDay: !!e.start.date }));
      this._paint();
    }
    _html() {
      const lang = this._h.locale?.language || navigator.language, ev = this._ev || [];
      const day = (d) => { const t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - t) / 864e5);
        return n === 0 ? "Today" : n === 1 ? "Tomorrow" : d.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "short" }); };
      let last = "", out = "";
      for (const e of ev) { const d = day(e.s); if (d !== last) { out += `<div class="day muted">${esc(d)}</div>`; last = d; }
        out += `<div class="ev c${e.cal % 4}"><i></i><span class="tx"><b>${esc(e.summary)}</b><small class="muted">${e.allDay ? "All day" : `${esc(e.s.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }))}–${esc(e.e.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }))}`}</small></span></div>`; }
      return `<div class="wrap"><div class="h"><span class="bubble"><ha-icon icon="mdi:calendar-blank-outline"></ha-icon></span><b class="disp">Agenda</b></div>
        ${out || `<div class="muted">${this._ev ? "Nothing planned" : "Loading"}</div>`}</div>`;
    }
  }
  AgendaCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:8px; overflow:hidden; }
    .h { display:flex; align-items:center; gap:10px; margin-bottom:4px; } .h b { font-size:17px; font-weight:650; } .h .bubble { width:34px; height:34px; --mdc-icon-size:18px; }
    .day { font-size:12px; font-weight:600; text-transform:var(--halcyon-label-case, none); letter-spacing:.02em; margin-top:4px; }
    .ev { display:flex; gap:12px; align-items:stretch; }
    .ev i { width:4px; border-radius:2px; background:var(--cc); flex:none; }
    .c0 { --cc:var(--halcyon-accent, var(--primary-color)); } .c1 { --cc:#f5a524; } .c2 { --cc:#3ec46d; } .c3 { --cc:#e5484d; }
    .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:12px; }
  `;

  // ---------- Vacuum: status, battery and the main buttons
  class VacuumCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-vacuum-card", entity: stub(hass, ["vacuum"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "vacuum" } } }, { name: "battery", selector: { entity: { domain: "sensor", device_class: "battery" } } }, { name: "name", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Vacuum", battery: "Battery (if it is a separate sensor)", name: "Name" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a vacuum"); }
    getGridOptions() { return { columns: 6, rows: 3, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity, this._c.battery]; }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const bat = num(this._s(this._c.battery)?.state ?? s.attributes.battery_level), busy = ["cleaning", "returning"].includes(s.state);
      const ST = { cleaning: "Cleaning", docked: "Docked", idle: "Idle", paused: "Paused", returning: "Going home", error: "Needs help" };
      const b = (svc, icon, label, cls = "") => `<button class="ctl ${cls}" data-act="call" data-svc="vacuum.${svc}" data-e="${esc(this._c.entity)}"><ha-icon icon="${icon}"></ha-icon><small>${label}</small></button>`;
      return `<div class="wrap ${busy ? "busy" : ""}">
        <button class="top" data-act="more" data-e="${esc(this._c.entity)}"><span class="bot"><ha-icon icon="mdi:robot-vacuum"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(ST[s.state] || this._state(s))}${s.attributes.fan_speed ? ` · ${esc(s.attributes.fan_speed)}` : ""}</small></span>
          ${Number.isFinite(bat) ? `<span class="bat" style="--b:${bat}%"><i></i>${fmt(bat, 0)}%</span>` : ""}</button>
        <div class="row">${s.state === "cleaning" ? b("pause", "mdi:pause", "Pause", "main") : b("start", "mdi:play", "Clean", "main")}${b("return_to_base", "mdi:home-import-outline", "Dock")}${b("locate", "mdi:map-marker-question-outline", "Find")}</div></div>`;
    }
  }
  VacuumCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; justify-content:space-between; gap:14px; }
    .top { display:flex; align-items:center; gap:14px; width:100%; }
    .bot { width:56px; height:56px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:30px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .busy .bot { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .tx { flex:1; display:flex; flex-direction:column; min-width:0; } .tx b { font-size:17px; font-weight:650; } .tx small { font-size:13px; }
    .bat { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; }
    .bat i { width:26px; height:12px; border-radius:3px; border:1.5px solid currentColor; position:relative; opacity:.8; background:linear-gradient(90deg, currentColor var(--b), transparent var(--b)); background-clip:content-box; padding:1px; }
    .row { flex:1; max-height:110px; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
    .ctl { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; padding:10px 4px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:22px; }
    .ctl small { font-size:12px; font-weight:600; }
    .ctl.main { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
  `;

  // ---------- Halcyon pop-up: opens for an entity with the matching Halcyon card inside, and a way to Home Assistant's own pop-up
  // Use it from: Halcyon cards (default), any card's tap action (action: fire-dom-event, halcyon_popup: light.kitchen),
  // Halcyon.popup("light.kitchen") in your own code, or for every card with the integration option "Use Halcyon pop-ups everywhere".
  const POPUP_CARD = { remote: "control", light: "light", climate: "control", water_heater: "control", humidifier: "control", fan: "control", media_player: "control", vacuum: "control", sensor: "sensor", alarm_control_panel: "security", weather: "weather", calendar: "agenda" };
  const POPUP_CSS = `
    dialog { box-sizing:border-box; width:min(440px, calc(100vw - 24px)); max-height:min(760px, calc(100dvh - 24px)); padding:0; border:0; overflow:hidden;
      border-radius:var(--ha-dialog-border-radius, 28px); color:var(--primary-text-color); font-family:var(--halcyon-font, inherit);
      background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color, #fff)));
      backdrop-filter:blur(40px) saturate(1.6); -webkit-backdrop-filter:blur(40px) saturate(1.6);
      box-shadow:0 30px 80px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.08); }
    dialog::backdrop { background:rgba(0,0,0,.42); }
    @media (max-width:640px) {
      dialog { width:100vw; max-width:100vw; margin:auto 0 0; border-radius:var(--ha-bottom-sheet-border-radius, 28px) var(--ha-bottom-sheet-border-radius, 28px) 0 0;
        max-height:calc(100dvh - env(safe-area-inset-top, 0px) - 10px); padding-bottom:env(safe-area-inset-bottom, 0px); }
      .grab { display:block !important; }
    }
    .in { display:flex; flex-direction:column; max-height:inherit; }
    .grab { display:none; width:40px; height:5px; border-radius:3px; background:rgba(127,127,127,.4); margin:10px auto -4px; }
    header { display:flex; align-items:center; gap:12px; padding:16px 16px 4px 20px; }
    header .tx { flex:1; min-width:0; display:flex; flex-direction:column; }
    header b { font-size:18px; font-weight:650; font-family:var(--halcyon-font-display, inherit); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    header small { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; }
    .in:focus { outline:none; }
    dialog.own header { display:none; } dialog.own .body { padding-top:8px; }
    .x { width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
    .body { overflow-y:auto; overscroll-behavior:contain; padding:4px 8px; }
    .body > * { display:block; min-height:var(--h, 0); }
    .gen { display:flex; flex-direction:column; align-items:center; gap:16px; padding:24px 12px; }
    .gen .big { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; --mdc-icon-size:44px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .gen .big.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .gen .st { font-size:28px; font-weight:600; font-family:var(--halcyon-font-display, inherit); }
    .gen .row { display:flex; gap:10px; }
    .pill { padding:10px 18px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-weight:600; display:flex; align-items:center; gap:8px; --mdc-icon-size:20px; }
    .pill.main { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    footer { display:flex; gap:8px; padding:8px 16px 16px; }
    footer .pill { flex:1; justify-content:center; font-size:14px; }
  `;

  // ---------- Devices: every device in one panel, with a tab for each room and a search field; large tiles add a switch and readings
  const DEVICE_DOMAINS = ["light", "switch", "fan", "cover", "climate", "media_player", "lock", "humidifier", "vacuum", "valve", "lawn_mower", "input_boolean"];
  const SWITCHABLE = ["light", "switch", "fan", "input_boolean", "media_player", "humidifier", "climate", "cover", "valve", "lock", "vacuum", "siren"];
  class DevicesCard extends HalcyonCard {
    static getStubConfig() { return { type: "custom:halcyon-devices-card", title: "Devices", tabs: true, search: true, columns: 3, rows: 3 }; }
    static getConfigForm() {
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "style", selector: { select: { mode: "dropdown", options: [{ value: "compact", label: "Compact tiles" }, { value: "large", label: "Large tiles with a switch and readings" }] } } },
        { type: "grid", name: "", schema: [{ name: "tabs", selector: { boolean: {} } }, { name: "search", selector: { boolean: {} } }] },
        { type: "grid", name: "", schema: [{ name: "columns", selector: { number: { min: 2, max: 6, mode: "slider" } } },
          { name: "rows", selector: { number: { min: 0, max: 12, mode: "slider" } } }] },
      ], computeLabel: (s) => ({ title: "Title", entities: "Devices (empty: every light, switch, fan, cover, lock and player)", style: "Tiles", tabs: "A tab for each room",
        search: "Search field", columns: "Tiles per row", rows: "Rows before \"Show all\" (0: no limit)" })[s.name] };
    }
    getGridOptions() { return { columns: "full", rows: "auto", min_columns: 6 }; }
    getCardSize() { return 6; }
    _list() {
      const h = this._h, reg = h.entities || {}, devs = h.devices || {};
      const chosen = (this._c.entities || []).map(item).filter((x) => x.entity && h.states[x.entity]);
      // the automatic list only changes when entities, devices or areas do, so it is kept until then
      const by = chosen.length ? null : byDomain(h);
      if (by && this._auto?.by === by && this._auto.reg === reg && this._auto.devs === devs) return this._auto.out;
      const list = chosen.length ? chosen : DEVICE_DOMAINS.flatMap((d) => by.get(d) || [])
        .filter((id) => !(reg[id] && (reg[id].hidden || reg[id].entity_category))).map((entity) => ({ entity }));
      const area = (id) => reg[id]?.area_id || devs[reg[id]?.device_id]?.area_id || null;
      const rank = (id) => DEVICE_DOMAINS.indexOf(id.split(".")[0]);
      const out = list.map((x) => ({ ...x, area: x.area || area(x.entity) }));
      // your own list keeps its order; the automatic one goes lights first, then switches, fans and so on
      if (chosen.length) return out;
      out.sort((a, b) => rank(a.entity) - rank(b.entity) || (a.area ? 0 : 1) - (b.area ? 0 : 1));
      this._auto = { by, reg, devs, out };
      return out;
    }
    _deps() { if (!this._h) return []; const l = this._list(); return [...ids(l), ...l.flatMap((x) => (x.data || []).map((r) => r.entity)).filter(Boolean)]; }
    _extra() { return `${this._room || ""}|${this._q || ""}|${this._all ? 1 : 0}`; }
    _act(act, el) {
      if (act === "room") { this._room = el.dataset.room || ""; this._all = false; this._redraw(); }
      if (act === "all") { this._all = !this._all; this._redraw(); }
    }
    _paint() {
      if (!this._h || !this._c) return;
      // the search field stays in place while you type; only the tiles below it are redrawn
      const input = this.shadowRoot.querySelector("input.q"), focused = input && this.shadowRoot.activeElement === input;
      super._paint();
      if (focused) { const q = this.shadowRoot.querySelector("input.q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
    // Readings on a large tile: your own (data: [{entity, attribute, name, unit}]) or a sensible one for the kind of device
    _data(x, s) {
      const show = (v, u, l) => ({ v, u, l });
      if (x.data) return x.data.map((r) => { const t = this._s(r.entity || x.entity), raw = r.attribute ? t?.attributes[r.attribute] : t?.state, n = num(raw);
        return show(Number.isFinite(n) ? fmt(n, Math.abs(n) < 10 && n % 1 ? 1 : 0) : raw ?? "–", r.unit ?? (r.attribute ? "" : t?.attributes.unit_of_measurement || ""), r.name || ""); });
      if (!s) return [];
      const a = s.attributes, d = s.entity_id.split(".")[0], on = this._isOn(s);
      if (d === "climate" && a.current_temperature != null) return [show(fmt(num(a.current_temperature), 1), "°", "Room"), ...(on && a.temperature != null ? [show(fmt(num(a.temperature), 1), "°", "Target")] : [])];
      if (d === "fan" && on && a.percentage != null) return [show(fmt(num(a.percentage), 0), "%", "Speed")];
      if (d === "light" && on && a.brightness != null) return [show(Math.round(num(a.brightness) / 2.55), "%", "Brightness")];
      if (d === "vacuum" && a.battery_level != null) return [show(fmt(num(a.battery_level), 0), "%", "Battery")];
      if (d === "humidifier" && a.humidity != null) return [show(fmt(num(a.humidity), 0), "%", "Target")];
      if (d === "cover" && a.current_position != null) return [show(fmt(num(a.current_position), 0), "%", "Open")];
      if (d === "media_player" && on && a.volume_level != null) return [show(Math.round(num(a.volume_level) * 100), "%", "Volume")];
      return [];
    }
    _html() {
      const h = this._h, areas = h.areas || {}, all = this._list(), large = this._c.style === "large";
      const rooms = [...new Set(all.map((x) => x.area).filter(Boolean))].map((a) => ({ id: a, name: areas[a]?.name || a }));
      const q = (this._q || "").toLowerCase();
      const shown = all.filter((x) => (!this._room || x.area === this._room)
        && (!q || `${this._name(x.entity, x.name)} ${areas[x.area]?.name || ""}`.toLowerCase().includes(q)));
      const on = all.filter((x) => this._isOn(this._s(x.entity))).length;
      const tabs = this._c.tabs !== false && rooms.length > 1 ? `<nav class="tabs" role="tablist">${[{ id: "", name: "All" }, ...rooms].map((r) =>
        `<button class="tab ${r.id === (this._room || "") ? "on" : ""}" role="tab" data-act="room" data-room="${esc(r.id)}">${esc(r.name)}</button>`).join("")}</nav>` : "";
      const search = this._c.search !== false ? `<label class="sb"><ha-icon icon="mdi:magnify"></ha-icon><input class="q" type="search" placeholder="Search devices" value="${esc(this._q || "")}"></label>` : "";
      const cols = Math.max(2, Math.min(6, num(this._c.columns) || 3)), rows = this._c.rows === 0 ? 0 : num(this._c.rows) || 3;
      const cap = rows && !q && !this._all && shown.length > cols * rows ? cols * rows - 1 : shown.length;
      const more = cap < shown.length ? `<button class="more" data-act="all"><b>Show all</b><small class="muted">${shown.length} devices</small></button>`
        : this._all ? `<button class="more" data-act="all"><b>Show fewer</b></button>` : "";
      const tiles = shown.slice(0, cap).map((x) => {
        const s = this._s(x.entity), d = x.entity.split(".")[0], isOn = this._isOn(s), gone = !s || s.state === "unavailable";
        const icon = x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity);
        const sub = `${esc(this._state(s))}${!this._room && x.area && areas[x.area] ? ` · ${esc(areas[x.area].name)}` : ""}`;
        if (!large) return `<div class="tog k-${esc(d)} ${isOn ? "on" : ""}">
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="On or off">${icon}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name))}</b><small class="muted">${sub}</small></button></div>`;
        const data = this._data(x, s).slice(0, 3).map((r) => `<span><b>${esc(r.v)}${r.u ? `<small>${esc(r.u)}</small>` : ""}</b><span class="muted">${esc(r.l)}</span></span>`).join("");
        const paint = isOn && x.color ? ` style="background:${esc(x.color)}; color:${esc(x.color_ink || "#fff")}"` : "";
        return `<div class="tog dev k-${esc(d)} ${isOn ? "on" : ""} ${gone ? "gone" : ""}" data-act="more" data-e="${esc(x.entity)}" role="button" tabindex="0"${paint}>
          <div class="dt"><span class="bubble">${icon}</span>${SWITCHABLE.includes(d) && !gone ? `<button class="sw ${isOn ? "on" : ""}" data-act="toggle" data-e="${esc(x.entity)}" role="switch" aria-checked="${isOn}" aria-label="On or off"><i></i></button>` : ""}</div>
          ${data ? `<div class="dd">${data}</div>` : ""}<b class="dn">${esc(this._short(x.entity, x.name))}</b><small class="ds muted">${sub}</small></div>`; }).join("");
      return `<div class="wrap${large ? " large" : ""}" style="--cols:${cols}">
        <div class="head"><b class="disp">${esc(this._c.title ?? "Devices")}</b><span class="muted">${on} of ${all.length} on</span>${search}</div>
        ${tabs}<div class="grid">${tiles || `<div class="empty muted">Nothing here</div>`}${more}</div></div>`;
    }
    constructor() {
      super();
      this.shadowRoot.addEventListener("input", (e) => { if (e.target.matches("input.q")) { this._q = e.target.value; this._redraw(); } });
      this.shadowRoot.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".dev")) { e.preventDefault(); this._more(e.target.dataset.e); } });
    }
  }
  DevicesCard.css = `
    ha-card { container:card / inline-size; }
    .wrap { height:100%; box-sizing:border-box; padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .head b { font-size:19px; font-weight:650; } .head > span { font-size:13px; }
    .large .head { justify-content:space-between; } .large .head > span { font-size:14px; }
    .sb { margin-left:auto; display:flex; align-items:center; gap:8px; height:40px; padding:0 14px; width:min(260px, 100%); box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
    .q { flex:1; min-width:0; background:none; border:0; outline:none; color:var(--halcyon-text, var(--primary-text-color)); font:inherit; font-size:14px; }
    .tabs { display:flex; gap:4px; padding:4px; overflow-x:auto; scrollbar-width:none; align-self:flex-start; max-width:100%; box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .tab { min-height:40px; padding:8px 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tab.on { background:var(--halcyon-nav-on, var(--halcyon-on, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, #fff)); box-shadow:var(--halcyon-nav-on-shadow, none); font-weight:600; }
    .grid { display:grid; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:minmax(118px, auto); gap:calc(12px * var(--halcyon-gap, 1)); }
    .tog { display:flex; flex-direction:column; justify-content:space-between; gap:12px; padding:14px; border-radius:calc(20px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.1)); box-shadow:var(--halcyon-tile-shadow, none); min-width:0; }
    .tog .bubble { width:42px; height:42px; --mdc-icon-size:21px; background:var(--halcyon-surface, rgba(127,127,127,.14)); }
    .tx { display:flex; flex-direction:column; min-width:0; text-align:left; }
    .tx b { font-size:15px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tx small { font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    ${TILE_ON}
    .tog:active, .more:active { transform:scale(.98); }
    .more { display:flex; flex-direction:column; justify-content:flex-end; padding:14px; border-radius:calc(20px * var(--halcyon-round, 1));
      border:1px dashed color-mix(in srgb, var(--halcyon-hi, currentColor) 22%, transparent); }
    .more b { font-size:15px; font-weight:600; } .more small { font-size:12.5px; }
    .large { padding:calc(22px * var(--halcyon-pad, 1)); gap:18px; }
    .large .grid { flex:1; min-height:0; grid-auto-rows:minmax(0, 1fr); gap:calc(14px * var(--halcyon-gap, 1)); }
    .dev { gap:0; justify-content:flex-start; padding:16px; border-radius:calc(22px * var(--halcyon-round, 1)); cursor:pointer; overflow:hidden; min-height:0; container:tile / inline-size; }
    .dev:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .dev.gone { opacity:.5; }
    .dt { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:auto; }
    .dd { display:flex; gap:16px; margin-top:14px; min-width:0; }
    .dd > span { display:flex; flex-direction:column; min-width:0; }
    .dd b { font-size:19px; font-weight:650; letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
    .dd b small { font-size:12px; font-weight:600; margin-left:2px; opacity:.85; }
    .dd .muted { font-size:12px; white-space:nowrap; }
    .dn { font-size:16px; font-weight:650; margin-top:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ds { font-size:13.5px; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sw { width:48px; height:28px; flex:none; position:relative; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 18%, transparent); }
    .sw i { position:absolute; top:3px; left:3px; width:22px; height:22px; border-radius:var(--halcyon-circle, 50%); background:#fff; transition:transform .2s, background .2s; }
    .sw.on { background:rgba(0,0,0,.5); } .sw.on i { transform:translateX(20px); background:var(--halcyon-accent, var(--primary-color)); }
    @container tile (max-width:170px) { .dd > span:nth-child(n+3) { display:none; } .dd { gap:12px; } }
    @container card (max-width:520px) {
      .grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } .sb { width:100%; }
      .large .dd { display:none; } .dev { padding:12px; } .dev .bubble { width:34px; height:34px; --mdc-icon-size:18px; } .dn { font-size:14px; margin-top:6px; } .ds { font-size:12px; }
      .sw { width:40px; height:24px; } .sw i { width:18px; height:18px; } .sw.on i { transform:translateX(16px); }
    }
  `;

  // ---------- Camera: a still that refreshes every 10 seconds while it is on screen; tap for the live view. With a title it sits in a frame.
  class CameraCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-camera-card", entity: stub(hass, ["camera"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "camera" } } }, { name: "name", selector: { text: {} } },
        { name: "title", selector: { text: {} } }, { name: "subtitle", selector: { text: {} } }, { name: "live", selector: { boolean: {} } }],
        computeLabel: (s) => ({ entity: "Camera", name: "Name", title: "Title above the picture (optional: puts it in a frame)", subtitle: "Text beside the title (optional)",
          live: "Live video in the card (needs a camera that streams; uses more data)" })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: 4, min_rows: 2 }; }
    // Live: the video keeps running, so the card is not redrawn when the camera's picture token changes, only when it goes on or off
    _deps() { return this._c.live ? [] : [this._c.entity]; }
    _extra() { return this._c.live ? String(this._s(this._c.entity)?.state) : String(this._tick || 0); }
    connectedCallback() { this._timer = setInterval(() => { if (!this._c?.live && document.visibilityState === "visible") { this._tick = Date.now(); this._paint(); } }, 10000); }
    disconnectedCallback() { clearInterval(this._timer); this._stream?.remove(); this._stream = null; }
    set hass(h) {
      super.hass = h;
      const st = this._s(this._c?.entity);
      if (this._stream && st && this._stream.stateObj !== st) { this._stream.hass = h; this._stream.stateObj = st; }
      this._fill();
    }
    // HA's player draws the picture at its own height; this makes the image or video fill the frame (two levels: the player and the HLS or WebRTC player inside it)
    _fill() {
      if (!this._stream || !ADOPT) return;
      if (!CameraCard.FILL) { CameraCard.FILL = new CSSStyleSheet(); CameraCard.FILL.replaceSync(":host { display:block; height:100%; } img, video, ha-hls-player, ha-web-rtc-player, ha-mjpeg-player { display:block; width:100% !important; height:100% !important; max-height:none !important; object-fit:cover; }"); }
      const add = (r) => { if (r && !r.adoptedStyleSheets.includes(CameraCard.FILL)) r.adoptedStyleSheets = [...r.adoptedStyleSheets, CameraCard.FILL]; };
      const r = this._stream.shadowRoot; add(r);
      r?.querySelectorAll("ha-hls-player, ha-web-rtc-player, ha-mjpeg-player").forEach((x) => add(x.shadowRoot));
    }
    get hass() { return this._h; }
    _paint() {
      super._paint();
      const slot = this._c?.live && this.shadowRoot.querySelector(".cam");
      if (!slot || slot.querySelector("ha-camera-stream")) return;
      if (!this._stream) {
        // Home Assistant's own player (HLS, WebRTC or MJPEG, whichever the camera offers); it loads with HA's picture cards
        this._stream = document.createElement("ha-camera-stream");
        Object.assign(this._stream, { muted: true, controls: false, allowExoPlayer: false, fitMode: "cover" });
        if (!customElements.get("ha-camera-stream")) window.loadCardHelpers?.().then((x) => x.createCardElement({ type: "picture-entity", entity: this._c.entity, camera_view: "live" })).catch(() => {});
      }
      this._stream.hass = this._h; this._stream.stateObj = this._s(this._c.entity);
      slot.prepend(this._stream);
      // the player builds its inside after a moment, and again when it switches format
      [300, 1500, 5000].forEach((t) => setTimeout(() => this._fill(), t));
    }
    // the live view is Home Assistant's own
    _more(id) { this._fire("hass-more-info", { entityId: id, halcyon: true }); }
    _html() {
      const s = this._s(this._c.entity), live = s && s.state !== "unavailable";
      const pic = this._c.live && live ? "" : s?.attributes.entity_picture ? `${s.attributes.entity_picture}${s.attributes.entity_picture.includes("?") ? "&" : "?"}t=${this._tick || 0}` : "";
      const img = pic ? `<img src="${esc(pic)}" alt="">` : this._c.live && live ? "" : `<ha-icon icon="mdi:cctv"></ha-icon>`, name = esc(this._name(this._c.entity, this._c.name));
      if (!this._c.title) return `<button class="cam" data-act="more" data-e="${esc(this._c.entity)}">${img}
        <span class="chip glass"><i class="${live ? "live" : ""}"></i>${name}</span></button>`;
      return `<div class="fr"><div class="hd"><b class="disp">${esc(this._c.title)}</b>${this._c.subtitle ? `<span class="muted">${esc(this._c.subtitle)}</span>` : ""}</div>
        <button class="cam framed" data-act="more" data-e="${esc(this._c.entity)}">${img}${live ? `<span class="lv"><i></i>Live</span>` : ""}
          <span class="cn">${name}<small>Tap to open</small></span><span class="go"><ha-icon icon="mdi:arrow-top-right"></ha-icon></span></button></div>`;
    }
  }
  CameraCard.css = `
    .cam { position:relative; display:grid; place-items:center; width:100%; height:100%; min-height:160px; background:#000; color:#fff; --mdc-icon-size:40px; overflow:hidden; }
    .cam img, .cam ha-camera-stream { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .cam ha-camera-stream { display:block; pointer-events:none; }
    .chip { position:absolute; left:12px; bottom:12px; display:flex; align-items:center; gap:8px; padding:6px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; font-weight:600; }
    .chip i { width:8px; height:8px; border-radius:50%; background:#999; } .chip i.live { background:#4ade80; }
    .fr { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; }
    .hd b { font-size:19px; font-weight:650; white-space:nowrap; } .hd span { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .framed { flex:1; height:auto; min-height:0; border-radius:calc(20px * var(--halcyon-round, 1)); }
    .framed::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, transparent 55%, rgba(0,0,0,.55)); }
    .lv { position:absolute; top:10px; right:10px; z-index:1; display:flex; align-items:center; gap:6px; padding:4px 10px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; background:rgba(10,12,18,.72); }
    .lv i { width:7px; height:7px; border-radius:50%; background:#ff5c5c; }
    .cn { position:absolute; left:16px; bottom:14px; z-index:1; display:flex; flex-direction:column; align-items:flex-start; gap:2px; font-size:16px; font-weight:650; text-shadow:0 1px 8px rgba(0,0,0,.5); }
    .cn small { font-size:12px; font-weight:500; color:rgba(255,255,255,.75); }
    .go { position:absolute; right:12px; bottom:12px; z-index:1; width:36px; height:36px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:rgba(10,12,18,.6); --mdc-icon-size:18px; }
    .framed:hover .go { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
  `;

  // ---------- Remote: a TV remote (D-pad, back, home, volume, power, apps) for the remote entity of almost any TV integration
  // Each integration names its keys differently; the card picks the right names from the remote's integration, and
  // commands: { up: ..., ok: ... } in the config covers any other remote (Harmony, Broadlink and so on).
  const REMOTE_KEYS = {
    androidtv_remote: { up: "DPAD_UP", down: "DPAD_DOWN", left: "DPAD_LEFT", right: "DPAD_RIGHT", ok: "DPAD_CENTER", back: "BACK", home: "HOME", vol_up: "VOLUME_UP", vol_down: "VOLUME_DOWN", mute: "VOLUME_MUTE", play_pause: "MEDIA_PLAY_PAUSE" },
    apple_tv: { up: "up", down: "down", left: "left", right: "right", ok: "select", back: "menu", home: "home", vol_up: "volume_up", vol_down: "volume_down", play_pause: "play_pause" },
    roku: { up: "up", down: "down", left: "left", right: "right", ok: "select", back: "back", home: "home", vol_up: "volume_up", vol_down: "volume_down", mute: "volume_mute", play_pause: "play" },
    samsungtv: { up: "KEY_UP", down: "KEY_DOWN", left: "KEY_LEFT", right: "KEY_RIGHT", ok: "KEY_ENTER", back: "KEY_RETURN", home: "KEY_HOME", vol_up: "KEY_VOLUP", vol_down: "KEY_VOLDOWN", mute: "KEY_MUTE", play_pause: "KEY_PLAY" },
    braviatv: { up: "Up", down: "Down", left: "Left", right: "Right", ok: "Confirm", back: "Return", home: "Home", vol_up: "VolumeUp", vol_down: "VolumeDown", mute: "Mute", play_pause: "Play" },
    // LG webOS has no remote entity: its media player takes the keys through the webostv.button service
    webostv: { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT", ok: "ENTER", back: "BACK", home: "HOME", vol_up: "VOLUMEUP", vol_down: "VOLUMEDOWN", mute: "MUTE", play_pause: "PLAY" },
  };
  // The key names for a remote (or LG's media player), with your own names on top; with only a media player, the
  // keys it can do itself (volume, mute, play and pause)
  const keyMap = (card, rId, mId, extra) => {
    const h = card._h, plat = h.entities?.[rId]?.platform || h.entities?.[mId]?.platform || "";
    if (!rId && plat !== "webostv") {
      const f = card._s(mId)?.attributes.supported_features || 0;
      return { ...(f & 1024 ? { vol_up: 1, vol_down: 1 } : {}), ...(f & 8 ? { mute: 1 } : {}), ...(f & 1 ? { play_pause: 1 } : {}), ...(extra || {}) };
    }
    return { ...(REMOTE_KEYS[plat] || REMOTE_KEYS.androidtv_remote), ...(extra || {}) };
  };
  const pressKey = (card, rId, mId, key, extra, device) => {
    const m = card._s(mId), f = m?.attributes.supported_features || 0;
    card._fire("haptic", "light");
    // the media player does volume and play/pause when it can: it knows the volume and works with any remote
    if (m && m.state !== "off") {
      if ((key === "vol_up" || key === "vol_down") && f & 1024) return card._call(`media_player.${key === "vol_up" ? "volume_up" : "volume_down"}`, { entity_id: mId });
      if (key === "mute" && f & 8) return card._call("media_player.volume_mute", { entity_id: mId, is_volume_muted: !m.attributes.is_volume_muted });
      if (key === "play_pause" && f & 1) return card._call("media_player.media_play_pause", { entity_id: mId });
    }
    const code = keyMap(card, rId, mId, extra)[key];
    if (!code || code === 1) return;
    // your own action for a key: { service: script.tv_home } or { service: ..., data: {...} }
    if (typeof code === "object") return code.service && card._call(code.service, code.data || {});
    if (!rId) return card._call("webostv.button", { entity_id: mId, button: code });
    return card._call("remote.send_command", { entity_id: rId, command: code, ...(device ? { device } : {}) });
  };
  class RemoteCard extends HalcyonCard {
    static options = ["apps", "commands", "device"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) {
      const r = stub(hass, ["remote"])[0], reg = hass?.entities || {}, dev = reg[r]?.device_id;
      const media = dev ? Object.keys(reg).find((id) => id.startsWith("media_player.") && reg[id].device_id === dev) : undefined;
      return { type: "custom:halcyon-remote-card", entity: r || stub(hass, ["media_player"])[0], ...(media ? { media } : {}) };
    }
    static getConfigForm() {
      return { schema: [
        { name: "entity", required: true, selector: { entity: { domain: ["remote", "media_player"] } } },
        { name: "media", selector: { entity: { domain: "media_player" } } },
        { name: "name", selector: { text: {} } },
        { name: "apps", selector: { text: { multiple: true } } },
      ], computeLabel: (s) => ({ entity: "Remote (or an LG webOS TV)", media: "The TV's media player (optional: what's playing and volume)", name: "Name",
        apps: "App buttons (optional: names from the remote's activity list)" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a remote"); }
    getGridOptions() { return { columns: 6, rows: 7, min_columns: 6, min_rows: 5 }; }
    getCardSize() { return 7; }
    _deps() { return [this._c.entity, this._c.media]; }
    _rid() { return this._c.entity.startsWith("remote.") ? this._c.entity : undefined; }
    _mid() { return this._c.media || (this._c.entity.startsWith("media_player.") ? this._c.entity : undefined); }
    _keys() { return keyMap(this, this._rid(), this._mid(), this._c.commands); }
    _press(key) { return pressKey(this, this._rid(), this._mid(), key, this._c.commands, this._c.device); }
    _act(act, el) {
      if (act === "key") this._press(el.dataset.k);
      else if (act === "power") { this._fire("haptic", "light"); this._toggle(this._c.entity); }
      else if (act === "app") {
        const id = this._c.entity, app = el.dataset.app;
        if (id.startsWith("media_player.")) this._call("media_player.select_source", { entity_id: id, source: app });
        else this._call("remote.turn_on", { entity_id: id, activity: app });
      }
    }
    _html() {
      const s = this._s(this._c.entity), m = this._s(this._c.media), a = m?.attributes || {}, keys = this._keys();
      if (!s) return `<div class="empty muted">${esc(this._c.entity)} is not available</div>`;
      const on = s.state !== "off" && s.state !== "unavailable" && s.state !== "standby";
      const app = s.attributes.current_activity || a.app_name || a.source || "";
      const sub = [on ? app : this._state(s)].filter(Boolean).join(" · ") || this._state(s);
      const playing = m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
      const ep = a.media_season && a.media_episode ? `S${a.media_season} · E${a.media_episode}` : a.media_artist || a.media_series_title || a.app_name || "";
      const list = this._c.apps?.length ? this._c.apps : (s.attributes.activity_list || a.source_list || []).slice(0, 6);
      const k = (key, icon, label, cls = "") => keys[key] || (m && key !== "ok" && /vol|mute|play/.test(key))
        ? `<button class="k ${cls}" data-act="key" data-k="${key}" aria-label="${label}" title="${label}"><ha-icon icon="${icon}"></ha-icon></button>` : `<span class="${cls}"></span>`;
      return `<div class="rm">
        <div class="top"><span class="tx"><b class="disp name">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(sub)}</small></span>
          <button class="pw ${on ? "on" : ""}" data-act="power" aria-label="Power" title="Power"><ha-icon icon="mdi:power"></ha-icon></button></div>
        ${playing ? `<div class="np">${a.entity_picture ? `<img src="${esc(a.entity_picture)}" alt="">` : `<span class="art"><ha-icon icon="mdi:play-box-outline"></ha-icon></span>`}
          <span class="tx"><b>${esc(a.media_title)}</b><small class="muted">${esc(ep)}</small></span>
          ${k("play_pause", m.state === "playing" ? "mdi:pause" : "mdi:play", m.state === "playing" ? "Pause" : "Play", "pp")}</div>` : ""}
        <div class="pad">${k("up", "mdi:chevron-up", "Up", "u")}${k("left", "mdi:chevron-left", "Left", "l")}
          <button class="ok" data-act="key" data-k="ok" aria-label="OK">OK</button>${k("right", "mdi:chevron-right", "Right", "r")}${k("down", "mdi:chevron-down", "Down", "d")}</div>
        <div class="row">${k("back", "mdi:arrow-left", "Back")}${k("home", "mdi:home-outline", "Home")}${k("mute", a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-mute", "Mute")}
          <span class="vol">${k("vol_down", "mdi:minus", "Volume down")}<ha-icon icon="mdi:volume-high"></ha-icon>${k("vol_up", "mdi:plus", "Volume up")}</span></div>
        ${list.length ? `<div class="apps">${list.map((x) => `<button data-act="app" data-app="${esc(x)}" class="${x === app ? "on" : ""}">${esc(x)}</button>`).join("")}</div>` : ""}
      </div>`;
    }
  }
  RemoteCard.css = `
    /* the card fits its height (fewer extras when short); in views that don't set a height (masonry, the pop-up) it takes 320px or more */
    :host { display:flex; flex-direction:column; height:100%; min-height:320px; container-type:size; }
    ha-card { flex:1; display:flex; flex-direction:column; min-height:0; }
    .rm { flex:1; min-height:0; box-sizing:border-box; padding:calc(20px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .top, .np { display:flex; align-items:center; gap:12px; min-width:0; }
    .tx { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
    .tx b, .tx small { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .top b { font-size:19px; font-weight:650; } .tx small { font-size:13px; }
    button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent; }
    .pw { width:44px; height:44px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; }
    .pw.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .np { padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .np img, .np .art { width:40px; height:40px; flex:none; border-radius:calc(10px * var(--halcyon-round, 1)); object-fit:cover; display:grid; place-items:center; background:rgba(127,127,127,.18); }
    .np b { font-size:14px; } .np .k { width:40px; height:40px; }
    .pad { flex:1; min-height:0; align-self:center; aspect-ratio:1; max-height:240px; max-width:100%; display:grid; grid-template:repeat(3, 1fr) / repeat(3, 1fr);
      border-radius:50%; background:color-mix(in srgb, currentColor 7%, var(--halcyon-surface-2, transparent)); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent); --mdc-icon-size:30px; }
    .pad .u { grid-area:1/2; } .pad .l { grid-area:2/1; } .pad .r { grid-area:2/3; } .pad .d { grid-area:3/2; }
    .pad .k { border-radius:50%; display:grid; place-items:center; }
    .ok { grid-area:2/2; place-self:center; width:88%; height:88%; margin:0; padding:0; border-radius:50%; display:grid; place-items:center; text-align:center; font-weight:650; font-size:15px; background:var(--halcyon-surface, var(--card-background-color)); box-shadow:var(--halcyon-tile-shadow, 0 2px 10px rgba(0,0,0,.12)); }
    .row { display:flex; align-items:center; gap:8px; }
    .row > .k { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .vol { margin-left:auto; display:flex; align-items:center; gap:4px; height:44px; padding:0 4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:18px; }
    .vol .k { width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; } .vol > ha-icon { opacity:.6; }
    .k:hover, .ok:hover, .apps button:hover { filter:brightness(1.12); } .k:active, .ok:active { transform:scale(.94); }
    .apps { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; } .apps::-webkit-scrollbar { display:none; }
    .apps button { flex:none; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; border:var(--halcyon-line-width, 1px) solid color-mix(in srgb, currentColor 16%, transparent); }
    .apps button.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); border-color:transparent; }
    .empty { padding:24px; }
    @container (max-height: 380px) { .apps, .np { display:none; } }
  `;

  // ---------- Control: a full control panel for one device (AC, heater, fan, purifier, humidifier, water heater, TV, vacuum)
  // Built from blocks: head, hint, target, tiles, rows of option buttons, and for a TV: now playing, apps, remote and volume.
  // Every block fills itself in from what Home Assistant knows about the device and the other entities of the same device,
  // so it works with almost any brand. sections: picks and orders the blocks; tiles: and rows: add your own.
  const CTL_MODE = { heat: ["Heat", "mdi:fire"], cool: ["Cool", "mdi:snowflake"], heat_cool: ["Heat and cool", "mdi:sun-snowflake-variant"], auto: ["Auto", "mdi:thermostat-auto"], dry: ["Dry", "mdi:water-percent"], fan_only: ["Fan", "mdi:fan"], off: ["Off", "mdi:power"] };
  const CTL_FAN = { auto: ["Auto", "mdi:fan-auto"], silent: ["Silent", "mdi:volume-low"], quiet: ["Quiet", "mdi:volume-low"], low: ["Low", "mdi:fan-speed-1"], medium: ["Medium", "mdi:fan-speed-2"], middle: ["Medium", "mdi:fan-speed-2"], high: ["High", "mdi:fan-speed-3"], turbo: ["Turbo", "mdi:weather-windy"], strong: ["Strong", "mdi:weather-windy"], max: ["Max", "mdi:weather-windy"], on: ["On", "mdi:fan"], off: ["Off", "mdi:fan-off"], focus: ["Focus", "mdi:target"], diffuse: ["Diffuse", "mdi:weather-windy"] };
  const CTL_SWING = { off: ["Off", "mdi:arrow-oscillating-off"], on: ["On", "mdi:arrow-oscillating"], vertical: ["Up/down", "mdi:arrow-up-down"], horizontal: ["Left/right", "mdi:arrow-left-right"], both: ["Both", "mdi:arrow-all"] };
  const CTL_PRESET = { none: ["None", "mdi:circle-off-outline"], eco: ["Eco", "mdi:leaf"], away: ["Away", "mdi:home-export-outline"], boost: ["Boost", "mdi:rocket-launch-outline"], comfort: ["Comfort", "mdi:sofa-outline"], home: ["Home", "mdi:home-outline"], sleep: ["Sleep", "mdi:power-sleep"], activity: ["Activity", "mdi:run"], auto: ["Auto", "mdi:fan-auto"], favorite: ["Favourite", "mdi:heart-outline"], manual: ["Manual", "mdi:hand-back-right-outline"], normal: ["Normal", "mdi:circle-medium"], baby: ["Baby", "mdi:baby-carriage"], quiet: ["Quiet", "mdi:volume-low"], turbo: ["Turbo", "mdi:weather-windy"] };
  const CTL_SUCTION = { quiet: ["Quiet", "mdi:fan-speed-1"], silent: ["Silent", "mdi:fan-speed-1"], standard: ["Standard", "mdi:fan-speed-2"], normal: ["Normal", "mdi:fan-speed-2"], balanced: ["Balanced", "mdi:fan-speed-2"], strong: ["Strong", "mdi:fan-speed-3"], max: ["Max", "mdi:fan-speed-3"], max_plus: ["Max+", "mdi:weather-windy"], turbo: ["Turbo", "mdi:weather-windy"] };
  const CTL_COLORS = { red: "temp", orange: "power", green: "air", blue: "sky", violet: "time", teal: "net", pink: "rain", purple: "wind", grey: "idle", gray: "idle" };
  const CTL_SECTIONS = { climate: ["head", "hint", "target", "tiles", "modes", "fan", "swing", "presets", "options"], water_heater: ["head", "hint", "target", "tiles", "modes", "options"],
    humidifier: ["head", "hint", "target", "tiles", "modes", "options"], fan: ["head", "hint", "tiles", "presets", "speed", "options"],
    vacuum: ["head", "hint", "actions", "tiles", "suction", "options"], media_player: ["head", "now", "apps", "remote"], remote: ["head", "now", "apps", "remote"] };
  const word = (s) => String(s ?? "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  const label = (map, k) => (map[String(k).toLowerCase()] || [word(k)])[0];
  const icn = (map, k, d) => (map[String(k).toLowerCase()] || [])[1] || d;
  // little pictures for the tiles, drawn in white on the tile's colour
  const ART = {
    ring: (pct) => { const h = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : null; let r = "";
      for (let k = 0; k < 24; k++) { const g = (135 + (k * 270) / 23) * (Math.PI / 180), on = h != null && k < Math.round((h / 100) * 24);
        r += `<line x1="${(50 + 31 * Math.cos(g)).toFixed(1)}" y1="${(50 + 31 * Math.sin(g)).toFixed(1)}" x2="${(50 + 41 * Math.cos(g)).toFixed(1)}" y2="${(50 + 41 * Math.sin(g)).toFixed(1)}" stroke-opacity="${on ? 1 : 0.28}"/>`; }
      return `<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#fff" stroke-width="5" stroke-linecap="round">${r}</svg>`; },
    thermo: (t, lo = 10, hi = 30) => { const h = 52 * (Number.isFinite(t) ? Math.max(0.06, Math.min(1, (t - lo) / (hi - lo))) : 0);
      return `<svg viewBox="0 0 40 80" aria-hidden="true"><rect x="13" y="6" width="14" height="58" rx="7" fill="#fff" fill-opacity=".28"/><rect x="13" y="${(64 - h).toFixed(1)}" width="14" height="${h.toFixed(1)}" rx="7" fill="#fff"/><circle cx="20" cy="66" r="10" fill="#fff"/></svg>`; },
    bars: (lv) => `<svg viewBox="0 0 60 44" aria-hidden="true">${[0, 1, 2, 3, 4].map((k) => `<rect x="${2 + k * 12}" y="${40 - (k + 1) * 7.6}" width="8" height="${(k + 1) * 7.6}" rx="2.5" fill="#fff" fill-opacity="${k < lv ? 1 : 0.28}"/>`).join("")}</svg>`,
    battery: (p) => { const f = Number.isFinite(p) ? Math.max(0, Math.min(100, p)) / 100 : 0;
      return `<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="2" y="3" width="54" height="28" rx="7" fill="none" stroke="#fff" stroke-width="3"/><rect x="58" y="12" width="4" height="10" rx="2" fill="#fff"/><rect x="7" y="8" width="${(44 * f).toFixed(1)}" height="18" rx="3.5" fill="#fff"/></svg>`; },
    icon: (i) => `<ha-icon class="big" icon="${esc(i)}"></ha-icon>`,
  };

  class ControlCard extends HalcyonCard {
    static options = ["apps", "close", "commands", "media"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-control-card", entity: stub(hass, ["climate"])[0] || stub(hass, ["fan", "humidifier", "media_player", "vacuum"])[0] }; }
    static getConfigForm() {
      return { schema: [
        { name: "entity", required: true, selector: { entity: { domain: ["climate", "water_heater", "humidifier", "fan", "media_player", "remote", "vacuum"] } } },
        { name: "name", selector: { text: {} } },
        { name: "area", selector: { text: {} } },
        { name: "sections", selector: { select: { multiple: true, reorder: true, options: ["head", "hint", "target", "tiles", "modes", "fan", "swing", "presets", "speed", "suction", "actions", "options", "now", "apps", "remote"].map((v) => ({ value: v, label: word(v) })) } } },
        { name: "tiles", selector: { entity: { multiple: true } } },
        { name: "rows", selector: { entity: { multiple: true, domain: ["select", "input_select", "switch", "input_boolean", "button", "scene", "script"] } } },
        { name: "weather", selector: { entity: { domain: "weather" } } },
        { name: "remote", selector: { entity: { domain: "remote" } } },
      ], computeLabel: (s) => ({ entity: "Device", name: "Name", area: "Small line above the name (empty: the room)", sections: "Blocks, in order (empty: the usual ones for this kind of device)",
        tiles: "Tiles (empty: picked from the device)", rows: "Extra buttons: dropdowns get a row each, switches and scenes share one", weather: "Weather for the Outside tile (optional)",
        remote: "Remote for a TV (empty: the one on the same device)" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a device"); }
    getGridOptions() { return { columns: 6, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 8; }
    _dom() { return this._c.entity.split(".")[0]; }
    // the other entities of the same device, kept until the entity list changes
    _kin() {
      const h = this._h, reg = h.entities || {}, me = reg[this._c.entity];
      if (this._kinOf?.reg === reg) return this._kinOf.list;
      const list = me?.device_id ? Object.values(reg).filter((e) => e.device_id === me.device_id && e.entity_id !== this._c.entity && !e.hidden).map((e) => e.entity_id) : [];
      this._kinOf = { reg, list };
      return list;
    }
    _kinBy(test) { return this._kin().filter((id) => { const s = this._s(id); return s && s.state !== "unavailable" && test(s, id); }); }
    // the TV's other half: on the same device, or else with the same name (remote.living_room_tv and media_player.living_room_tv)
    _twin(dom) { const obj = this._c.entity.split(".")[1]; return this._kin().find((id) => id.startsWith(dom + ".")) || (this._s(`${dom}.${obj}`) ? `${dom}.${obj}` : undefined); }
    _remote() { return this._c.remote || (this._dom() === "remote" ? this._c.entity : this._dom() === "media_player" ? this._twin("remote") : undefined); }
    _media() { return this._dom() === "media_player" ? this._c.entity : this._c.media || (this._dom() === "remote" ? this._twin("media_player") : undefined); }
    _weather() { return this._c.weather || this._pick(["weather"])[0]; }
    _deps() { return [this._c.entity, this._weather(), this._remote(), this._media(), ...this._kin(), ...ids(this._c.tiles), ...ids(this._c.rows)]; }
    _extra() { return `${this._want?.v ?? ""}|${Math.floor(Date.now() / 5000)}`; }
    connectedCallback() { clearInterval(this._t); this._t = setInterval(() => { const m = this._s(this._media()); if (m?.state === "playing" && m.attributes.media_duration) this._paint(); }, 5000); }
    disconnectedCallback() { clearInterval(this._t); }
    _unit() { return this._h.config?.unit_system?.temperature || "°"; }
    _target() {
      const s = this._s(this._c.entity), a = s?.attributes || {}, d = this._dom();
      const v = d === "humidifier" ? num(a.humidity) : num(a.temperature);
      return this._want && Date.now() < this._want.until ? this._want.v : v;
    }
    _act(act, el) {
      const id = this._c.entity, d = this._dom(), s = this._s(id), a = s?.attributes || {};
      const go = (svc, data) => { this._fire("haptic", "light"); return this._call(svc, { entity_id: el.dataset.e || id, ...data }); };
      if (act === "step") {
        const step = d === "humidifier" ? 1 : num(a.target_temp_step, this._unit() === "°F" ? 1 : 0.5), cur = this._target();
        if (!Number.isFinite(cur)) return;
        const lo = num(d === "humidifier" ? a.min_humidity : a.min_temp, -Infinity), hi = num(d === "humidifier" ? a.max_humidity : a.max_temp, Infinity);
        const v = Math.min(hi, Math.max(lo, Math.round((cur + step * +el.dataset.d) / step) * step));
        this._want = { v, until: Date.now() + 4000 }; this._redraw();
        clearTimeout(this._stepT);
        this._stepT = setTimeout(() => go(d === "humidifier" ? "humidifier.set_humidity" : `${d}.set_temperature`, d === "humidifier" ? { humidity: v } : { temperature: v }), 500);
      }
      else if (act === "power") { this._fire("haptic", "light"); this._toggle(el.dataset.e || id); }
      else if (act === "svc") go(el.dataset.svc, JSON.parse(el.dataset.data || "{}"));
      else if (act === "key") pressKey(this, this._remote(), this._media(), el.dataset.k, this._c.commands);
      else if (act === "app") {
        const r = this._remote(), m = this._media(), app = el.dataset.app;
        if (r) this._call("remote.turn_on", { entity_id: r, activity: app }); else if (m) this._call("media_player.select_source", { entity_id: m, source: app });
      }
      else if (act === "close") this._fire("halcyon-close");
    }
    _svc(svc, data = {}, e) { return `data-act="svc" data-svc="${svc}" data-data="${esc(JSON.stringify(data))}"${e ? ` data-e="${esc(e)}"` : ""}`; }
    _areaName() {
      const h = this._h, reg = h.entities?.[this._c.entity], dev = h.devices?.[reg?.device_id];
      const ar = reg?.area_id || dev?.area_id; return this._c.area ?? (ar ? h.areas?.[ar]?.name : "") ?? "";
    }
    _isOnState(s) { return !!s && !["off", "unavailable", "unknown", "standby", "docked", "idle"].includes(s.state); }

    // ---- blocks
    _head(icon, on, sub, power) {
      return `<header class="hd"><span class="ap ${on ? "on" : ""}"><ha-icon icon="${esc(icon)}"></ha-icon></span>
        <div class="tt">${this._areaName() ? `<small>${esc(this._areaName())}</small>` : ""}<b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
        ${power ? `<button class="pw ${on ? "on" : ""}" ${power} aria-label="Power" title="Power"><ha-icon icon="mdi:power"></ha-icon></button>` : ""}
        ${this._c.close ? `<button class="x" data-act="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</header>`;
    }
    _hint(t) { return t ? `<div class="tip" style="--c:${t[3]}"><span><ha-icon icon="${esc(t[2])}"></ha-icon></span><div><b>${esc(t[0])}</b>${t[1] ? `<small>${esc(t[1])}</small>` : ""}</div></div>` : ""; }
    _tiles(list) {
      const items = list.filter(Boolean).slice(0, 6);
      return items.length ? `<div class="bento">${items.map((t) => `<button class="wb ${t.cls}" ${t.e ? `data-act="more" data-e="${esc(t.e)}"` : "tabindex=\"-1\""} ${t.style ? `style="${esc(t.style)}"` : ""}><small>${esc(t.label)}</small>
        <b>${t.value == null || t.value === "" ? "–" : esc(String(t.value))}${t.unit && t.value != null && t.value !== "" ? `<i>${esc(t.unit)}</i>` : ""}</b>
        <div class="art">${t.art || ""}</div><span>${t.foot ? esc(t.foot) : "&nbsp;"}</span></button>`).join("")}</div>` : "";
    }
    _chips(title, items) {
      return items.length ? `<div class="sec"><small>${esc(title)}</small><div class="chips">${items.map((x) =>
        `<button class="${x.on ? "cur" : ""}" ${x.attrs} ${x.disabled ? "disabled" : ""}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.label)}</button>`).join("")}</div></div>` : "";
    }
    // a tile for any sensor, styled by what it measures
    _sensorTile(x) {
      const it = item(x), s = this._s(it.entity); if (!s) return null;
      const a = s.attributes, dc = a.device_class, v = num(s.state), u = a.unit_of_measurement || "", id = it.entity;
      const isNum = Number.isFinite(v), val = isNum ? (Math.abs(v) < 10 && !Number.isInteger(v) ? fmt(v, 1) : fmt(v, 0)) : this._state(s);
      let cls = "time", art = ART.icon(a.icon || "mdi:information-outline"), foot = "";
      if (dc === "temperature") { cls = "temp"; art = ART.thermo(v, this._unit() === "°F" ? 50 : 10, this._unit() === "°F" ? 86 : 30); }
      else if (dc === "humidity" || dc === "moisture") { cls = "hum"; art = ART.ring(v); foot = !isNum ? "" : v < 35 ? "Dry air" : v <= 60 ? "Comfortable" : "Humid"; }
      else if (["pm25", "pm10", "pm1", "aqi", "volatile_organic_compounds", "carbon_dioxide"].includes(dc)) { const lim = { pm25: 75, pm10: 100, pm1: 50, aqi: 200, carbon_dioxide: 2000, volatile_organic_compounds: 1000 }[dc] || 100;
        cls = isNum && v > lim / 2 ? "warn" : "air"; art = ART.ring(isNum ? 100 - Math.min(100, (v / lim) * 100) : NaN); foot = !isNum ? "" : v <= lim / 4 ? "Good" : v <= lim / 2 ? "Fair" : "Poor"; }
      else if (dc === "battery" || /filter|brush|life|remaining/.test(id) && u === "%") { cls = isNum && v < 15 ? "warn" : "air"; art = ART.battery(v); }
      else if (dc === "power" || dc === "energy" || dc === "current") { cls = isNum && v > 0 ? "power" : "idle"; art = ART.icon("mdi:lightning-bolt"); foot = isNum && v > 0 ? "Using now" : "Not using power"; }
      else if (dc === "illuminance") { cls = "sun"; art = ART.icon("mdi:white-balance-sunny"); }
      else if (dc === "duration" || dc === "area") { cls = "time"; art = ART.icon(dc === "area" ? "mdi:floor-plan" : "mdi:timer-outline"); }
      const name = it.name || (this._h.entities?.[id]?.name) || word(dc || "") || this._name(id);
      return { e: id, cls: CTL_COLORS[it.color] || (it.color ? "own" : cls), style: it.color && !CTL_COLORS[it.color] ? `--c:${it.color}` : "", label: name, value: val, unit: isNum ? (u === "%" ? "%" : u ? " " + u : "") : "",
        art: it.art ? (ART[it.art]?.(v) ?? ART.icon(it.icon || "mdi:information-outline")) : it.icon ? ART.icon(it.icon) : art, foot: it.foot ?? foot };
    }
    _userTiles() { return this._c.tiles?.length ? this._c.tiles.map((x) => this._sensorTile(x)) : null; }
    // rows from your own list, or from the device: each dropdown its own row, switches together under Options
    _optionRows() {
      const list = this._c.rows?.length ? ids(this._c.rows) : this._kinBy((s, id) => /^(switch|select|input_select|button)\./.test(id) && !(this._h.entities?.[id]?.entity_category === "diagnostic"));
      const sel = list.filter((id) => /^(select|input_select)\./.test(id)), sw = list.filter((id) => !/^(select|input_select)\./.test(id));
      const nm = (id) => this._h.entities?.[id]?.name || this._name(id);
      return sel.map((id) => { const s = this._s(id), o = s?.attributes.options || [];
          return o.length && o.length <= 10 ? this._chips(nm(id), o.map((v) => ({ label: word(v), on: s.state === v, attrs: this._svc(`${id.split(".")[0]}.select_option`, { option: v }, id) }))) : ""; }).join("")
        + this._chips("Options", sw.map((id) => { const s = this._s(id), d = id.split(".")[0], on = s?.state === "on";
          return s && { label: nm(id), icon: s.attributes.icon || (d === "button" ? "mdi:gesture-tap-button" : on ? "mdi:toggle-switch" : "mdi:toggle-switch-off-outline"), on,
            attrs: d === "button" ? this._svc("button.press", {}, id) : /^(scene|script)$/.test(d) ? this._svc(`${d}.turn_on`, {}, id) : this._svc(`${d}.toggle`, {}, id) }; }).filter(Boolean));
    }
    _sensorOf(dc) { return this._kinBy((s, id) => id.startsWith("sensor.") && s.attributes.device_class === dc)[0]; }

    _html() {
      const s = this._s(this._c.entity), d = this._dom();
      if (!s) return `<div class="ctl"><div class="muted">${esc(this._c.entity)} is not available</div></div>`;
      const want = this._c.sections?.length ? this._c.sections : CTL_SECTIONS[d] || ["head", "tiles", "options"];
      const parts = this[`_${d === "remote" ? "media_player" : d}Blocks`]?.(s) || this._genericBlocks(s);
      return `<div class="ctl">${want.map((k) => (k === "options" ? this._optionRows() : parts[k] ?? "")).join("")}</div>`;
    }
    _genericBlocks(s) { const on = this._isOnState(s); return { head: this._head(s.attributes.icon || "mdi:devices", on, this._state(s), this._svc(`homeassistant.toggle`)), tiles: this._tiles(this._userTiles() || []) }; }

    _climateBlocks(s, kind = "climate") {
      const a = s.attributes, on = s.state !== "off" && s.state !== "unavailable", d = this._dom(), U = this._unit();
      const room = num(a.current_temperature, num(this._s(this._sensorOf("temperature"))?.state)), target = this._target();
      const w = this._s(this._weather()), out = num(w?.attributes?.temperature);
      const hum = num(a.current_humidity, num(this._s(this._sensorOf("humidity"))?.state));
      const pwId = this._sensorOf("power"), pw = num(this._s(pwId)?.state);
      const mode = d === "water_heater" ? a.operation_mode || s.state : s.state;
      const sub = on ? `${label(CTL_MODE, a.hvac_action && a.hvac_action !== "idle" && d === "climate" ? mode : mode)}${Number.isFinite(target) ? ` to ${fmt(target, a.target_temp_step >= 1 ? 0 : 1)}°` : ""}` : this._state(s);
      const f1 = (x) => fmt(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1);
      let tip = null;
      if (!Number.isFinite(room)) tip = on ? ["Running", sub, "mdi:thermostat", "#8e9dff"] : null;
      else if (on && Number.isFinite(target)) { const gap = target - room;
        tip = Math.abs(gap) < 0.5 ? [`Room is at ${f1(target)}°`, "Holding the temperature", "mdi:check-circle-outline", "#7ee2a8"]
          : gap > 0 ? [`Heating, ${f1(gap)}° to go`, `Room ${f1(room)}° → ${f1(target)}°`, "mdi:fire", "#ff9f7a"] : [`Cooling, ${f1(-gap)}° to go`, `Room ${f1(room)}° → ${f1(target)}°`, "mdi:snowflake", "#6fd3ff"]; }
      else if (Number.isFinite(target)) { const gap = room - target, o = Number.isFinite(out) ? `, ${Math.round(out)}° outside` : "";
        tip = gap < -1 ? [`${f1(-gap)}° below your ${f1(target)}°`, `${f1(room)}° inside${o}. Turn it on to reach it`, "mdi:snowflake-alert", "#6fd3ff"]
          : gap > 1 ? [`${f1(gap)}° above your ${f1(target)}°`, `${f1(room)}° inside${o}. Turn it on to cool down`, "mdi:sun-thermometer-outline", "#ffb36b"]
          : [`Right at your ${f1(target)}°`, `${f1(room)}° inside${o}. No need to run it`, "mdi:sofa-outline", "#7ee2a8"]; }
      const range = !Number.isFinite(target) && Number.isFinite(num(a.target_temp_low)) ? `${f1(num(a.target_temp_low))}–${f1(num(a.target_temp_high))}` : null;
      const power = (on ? (a.hvac_modes || []).includes("off") || d === "water_heater" : true) ? this._svc(on ? `${d}.turn_off` : `${d}.turn_on`) : "";
      return {
        head: this._head(d === "water_heater" ? "mdi:water-boiler" : a.hvac_modes?.includes("cool") ? "mdi:air-conditioner" : "mdi:thermostat", on, sub, power),
        hint: this._hint(tip),
        target: `<div class="big ${on ? "" : "dim"}">${range ? "" : `<button class="tk" data-act="step" data-d="-1" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>`}
          <div><b>${range || (Number.isFinite(target) ? f1(target) : "–")}<small>${esc(U)}</small></b><span>${on ? "Target" : "Your desired temperature"}</span></div>
          ${range ? "" : `<button class="tk" data-act="step" data-d="1" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button>`}</div>`,
        tiles: this._tiles(this._userTiles() || [
          Number.isFinite(room) ? { cls: "temp", label: d === "water_heater" ? "Water" : "Room", value: f1(room), unit: "°", art: ART.thermo(room, U === "°F" ? 50 : 10, U === "°F" ? 86 : 30), foot: Number.isFinite(target) ? `${on ? "Target" : "Desired"} ${f1(target)}°` : "" } : null,
          Number.isFinite(hum) ? { cls: "hum", label: "Humidity", value: Math.round(hum), unit: "%", art: ART.ring(hum), foot: hum < 35 ? "Dry air" : hum <= 60 ? "Comfortable" : "Humid" } : null,
          w ? { e: w.entity_id, cls: "sky", label: "Outside", value: Number.isFinite(out) ? Math.round(out) : null, unit: "°", art: ART.icon(WX_ICON[w.state] || "mdi:weather-partly-cloudy"), foot: WX_TEXT[w.state] || word(w.state) } : null,
          pwId ? { e: pwId, cls: on && pw > 0 ? "power" : "idle", label: "Power", value: Number.isFinite(pw) && pw > 0 ? Math.round(pw) : "Off", unit: Number.isFinite(pw) && pw > 0 ? " W" : "", art: ART.icon("mdi:lightning-bolt"), foot: pw > 0 ? "Using now" : "Not using power" }
            : { cls: on ? "time" : "idle", label: "Mode", value: label(CTL_MODE, mode), unit: "", art: ART.icon(icn(CTL_MODE, mode, "mdi:thermostat")), foot: a.hvac_action ? word(a.hvac_action) : "" },
        ]),
        modes: d === "water_heater" ? this._chips("Mode", (a.operation_list || []).map((m) => ({ label: word(m), on: a.operation_mode === m, attrs: this._svc("water_heater.set_operation_mode", { operation_mode: m }) })))
          : this._chips("Mode", (a.hvac_modes || []).filter((m) => m !== "off").map((m) => ({ label: label(CTL_MODE, m), icon: icn(CTL_MODE, m, "mdi:thermostat"), on: s.state === m, attrs: this._svc("climate.set_hvac_mode", { hvac_mode: m }) }))),
        fan: this._chips("Fan speed", (a.fan_modes || []).map((m) => ({ label: label(CTL_FAN, m), icon: icn(CTL_FAN, m, "mdi:fan"), on: a.fan_mode === m, attrs: this._svc("climate.set_fan_mode", { fan_mode: m }) }))),
        swing: this._chips("Swing", (a.swing_modes || []).map((m) => ({ label: label(CTL_SWING, m), icon: icn(CTL_SWING, m, "mdi:arrow-oscillating"), on: a.swing_mode === m, attrs: this._svc("climate.set_swing_mode", { swing_mode: m }) }))),
        presets: this._chips("Preset", (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.preset_mode === m, attrs: this._svc("climate.set_preset_mode", { preset_mode: m }) }))),
      };
    }
    _water_heaterBlocks(s) { return this._climateBlocks(s); }

    _humidifierBlocks(s) {
      const a = s.attributes, on = s.state === "on", now = num(a.current_humidity, num(this._s(this._sensorOf("humidity"))?.state)), target = this._target();
      const dry = a.device_class === "dehumidifier";
      const tip = !Number.isFinite(now) || !Number.isFinite(target) ? null : Math.abs(now - target) < 3 ? ["Humidity is where you want it", `${Math.round(now)}% now`, "mdi:check-circle-outline", "#7ee2a8"]
        : (now > target) === dry ? [on ? `${dry ? "Drying" : "Adding moisture"}, ${Math.abs(Math.round(now - target))}% to go` : `${Math.round(now)}% now, your target is ${Math.round(target)}%`, on ? `${Math.round(now)}% → ${Math.round(target)}%` : "Turn it on to reach it", "mdi:water-percent", "#6fb6ff"]
        : ["No need to run it", `${Math.round(now)}% now, target ${Math.round(target)}%`, "mdi:sofa-outline", "#7ee2a8"];
      return {
        head: this._head(dry ? "mdi:air-humidifier-off" : "mdi:air-humidifier", on, on ? `${a.mode ? word(a.mode) + " · " : ""}${Number.isFinite(target) ? `to ${Math.round(target)}%` : "On"}` : this._state(s), this._svc("humidifier.toggle")),
        hint: this._hint(tip),
        target: `<div class="big ${on ? "" : "dim"}"><button class="tk" data-act="step" data-d="-1" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>
          <div><b>${Number.isFinite(target) ? Math.round(target) : "–"}<small>%</small></b><span>Target humidity</span></div><button class="tk" data-act="step" data-d="1" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button></div>`,
        tiles: this._tiles(this._userTiles() || [Number.isFinite(now) ? { cls: "hum", label: "Humidity", value: Math.round(now), unit: "%", art: ART.ring(now), foot: now < 35 ? "Dry air" : now <= 60 ? "Comfortable" : "Humid" } : null,
          ...this._kinBy((x, id) => id.startsWith("sensor.") && x.attributes.device_class !== "humidity").slice(0, 3).map((id) => this._sensorTile(id))]),
        modes: this._chips("Mode", (a.available_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.mode === m, attrs: this._svc("humidifier.set_mode", { mode: m }) }))),
      };
    }

    _fanBlocks(s) {
      const a = s.attributes, on = s.state === "on", f = a.supported_features || 0, pct = num(a.percentage);
      const sensors = this._kinBy((x, id) => id.startsWith("sensor."));
      const aq = sensors.find((id) => ["pm25", "aqi", "pm10"].includes(this._s(id).attributes.device_class));
      const aqv = num(this._s(aq)?.state), bad = Number.isFinite(aqv) && aqv > 35;
      const filt = sensors.find((id) => /filter/.test(id) && this._s(id).attributes.unit_of_measurement === "%"), fv = num(this._s(filt)?.state);
      const tip = Number.isFinite(fv) && fv < 15 ? ["Replace the filter soon", `${Math.round(fv)}% left`, "mdi:air-filter", "#ffb36b"]
        : aq ? (bad ? [on ? "Cleaning the air" : "The air needs cleaning", `${this._h.entities?.[aq]?.name || "Air quality"} ${Math.round(aqv)}`, on ? "mdi:air-purifier" : "mdi:alert-outline", "#ffb36b"]
          : ["The air is clean", on ? "Keeping it that way" : "No need to run it", "mdi:leaf", "#7ee2a8"]) : null;
      const steps = num(a.percentage_step, 0) >= 10 ? Math.round(100 / a.percentage_step) : 4;
      return {
        head: this._head(aq ? "mdi:air-purifier" : "mdi:fan", on, on ? [a.preset_mode && word(a.preset_mode), Number.isFinite(pct) && `${Math.round(pct)}%`].filter(Boolean).join(" · ") || "On" : this._state(s), this._svc("fan.toggle")),
        hint: this._hint(tip),
        tiles: this._tiles(this._userTiles() || [
          f & 1 ? { cls: on ? "net" : "idle", label: "Speed", value: on && Number.isFinite(pct) ? Math.round(pct) : "Off", unit: on && Number.isFinite(pct) ? "%" : "", art: ART.bars(on ? Math.max(1, Math.ceil((pct || 0) / 20)) : 0), foot: a.preset_mode ? word(a.preset_mode) : "" } : null,
          ...sensors.slice(0, 3).map((id) => this._sensorTile(id))]),
        presets: this._chips("Mode", (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: on && a.preset_mode === m, attrs: this._svc("fan.set_preset_mode", { preset_mode: m }) }))),
        speed: (f & 1 ? this._chips("Speed", Array.from({ length: Math.min(steps, 6) }, (_, i) => { const p = Math.round(((i + 1) * 100) / Math.min(steps, 6));
            return { label: steps <= 6 ? `Level ${i + 1}` : `${p}%`, icon: `mdi:fan-speed-${Math.min(3, i + 1)}`, on: on && Math.abs((pct || 0) - p) < 100 / Math.min(steps, 6) / 2, attrs: this._svc("fan.set_percentage", { percentage: p }) }; })) : "")
          + this._chips("Air flow", [f & 2 ? { label: a.oscillating ? "Oscillating" : "Oscillate", icon: "mdi:arrow-oscillating", on: !!a.oscillating, attrs: this._svc("fan.oscillate", { oscillating: !a.oscillating }) } : null,
            f & 4 ? { label: a.direction === "reverse" ? "Reverse" : "Forward", icon: "mdi:swap-horizontal", on: false, attrs: this._svc("fan.set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }) } : null].filter(Boolean)),
      };
    }

    _vacuumBlocks(s) {
      const a = s.attributes, st = s.state, off = st === "unavailable" || st === "unknown";
      const STATUS = { docked: "Docked", cleaning: "Cleaning", returning: "Returning to dock", paused: "Paused", idle: "Idle", error: "Needs help" };
      const batId = this._sensorOf("battery"), bat = num(a.battery_level, num(this._s(batId)?.state));
      const sub = [off ? "Offline" : STATUS[st] || word(st), Number.isFinite(bat) && `${Math.round(bat)}%`].filter(Boolean).join(" · ");
      const parts = this._kinBy((x, id) => id.startsWith("sensor.") && /brush|filter|mop|sensor_dirt|life/.test(id) && x.attributes.unit_of_measurement === "%").map((id) => ({ id, v: num(this._s(id).state) })).filter((p) => Number.isFinite(p.v));
      const worn = parts.filter((p) => p.v < 15).sort((x, y) => x.v - y.v);
      const tip = off ? ["The vacuum is offline", "Check that it is on and on its dock", "mdi:wifi-off", "#ff7a90"]
        : st === "error" ? ["The vacuum needs help", a.status || "Check it for a stuck brush or a full bin", "mdi:alert-circle-outline", "#ff7a90"]
        : st === "cleaning" ? ["Cleaning", a.status && a.status !== "Cleaning" ? a.status : "", "mdi:robot-vacuum", "#8e9dff"]
        : worn.length ? [`${this._h.entities?.[worn[0].id]?.name || "A part"} needs replacing soon`, `${Math.round(worn[0].v)}% left`, "mdi:wrench-outline", "#ffb36b"]
        : ["Ready to clean", parts.length ? "All parts are in good shape" : "", "mdi:check-circle-outline", "#7ee2a8"];
      const busy = ["cleaning", "paused", "returning"].includes(st);
      const btn = (icon, text, svc, cls = "", dis = false) => `<button class="${cls}" ${this._svc(svc)} ${dis ? "disabled" : ""}><ha-icon icon="${icon}"></ha-icon>${text}</button>`;
      return {
        head: this._head("mdi:robot-vacuum", st === "cleaning" || st === "returning", sub, ""),
        hint: this._hint(tip),
        actions: `<div class="acts ${busy ? "four" : ""}" ${off ? 'aria-disabled="true"' : ""}>${st === "cleaning" ? btn("mdi:pause", "Pause", "vacuum.pause", "pri") : btn("mdi:play", st === "paused" ? "Resume" : "Clean", "vacuum.start", "pri")}
          ${busy ? btn("mdi:stop", "Stop", "vacuum.stop") : ""}${btn("mdi:home-import-outline", "Dock", "vacuum.return_to_base", "", st === "docked")}${btn("mdi:map-marker-radius-outline", "Find", "vacuum.locate")}</div>`,
        tiles: this._tiles(this._userTiles() || [
          Number.isFinite(bat) ? { e: batId, cls: bat < 20 ? "warn" : "air", label: "Battery", value: Math.round(bat), unit: "%", art: ART.battery(bat), foot: st === "docked" ? (bat >= 100 ? "Fully charged" : "Charging") : STATUS[st] || "" } : null,
          a.fan_speed ? { cls: "time", label: "Suction", value: label(CTL_SUCTION, a.fan_speed), unit: "", art: ART.bars(Math.max(1, (a.fan_speed_list || []).indexOf(a.fan_speed) + 1)), foot: "For the next clean" } : null,
          parts.length ? { cls: worn.length ? "warn" : "net", label: "Parts", value: Math.round(Math.min(...parts.map((p) => p.v))), unit: "%", art: ART.bars(Math.max(1, Math.ceil(Math.min(...parts.map((p) => p.v)) / 20))), foot: worn.length ? `${worn.length} need${worn.length === 1 ? "s" : ""} care` : "All good" } : null,
          ...this._kinBy((x, id) => id.startsWith("sensor.") && ["area", "duration"].includes(x.attributes.device_class)).slice(0, 2).map((id) => this._sensorTile(id))]),
        suction: this._chips("Suction", (a.fan_speed_list || []).map((f) => ({ label: label(CTL_SUCTION, f), icon: icn(CTL_SUCTION, f, "mdi:fan"), on: a.fan_speed === f, attrs: this._svc("vacuum.set_fan_speed", { fan_speed: f }) }))),
      };
    }

    _media_playerBlocks() {
      const rId = this._remote(), mId = this._media(), r = this._s(rId), m = this._s(mId), a = m?.attributes || {};
      const on = this._isOnState(m) || r?.state === "on", keys = keyMap(this, rId, mId, this._c.commands);
      const app = r?.attributes.current_activity || a.app_name || a.source || "";
      const playing = m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
      const f = a.supported_features || 0, ep = a.media_season && a.media_episode ? `S${a.media_season} · E${a.media_episode}` : a.media_artist || a.media_series_title || "";
      const pos = num(a.media_position, 0) + (m?.state === "playing" && a.media_position_updated_at ? (Date.now() - new Date(a.media_position_updated_at)) / 1000 : 0), dur = num(a.media_duration);
      const clock = (x) => { x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), mm = Math.floor((x % 3600) / 60), ss = String(x % 60).padStart(2, "0"); return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`; };
      const k = (key, icon, lbl, cls = "") => keys[key] ? `<button class="tk ${cls}" data-act="key" data-k="${key}" aria-label="${lbl}" title="${lbl}" ${on ? "" : "disabled"}><ha-icon icon="${icon}"></ha-icon></button>` : "";
      const ms = (svc, icon, lbl, cls = "") => `<button class="tc ${cls}" ${this._svc(svc, {}, mId)} aria-label="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const vol = a.volume_level != null ? Math.round(a.volume_level * 100) : null;
      const list = this._c.apps?.length ? this._c.apps : (r?.attributes.activity_list || a.source_list || []).slice(0, 8);
      const pwr = rId ? this._svc("remote.toggle", {}, rId) : mId ? this._svc("media_player.toggle", {}, mId) : "";
      return {
        head: this._head("mdi:television", on, on ? app || "On" : "Off", pwr),
        now: !on ? `<button class="tvh off" ${pwr}><span class="ic"><ha-icon icon="mdi:power"></ha-icon></span><div class="t"><small>Standby</small><b>The TV is off</b><span>Tap to turn it on</span></div></button>`
          : playing ? `<div class="tvh now">${a.entity_picture ? `<div class="bg" style="background-image:url('${esc(a.entity_picture)}')"></div>` : ""}
            <div class="row">${a.entity_picture ? `<img alt="" src="${esc(a.entity_picture)}">` : `<span class="ic"><ha-icon icon="mdi:television-play"></ha-icon></span>`}
              <div class="t"><small>${esc(app || "Playing")}${m.state === "paused" ? " · paused" : ""}</small><b>${esc(a.media_title)}</b>${ep ? `<span>${esc(ep)}</span>` : ""}</div></div>
            ${dur > 0 ? `<div class="prog"><i style="width:${Math.min(100, (pos / dur) * 100).toFixed(2)}%"></i></div><div class="times"><span>${clock(pos)}</span><span>-${clock(dur - pos)}</span></div>` : ""}
            <div class="ctl2">${f & 16 ? ms("media_player.media_previous_track", "mdi:skip-previous", "Previous", "sm") : ""}${f & 1 || f & 16384 ? ms("media_player.media_play_pause", m.state === "playing" ? "mdi:pause" : "mdi:play", m.state === "playing" ? "Pause" : "Play", "big") : ""}${f & 32 ? ms("media_player.media_next_track", "mdi:skip-next", "Next", "sm") : ""}</div></div>`
          : `<div class="tvh"><span class="ic"><ha-icon icon="mdi:television"></ha-icon></span><div class="t"><small>Now on TV</small><b>${esc(app || "Home screen")}</b><span>${vol != null ? `Volume ${vol}%${a.is_volume_muted ? ", muted" : ""}` : ""}</span></div></div>`,
        apps: list.length ? `<div class="chips apps">${list.map((x) => `<button data-act="app" data-app="${esc(x)}" class="${x === app ? "cur" : ""}" ${on ? "" : "disabled"}>${esc(x)}</button>`).join("")}</div>` : "",
        remote: rId || keys.up ? `<div class="tvr"><div class="dpad">${k("up", "mdi:chevron-up", "Up", "u")}${k("left", "mdi:chevron-left", "Left", "l")}
            <button class="ok" data-act="key" data-k="ok" aria-label="OK" ${on ? "" : "disabled"}>OK</button>${k("right", "mdi:chevron-right", "Right", "r")}${k("down", "mdi:chevron-down", "Down", "d")}</div>
            <div class="keys">${k("back", "mdi:arrow-u-left-top", "Back")}${k("home", "mdi:home-outline", "Home")}${k("play_pause", "mdi:play-pause", "Play or pause")}${k("mute", a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-high", "Mute")}</div>
            <div class="vol">${k("vol_down", "mdi:minus", "Volume down")}<div class="bar ${vol == null ? "off" : ""}" style="--p:${vol ?? 0}%"><i></i><span>${vol == null ? "Volume" : `${vol}%`}</span></div>${k("vol_up", "mdi:plus", "Volume up")}</div></div>` : "",
      };
    }
  }
  ControlCard.prototype._remoteBlocks = ControlCard.prototype._media_playerBlocks;
  ControlCard.css = `
    .ctl { box-sizing:border-box; padding:calc(20px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent; }
    button:disabled { opacity:.4; cursor:default; }
    .hd { display:flex; align-items:center; gap:12px; }
    .ap { width:48px; height:48px; flex:none; border-radius:calc(15px * var(--halcyon-round, 1)); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted); --mdc-icon-size:26px; }
    .ap.on { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); color:var(--halcyon-accent, var(--primary-color)); }
    .tt { flex:1; min-width:0; display:flex; flex-direction:column; }
    .tt small, .tt span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt b { font-size:21px; font-weight:650; letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pw, .x { width:42px; height:42px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
    .pw.on { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); } .x { background:transparent; color:var(--halcyon-muted); }
    .tip { display:flex; align-items:center; gap:12px; padding:11px 13px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 12%, var(--halcyon-surface-2, rgba(127,127,127,.08))); }
    .tip > span { flex:none; width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--c); color:#10141c; --mdc-icon-size:21px; }
    .tip > div { display:flex; flex-direction:column; min-width:0; } .tip b { font-size:15.5px; font-weight:650; } .tip small { font-size:13px; color:var(--halcyon-muted); }
    .big { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:2px 4px; }
    .big > div { text-align:center; display:flex; flex-direction:column; }
    .big b { font-size:60px; font-weight:650; letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; } .big b small { font-size:18px; font-weight:600; line-height:0; color:var(--halcyon-muted); margin-left:2px; }
    .big span { font-size:13.5px; color:var(--halcyon-muted); margin-top:6px; } .big.dim b { color:var(--halcyon-muted); }
    .tk { width:52px; height:52px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; transition:transform .1s; }
    .big .tk { width:58px; height:58px; --mdc-icon-size:26px; } .tk:active, .chips button:active, .acts button:active { transform:scale(.94); }
    .bento { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .wb { position:relative; text-align:left; display:grid; grid-template-columns:minmax(0,1fr) auto; grid-template-rows:auto auto 1fr; column-gap:6px; padding:11px 13px; border-radius:calc(18px * var(--halcyon-round, 1)); color:#fff; overflow:hidden; box-shadow:inset 0 1px 0 rgba(255,255,255,.25); cursor:default; }
    .wb[data-act] { cursor:pointer; }
    .wb::before { content:""; position:absolute; inset:0; background:radial-gradient(120% 70% at 80% 0%, rgba(255,255,255,.28), transparent 60%); pointer-events:none; } .wb > * { position:relative; }
    .wb small { grid-column:1; grid-row:1; font-size:12px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .wb > b { grid-column:1; grid-row:2; font-size:22px; font-weight:700; letter-spacing:-.02em; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .wb > b i { font-style:normal; font-size:12px; font-weight:600; opacity:.85; }
    .wb > span { grid-column:1 / -1; grid-row:3; align-self:end; margin-top:6px; font-size:12px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .art { grid-column:2; grid-row:1 / 3; width:48px; height:46px; display:flex; align-items:center; justify-content:center; } .art svg { width:100%; height:100%; } .art .big { --mdc-icon-size:34px; opacity:.9; }
    .wb.temp { background:linear-gradient(160deg, #de535f, #d9404f); } .wb.power { background:linear-gradient(160deg, #c56a30, #c25a1c); } .wb.air { background:linear-gradient(160deg, #1d946c, #0e7f5e); }
    .wb.sky { background:linear-gradient(160deg, #5380dc, #4a6cf7); } .wb.time { background:linear-gradient(160deg, #7279da, #5b4fe0); } .wb.net { background:linear-gradient(160deg, #268f9a, #1b7f9e); }
    .wb.warn { background:linear-gradient(160deg, #d16248, #cc4436); } .wb.hum { background:linear-gradient(160deg, #3383e0, #2468e0); } .wb.sun { background:linear-gradient(160deg, #d85c34, #d9502a); }
    .wb.wind { background:linear-gradient(160deg, #b05fd5, #6a5cff); } .wb.rain { background:linear-gradient(160deg, #d4568f, #9b2f86); } .wb.own { background:var(--c); }
    .wb.idle { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; box-shadow:none; } .wb.idle::before { display:none; } .wb.idle > b, .wb.idle .art { opacity:.7; }
    .wb.idle .art svg { filter:invert(var(--halcyon-dark-invert, 0)); }
    .sec > small { display:block; font-size:13px; color:var(--halcyon-muted); margin:0 0 8px 2px; }
    .chips { display:flex; flex-wrap:wrap; gap:8px; }
    .chips button { display:inline-flex; align-items:center; gap:7px; min-height:42px; padding:0 15px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-size:14.5px; font-weight:600; --mdc-icon-size:18px; }
    .chips button.cur { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .acts { display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px; } .acts.four { grid-template-columns:1.5fr 1fr 1fr 1fr; } .acts[aria-disabled] { opacity:.4; pointer-events:none; }
    .acts button { display:flex; align-items:center; justify-content:center; gap:8px; height:52px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-weight:600; font-size:14.5px; --mdc-icon-size:20px; }
    .acts .pri { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .tvh { position:relative; display:flex; flex-direction:column; gap:12px; padding:16px; border-radius:calc(20px * var(--halcyon-round, 1)); overflow:hidden; text-align:left;
      background:linear-gradient(150deg, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 70%, #fff 0%), color-mix(in srgb, var(--halcyon-accent, #5b4fe0) 55%, #000)); color:#fff; }
    .tvh:not(.now) { flex-direction:row; align-items:center; } .tvh.off { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; width:100%; }
    .tvh .bg { position:absolute; inset:-20px; background-size:cover; background-position:center; filter:blur(26px) saturate(1.3) brightness(.55); } .tvh > * { position:relative; }
    .tvh .row { display:flex; gap:14px; align-items:center; } .tvh img { width:64px; height:92px; object-fit:cover; border-radius:10px; flex:none; box-shadow:0 6px 18px rgba(0,0,0,.35); }
    .tvh .ic { width:52px; height:52px; flex:none; border-radius:16px; display:grid; place-items:center; background:rgba(255,255,255,.18); --mdc-icon-size:28px; } .tvh.off .ic { background:var(--halcyon-surface, rgba(127,127,127,.14)); }
    .tvh .t { display:flex; flex-direction:column; min-width:0; } .tvh .t small, .tvh .t span { font-size:13px; opacity:.8; } .tvh .t b { font-size:19px; font-weight:650; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .prog { height:5px; border-radius:3px; background:rgba(255,255,255,.25); overflow:hidden; } .prog i { display:block; height:100%; background:#fff; border-radius:3px; }
    .times { display:flex; justify-content:space-between; font-size:12px; opacity:.8; margin-top:-6px; font-variant-numeric:tabular-nums; }
    .ctl2 { display:flex; justify-content:center; align-items:center; gap:18px; } .tc { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:26px; }
    .tc.big { width:56px; height:56px; background:#fff; color:#111; --mdc-icon-size:30px; }
    .apps button { min-height:40px; }
    .tvr { display:flex; flex-direction:column; align-items:center; gap:14px; }
    .dpad { width:min(230px, 70%); aspect-ratio:1; display:grid; grid-template:repeat(3, 1fr) / repeat(3, 1fr); border-radius:50%; background:color-mix(in srgb, currentColor 7%, var(--halcyon-surface-2, transparent)); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent); --mdc-icon-size:30px; }
    .dpad .tk { width:auto; height:auto; background:none; } .dpad .u { grid-area:1/2; } .dpad .l { grid-area:2/1; } .dpad .r { grid-area:2/3; } .dpad .d { grid-area:3/2; }
    .ok { grid-area:2/2; place-self:center; width:84%; height:84%; margin:0; padding:0; border-radius:50%; display:grid; place-items:center; text-align:center; font-weight:650; font-size:16px; background:var(--halcyon-surface, var(--card-background-color)); box-shadow:var(--halcyon-tile-shadow, 0 2px 10px rgba(0,0,0,.15)); }
    .keys { display:flex; gap:12px; } .vol { width:100%; display:flex; align-items:center; gap:10px; }
    .bar { flex:1; position:relative; height:44px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); overflow:hidden; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .bar i { position:absolute; inset:0 auto 0 0; width:var(--p); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 40%, transparent); } .bar span { position:relative; display:grid; place-items:center; height:100%; font-size:13.5px; font-weight:600; }
    .bar.off i { display:none; } .muted { color:var(--halcyon-muted); }
    @media (hover:hover) { .chips button:hover, .tk:hover, .acts button:hover, .pw:hover { filter:brightness(1.12); } }
  `;

  class HalcyonPopup extends HTMLElement {
    open(entityId) {
      this._id = entityId;
      const ha = document.querySelector("home-assistant"), hass = ha?.hass, s = hass?.states[entityId];
      if (!hass) return;
      const domain = entityId.split(".")[0], kind = POPUP_CARD[domain] && !(domain === "sensor" && !Number.isFinite(parseFloat(s?.state))) ? POPUP_CARD[domain] : null;
      if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); window.__halcyonStyle?.(this); }
      this.shadowRoot.innerHTML = `<style>${POPUP_CSS}</style><dialog aria-label="${esc(s?.attributes.friendly_name || entityId)}"><div class="in" tabindex="-1" autofocus><span class="grab"></span>
        <header><ha-state-icon class="hi"></ha-state-icon><span class="tx"><b>${esc(s?.attributes.friendly_name || entityId)}</b><small class="st"></small></span>
          <button class="x" data-act="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button></header>
        <div class="body"></div>
        <footer><button class="pill" data-act="ha"><ha-icon icon="mdi:cog-outline"></ha-icon>History and settings</button></footer></div></dialog>`;
      const body = this.shadowRoot.querySelector(".body");
      if (kind) {
        const card = document.createElement(`halcyon-${kind}-card`);
        const conf = { type: `custom:halcyon-${kind}-card`, more_info: "home-assistant", css: "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .name, .tx b.disp, .top .tx, .who, .h b { display:none; } .slider { min-height:170px; } .dial { min-height:260px; }" };
        if (kind === "security") conf.alarm = entityId; else if (kind === "agenda") conf.entities = [entityId]; else conf.entity = entityId;
        if (kind === "sensor") conf.hours = 24;
        // the Control card brings its own header (room, name, power and close), so the pop-up's own one steps aside
        if (kind === "control") { conf.close = true; conf.css = "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .ctl { padding:6px 10px 4px; }";
          this.shadowRoot.querySelector("dialog").classList.add("own"); }
        card.setConfig(conf); card.style.setProperty("--h", { light: "260px", climate: "360px", sensor: "200px", media: "160px", remote: "420px" }[kind] || "0");
        body.append(card); this._card = card;
      } else { this._card = null; }
      const d = this.shadowRoot.querySelector("dialog");
      d.addEventListener("click", (ev) => {
        if (ev.target === d) return d.close();
        const path = ev.composedPath(), el = path.find((n) => n.dataset?.act); if (!el) return;
        if (el.dataset.act === "close") return d.close();
        if (this._card && path.includes(this._card)) return;  // the card inside handles its own buttons
        else if (el.dataset.act === "ha") { d.close(); ha.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId, halcyon: true }, bubbles: true, composed: true })); }
        else if (el.dataset.act === "toggle") HalcyonCard.prototype._toggle.call({ _h: ha.hass, _s: (i) => ha.hass.states[i], _call: (sv, data) => { const [a, b] = sv.split("."); return ha.hass.callService(a, b, data); }, _more: () => {} }, entityId);
        else if (el.dataset.act === "svc") { const [a, b] = el.dataset.svc.split("."); ha.hass.callService(a, b, { entity_id: entityId }); }
      });
      d.addEventListener("close", () => { clearInterval(this._t); this.remove(); });
      const tick = () => {
        const h = ha.hass, st = h.states[entityId];
        const hi = this.shadowRoot.querySelector(".hi"); hi.hass = h; hi.stateObj = st;
        let txt = st ? st.state : ""; try { txt = h.formatEntityState(st); } catch {}
        this.shadowRoot.querySelector(".st").textContent = txt;
        if (this._card) this._card.hass = h;
        else if (this._gen !== st?.last_updated) { this._gen = st?.last_updated; body.innerHTML = this._generic(h, st, domain, txt); body.querySelectorAll("ha-state-icon").forEach((e) => { e.hass = h; e.stateObj = st; }); }
      };
      tick(); this._t = setInterval(tick, 400);
      d.showModal();
    }
    _generic(h, s, domain, txt) {
      if (!s) return `<div class="gen">Not found</div>`;
      const on = ["on", "open", "unlocked", "playing", "home"].includes(s.state);
      const btn = (svc, icon, label, cls = "") => `<button class="pill ${cls}" data-act="svc" data-svc="${svc}"><ha-icon icon="${icon}"></ha-icon>${label}</button>`;
      let row = "";
      if (domain === "cover") row = btn("cover.open_cover", "mdi:arrow-up", "Open") + btn("cover.stop_cover", "mdi:stop", "Stop") + btn("cover.close_cover", "mdi:arrow-down", "Close");
      else if (domain === "lock") row = s.state === "locked" ? btn("lock.unlock", "mdi:lock-open-variant-outline", "Unlock", "main") : btn("lock.lock", "mdi:lock-outline", "Lock", "main");
      else if (["light", "switch", "fan", "input_boolean", "humidifier", "siren", "valve", "automation"].includes(domain)) row = `<button class="pill main" data-act="toggle"><ha-icon icon="mdi:power"></ha-icon>${on ? "Turn off" : "Turn on"}</button>`;
      else if (["scene", "script"].includes(domain)) row = btn(`${domain}.turn_on`, "mdi:play", "Run", "main");
      else if (["button", "input_button"].includes(domain)) row = btn(`${domain}.press`, "mdi:gesture-tap", "Press", "main");
      else if (domain === "lawn_mower") row = btn("lawn_mower.start_mowing", "mdi:play", "Mow", "main") + btn("lawn_mower.dock", "mdi:home-import-outline", "Dock");
      return `<div class="gen"><span class="big ${on ? "on" : ""}"><ha-state-icon></ha-state-icon></span><span class="st">${esc(txt)}</span>${row ? `<div class="row">${row}</div>` : ""}</div>`;
    }
  }
  if (!customElements.get("halcyon-popup")) customElements.define("halcyon-popup", HalcyonPopup);
  const popup = (entityId) => { if (!entityId) return; const p = document.createElement("halcyon-popup"); document.body.append(p); p.open(entityId); };

  // Any card can open it: tap_action: { action: fire-dom-event, halcyon_popup: light.kitchen }
  window.addEventListener("ll-custom", (ev) => { if (ev.detail?.halcyon_popup) popup(ev.detail.halcyon_popup); });
  // Integration option "Use Halcyon pop-ups everywhere": every card's pop-up becomes ours (Home Assistant's stays one tap away)
  let everywhere = false;
  try { everywhere = new URL(import.meta.url).searchParams.get("popups") === "all"; } catch {}
  if (everywhere) window.addEventListener("hass-more-info", (ev) => {
    const d = ev.detail; if (!d?.entityId || d.halcyon || d.view || d.tab) return;
    ev.stopImmediatePropagation(); ev.stopPropagation(); popup(d.entityId);
  }, true);


  // ---------- Halcyon dashboard: builds the whole Halcyon layout from your own areas and devices.
  // New dashboard, then "strategy: { type: custom:halcyon }" (or pick Halcyon where Home Assistant lists strategies).
  // Options (all optional):
  //   title, columns (2-4), areas (only these, in this order), hide (entities to leave out),
  //   sections: which blocks go where, e.g. [{blocks: [welcome, weather], span: 2}, {heading: Rooms, blocks: [rooms]}, {blocks: [{type: tile, entity: light.x}]}]
  //     blocks: welcome, modes, rooms ({rooms: {from: 0, to: 2}}), weather, climate, media, people, security, vacuum, sensors, energy, agenda, or any card
  //   cards: options added to a block's cards, e.g. {welcome: {clock: true, name: Sam}, rooms: {color: "#7cc4ff"}}
  //   extra: more cards at the end, any kind.
  // "Take control" in the dashboard menu turns it into ordinary cards you can edit one by one.
  // The layout's own settings in Edit dashboard: no YAML needed
  class HalcyonStrategyEditor extends HTMLElement {
    setConfig(config) { this._c = { ...config }; this._render(); }
    set hass(h) { this._h = h; this._render(); }
    _render() {
      if (!this._h || !this._c) return;
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) => ({ title: "Title", layout: "Layout", columns: "Columns on a wide screen", areas: "Rooms to show, in this order (empty: all)",
          hide: "Leave out these devices", name: "Name in the greeting (empty: the person who is signed in)" })[s.name];
        this._form.computeHelper = (s) => ({ layout: "Home: a greeting and every device, with weather, modes and climate beside them. Rooms: a card for each room.",
          areas: "Rooms come from Settings > Areas. Give your devices an area to see them in a room." })[s.name];
        this._form.addEventListener("value-changed", (ev) => {
          const config = { ...this._c, ...ev.detail.value };
          for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null || (Array.isArray(config[k]) && !config[k].length)) delete config[k];
          if (config.name) config.cards = { ...(config.cards || {}), welcome: { ...(config.cards?.welcome || {}), name: config.name } };
          else if (config.cards?.welcome) { const { name, ...rest } = config.cards.welcome; config.cards = { ...config.cards, welcome: rest }; }
          delete config.name;
          this._c = config;
          this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
        });
        this.append(this._form);
      }
      const home = this._c.type === "custom:halcyon-home";
      this._form.hass = this._h;
      this._form.schema = [
        { name: "title", selector: { text: {} } },
        ...(home ? [] : [{ name: "layout", selector: { select: { mode: "list", options: [{ value: "rooms", label: "Rooms" }, { value: "home", label: "Home" }] } } }]),
        { name: "columns", selector: { number: { min: 2, max: 4, mode: "slider" } } },
        { name: "name", selector: { text: {} } },
        { name: "areas", selector: { area: { multiple: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
      ];
      this._form.data = { layout: "rooms", columns: 3, ...this._c, name: this._c.cards?.welcome?.name || "" };
    }
  }
  if (!customElements.get("halcyon-strategy-editor")) customElements.define("halcyon-strategy-editor", HalcyonStrategyEditor);

  class HalcyonDashboardStrategy extends HTMLElement {
    static getConfigElement() { return document.createElement("halcyon-strategy-editor"); }
    static async generate(config, hass) {
      config = { ...config };
      const reg = hass.entities || {}, devs = hass.devices || {}, hide = new Set(config.hide || []);
      const visible = (id) => { const e = reg[id]; return !hide.has(id) && hass.states[id] && !(e && (e.hidden || e.entity_category)); };
      const all = Object.keys(hass.states).filter(visible);
      const of = (...domains) => all.filter((id) => domains.includes(id.split(".")[0]));
      const dc = (id) => hass.states[id]?.attributes.device_class;
      const areaOf = (id) => reg[id]?.area_id || devs[reg[id]?.device_id]?.area_id || null;
      const name = (id) => hass.states[id]?.attributes.friendly_name || id;
      const C = (t, o) => ({ type: `custom:halcyon-${t}-card`, ...o });
      const full = { grid_options: { columns: "full", rows: "auto" } }, half = { grid_options: { columns: 12, rows: "auto" } }, quarter = { grid_options: { columns: 6, rows: "auto" } };

      const temps = of("sensor").filter((id) => dc(id) === "temperature"), hums = of("sensor").filter((id) => dc(id) === "humidity");
      const weather = of("weather")[0], climate = of("climate"), alarm = of("alarm_control_panel")[0], locks = of("lock");
      const scenes = of("scene", "script").slice(0, 6), players = of("media_player"), people = of("person");
      const vacuums = of("vacuum"), cals = of("calendar"), energy = of("sensor").find((id) => dc(id) === "energy"), power = of("sensor").find((id) => dc(id) === "power");
      const doors = of("binary_sensor").filter((id) => ["door", "window", "garage_door", "opening"].includes(dc(id)));
      const energies = of("sensor").filter((id) => dc(id) === "energy");
      // a dropdown helper named like "House mode" becomes the Modes card's buttons
      const modeSel = of("input_select", "select").find((id) => /mode/i.test(id + " " + name(id)) && (hass.states[id].attributes.options || []).length > 1);
      // six devices of different kinds for the Home layout's panel
      const mix = (() => { const out = []; for (const d of ["climate", "fan", "media_player", "vacuum", "switch", "light", "cover", "lock", "humidifier"]) { const e = of(d).find((id) => !out.includes(id)); if (e) out.push(e); }
        for (const e of of("light", "switch", "fan", "cover", "lock")) if (out.length < 6 && !out.includes(e)) out.push(e); return out.slice(0, 6); })();

      // Rooms: Home Assistant's areas, each with its lights, switches, fans, covers and locks
      const ROOM = ["light", "switch", "fan", "cover", "lock", "humidifier", "valve", "media_player"];
      const ICON = { living: "mdi:sofa-outline", lounge: "mdi:sofa-outline", kitchen: "mdi:silverware-fork-knife", bed: "mdi:bed-outline", bath: "mdi:shower",
        office: "mdi:desk", study: "mdi:desk", garden: "mdi:flower-outline", garage: "mdi:garage", hall: "mdi:door", kid: "mdi:teddy-bear", dining: "mdi:table-chair" };
      const areas = Object.values(hass.areas || {});
      const order = config.areas ? config.areas.map((a) => areas.find((x) => x.area_id === a || x.name === a)).filter(Boolean) : areas;
      const rooms = order.map((a) => {
        const ents = all.filter((id) => areaOf(id) === a.area_id);
        // "Kitchen Lights" in the Kitchen card is just "Lights"
        const short = (id) => { const n = name(id), r = n.replace(new RegExp("^" + a.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*", "i"), "").trim();
          return r && r !== n ? r.charAt(0).toUpperCase() + r.slice(1) : null; };
        const devices = ents.filter((id) => ROOM.includes(id.split(".")[0])).slice(0, 6).map((id) => (short(id) ? { entity: id, name: short(id) } : id));
        if (!devices.length) return null;
        const key = Object.keys(ICON).find((k) => a.name.toLowerCase().includes(k));
        return C("room", { name: a.name, icon: a.icon || ICON[key] || "mdi:home-outline",
          temperature: ents.find((id) => dc(id) === "temperature"), humidity: ents.find((id) => dc(id) === "humidity"), entities: devices, ...half });
      }).filter(Boolean);
      if (!rooms.length) { // no areas yet: one card per kind of device
        for (const [label, icon, d] of [["Lights", "mdi:lightbulb-group-outline", ["light"]], ["Switches", "mdi:toggle-switch-outline", ["switch", "fan", "humidifier"]], ["Blinds and doors", "mdi:window-shutter", ["cover", "lock", "valve"]]]) {
          const e = of(...d).slice(0, 6); if (e.length) rooms.push(C("room", { name: label, icon, entities: e, ...half }));
        }
      }

      // Blocks the layout is made of. config.sections picks which ones, in what order and how wide; config.cards adds options to them.
      const roomsAll = rooms;
      const B = {
        welcome: () => [C("welcome", { weather, entities: [temps[0], alarm, locks[0]].filter(Boolean), ...full })],
        modes: () => modeSel ? [C("modes", { entity: modeSel, ...full })] : scenes.length ? [C("modes", { entities: scenes, ...full })] : [],
        rooms: (o) => roomsAll.slice(o.from || 0, o.to ?? roomsAll.length),
        weather: () => weather ? [C("weather", { entity: weather, ...half })] : [],
        climate: (o) => climate.slice(0, o.count || 1).map((e) => C("climate", { entity: e, ...half })),
        media: () => players.length ? [C("media", { entity: players.find((p) => hass.states[p].state === "playing") || players[0], ...full })] : [],
        people: () => people.length ? [C("people", { entities: people, ...half })] : [],
        security: () => alarm || locks.length || doors.length ? [C("security", { alarm, entities: [...locks, ...doors].slice(0, 6), ...half })] : [],
        vacuum: () => vacuums.slice(0, 2).map((e) => C("vacuum", { entity: e, ...half })),
        sensors: () => [temps[0], hums[0]].filter(Boolean).map((e) => C("sensor", { entity: e, ...quarter })),
        energy: () => energy ? [C("energy", { entity: energy, power, ...(energies.length > 1 ? { devices: energies.filter((e) => e !== energy).slice(0, 4) } : {}), ...half })] : [],
        agenda: () => cals.length ? [C("agenda", { entities: cals.slice(0, 3), ...half })] : [],
        devices: () => [C("devices", { title: "Devices", tabs: true, search: true, columns: 3, rows: 3, ...full })],
        camera: () => of("camera").slice(0, 1).map((e) => C("camera", { entity: e, grid_options: { columns: "full", rows: 4 } })),
      };
      const DEFAULT = [
        { blocks: ["welcome", "modes", { rooms: { to: 2 } }], span: 2 },
        { blocks: ["weather", "climate"] },
        { blocks: ["media", { rooms: { from: 2 } }], span: 2 },
        { blocks: ["people", "security", "vacuum", "sensors"] },
        { blocks: ["energy", "agenda"] },
      ];
      // The Home layout, row by row: the greeting (8 of 12 columns) beside weather and modes, every device beside climate, then energy, camera and security.
      // Fixed heights keep the rows level: 7 rows of the grid each, weather 3 and modes 4.
      const R = (rows) => ({ grid_options: { columns: "full", rows } });
      const HOME = [
        { blocks: [{ welcome: { card: { media: players.slice(0, 4), ...R(7) } } },
          { devices: { card: { title: "All devices", style: "large", tabs: false, search: false, columns: 3, rows: 2, entities: mix, ...R(7) } } }], span: 2 },
        { blocks: [{ weather: { card: { forecast: false, ...R(3) } } }, { modes: { card: { title: "Modes", columns: 2, ...R(4) } } },
          { climate: { card: { dial: "ticks", name: "Climate", ...R(7) } } }] },
        { blocks: [{ energy: { card: R(7) } }] },
        { blocks: [{ camera: { card: { title: "Camera", ...R(7) } } }] },
        { blocks: [{ security: { card: R(7) } }] },
      ];
      if (config.layout === "home" && !config.sections) config = { ...config, sections: HOME };
      const extra = config.cards || {};
      const sections = [];
      for (const sdef of config.sections || DEFAULT) {
        const list = Array.isArray(sdef) ? sdef : sdef.blocks || [];
        const cards = list.flatMap((b) => {
          if (typeof b === "object" && b.type) return [b]; // any card, as written
          const [key, opts] = typeof b === "string" ? [b, {}] : Object.entries(b)[0];
          // the layout's own settings first, then yours from config.cards
          return (B[key]?.(opts || {}) || []).map((c) => ({ ...c, ...(opts?.card || {}), ...(extra[key] || {}) }));
        });
        if (cards.length) sections.push({ type: "grid", ...((sdef.span || 1) > 1 ? { column_span: sdef.span } : {}), ...(sdef.heading ? {} : {}),
          cards: sdef.heading ? [{ type: "heading", heading: sdef.heading, heading_style: "title" }, ...cards] : cards });
      }
      if (config.extra?.length) sections.push({ type: "grid", column_span: 2, cards: config.extra });
      return { title: config.title || "Home", views: [{ title: config.title || "Home", path: "home", icon: "mdi:home-outline", type: "sections", max_columns: config.columns || 3, dense_section_placement: true, sections }] };
    }
  }
  if (!customElements.get("ll-strategy-dashboard-halcyon")) customElements.define("ll-strategy-dashboard-halcyon", HalcyonDashboardStrategy);
  // The same strategy with the Home layout, so it can be picked in Add dashboard without writing any YAML
  class HalcyonHomeStrategy extends HTMLElement {
    static getConfigElement() { return document.createElement("halcyon-strategy-editor"); }
    static async generate(config, hass) { return HalcyonDashboardStrategy.generate({ layout: "home", ...config }, hass); }
  }
  if (!customElements.get("ll-strategy-dashboard-halcyon-home")) customElements.define("ll-strategy-dashboard-halcyon-home", HalcyonHomeStrategy);
  window.customStrategies = window.customStrategies || [];
  if (!window.customStrategies.some((s) => s.type === "halcyon-home")) window.customStrategies.push({ type: "halcyon-home", strategyType: "dashboard", name: "Halcyon Home", description: "A greeting and every device on the left, weather, modes and climate on the right, then energy, camera and security in three columns.", documentationURL: "https://github.com/M1ck0/halcyon/blob/main/docs/home-layout.md" });
  if (!window.customStrategies.some((s) => s.type === "halcyon")) window.customStrategies.push({ type: "halcyon", strategyType: "dashboard", name: "Halcyon", description: "Your home in the Halcyon layout: welcome, weather, modes, a card for each room, climate, media and more.", documentationURL: DOCS });

  // For bug reports: Halcyon.report() in the browser console lists the versions, the browser and every Halcyon card on the
  // page with its config and the state of its entities, and copies it. Picture links, tokens, keys, passwords and
  // locations are left out, so the text is safe to paste into a public issue.
  const report = () => {
    const ha = document.querySelector("home-assistant"), h = ha?.hass;
    const secret = /token|password|passwd|secret|api_?key|entity_picture|access|latitude|longitude|gps|ssid|mac|ip_address|serial|email|stream_source|url$/i;
    const clean = (o) => JSON.parse(JSON.stringify(o ?? null, (k, v) => (k && secret.test(k) ? "(removed)" : v)));
    const cards = [];
    const walk = (root) => { for (const el of root.querySelectorAll("*")) { if (el.localName.startsWith("halcyon-") && el._c) cards.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
    walk(document);
    const theme = h?.selectedTheme?.theme || h?.themes?.default_theme;
    const lines = ["### Setup", "",
      `- Halcyon: ${new URL(import.meta.url).searchParams.get("v") || "?"}`, `- Home Assistant: ${h?.config?.version || "?"}`,
      `- Browser: ${navigator.userAgent}`, `- Screen: ${innerWidth}x${innerHeight} at ${devicePixelRatio}x, ${matchMedia("(pointer: coarse)").matches ? "touch" : "mouse"}`,
      `- Theme: ${theme || "default"}, ${h?.themes?.darkMode ? "dark" : "light"}`, `- Page: ${location.pathname}`, `- Halcyon UI off here: ${localStorage.getItem("halcyon-ui-off") ? "yes" : "no"}`, ""];
    for (const c of cards) {
      const ent = [...new Set(c._deps?.() || [])].filter(Boolean).slice(0, 20);
      lines.push(`### ${c.localName}`, "", "```yaml", "# config", JSON.stringify(clean(c._c), null, 2), "# entities",
        ...ent.map((id) => { const st = h?.states[id]; return `${id}: ${st ? JSON.stringify(clean({ state: st.state, attributes: st.attributes, platform: h.entities?.[id]?.platform })) : "(missing)"}`; }), "```", "");
    }
    if (!cards.length) lines.push("No Halcyon cards on this page.");
    const text = lines.join("\n");
    navigator.clipboard?.writeText(text).then(() => console.info("Halcyon: the report is copied. Paste it into the issue."), () => {});
    return text;
  };

  // ---------- Network: download and upload now with a line of the last hours, ping, speed test and data used.
  // detail: true makes it a whole page (a panel view): a range switch, peak and average, the speed test with a Run button,
  // data used, devices online and any extra rows such as Pi-hole.
  const RATE = { "bit/s": 1, "kbit/s": 1e3, "Mbit/s": 1e6, "Gbit/s": 1e9, "B/s": 8, "kB/s": 8e3, "MB/s": 8e6, "GB/s": 8e9,
    "KiB/s": 8192, "MiB/s": 8388608, "GiB/s": 8589934592 };
  const SIZE = { B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776 };
  // a speed in bits per second, or in bytes with unit: bytes
  const speed = (bps, bytes) => {
    if (!Number.isFinite(bps)) return ["–", ""];
    const v = bytes ? bps / 8 : bps, u = bytes ? ["B/s", "kB/s", "MB/s", "GB/s"] : ["bit/s", "kbit/s", "Mbit/s", "Gbit/s"];
    let i = 0, n = Math.abs(v);
    while (n >= 1000 && i < 3) { n /= 1000; i++; }
    return [fmt(Math.sign(v) * n, n < 10 && i ? 1 : 0), u[i]];
  };
  const size = (b) => { let i = 0, n = b; const u = ["B", "kB", "MB", "GB", "TB"]; while (n >= 1000 && i < 4) { n /= 1000; i++; } return [fmt(n, n < 10 && i ? 1 : 0), u[i]]; };
  const ago = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

  class NetworkCard extends HalcyonCard {
    static options = ["hours"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) {
      const rates = stub(hass, ["sensor"], (s) => s.attributes.device_class === "data_rate");
      return { type: "custom:halcyon-network-card", download: rates.find((i) => /down|recv|receiv|in\b/i.test(i)) || rates[0], upload: rates.find((i) => /up|sent|send|out\b/i.test(i)) || rates[1] };
    }
    static getConfigForm() {
      const rate = { entity: { domain: "sensor", device_class: "data_rate" } };
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "download", required: true, selector: rate }, { name: "upload", selector: rate }] },
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "online", selector: { entity: { domain: "binary_sensor" } } }] },
        { name: "latency", selector: { entity: { domain: "sensor" } } },
        { type: "expandable", name: "", title: "Speed test", schema: [{ type: "grid", name: "", schema: [
          { name: "speedtest_download", selector: rate }, { name: "speedtest_upload", selector: rate }, { name: "speedtest_ping", selector: { entity: { domain: "sensor" } } }] }] },
        { name: "data", selector: { entity: { multiple: true, domain: "sensor" } } },
        { name: "devices", selector: { entity: { multiple: true, domain: ["device_tracker", "sensor"] } } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { type: "grid", name: "", schema: [{ name: "detail", selector: { boolean: {} } }, { name: "bytes", selector: { boolean: {} } }] },
        { name: "navigation_path", selector: { text: {} } },
      ], computeLabel: (s) => ({ download: "Download now", upload: "Upload now", name: "Name", online: "Internet connection (optional)",
        latency: "Ping in ms (optional)", speedtest_download: "Download", speedtest_upload: "Upload", speedtest_ping: "Ping",
        data: "Data used (optional)", devices: "Devices online (empty: every router-tracked device)", entities: "More rows, such as Pi-hole (optional)",
        detail: "Whole page (put it in a panel view)", bytes: "Show bytes (MB/s) instead of bits (Mbit/s)",
        navigation_path: "Open this page when tapped, such as your network page (optional)" })[s.name] };
    }
    _check(c) { if (!c.download) throw new Error("Pick a download speed sensor"); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 4; }
    _hours() { return this._range || num(this._c.hours, this._c.detail ? 24 : 6); }
    _trackers() {
      const list = ids(this._c.devices);
      if (list.length) return list;
      return this._pick(["device_tracker"], (s) => s.attributes.source_type === "router");
    }
    _deps() {
      const c = this._c;
      return [c.download, c.upload, c.online, c.latency, c.speedtest_download, c.speedtest_upload, c.speedtest_ping, ...ids(c.data), ...ids(c.entities), ...this._trackers()].filter(Boolean);
    }
    _extra() { return `${this._hours()}|${this._pts ? this._pts.n : "-"}`; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
    _bps(id, v) { const s = this._s(id); return num(v ?? s?.state) * (RATE[s?.attributes.unit_of_measurement] ?? 1e6); }
    async _load() {
      const c = this._c, list = [c.download, c.upload].filter(Boolean); if (!list.length || !this._h) return;
      const hours = this._hours(), start = new Date(Date.now() - hours * 3600e3).toISOString(), out = {};
      try {
        // five-minute statistics for a day or less (Home Assistant keeps those for ten days), hourly ones for longer
        for (const period of hours > 48 ? ["hour"] : ["5minute", "hour"]) {
          const r = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: list, period, types: ["mean", "max"] });
          for (const id of list) out[id] = (r[id] || []).map((x) => ({ t: x.start, v: this._bps(id, x.mean), m: this._bps(id, x.max ?? x.mean) })).filter((p) => Number.isFinite(p.v));
          if (list.every((id) => out[id].length >= 3)) break;
        }
        if (list.some((id) => out[id].length < 3)) {
          const hr = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: list, minimal_response: true, no_attributes: true });
          for (const id of list) out[id] = (hr[id] || []).map((x) => ({ t: (x.lu ?? 0) * 1000, v: this._bps(id, x.s) })).filter((p) => Number.isFinite(p.v)).map((p) => ({ ...p, m: p.v }));
        }
      } catch { /* no history: the card still shows the speeds now */ }
      this._pts = { ...out, n: Date.now() };
      this._paint();
    }
    _act(act, el) { if (act === "range") { this._range = num(el.dataset.r, 24); this._pts = null; this._paint(); this._load(); } }
    // download and upload as two lines on one scale
    _chart(tall) {
      const c = this._c, d = [...(this._pts?.[c.download] || [])], u = c.upload ? [...(this._pts?.[c.upload] || [])] : [];
      const nowD = this._bps(c.download), nowU = c.upload ? this._bps(c.upload) : NaN;
      if (Number.isFinite(nowD)) d.push({ v: nowD, m: nowD }); if (Number.isFinite(nowU)) u.push({ v: nowU, m: nowU });
      if (d.length < 2) return { svg: "", top: 0, d, u };
      const top = Math.max(1, ...d.map((p) => p.v), ...u.map((p) => p.v)) * 1.12, H = 40;
      const line = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 100).toFixed(2)} ${(H - (p.v / top) * (H - 2)).toFixed(2)}`).join(" ");
      const ld = line(d), lu = u.length > 1 ? line(u) : "";
      const grid = tall ? [0.25, 0.5, 0.75].map((f) => `<path class="g" d="M0 ${(H - f * (H - 2)).toFixed(2)} L100 ${(H - f * (H - 2)).toFixed(2)}" vector-effect="non-scaling-stroke"/>`).join("") : "";
      return { top, d, u, svg: `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${grid}<path class="a" d="${ld} L100 ${H} L0 ${H} Z"/>
        ${lu ? `<path class="lu" d="${lu}" vector-effect="non-scaling-stroke"/>` : ""}<path class="l" d="${ld}" vector-effect="non-scaling-stroke"/></svg>` };
    }
    _speed(bps) { const [v, u] = speed(bps, this._c.bytes); return `${v}<small>${u}</small>`; }
    _val(id) {
      const s = this._s(id); if (!s) return "–";
      const u = s.attributes.unit_of_measurement, v = num(s.state);
      if (u in RATE) return this._speed(v * RATE[u]);
      if (u in SIZE) { const [a, b] = size(v * SIZE[u]); return `${a}<small>${b}</small>`; }
      return Number.isFinite(v) ? `${fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0)}<small>${esc(u || "")}</small>` : esc(this._state(s));
    }
    _status() {
      const c = this._c, on = c.online ? this._s(c.online) : null, tr = this._trackers();
      const dev = ids(this._c.devices).length === 1 && tr[0]?.startsWith("sensor.") ? num(this._s(tr[0])?.state) : tr.filter((id) => this._s(id)?.state === "home").length;
      const off = on && on.state === "off";
      return { off, text: [on ? (off ? "Offline" : "Online") : "", tr.length ? `${fmt(dev)} device${dev === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") };
    }
    _html() {
      const c = this._c;
      if (!this._s(c.download)) return this._missing(c.download);
      return c.detail ? this._page() : this._small();
    }
    _small() {
      const c = this._c, st = this._status(), ch = this._chart(false);
      const chips = [
        c.latency && this._s(c.latency) ? ["mdi:pulse", "Ping", this._val(c.latency), c.latency] : null,
        c.speedtest_download && this._s(c.speedtest_download) ? ["mdi:speedometer", "Speed test", this._val(c.speedtest_download), c.speedtest_download] : null,
        ...ids(c.data).slice(0, 1).map((id) => ["mdi:swap-vertical", this._name(id), this._val(id), id]),
      ].filter(Boolean).slice(0, 2);
      const tap = c.navigation_path ? `data-act="nav" data-path="${esc(c.navigation_path)}"` : `data-act="more" data-e="${esc(c.download)}"`;
      return `<div class="wrap small">
        <button class="head" ${tap}><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(c.name || "Network")}</b><small class="muted">${esc(st.text || "Now")}</small></span>
          ${c.navigation_path ? `<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>` : ""}</button>
        <div class="now">
          <button class="rate" data-act="more" data-e="${esc(c.download)}"><span class="k"><i class="dl"></i>Download</span><b class="disp">${this._speed(this._bps(c.download))}</b></button>
          ${c.upload ? `<button class="rate" data-act="more" data-e="${esc(c.upload)}"><span class="k"><i class="ul"></i>Upload</span><b class="disp">${this._speed(this._bps(c.upload))}</b></button>` : ""}
        </div>
        <div class="chart">${ch.svg}</div>
        ${chips.length ? `<div class="chips">${chips.map(([icon, label, v, id]) => `<button class="chip" data-act="more" data-e="${esc(id)}"><ha-icon icon="${icon}"></ha-icon><span class="muted">${esc(label)}</span><b>${v}</b></button>`).join("")}</div>` : ""}
      </div>`;
    }
    _page() {
      const c = this._c, st = this._status(), ch = this._chart(true), hours = this._hours(), lang = this._h.locale?.language || navigator.language;
      const stat = (pts) => { const v = pts.slice(0, -1).map((p) => p.v); return v.length ? { peak: Math.max(...pts.slice(0, -1).map((p) => p.m)), avg: v.reduce((a, b) => a + b, 0) / v.length } : null; };
      const sd = stat(ch.d), su = stat(ch.u);
      const big = (id, cls, label, s) => `<button class="big" data-act="more" data-e="${esc(id)}"><span class="k"><i class="${cls}"></i>${label}</span>
        <b class="disp">${this._speed(this._bps(id))}</b>${s ? `<small class="muted pa"><span>Peak ${this._speed(s.peak)}</span><span>Average ${this._speed(s.avg)}</span></small>` : ""}</button>`;
      const t0 = new Date(Date.now() - hours * 3600e3), tm = new Date(Date.now() - hours * 1800e3);
      const when = (t) => hours > 48 ? t.toLocaleDateString(lang, { weekday: "short" }) : t.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
      const ranges = [[1, "1 h"], [24, "24 h"], [168, "7 days"]].map(([r, l]) => `<button class="${r === hours ? "sel" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("");
      const tests = [[c.speedtest_download, "Download", "mdi:download"], [c.speedtest_upload, "Upload", "mdi:upload"], [c.speedtest_ping, "Ping", "mdi:pulse"]].filter(([id]) => id && this._s(id));
      const last = tests.length ? this._s(tests[0][0]).last_updated : null;
      const tile = (id, label, icon) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="muted">${esc(label)}</span><b class="disp">${this._val(id)}</b></button>`;
      const tr = this._trackers().filter((id) => id.startsWith("device_tracker."));
      const online = tr.filter((id) => this._s(id)?.state === "home").sort((a, b) => this._name(a).localeCompare(this._name(b)));
      const extra = ids(c.entities).filter((id) => this._s(id));
      return `<div class="wrap page">
        <div class="top">
          <div class="head"><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
            <span class="tx"><b class="disp">${esc(c.name || "Network")}</b><small class="muted">${esc(st.text || "Live speed")}</small></span></div>
          <div class="seg" role="group" aria-label="Range">${ranges}</div>
        </div>
        <div class="bigs">${big(c.download, "dl", "Download", sd)}${c.upload ? big(c.upload, "ul", "Upload", su) : ""}
          ${c.latency && this._s(c.latency) ? `<button class="big" data-act="more" data-e="${esc(c.latency)}"><span class="k"><ha-icon icon="mdi:pulse"></ha-icon>Ping</span><b class="disp">${this._val(c.latency)}</b></button>` : ""}</div>
        <div class="plot">${ch.svg ? `<span class="max muted">${this._speed(ch.top / 1.12)}</span>${ch.svg}
          <div class="ticks muted"><span>${esc(when(t0))}</span><span>${esc(when(tm))}</span><span>Now</span></div>` : this._pts ? `<div class="muted nohist">No history yet. The line fills in as Home Assistant records the speed.</div>` : ""}</div>
        ${tests.length ? `<section><div class="sh"><b>Speed test</b><span class="muted">${last ? esc(ago(last)) : ""}</span>
            <button class="run" data-act="call" data-svc="homeassistant.update_entity" data-e="${esc(tests[0][0])}"><ha-icon icon="mdi:play"></ha-icon>Run test</button></div>
          <div class="tiles">${tests.map(([id, l, i]) => tile(id, l, i)).join("")}</div></section>` : ""}
        ${ids(c.data).length ? `<section><div class="sh"><b>Data used</b></div><div class="tiles">${ids(c.data).filter((id) => this._s(id)).map((id) => tile(id, this._name(id), "mdi:swap-vertical")).join("")}</div></section>` : ""}
        ${extra.length ? `<section><div class="sh"><b>More</b></div><div class="tiles">${extra.map((id) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble">${this._icon(id)}</span>
          <span class="muted">${esc(this._name(id))}</span><b class="disp">${this._val(id)}</b></button>`).join("")}</div></section>` : ""}
        ${tr.length ? `<section><div class="sh"><b>Devices online</b><span class="muted">${online.length} of ${tr.length}</span></div>
          <div class="devs">${online.map((id) => { const a = this._s(id).attributes; return `<button class="dev" data-act="more" data-e="${esc(id)}"><ha-icon icon="${esc(a.icon || "mdi:lan-connect")}"></ha-icon>
            <span><b>${esc(this._name(id))}</b><small class="muted">${esc(a.ip || a.host_name || "")}</small></span></button>`; }).join("") || `<span class="muted">Nothing online</span>`}</div></section>` : ""}
      </div>`;
    }
  }
  NetworkCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .head { display:flex; align-items:center; gap:12px; width:100%; min-width:0; }
    .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .bubble.bad { background:color-mix(in srgb, var(--halcyon-warn, #e0aa45) 24%, transparent); color:var(--halcyon-warn, #e0aa45); }
    .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
    .tx b { font-size:17px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:13px; }
    .chev { --mdc-icon-size:20px; opacity:.5; }
    .k { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:16px; }
    .k i { width:9px; height:9px; border-radius:50%; flex:none; }
    .dl { background:var(--halcyon-accent, var(--primary-color)); }
    .ul { background:var(--halcyon-net-up, #3fae9f); }
    small { font-weight:500; }
    b small { font-size:.5em; margin-left:4px; opacity:.7; font-weight:500; }
    .now { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .rate { display:flex; flex-direction:column; gap:2px; min-width:0; }
    .rate b { font-size:clamp(22px, 8cqi, 30px); font-weight:650; line-height:1.15; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .chart { flex:1; min-height:40px; position:relative; }
    .chart svg, .plot svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
    .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
    .l, .lu { fill:none; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
    .l { stroke:var(--halcyon-accent, var(--primary-color)); }
    .lu { stroke:var(--halcyon-net-up, #3fae9f); }
    .g { stroke:color-mix(in srgb, currentColor 9%, transparent); stroke-width:1; stroke-dasharray:3 4; }
    .chips { display:flex; gap:8px; }
    .chip { flex:1; min-width:0; display:flex; align-items:center; gap:7px; padding:8px 12px; min-height:40px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:17px; font-size:13px; }
    .chip span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex:1; min-width:0; }
    .chip b { font-variant-numeric:tabular-nums; white-space:nowrap; font-weight:600; } .chip b small { font-size:.8em; }
    ha-card:has(> .small) { container-type:size; }
    @container (max-width: 300px) { .chip span { display:none; } }
    /* a short card keeps the speeds and the line, and leaves the chips out */
    @container (max-height: 250px) { .small .chips { display:none; } }
    .page { gap:20px; padding:calc(22px * var(--halcyon-pad, 1)); }
    .top { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .top .head { flex:1 1 220px; width:auto; }
    .seg { display:flex; padding:4px; gap:2px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .seg button { padding:0 16px; height:36px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:600; text-align:center; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .seg button.sel { background:var(--halcyon-nav-on, var(--halcyon-accent, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-ink, #fff)); }
    .bigs { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap:12px; }
    .big { display:flex; flex-direction:column; gap:4px; padding:16px 18px; border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); min-width:0; }
    .big b { font-size:clamp(26px, 4vw, 44px); font-weight:650; line-height:1.1; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .pa { display:flex; flex-wrap:wrap; column-gap:12px; font-size:12.5px; } .pa span { white-space:nowrap; } .pa small { font-size:inherit; margin-left:2px; }
    .plot { position:relative; height:clamp(180px, 30vh, 300px); margin:4px 0 22px; }
    .plot .max { position:absolute; top:-4px; left:0; font-size:12px; z-index:1; }
    .plot .max small { font-size:inherit; margin-left:3px; }
    .ticks { position:absolute; left:0; right:0; bottom:-22px; display:flex; justify-content:space-between; font-size:12px; }
    .nohist { padding:40px 0; text-align:center; }
    section { display:flex; flex-direction:column; gap:10px; }
    .sh { display:flex; align-items:center; gap:10px; } .sh b { font-size:16px; font-weight:650; } .sh .muted { font-size:13px; flex:1; }
    .run { display:flex; align-items:center; gap:6px; height:40px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:600; --mdc-icon-size:18px;
      background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-ink, #fff); }
    .tiles { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 210px), 1fr)); gap:10px; }
    .tile { display:grid; grid-template-columns:auto 1fr; grid-template-rows:auto auto; column-gap:12px; align-items:center; padding:14px; min-width:0;
      border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .tile .bubble { grid-row:span 2; width:40px; height:40px; background:color-mix(in srgb, currentColor 8%, transparent); }
    .tile span.muted { font-size:13px; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .tile b { font-size:20px; font-weight:650; font-variant-numeric:tabular-nums; white-space:nowrap; } .tile b small { font-size:.6em; }
    .devs { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:8px; }
    .dev { display:flex; align-items:center; gap:12px; padding:10px 14px; min-height:48px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:20px; min-width:0; }
    .dev span { display:flex; flex-direction:column; min-width:0; } .dev b { font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .dev small { font-size:12px; font-variant-numeric:tabular-nums; }
  `;

  // Building blocks for your own cards: class MyCard extends Halcyon.Card { _deps() { ... } _html() { ... } }
  window.Halcyon = { ...(window.Halcyon || {}), Card: HalcyonCard, popup, report, BASE, SKY, esc, fmt, num, partOfDay, WX_TEXT, WX_ICON };

  const CARDS = [
    ["halcyon-welcome-card", WelcomeCard, "Halcyon Welcome", "A greeting with the date or a clock, a summary of your home and a few chips, on a sky that follows the time of day."],
    ["halcyon-weather-card", WeatherCard, "Halcyon Weather", "Today's weather on a matching sky, and the next five days."],
    ["halcyon-room-card", RoomCard, "Halcyon Room", "A room's temperature and humidity, with a toggle for each device."],
    ["halcyon-climate-card", ClimateCard, "Halcyon Climate", "A dial for a thermostat or air conditioner, with its modes."],
    ["halcyon-media-card", MediaCard, "Halcyon Media", "What's playing, with artwork, progress, controls and volume."],
    ["halcyon-modes-card", ModesCard, "Halcyon Modes", "Big one-tap buttons for scenes, scripts and switches."],
    ["halcyon-energy-card", EnergyCard, "Halcyon Energy", "Today's and this week's energy use, with a bar for each day."],
    ["halcyon-sensor-card", SensorCard, "Halcyon Sensor", "A value with a line of the last hours."],
    ["halcyon-people-card", PeopleCard, "Halcyon People", "Who is home and who is away."],
    ["halcyon-security-card", SecurityCard, "Halcyon Security", "The alarm with arm buttons, and your locks, doors and windows."],
    ["halcyon-light-card", LightCard, "Halcyon Light", "A big brightness slider and a few colours for one light."],
    ["halcyon-agenda-card", AgendaCard, "Halcyon Agenda", "The next events from your calendars."],
    ["halcyon-devices-card", DevicesCard, "Halcyon Devices", "Every device in one panel, with a tab for each room and a search field."],
    ["halcyon-camera-card", CameraCard, "Halcyon Camera", "A camera still that refreshes while it is on screen; tap for the live view."],
    ["halcyon-control-card", ControlCard, "Halcyon Control", "Everything for one device: an AC, heater, fan, purifier, humidifier, TV or vacuum, with a hint, colour tiles and its modes as buttons."],
    ["halcyon-remote-card", RemoteCard, "Halcyon Remote", "A TV remote: arrows, OK, back, home, volume, power and app buttons, for Android TV, Apple TV, Roku, Samsung, Sony and LG."],
    ["halcyon-network-card", NetworkCard, "Halcyon Network", "Download and upload now with a line of the last hours, ping, speed test and data used. Make it a whole network page with detail: true."],
    ["halcyon-vacuum-card", VacuumCard, "Halcyon Vacuum", "A robot vacuum's status, battery and buttons."],
  ];
  window.customCards = window.customCards || [];
  for (const [tag, cls, name, description] of CARDS) {
    if (!customElements.get(tag)) customElements.define(tag, cls);
    if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: true, documentationURL: DOCS });
  }
})();
