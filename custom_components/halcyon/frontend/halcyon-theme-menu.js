// Halcyon theme menu (2026-12-15): a round button in the dashboard header (and next to the bell in the Home card on phones) that opens the theme picker as a dropdown.
// It opens on what people change most, light or dark and the style. The rest is one tap away, under More settings.
// Style and Auto / Light / Dark are the person's own: the menu sets them like Profile > Theme does, and Home Assistant keeps
// that on their account and applies it on every device they sign in on. Nobody else's look changes. A shared screen such
// as a wall tablet gets its own look by signing in as its own user.
// Open and close, Escape and click-outside are the browser's own popover; the script only fills the list and applies a pick.
// This browser's storage, when it has one that works. Storage that is blocked, missing or full (a private window, a kiosk app,
// a full disk) must never stop Halcyon: reading gives nothing, and what can't be written is skipped
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked or full */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* blocked */ } },
};
const NAMES = ["Modern", "Mono", "Mission", "Tactile", "Dot", "Monochrome", "Minimal", "Condensed", "Glass", "Porcelain", "Night"];
const MODES = [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const CSS = `
:host { display:inline-flex; }
button.open { width:var(--halcyon-menu-size, 50px); height:var(--halcyon-menu-size, 50px); border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); border:var(--halcyon-line-width, 1px) solid color-mix(in srgb, var(--halcyon-hi, #000) 7%, transparent);
  background:var(--halcyon-surface, var(--card-background-color)); color:var(--halcyon-text-2, var(--primary-text-color)); box-shadow:var(--halcyon-tile-shadow, none);
  display:grid; place-items:center; cursor:pointer; padding:0; --mdc-icon-size:21px; }
button.open:hover { background:var(--halcyon-surface-2); color:var(--halcyon-strong); }
[popover] { position:fixed; inset:auto; margin:0; width:280px; box-sizing:border-box; padding:12px; border:var(--halcyon-line-width, 1px) solid var(--halcyon-line, rgba(0,0,0,.1));
  border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color)));
  color:var(--halcyon-text, var(--primary-text-color)); box-shadow:0 18px 50px rgba(0,0,0,.28); font-family:var(--halcyon-font, inherit); font-size:14px; }
[popover]:popover-open, [popover].old.show { display:flex; flex-direction:column; gap:10px; }
[popover].old:not(.show) { display:none; }
[popover].old { z-index:9999; }
[popover] { max-height:calc(100dvh - 90px); overflow-y:auto; overscroll-behavior:contain; }
button { font:inherit; color:inherit; }
.seg { display:grid; grid-template-columns:repeat(3, 1fr); gap:2px; padding:3px; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2); }
.seg button { height:36px; border:0; background:none; cursor:pointer; border-radius:calc(10px * var(--halcyon-round, 1)); }
.seg button.on { background:var(--halcyon-nav-on, var(--halcyon-accent)); color:var(--halcyon-nav-on-ink, var(--halcyon-ink)); font-weight:600; }
.seg button:disabled { opacity:.45; cursor:default; }
.h { display:flex; align-items:baseline; justify-content:space-between; gap:12px; padding:2px 4px 0; }
.h span { flex:none; font-size:12px; font-weight:600; color:var(--halcyon-muted); text-transform:var(--halcyon-label-case, none); letter-spacing:var(--halcyon-label-spacing, normal); }
.h b { font-weight:600; min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
/* a small tile per style, in its own surface, corners and accent; six to a row, so eleven and the plus take two rows */
.list { display:grid; grid-template-columns:repeat(6, 1fr); }
.list button { height:44px; padding:0; border:0; background:none; cursor:pointer; display:grid; place-items:center; --mdc-icon-size:18px; }
.list i { position:relative; display:grid; place-items:center; width:32px; height:32px; box-sizing:border-box; border-radius:calc(10px * var(--sr, 1)); background:linear-gradient(var(--sa), var(--sa)), var(--sg, none);
  box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 24%, transparent); }
.list i::after { content:""; width:14px; height:14px; border-radius:calc(7px * min(1, var(--sr, 1))); background:var(--sb); }
.list button:hover i { box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 55%, transparent); }
.list button.on i { outline:2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
.list .make i { background:none; border:1px dashed color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 45%, transparent); box-shadow:none; color:var(--halcyon-muted); }
.list .make i::after { content:none; }
.row { display:flex; align-items:center; gap:10px; width:100%; min-height:44px; box-sizing:border-box; padding:0 4px; border:0; background:none; text-align:left; border-radius:calc(12px * var(--halcyon-round, 1)); --mdc-icon-size:20px; }
button.row { cursor:pointer; }
button.row:hover { background:var(--halcyon-surface-2, transparent); }
.row > span { flex:1; min-width:0; }
.row small { display:block; font-size:12px; line-height:1.3; color:var(--halcyon-muted); }
.row ha-icon { flex:none; color:var(--halcyon-muted); }
.top { font-weight:600; }
.line { border-top:var(--halcyon-line-width, 1px) solid var(--halcyon-line, rgba(0,0,0,.1)); padding-top:6px; }
.rows { display:grid; gap:4px; }
select { flex:none; width:118px; height:36px; padding:0 28px 0 12px; border:0; border-radius:calc(10px * var(--halcyon-round, 1)); font:inherit; color:inherit; cursor:pointer; appearance:none; text-overflow:ellipsis;
  background:linear-gradient(45deg, transparent 50%, currentColor 50%) calc(100% - 15px) 52% / 5px 5px no-repeat, linear-gradient(135deg, currentColor 50%, transparent 50%) calc(100% - 10px) 52% / 5px 5px no-repeat, var(--halcyon-surface-2, var(--secondary-background-color)); }
select option { color:#111; background:#fff; }
:is(.seg button, .row, select, .list button):focus-visible { outline:2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:1px; }
button.back { width:44px; height:var(--halcyon-menu-size, 50px); display:grid; place-items:center; padding:0; border:0; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1));
  background:none; color:var(--halcyon-muted, var(--secondary-text-color)); cursor:pointer; --mdc-icon-size:22px; }
button.back:hover { background:var(--halcyon-surface-2, transparent); color:var(--halcyon-strong, inherit); }
button.back:focus-visible { outline:2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
:host([folded]) .open, :host(:not([folded])) .back { display:none; }
`;

// The header's buttons (this one, add, search, Assist, edit) can be folded away into a small arrow, for a wall tablet that
// should keep its tabs and sidebar. Kept in this browser only: a person's other devices keep their buttons.
const FOLD = "halcyon-header-buttons";
const folded = () => store.get(FOLD) === "off";
const foldSheet = new CSSStyleSheet();
foldSheet.replaceSync(".action-items:has(> halcyon-theme-menu[folded]) > :not(halcyon-theme-menu) { display: none !important; }");

// Simple mode, for family and guests: no edit, add, search or Assist button, no Settings in the sidebar, no settings in a
// device's window, and no All settings in Halcyon's pop-ups. On for this device (kept in this browser) or for the person
// (kept on their account). It only hides things: anyone can turn it off here, and Home Assistant still allows what it allowed.
const SIMPLE = "halcyon-simple", SIMPLE_ME = "halcyon-simple-account", SIMPLES = [["off", "Off"], ["device", "This device"], ["account", "My account"]];
const simple = () => (store.get(SIMPLE_ME) ? "account" : store.get(SIMPLE) ? "device" : "off");
const simpleSheet = new CSSStyleSheet(), simplePage = new CSSStyleSheet(); // inside Home Assistant's elements, and for the page
document.adoptedStyleSheets = [...document.adoptedStyleSheets, simplePage];
const heads = () => { // the headers and sidebars on screen
  const find = (n, out = []) => { for (const el of n.querySelectorAll("*")) { if (el.localName === "hui-root" || el.localName === "ha-sidebar") out.push(el); if (el.shadowRoot) find(el.shadowRoot, out); } return out; };
  return find(document);
};
const paintSimple = () => {
  const on = simple() !== "off";
  simplePage.replaceSync(on ? ":root { --halcyon-simple: none; }" : "");
  simpleSheet.replaceSync(on ? `.action-items:has(> halcyon-theme-menu[simple]) > :not(halcyon-theme-menu), #sidebar-config, :host(ha-more-info-dialog) [slot="headerActionItems"] { display: none !important; }` : "");
};
const simpleIn = (el) => { const r = el.shadowRoot; if (r && !r.adoptedStyleSheets.includes(simpleSheet)) r.adoptedStyleSheets = [...r.adoptedStyleSheets, simpleSheet]; };
paintSimple();
for (const tag of ["ha-sidebar", "ha-more-info-dialog"]) customElements.whenDefined(tag).then(() => {
  const proto = customElements.get(tag).prototype, updated = proto.updated;
  if (proto.__halcyonSimple) return;
  proto.__halcyonSimple = true;
  proto.updated = function (ch) { updated?.call(this, ch); simpleIn(this); };
  if (tag === "ha-sidebar") heads().forEach(simpleIn); // the sidebar is often drawn before this file loads
});

// The glance screen (halcyon-cards.js shows it): minutes without a touch until this device shows it, kept in this browser.
// Nothing chosen leaves it to the dashboard, whose own setting counts only in kiosk mode.
const GLANCE = "halcyon-glance", WAITS = [["0", "Off"], ["2", "2 min"], ["5", "5 min"], ["15", "15 min"]];

// Gradients, a soft shine on coloured buttons and tiles: each style has its own default (on in Modern and Night), and the
// person can turn it on or off for every style. Kept on their account with their other Home Assistant settings, and in this
// browser too, so the page paints it at once on the next load.
const GRADS = [["auto", "Auto"], ["on", "On"], ["off", "Off"]];
const gradSheet = new CSSStyleSheet();
document.adoptedStyleSheets = [...document.adoptedStyleSheets, gradSheet];
let userData = {}, grad = store.get("halcyon-gradients") || "auto";
const paintGrad = () => { gradSheet.replaceSync(grad === "on" || grad === "off" ? `:root { --halcyon-gradients-pick: ${grad}; }` : ""); store.set("halcyon-gradients", grad); };
paintGrad();
const conn = () => document.querySelector("home-assistant")?.hass?.connection;
const loaded = (async () => {
  for (let i = 0; i < 240 && !conn(); i++) await new Promise((r) => setTimeout(r, 250));
  try {
    userData = (await conn()?.sendMessagePromise({ type: "frontend/get_user_data", key: "halcyon" }))?.value || {};
    if (userData.gradients && userData.gradients !== grad) { grad = userData.gradients; paintGrad(); }
    if (!!userData.simple !== !!store.get(SIMPLE_ME)) setSimple(userData.simple ? "account" : store.get(SIMPLE) ? "device" : "off");
  } catch (e) { /* an older Home Assistant: this browser keeps it */ }
})();
const saveGrad = (g) => {
  grad = g; paintGrad(); userData = { ...userData, gradients: g };
  conn()?.sendMessagePromise({ type: "frontend/set_user_data", key: "halcyon", value: userData }).catch(() => {});
};

// pick: what the browser keeps. saveSimple also writes it to the account, after what is there has been read
function setSimple(pick) {
  if (pick === "account") store.set(SIMPLE_ME, "1"); else store.del(SIMPLE_ME);
  if (pick === "device") store.set(SIMPLE, "1"); else if (pick === "off") store.del(SIMPLE);
  paintSimple();
  for (const el of heads()) if (el.localName === "hui-root") el.requestUpdate?.(); else simpleIn(el);
}
const saveSimple = (pick) => {
  setSimple(pick);
  loaded.then(() => {
    setSimple(pick); // the account's answer may have come in between
    if (!!userData.simple === (pick === "account")) return;
    userData = { ...userData, simple: pick === "account" };
    conn()?.sendMessagePromise({ type: "frontend/set_user_data", key: "halcyon", value: userData }).catch(() => {});
  });
};

class HalcyonThemeMenu extends HTMLElement {
  constructor() {
    super();
    const r = this.attachShadow({ mode: "open" });
    r.innerHTML = `<style>${CSS}</style><button class="open" popovertarget="p" title="Halcyon theme" aria-label="Halcyon theme"><ha-icon icon="mdi:palette-outline"></ha-icon></button><button class="back" title="Show the header buttons" aria-label="Show the header buttons"><ha-icon icon="mdi:chevron-left"></ha-icon></button><div id="p" popover></div>`;
    this._p = r.getElementById("p");
    const open = () => {
      const b = r.querySelector(".open").getBoundingClientRect();
      // keep the whole list on screen: under the button, its right edge on the button's, moved in from either side when needed
      const w = Math.min(280, innerWidth - 16);
      this._p.style.width = `${w}px`;
      this._p.style.top = `${b.bottom + 8}px`;
      this._p.style.left = `${Math.min(Math.max(8, b.right - w), innerWidth - w - 8)}px`;
      this._more = false; // always the short first page
      this._fill();
    };
    if (HTMLElement.prototype.hasOwnProperty("popover")) this._p.addEventListener("beforetoggle", (e) => { if (e.newState === "open") open(); });
    else {
      // Browsers before popover (iOS 16, Chrome 113): the button, a tap outside and Escape open and close the list here instead
      this._p.classList.add("old");
      const shut = () => this._p.classList.remove("show");
      r.querySelector(".open").addEventListener("click", () => { if (this._p.classList.toggle("show")) open(); });
      document.addEventListener("pointerdown", (e) => { if (!e.composedPath().includes(this)) shut(); }, true);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
    }
    r.querySelector(".back").addEventListener("click", () => this._fold(false));
    this._p.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !this._hs()) return;
      if (b.dataset.go) {
        if (this._p.classList.contains("old")) this._p.classList.remove("show"); else this._p.hidePopover();
        history.pushState(null, "", b.dataset.go); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        return;
      }
      if (b.classList.contains("hide")) { this._fold(true); return; }
      if (b.classList.contains("arrange")) {
        const root = this._root(); if (this._p.classList.contains("old")) this._p.classList.remove("show"); else this._p.hidePopover();
        import(new URL(`halcyon-arrange.js${new URL(import.meta.url).search}`, import.meta.url).href).then((x) => x.open(root)).catch((e) => console.warn("Halcyon: Arrange my home didn't open.", e));
        return;
      }
      if (b.dataset.page) {
        this._more = b.dataset.page === "more";
        this._fill(); this._p.scrollTop = 0;
        this._p.querySelector("[data-page]").focus({ preventScroll: true });
        return;
      }
      if (b.dataset.mode) {
        const m = b.dataset.mode;
        this._fire({ dark: m === "dark" ? true : m === "light" ? false : undefined });
      } else if (b.dataset.style) {
        this._pick = b.dataset.style;
        this._fire({ theme: this._pick });
        setTimeout(() => { this._pick = null; }, 1500);
      }
      setTimeout(() => this._fill(), 0);
    });
    this._p.addEventListener("change", (e) => {
      const { set } = e.target.dataset, v = e.target.value;
      if (set === "grad") saveGrad(v);
      else if (set === "simple") saveSimple(v);
      else if (set === "glance") store.set(GLANCE, v);
      setTimeout(() => this._fill(), 0);
    });
    // the name beside "Style" is the one under the pointer or the focus, else the one you have
    const name = (e) => { const el = this._p.querySelector(".h b"), b = e.type === "pointerleave" || e.type === "focusout" ? null : e.target.closest?.(".list button"); if (el) el.textContent = b ? b.title : el.dataset.now; };
    for (const ev of ["pointerover", "pointerleave", "focusin", "focusout"]) this._p.addEventListener(ev, name);
  }
  // on the phone the Home card places the button, so hass may come from the page instead of the header
  _hs() { return this.hass || document.querySelector("home-assistant")?.hass; }
  _root() { const r = this.getRootNode().host; return r?.localName === "hui-root" ? r : heads().find((x) => x.localName === "hui-root"); }
  // Arrange my home (halcyon-arrange.js): only where it does something: a ready-made dashboard, or a page with blocks to move. In
  // simple mode it isn't there: a guest shouldn't rearrange the page of the account they use
  _arranges() { const r = this._root(); return simple() === "off" && !r?.lovelace?.editMode && !!r?.hass?.user && !!window.__halcyonArrange?.page(r); }
  _fold(off) {
    if (off) store.set(FOLD, "off"); else store.del(FOLD);
    if (this._p.classList.contains("old")) this._p.classList.remove("show"); else if (off) this._p.hidePopover();
    this.toggleAttribute("folded", off);
    this.shadowRoot.querySelector(off ? ".back" : ".open").focus({ preventScroll: true });
  }
  // A theme change re-draws the page; on phones that can throw the page back up, so hold the scroll position for a moment
  _hold() {
    const y = scrollY, end = performance.now() + 1500;
    const step = () => { if (Math.abs(scrollY - y) > 2) scrollTo(0, y); if (performance.now() < end) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  _fire(detail) { this._hold();  this.dispatchEvent(new CustomEvent("settheme", { detail, bubbles: true, composed: true })); }
  _fill() {
    // drawn again after a pick: the focus stays where it was, for a keyboard and a screen reader
    const was = this.shadowRoot.activeElement, key = was && this._p.contains(was) ? Object.entries(was.dataset)[0] : null;
    this._p.innerHTML = this._more ? this._settings() : this._look();
    if (key) [...this._p.querySelectorAll("button, select")].find((x) => x.dataset[key[0]] === key[1])?.focus({ preventScroll: true });
  }
  _look() {
    const t = this._hs()?.themes || {};
    const all = t.themes || {};
    const dm = !!t.darkMode;
    const sel = this._hs()?.selectedTheme || {};
    const cur = this._pick || (sel.theme && all[sel.theme] ? sel.theme : t.default_theme);
    const fixed = (() => { const md = all[cur]?.modes || {}; return !(md.light && md.dark); })();
    const mode = sel.dark === true ? "dark" : sel.dark === false ? "light" : "auto";
    // the eleven built-in looks first, then any theme of your own whose name starts with "Halcyon ", A to Z
    const own = Object.keys(all).filter((id) => id.startsWith("Halcyon ") && !NAMES.includes(id.slice(8))).sort((x, y) => x.localeCompare(y));
    const styles = [...NAMES.map((n) => "Halcyon " + n).filter((id) => all[id]), ...own].map((id) => [id.slice(8), id]).map(([n, id]) => {
      const md = all[id].modes || {};
      const m = md[dm ? "dark" : "light"] || md.dark || md.light || all[id];
      const by = typeof all[id]["halcyon-author"] === "string" ? ` by ${all[id]["halcyon-author"].slice(0, 60)}` : "", round = parseFloat(m["halcyon-round"] ?? all[id]["halcyon-round"]);
      return `<button class="${id === cur ? "on" : ""}" role="radio" aria-checked="${id === cur}" data-style="${esc(id)}" title="${esc(n + by)}" aria-label="${esc(n + by)}"><i style="--sa:${esc(m["halcyon-surface"] || "#888")};--sg:${esc(m["halcyon-bg"] || "none")};--sb:${esc(m["halcyon-swatch"] || m["halcyon-accent"] || "#888")};--sr:${round >= 0 ? round : 1}"></i></button>`;
    }).join("");
    const now = typeof cur === "string" ? cur.replace(/^Halcyon /, "") : "";
    return `<div class="seg" role="radiogroup" aria-label="Light or dark">${MODES.map(([k, l]) =>
      `<button class="${k === mode && !fixed ? "on" : ""}" role="radio" aria-checked="${k === mode && !fixed}" data-mode="${k}" ${fixed ? "disabled" : ""}>${l}</button>`).join("")}</div>
      <div class="h"><span>Style</span><b data-now="${esc(now)}">${esc(now)}</b></div>
      <div class="list" role="radiogroup" aria-label="Style">${styles}${this._hs()?.panels?.["halcyon-themes"] && simple() === "off" ? `
      <button class="make" data-go="/halcyon-themes" title="Make your own theme" aria-label="Make your own theme"><i><ha-icon icon="mdi:plus"></ha-icon></i></button>` : ""}</div>
      <div class="line"><button class="row" data-page="more"><span>More settings</span><ha-icon icon="mdi:chevron-right"></ha-icon></button></div>`;
  }
  _settings() {
    const pick = (set, name, note, list, now) => `<label class="row"><span>${name}<small>${note}</small></span><select data-set="${set}">${now === "" ? `<option value="" selected hidden>Dashboard</option>` : ""}${list.map(([k, l]) => `<option value="${k}" ${k === now ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
    const header = this.parentElement?.classList.contains("action-items"), setup = this._hs()?.panels?.["halcyon-setup"] && simple() === "off", arrange = this._arranges();
    return `<button class="row top" data-page="look" aria-label="Back"><ha-icon icon="mdi:chevron-left"></ha-icon><span>More settings</span></button>
      <div class="rows">${pick("grad", "Gradients", "A soft shine", GRADS, grad)}
      ${pick("simple", "Simple mode", "For guests", SIMPLES, simple())}
      ${header ? pick("glance", "Glance screen", "When idle", WAITS, store.get(GLANCE) ?? ("halcyonKiosk" in document.documentElement.dataset ? "" : "0")) : ""}</div>
      ${header || setup || arrange ? `<div class="line rows">${arrange ? `
      <button class="row arrange"><span>${esc(window.__halcyonArrange.say("arrange.title"))}<small>Move, hide and pin, only for you</small></span><ha-icon icon="mdi:swap-vertical"></ha-icon></button>` : ""}${header ? `
      <button class="row hide"><span>Hide the header buttons<small>An arrow brings them back</small></span><ha-icon icon="mdi:eye-off-outline"></ha-icon></button>` : ""}${setup ? `
      <button class="row" data-go="/halcyon-setup"><span>Set up my dashboard</span><ha-icon icon="mdi:creation-outline"></ha-icon></button>` : ""}</div>` : ""}`;
  }
}
if (!customElements.get("halcyon-theme-menu")) customElements.define("halcyon-theme-menu", HalcyonThemeMenu);

let after; // halcyon-wizard-after.js, loaded only for a dashboard the setup wizard made
// Put the button first in the dashboard header's action buttons, after each header render.
customElements.whenDefined("hui-root").then(() => {
  const proto = customElements.get("hui-root").prototype;
  if (proto.__halcyonMenu) return;
  proto.__halcyonMenu = true;
  const updated = proto.updated;
  proto.updated = function (ch) {
    updated?.call(this, ch);
    const box = this.shadowRoot?.querySelector(".action-items");
    if (!box) return;
    // a dashboard the setup wizard made: its tips the first time, and a note when there is a new device
    if (this.lovelace?.config?.halcyon?.setup && !this.lovelace.editMode) (after ||= import(new URL(`halcyon-wizard-after.js${new URL(import.meta.url).search}`, import.meta.url).href)).then((x) => x.visit(this)).catch(() => {});
    let m = box.querySelector("halcyon-theme-menu");
    // Another theme menu in the header (an older Halcyon-style setup): with one of its themes on, keep only that one, so a
    // header never shows two palette buttons that list the same style names. With a Halcyon theme on, both stay.
    // A dashboard resource named *-theme-menu counts while it is still loading, so the header doesn't show this one first and swap
    const other = [...box.children].some((x) => x.localName.endsWith("-theme-menu") && x.localName !== "halcyon-theme-menu")
      || [...document.querySelectorAll("script[src]")].some((x) => /-theme-menu(\.m?js)?([?#]|$)/.test(x.src) && !/halcyon-theme-menu/.test(x.src));
    // the person's own theme, not the page's: a page that follows it ("match") shows a Halcyon theme either way
    const theme = this.hass?.selectedTheme?.theme || this.hass?.themes?.default_theme || "";
    // A dashboard with a theme of its own: picking one here would change your theme everywhere else but not this page,
    // so the menu steps aside when another menu is there to change yours
    // (in simple mode it stays, since only this menu can turn that off)
    if (other && simple() === "off" && (!theme.startsWith("Halcyon ") || window.__halcyonOwnTheme?.())) { m?.remove(); return; }
    // Only Halcyon's own dashboards get the button (halcyon-ui.js decides; with it off, every dashboard does)
    if (window.__halcyonOwn?.(this) === false) { m?.remove(); return; }
    if (!m) { m = document.createElement("halcyon-theme-menu"); box.prepend(m); }
    m.hass = this.hass;
    // While editing, the header holds Done and the edit tools: always show those
    const root = this.shadowRoot;
    if (!root.adoptedStyleSheets.includes(foldSheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, foldSheet];
    simpleIn(this);
    m.toggleAttribute("folded", folded() && !this.lovelace?.editMode);
    m.toggleAttribute("simple", !this.lovelace?.editMode);
  };
  // A header already on screen when this file loads would otherwise wait for its next redraw, which comes only when
  // some device changes (10 seconds or more in a quiet home): redraw the ones there now
  const find = (n, out = []) => { for (const el of n.querySelectorAll("*")) { if (el.localName === "hui-root") out.push(el); else if (el.shadowRoot) find(el.shadowRoot, out); } return out; };
  for (const r of find(document)) r.requestUpdate?.();
});

// A printer button on Home Assistant's automation editor and on an automation's traces. What it opens is in halcyon-print.js
for (const tag of ["ha-automation-editor", "ha-automation-trace"]) customElements.whenDefined(tag).then((cls) => {
  const proto = cls.prototype, updated = proto.updated;
  if (proto.__halcyonPrint) return;
  proto.__halcyonPrint = true;
  proto.updated = function (ch) {
    updated?.call(this, ch);
    const bar = this.renderRoot?.querySelector("hass-subpage"), last = [...(bar?.children || [])].filter((x) => x.slot === "toolbar-icon").pop();
    if (!last || bar.querySelector(".halcyon-print")) return;
    const b = document.createElement("ha-icon-button");
    b.className = "halcyon-print"; b.slot = "toolbar-icon"; b.label = b.title = "Print";
    b.innerHTML = `<ha-icon icon="mdi:printer-outline"></ha-icon>`;
    b.onclick = () => import(new URL(`halcyon-print.js${new URL(import.meta.url).search}`, import.meta.url).href).then((x) => x.open(this)).catch((e) => console.warn("Halcyon: the print page didn't open.", e));
    last.before(b);
  };
});
