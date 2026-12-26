// The Page card.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, say, isObj, privacyNeeds, HalcyonCard } = window.__halcyonShared;

// ---------- Page: a whole page in two panels. On the left a header (icon, small line, title, status and a button) over any
// card you pick, as big as the screen allows (a camera, a 3D plan, a map, a picture); on the right the device panel's
// blocks (hints, tiles, chips, bars, links, updates, lists), set under side: like a device panel card.
class PageCard extends HalcyonCard {
  static editorNeeds(c) { return privacyNeeds(c); }
  static options = ["card", "side", "button", "height", "flat", "more", "aspect", "long", "joined", "cards", "widths"]; // options it reads that its editor doesn't show
  static getConfigForm() {
    return { schema: [
      { type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "subtitle", selector: { text: {} } }] },
      { name: "icon", selector: { icon: {} } },
      { name: "entity", selector: { entity: {} } }, { name: "status", selector: { text: { multiline: true } } },
      { type: "expandable", name: "", title: "Main card", icon: "mdi:card-outline", schema: [{ name: "card", selector: { object: {} } }] },
      { type: "expandable", name: "", title: "Side panel", icon: "mdi:dock-right", schema: [{ name: "side", selector: { object: {} } }] },
      { type: "expandable", name: "", title: "Or a row of cards", icon: "mdi:view-column-outline", schema: [{ name: "cards", selector: { object: {} } }, { name: "widths", selector: { text: {} } }] },
    ], computeLabel: (s) => ({ cards: "Cards side by side", widths: "Their widths", title: "Title", subtitle: "Line above the title", icon: "Icon", entity: "Status from",
        status: "Status line", card: "Card", side: "Cards" })[s.name],
    computeHelper: (s) => ({ entity: "Optional.", status: "Your own words. Empty: what the device is doing now.",
      cards: "Instead of a main card: a list of cards next to each other, in YAML. On a phone they stack.", widths: "Such as 2, 1, 1: the first is twice as wide as the others. More cards go on the next line.",
      card: "Any card, shown large on the left, in YAML.", side: "The cards on the right, in YAML." })[s.name] };
  }
  disconnectedCallback() { this._untext(); this._unsub?.then((u) => u()).catch(() => {}); this._unsub = this._tplFor = null; }
  set hass(h) { super.hass = h; this._tpl(); if (this._main) this._main.hass = h; if (this._side) this._side.hass = h; for (const x of this._below || []) x.hass = h; }
  get hass() { return this._h; }
  _tpl() {
    const m = String(this._c?.status || "");
    if (!this._h?.connection || !/\{[{%]/.test(m) || this._tplFor === m) return;
    this._unsub?.then((u) => u()).catch(() => {});
    this._tplFor = m; this._tplOut = "";
    this._unsub = this._h.connection.subscribeMessage((r) => { if (r?.result !== undefined) { this._tplOut = String(r.result); this._paint(); } }, { type: "render_template", template: m });
    this._unsub.catch(() => { this._tplOut = ""; });
  }
  _deps() { return [this._c.entity, this._c.button?.entity].filter(Boolean); }
  _extra() { return this._tplOut || ""; }
  _act(act) {
    const b = this._c.button; if (act !== "btn" || !b) return;
    // method: a function of the card inside to run, such as toggle on a plan with a Wi-Fi layer; its on property lights the button
    if (b.method && typeof this._main?.[b.method] === "function") { this._main[b.method](); this._psig = null; setTimeout(() => { this._psig = null; this._paint(); }, 60); return; }
    if (/^[a-z_]+\.[a-z0-9_]+$/.test(b.action || "")) this._call(b.action, { ...(b.entity ? { entity_id: b.entity } : {}), ...(b.data || {}) });
    else if (b.entity) this._toggle(b.entity); else if (b.path) this._nav(b.path);
  }
  _head() {
    const c = this._c, st = this._s(c.entity), b = c.button, bs = b?.entity ? this._s(b.entity) : null, lit = b?.method ? !!this._main?.on : bs ? this._isOn(bs) : false;
    const status = /\{[{%]/.test(String(c.status || "")) ? this._tplOut : c.status || (st ? this._state(st) : "");
    return `<span class="sq">${c.icon ? `<ha-icon icon="${esc(c.icon)}"></ha-icon>` : st ? this._icon(c.entity) : `<ha-icon icon="mdi:view-dashboard-outline"></ha-icon>`}</span>
      <div>${c.subtitle ? `<small>${esc(c.subtitle)}</small>` : ""}<b class="disp">${esc(c.title || (st ? this._name(c.entity) : say("page.title")))}</b>${status ? `<span>${esc(status)}</span>` : ""}</div>
      ${b?.style === "pill" ? `<button class="pb pill ${lit ? "on" : ""}" data-act="btn">${esc(lit ? b.name_on || say("on") : b.name || say("off"))}</button>`
      : b ? ((nm) => `<button class="pb ${lit ? "on" : ""} ${nm ? "" : "round"}" data-act="btn" aria-label="${esc(nm || b.label || ((b.icon || "mdi:power") === "mdi:power" ? say("power") : say("page.button")))}"><ha-icon icon="${esc(b.icon || "mdi:power")}"></ha-icon>${nm ? esc(nm) : ""}</button>`)(lit && b.name_on ? b.name_on : b.name) : ""}`;
  }
  // cards: a row of cards with widths of your own, such as 2, 1, 1. The next cards go on the next line in the same widths
  _widths() { const w = (Array.isArray(this._c.widths) ? this._c.widths : String(this._c.widths ?? "").split(/[,\s:/]+/)).map(Number).filter((x) => x > 0 && x <= 12).slice(0, 6); return w.length ? w : Array((this._c.cards || []).length < 4 ? Math.max(1, (this._c.cards || []).length) : 3).fill(1); }
  _html() {
    if (Array.isArray(this._c.cards)) { const w = this._widths(), top = Math.max(...w);
      // half as wide: two to a line, and a card that is wider than the others on a line of its own
      const half = w.length > 2 && w.some((x) => x < top) ? `@container (min-width:560px) and (max-width:879px) { ${w.map((x, k) => (x === top ? `.row > :nth-child(${w.length}n + ${k + 1}) { grid-column:1 / -1; }` : "")).join(" ")} }` : "";
      return `<style>${half}</style><div class="pg one rows">${this._c.title || this._c.subtitle ? `<div class="hd">${this._head()}</div>` : `<div class="hd" hidden></div>`}<div class="row${w.length < 2 ? " single" : ""}" style="--w:${w.map((x) => `minmax(0, ${x}fr)`).join(" ")}"></div></div>`; }
    const h = this._c.height;
    // flat: true, for a card that is a panel of its own (a device panel): no frame, no black box, as tall as it needs
    // long: true lets the panel on the right run down the page instead of scrolling inside itself
    return `<div class="pg${this._c.side || this._c.more ? "" : " one"}${this._c.long ? " long" : ""}${this._c.joined ? " joined" : ""}"><ha-card class="mm"><div class="hd">${this._head()}</div>
      <div class="slot${this._c.flat ? " flat" : ""}${/^[\d.]+\s*\/\s*[\d.]+$/.test(this._c.aspect || "") && !this._c.height ? " asp" : ""}" style="${h ? `height:${esc(typeof h === "number" ? h + "px" : h)};` : ""}${/^[\d.]+\s*\/\s*[\d.]+$/.test(this._c.aspect || "") ? `--pg-aspect:${esc(this._c.aspect)}` : ""}"></div></ha-card><div class="side"></div></div>`;
  }
  // the two cards inside stay where they are; only the header is drawn again
  _paint() {
    if (!this._h || !this._c) return;
    const box = this.shadowRoot.querySelector(".pg");
    if (!box || this._drawnFor !== this._c) { this._drawnFor = this._c; this._sig = null; super._paint(); }
    else { const sig = this._shown() + "|" + this._extra() + "|" + this._deps().map((id) => { const x = this._s(id); return x ? x.state + "|" + x.last_updated : "-"; }).join(",");
      if (sig !== this._psig) { this._psig = sig; box.querySelector(".hd").innerHTML = this._head(); } }
    this._mount();
  }
  async _mount() {
    if (Array.isArray(this._c.cards)) return this._mountRow();
    const key = JSON.stringify([this._c.card, this._c.side, this._c.more]);
    if (this._mkey !== key) {
      this._mkey = key; this._main = this._side = null; this._below = [];
      try {
        const helpers = await window.loadCardHelpers(); if (this._mkey !== key) return;
        if (this._c.card) { this._main = helpers.createCardElement(this._c.card); if (!this._c.flat) this._main.layout = "grid"; }
        if (this._c.side) this._side = helpers.createCardElement({ type: "custom:halcyon-adaptive-card", ...this._c.side });
        this._below = (this._c.more || []).map((x) => helpers.createCardElement(x)); // more: cards under the panel on the right
      } catch { return; }
    }
    const main = this.shadowRoot.querySelector(".slot"), side = this.shadowRoot.querySelector(".side");
    if (this._main) { this._main.hass = this._h; if (main && this._main.parentNode !== main) main.replaceChildren(this._main); }
    const right = [this._side, ...(this._below || [])].filter(Boolean);
    for (const el of right) { el.hass = this._h; el.setAttribute("in-panel", ""); }
    if (side && (side.children.length !== right.length || right.some((el, i) => side.children[i] !== el))) side.replaceChildren(...right);
  }
}
PageCard.prototype._mountRow = async function () {
  const key = JSON.stringify(this._c.cards);
  if (this._mkey !== key) {
    this._mkey = key; this._main = this._side = null; this._below = [];
    try { const helpers = await window.loadCardHelpers(); if (this._mkey !== key) return;
      this._below = this._c.cards.filter(isObj).map((x) => { const el = helpers.createCardElement(x); el.setAttribute("in-row", ""); return el; }); } catch { return; }
  }
  const row = this.shadowRoot.querySelector(".row"); for (const el of this._below) el.hass = this._h;
  if (row && (row.children.length !== this._below.length || this._below.some((el, i) => row.children[i] !== el))) row.replaceChildren(...this._below);
};
PageCard.css = `
  /* cards side by side in widths of their own, and under each other on a phone */
  .hd[hidden] { display:none; } .rows .hd { padding-inline:4px; }
  .row { display:grid; grid-template-columns:minmax(0, 1fr); gap:var(--ha-section-grid-column-gap, 14px); align-items:stretch; } .row > * { display:block; min-width:0; }
  @container (min-width:560px) { .row:not(.single) { grid-template-columns:repeat(2, minmax(0, 1fr)); } } @container (min-width:880px) { .row:not(.single) { grid-template-columns:var(--w); } }
  ha-card:has(.pg) { container-type:inline-size; background:none; border:none; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
  .pg { display:grid; grid-template-columns:minmax(0, 1fr); gap:calc(18px * var(--halcyon-gap, 1)); align-items:start; }
  @container (min-width:880px) { .pg:not(.one) { grid-template-columns:minmax(0, 1fr) minmax(340px, 32%); }
    /* side by side, both stay in view: the page fits the window and a long panel scrolls inside itself. They stick just under
       the header, higher than where the view starts, so at rest neither is pushed down and both columns start level */
    .pg:not(.one) > .mm { height:auto; align-self:start; position:sticky; top:calc(var(--header-height, 56px) + 8px); }
    .pg:not(.one):not(.long) > .side { position:sticky; top:calc(var(--header-height, 56px) + 8px); max-height:calc(100dvh - var(--header-height, 56px) - 40px); overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; border-radius:calc(28px * var(--halcyon-round, 1)); } }
  .mm { --mp:calc(clamp(16px, 1.6cqi + 10px, 22px) * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:calc(16px * var(--halcyon-gap, 1)); min-width:0; padding:var(--mp); box-sizing:border-box; }
  /* a narrow card: a button with a name goes to its own line under the title, so the title and status keep the width */
  @container (max-width:600px) { .hd { flex-wrap:wrap; row-gap:12px; } .hd:has(> .pb:not(.round):not(.pill)) > div { flex-basis:calc(100% - 80px); } .hd > .pb:not(.round):not(.pill) { order:3; height:34px; padding:0 12px; font-size:13px; gap:6px; --mdc-icon-size:16px; }
    .mm .slot.flat { margin:calc(-1 * var(--mp)) !important; } }
  .hd { display:flex; align-items:center; gap:14px; } .hd > div { flex:1; display:flex; flex-direction:column; min-width:0; } .hd b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.25; }
  .hd small, .hd span { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .sq { flex:none; width:48px; height:48px; display:grid; place-items:center; border-radius:calc(15px * var(--halcyon-round, 1));
    background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 12%, transparent); color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color))); --mdc-icon-size:26px; }
  .pb { flex:none; display:inline-flex; align-items:center; gap:8px; height:40px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1));
    font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); background:color-mix(in srgb, currentColor 8%, transparent); --mdc-icon-size:18px; }
  .pb.round { width:40px; padding:0; justify-content:center; }
  /* style: pill, an On / Off switch as a small word */
  .pb.pill, .pb.pill.on { height:32px; padding:0 14px; font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); box-shadow:none; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pb.pill.on { background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 16%, transparent); color:var(--halcyon-green, #7ee2a8); }
  .pb.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); box-shadow:var(--halcyon-on-shadow, none); }
  .slot { height:max(420px, calc(100vh - 260px)); border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:#05070b; }
  .slot > * { display:block; height:100%; --ha-card-border-radius:0; }
  /* aspect (such as 16/9) without a height: the box takes the picture's shape at every width, so nothing is letterboxed */
  .slot.asp { height:auto; aspect-ratio:var(--pg-aspect); }
  /* one column (a phone): with aspect (such as 16/9) the card takes that shape, else 62% of the screen's height (at least 380px) */
  @container (max-width:879px) { .slot.asp:not(.flat) { height:auto !important; } .slot:not(.flat):not(.asp) { height:62vh !important; min-height:380px; } }
  .slot.flat { height:auto; background:none; border-radius:0; overflow:visible; margin:0 calc(-1 * var(--mp, 22px)) calc(-1 * var(--mp, 22px)); }
  .slot.flat > * { height:auto; --halcyon-flat:1; --ha-card-background:transparent; --card-background-color:transparent; --ha-card-border-width:0; --ha-card-box-shadow:none; --ha-card-backdrop-filter:none; }
  .side { display:flex; flex-direction:column; gap:calc(18px * var(--halcyon-gap, 1)); } .side > * { display:block; }
  /* joined: the panel and the cards under it read as one card, as sections of it */
  .joined > .side { gap:0; background:var(--ha-card-background, var(--card-background-color)); border-radius:var(--ha-card-border-radius, calc(28px * var(--halcyon-round, 1)));
    border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color)); box-shadow:var(--ha-card-box-shadow, none); backdrop-filter:var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter:var(--ha-card-backdrop-filter, none); }
  .joined > .side > * { --ha-card-background:transparent; --card-background-color:transparent; --ha-card-border-width:0; --ha-card-box-shadow:none; --ha-card-backdrop-filter:none; }
  .joined > .side > * + * { margin-top:calc(-8px * var(--halcyon-pad, 1)); }
`;

// a page's boxes are the cards inside it, which keep their own Style
PageCard.noLook = ["tiles", "tiles_ink"];
export default PageCard;
