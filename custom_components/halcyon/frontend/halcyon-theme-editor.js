// The theme editor: a page of its own at /halcyon-themes, for administrators, loaded only when that page opens (own_themes.py).
// Pick a theme to start from, change it with ordinary controls and watch real cards in a made-up home follow. Nothing changes
// for anyone until Save. Files are read, checked and written by Home Assistant (theme_file.py); the settings, colours and words
// are in halcyon-theme-model.js. Names, authors and values can come from someone else's file: everything shown goes through esc().
const here = new URL(import.meta.url), V = here.search;
const M = await import(new URL(`halcyon-theme-model.js${V}`, here).href);
const { say, has, value, parse, flat, modesOf, isHalcyon, copy, same } = M;

// The community themes: the files of this repository's gallery. Nothing is asked until the button is pressed, only from here, and at the
// tag of the installed version, so what is offered is what was reviewed with it. A file goes through the same import as one from disk.
const REPO = "https://raw.githubusercontent.com/M1ck0/halcyon/", REF = /^\?v=(\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?)(?:-[0-9a-f]+)?$/.exec(V)?.[1];
const gallery = (file) => `${REPO}${REF ? "v" + REF : "beta"}/docs/themes/gallery/${file}`;
const COLOUR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i, text = (x, n) => typeof x === "string" && x.length > 0 && x.length <= n;
/** The index, as far as it is well formed: a name, a file name of the gallery, a maker and three colours for each mode. The rest is dropped. */
const clean = (list) => (Array.isArray(list) ? list : []).flatMap((x) => {
  const sw = (m) => x?.swatch?.[m], ok = (m) => ["bg", "surface", "on"].every((k) => COLOUR.test(sw(m)?.[k] ?? ""));
  if (!x || !text(x.name, 60) || !/^halcyon-[a-z0-9-]+\.yaml$/.test(x.file) || !text(x.by, 60) || !text(x.text, 200) || !ok("light") || !ok("dark")) return [];
  return [{ name: x.name, file: x.file, by: x.by, community: x.community !== false, text: x.text, swatch: { light: sw("light"), dark: sw("dark") }, picture: /^halcyon-[a-z0-9-]+\.webp$/.test(x.picture) ? x.picture : "" }];
});

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (key, v) => esc(say(key, v));
const icon = (i, cls = "") => `<ha-icon icon="${esc(i)}"${cls ? ` class="${cls}"` : ""} aria-hidden="true"></ha-icon>`;
const PRE = "Halcyon ", AUTHOR = "halcyon-author", DRAFT = "halcyon-theme-draft", BIG = 512;
// This browser's storage, when it has one that works. Storage that is blocked, missing or full (a private window, a kiosk app,
// a full disk) must never stop Halcyon: reading gives nothing, and what can't be written is skipped
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked or full */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* blocked */ } },
};
const ORDER = ["Modern", "Glass", "Porcelain", "Minimal", "Mono", "Condensed", "Tactile", "Mission", "Dot", "Monochrome", "Night"].map((n) => PRE + n);
const nameOf = (key) => (has(`themes.set.${key}`) ? say(`themes.set.${key}`) : key);
const short = (name) => (name.startsWith(PRE) ? name.slice(PRE.length) : name);

const STYLE = /* css */ `
:host { --a:var(--halcyon-accent, var(--primary-color)); --on:var(--halcyon-on, var(--a)); --on-ink:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); --s:var(--halcyon-surface, var(--card-background-color)); --s2:var(--halcyon-surface-2, var(--secondary-background-color));
  --tx:var(--halcyon-text, var(--primary-text-color)); --mu:var(--halcyon-muted, var(--secondary-text-color)); --li:var(--halcyon-line, var(--divider-color)); --ro:var(--halcyon-round, 1); --lk:var(--halcyon-accent-text, var(--primary-color)); --pg:var(--halcyon-bg, var(--primary-background-color));
  display:block; min-height:100vh; min-height:100dvh; box-sizing:border-box; background:var(--pg); color:var(--tx); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); font-size:15px; line-height:1.45; }
* { box-sizing:border-box; } [hidden] { display:none !important; }
ha-icon { --mdc-icon-size:22px; flex:none; display:inline-flex; }
button, input, select { font:inherit; color:inherit; } button { cursor:pointer; -webkit-tap-highlight-color:transparent; }
:is(button, input, select, summary, .scroll):focus-visible { outline:3px solid var(--lk); outline-offset:2px; }
h1, h2, h3, p { margin:0; } h1 { font-family:var(--halcyon-font-display, inherit); font-size:clamp(24px, 4vw, 32px); line-height:1.15; font-weight:700; text-wrap:balance; } h2 { font-size:18px; font-weight:650; }
.mu { color:var(--mu); } .sm { font-size:13px; } .grow { flex:1; min-width:0; } .row { display:flex; align-items:center; gap:10px; } .wrap { flex-wrap:wrap; }
.vh { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
header { position:sticky; top:0; z-index:5; display:flex; align-items:center; gap:8px; min-height:calc(64px + env(safe-area-inset-top)); padding:calc(8px + env(safe-area-inset-top)) 16px 8px; background:var(--pg); border-bottom:1px solid var(--li); }
header b { font-size:17px; } header .grow > * { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:block; }
.ib { width:44px; height:44px; padding:0; border:0; border-radius:calc(14px * var(--ro)); background:none; display:grid; place-items:center; flex:none; } .ib:hover:not(:disabled) { background:var(--s2); } :is(.ib, .btn):disabled { opacity:.4; cursor:default; }
.btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px; padding:0 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--ro)); border:1px solid var(--li); background:var(--s2); font-weight:600; white-space:nowrap; } .btn.go { background:var(--on); color:var(--on-ink); border-color:transparent; }
.btn.bad { background:var(--error-color, #c62828); color:#fff; border-color:transparent; }
.seg { display:inline-flex; padding:3px; gap:2px; border-radius:calc(14px * var(--ro)); background:var(--s2); } .seg button { border:0; background:none; min-height:38px; padding:0 14px; border-radius:calc(11px * var(--ro)); display:flex; align-items:center; gap:6px; } .seg button[aria-pressed=true] { background:var(--on); color:var(--on-ink); font-weight:600; } .seg button:disabled { opacity:.4; cursor:default; }
.lib { max-width:1080px; margin:0 auto; padding:22px 16px 60px; display:grid; gap:28px; } .lib section { display:grid; gap:12px; } .intro { display:grid; gap:8px; max-width:640px; }
.grid { display:grid; gap:12px; grid-template-columns:repeat(auto-fill, minmax(min(100%, 210px), 1fr)); }
.card { background:var(--s); border:1px solid var(--li); border-radius:calc(20px * var(--ro)); padding:12px; display:grid; gap:10px; text-align:left; align-content:start; } button.card:hover { border-color:var(--a); } .card b { overflow-wrap:anywhere; } .card .ib { background:var(--s2); } .card .now { min-height:44px; padding:0 4px; font-weight:600; --mdc-icon-size:20px; }
.mini { display:grid; grid-template-columns:2fr 1fr; grid-template-rows:1fr 1fr; gap:6px; aspect-ratio:2 / 1; padding:10px; border-radius:calc(12px * var(--ro)); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 16%, transparent); } .mini i { border-radius:7px; } .mini i:first-child { grid-row:span 2; padding:9px 8px; display:grid; gap:5px; align-content:start; } .mini u { height:5px; border-radius:4px; background:currentColor; } .mini u + u { width:60%; opacity:.5; }
.note { display:flex; flex-wrap:wrap; gap:10px; align-items:center; padding:12px 14px; border-radius:calc(16px * var(--ro)); background:var(--s2); }
.edit { display:grid; grid-template-columns:minmax(320px, 400px) minmax(0, 1fr); align-items:start; } .ctl { padding:14px 16px 60px; display:grid; grid-template-columns:minmax(0, 1fr); gap:10px; }
.view { position:sticky; top:calc(64px + env(safe-area-inset-top)); height:calc(100dvh - 64px - env(safe-area-inset-top)); display:flex; flex-direction:column; gap:10px; padding:12px 16px; border-left:1px solid var(--li); min-width:0; }
.scroll { flex:1; min-height:0; overflow:auto; border-radius:calc(18px * var(--ro)); border:1px solid var(--li); overscroll-behavior:contain; } .scroll > div { position:relative; margin:0 auto; overflow:hidden; }
details { background:var(--s); border:1px solid var(--li); border-radius:calc(18px * var(--ro)); } summary { list-style:none; cursor:pointer; display:flex; align-items:center; gap:12px; min-height:54px; padding:0 14px; font-weight:600; border-radius:calc(18px * var(--ro)); } summary::-webkit-details-marker { display:none; } summary .ch { transition:transform .15s; } details[open] > summary .ch { transform:rotate(180deg); }
.in { padding:0 14px 12px; display:grid; grid-template-columns:minmax(0, 1fr); }
.set { display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:4px 10px; align-items:center; padding:9px 0; border-top:1px solid var(--li); } .in > .set:first-child { border-top:0; } .set > .lab { overflow-wrap:anywhere; } .set .lab span { display:block; } .set .full { grid-column:1 / -1; display:flex; align-items:center; gap:10px; }
.set .put { display:flex; align-items:center; gap:6px; } .set .ib { width:36px; height:36px; --mdc-icon-size:18px; }
input[type=color] { width:44px; height:40px; padding:0; border:1px solid color-mix(in srgb, var(--tx) 45%, transparent); border-radius:calc(12px * var(--ro)); background:none; cursor:pointer; flex:none; overflow:hidden; } input[type=color]::-webkit-color-swatch-wrapper { padding:0; } input[type=color]::-webkit-color-swatch { border:0; } input[type=color]::-moz-color-swatch { border:0; }
input[type=text], input[type=search], select { min-height:42px; width:100%; padding:6px 12px; border:1px solid color-mix(in srgb, var(--tx) 45%, transparent); border-radius:calc(12px * var(--ro)); background:var(--s); color:var(--tx); font-size:16px; } input.hex { width:104px; font-size:14px; padding:6px 10px; font-variant-numeric:tabular-nums; } input[aria-invalid=true] { border-color:var(--error-color, #c62828); }
select { text-overflow:ellipsis; } select option { color:#111; background:#fff; } input[type=range] { width:100%; min-height:32px; accent-color:var(--a); flex:1; min-width:0; } output { min-width:52px; text-align:right; font-variant-numeric:tabular-nums; }
.sw { position:relative; display:inline-flex; } .sw input { position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; } .sw i { pointer-events:none; width:50px; height:30px; border-radius:30px; background:var(--s2); border:2px solid color-mix(in srgb, var(--tx) 50%, transparent); position:relative; } .sw i::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:color-mix(in srgb, var(--tx) 65%, transparent); } .sw input:checked + i { background:var(--on); border-color:transparent; } .sw input:checked + i::after { left:23px; background:var(--on-ink); } .sw input:focus-visible + i { outline:3px solid var(--lk); outline-offset:2px; }
.f { display:grid; gap:5px; padding:8px 0; } .f label { font-weight:600; } .pre { display:flex; align-items:center; gap:8px; } .err { color:var(--error-color, #c62828); font-weight:600; }
.warn ul { list-style:none; margin:0; padding:0 14px 10px; } .warn li { display:flex; align-items:center; gap:10px; padding:6px 0; } .warn .btn { min-height:38px; padding:0 14px; }
.toast { position:fixed; z-index:9; left:50%; translate:-50% 0; bottom:calc(20px + env(safe-area-inset-bottom)); max-width:calc(100vw - 24px); display:flex; align-items:center; gap:12px; padding:10px 12px 10px 18px; border-radius:calc(18px * var(--ro)); background:var(--s); border:1px solid var(--li); box-shadow:0 14px 40px rgba(0,0,0,.3); }
dialog { width:min(520px, calc(100vw - 24px)); max-height:calc(100dvh - 24px); padding:20px; border:1px solid var(--li); border-radius:calc(24px * var(--ro)); background:var(--pg); color:var(--tx); } dialog::backdrop { background:rgba(0,0,0,.5); } dialog form { display:grid; grid-template-columns:minmax(0, 1fr); gap:14px; } dialog .end { display:flex; flex-wrap:wrap; gap:10px; justify-content:flex-end; } dialog h2, dialog p, dialog b { overflow-wrap:anywhere; } .one { display:grid; gap:6px; padding:12px 0; border-top:1px solid var(--li); }
.why { color:var(--tx); } .set.off .full, .set.off .put { opacity:.45; } .tabs { overflow-x:auto; overflow-y:hidden; max-width:100%; align-self:flex-start; scrollbar-width:none; } .tabs button { white-space:nowrap; flex:none; } .set .pic:not([hidden]) { display:grid; gap:5px; } .set .pic label { font-size:14px; }
@media (min-width:821px) { .tabs ha-icon { display:none; } }
.nr { display:none; }
@media (max-width:820px) { .edit { grid-template-columns:minmax(0, 1fr); } .view { order:-1; z-index:4; height:46dvh; min-height:270px; gap:6px; padding:8px 12px; border-left:0; border-bottom:1px solid var(--li); background:var(--pg); } .view .seg button { min-height:40px; padding:0 11px; } .view .seg button span { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } .view .seg button { position:relative; } .view .tabs button[aria-pressed=true] span { position:static; width:auto; height:auto; clip-path:none; } .lg { display:none; } .nr { display:inline-flex; } header { padding-inline:8px; gap:2px; } header .btn { padding:0 16px; } .ctl { padding-inline:12px; } .scroll { border-radius:calc(14px * var(--ro)); } }
@media (max-width:820px) and (max-height:520px) { .view { position:static; } }
@media (prefers-reduced-motion:reduce) { summary .ch { transition:none; } }
/* The preview: everything in it takes the edited theme's own settings from .stage */
.stage { position:absolute; inset:0 auto auto 0; transform-origin:0 0; display:grid; color:var(--primary-text-color); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); background:var(--lovelace-background, var(--primary-background-color)); font-size:15px;
  --hx-g:none; font-variation-settings:normal; --ha-color-text-secondary:var(--halcyon-muted, var(--secondary-text-color)); }
@container style(--halcyon-gradients:on) { .stage > * { --hx-g:linear-gradient(160deg, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 50%, rgb(0 0 0 / .16)); } }
@container style(--halcyon-style:dot) { .stage > * { font-variation-settings:"wght" 900, "ROND" 100; } }
.field { display:none; } @container style(--halcyon-style:glass) { .field { display:block; position:absolute; inset:0; filter:blur(70px); background:radial-gradient(70% 60% at 4% 6%, color-mix(in srgb, var(--halcyon-accent) 60%, transparent) 0%, transparent 100%), radial-gradient(60% 60% at 98% 10%, color-mix(in srgb, var(--halcyon-purple) 55%, transparent) 0%, transparent 100%), radial-gradient(65% 55% at 45% 55%, color-mix(in srgb, var(--halcyon-cyan) 35%, transparent) 0%, transparent 100%), radial-gradient(70% 65% at 96% 92%, color-mix(in srgb, var(--halcyon-orange) 42%, transparent) 0%, transparent 100%), radial-gradient(70% 65% at 6% 98%, color-mix(in srgb, var(--halcyon-teal) 50%, transparent) 0%, transparent 100%), var(--halcyon-bg); } }
.side { position:relative; background:var(--sidebar-background-color, var(--card-background-color)); color:var(--halcyon-menu-text, var(--halcyon-text-2, var(--sidebar-text-color, var(--primary-text-color)))); padding:18px 12px; display:grid; gap:4px; align-content:start; border-right:1px solid var(--divider-color); } .side span { display:flex; gap:12px; align-items:center; padding:10px 12px; border-radius:calc(14px * var(--halcyon-round, 1)); } .side ha-icon { color:var(--halcyon-menu-icon, var(--halcyon-muted, var(--sidebar-icon-color, currentColor))); } .side .open { color:var(--halcyon-nav-on-ink, var(--halcyon-ink, var(--sidebar-selected-text-color, var(--primary-color)))); background:var(--halcyon-nav-on, var(--halcyon-accent, color-mix(in srgb, var(--sidebar-selected-icon-color, var(--primary-color)) 12%, transparent))); font-weight:600; } .side .open ha-icon { color:var(--halcyon-nav-on-ink, var(--halcyon-ink, var(--sidebar-selected-icon-color, var(--primary-color)))); }
.bar { position:relative; display:flex; align-items:center; gap:8px; padding:12px 20px; background:var(--app-header-background-color, var(--primary-background-color)); color:var(--app-header-text-color, var(--primary-text-color)); } .bar span { padding:9px 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); } .bar .open { background:var(--halcyon-nav-on, var(--halcyon-on, var(--halcyon-accent, transparent))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, var(--halcyon-ink, currentColor))); box-shadow:var(--halcyon-nav-on-shadow, none); font-weight:600; }
.cells { position:relative; display:grid; grid-template-columns:repeat(12, minmax(0, 1fr)); column-gap:var(--ha-section-grid-column-gap, 8px); row-gap:var(--ha-section-grid-row-gap, 8px); padding:16px 20px 24px; align-items:start; }
/* a dialog, on the shade that lies over the page behind it (as in halcyon-ui.css) */
.shade { grid-column:span 5; padding:26px; border-radius:calc(24px * var(--halcyon-round, 1)); background:radial-gradient(120% 90% at 50% 100%, color-mix(in srgb, var(--halcyon-scrim, #05070c) 62%, transparent), color-mix(in srgb, var(--halcyon-scrim, #05070c) 88%, transparent)); }
@container style(--halcyon-style:glass) { .shade { background:color-mix(in srgb, var(--halcyon-scrim, #000) 34%, transparent); } }
.pop { padding:18px; display:grid; gap:10px; border-radius:calc(24px * var(--halcyon-round, 1)); background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color))); color:var(--primary-text-color); box-shadow:0 18px 50px rgba(0,0,0,.28); } .pop p { color:var(--secondary-text-color); } .pop b { font-family:var(--halcyon-font-display, inherit); font-size:19px; } .pop div { display:flex; gap:10px; } .pop div span { padding:9px 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); } .pop div span + span { background:var(--halcyon-surface-2, var(--secondary-background-color)); color:inherit; }
@container style(--halcyon-style:glass) { .pop { background:color-mix(in srgb, var(--halcyon-bg) var(--halcyon-glass-fill, 80%), transparent); backdrop-filter:blur(calc(44px * var(--halcyon-blur, 1))); } }
.side .count { margin-left:auto; min-width:22px; height:22px; padding:0 6px; border-radius:11px; display:grid; place-items:center; font-style:normal; font-size:12px; font-weight:650; background:var(--halcyon-badge, var(--accent-color)); color:var(--halcyon-badge-ink, var(--text-accent-color, #fff)); }
.pops > halcyon-popup { grid-column:span 4; min-width:0; } .pops { gap:20px; }
.ha { grid-column:span 7; padding:18px; display:grid; gap:4px; border-radius:var(--ha-card-border-radius, 12px); background:var(--ha-card-background, var(--card-background-color)); border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color)); box-shadow:var(--ha-card-box-shadow, none); } .ha > b { font-family:var(--halcyon-font-display, inherit); font-size:19px; margin-bottom:6px; } .ha .line { display:flex; align-items:center; gap:14px; min-height:56px; border-top:1px solid var(--divider-color); } .ha .line > span { flex:1; display:grid; } .ha small { font-size:13px; color:var(--secondary-text-color); } .ha .link { color:var(--halcyon-accent-text, var(--primary-color)); } .ha .tog { width:44px; height:26px; border-radius:13px; background:color-mix(in srgb, var(--switch-checked-track-color, var(--primary-color)) 45%, transparent); display:grid; justify-items:end; align-items:center; padding:3px; } .ha .tog::after { content:""; width:20px; height:20px; border-radius:50%; background:var(--switch-checked-button-color, #fff); }
.phone .cells { padding:12px 14px 24px; } .phone .cells > * { grid-column:1 / -1 !important; } .phone .bar { padding:10px 14px; }
`;

class HalcyonThemeEditor extends HTMLElement {
  constructor() {
    super(); const r = this.attachShadow({ mode: "open" });
    r.innerHTML = `<style>${STYLE}</style><header></header><main tabindex="-1" style="outline:none"></main><dialog></dialog><input type="file" accept=".yaml,.yml" hidden><div class="toast" role="status" hidden></div><div class="vh live" role="status" aria-live="polite"></div>`;
    this._q = (s) => r.querySelector(s); this._all = (s) => [...r.querySelectorAll(s)]; this.list = null; this.d = null; this.size = null;
    r.addEventListener("click", (e) => { const b = e.target.closest("button[data-a]"); if (b && !b.disabled) this._act(b.dataset.a, b.dataset); });
    r.addEventListener("input", (e) => this._input(e.target, true)); r.addEventListener("change", (e) => this._input(e.target, false));
    r.addEventListener("keydown", (e) => {
      if (!this.d || !(e.ctrlKey || e.metaKey) || this._q("dialog").open) return; const k = e.key.toLowerCase();
      if (k === "s") { e.preventDefault(); this._save(); return; }
      if ((k !== "z" && k !== "y") || /^(text|search)$/.test(e.target.type)) return; // a text field has its own undo
      e.preventDefault(); this._step(k === "y" || e.shiftKey ? 1 : -1);
    });
    r.addEventListener("toggle", (e) => { const g = e.target.open && this.d && e.target.dataset?.g; if (g === "more") this._more(); else if (g) this._show(M.groupsFor(this.d.theme).find((x) => x.id === g)?.view); }, true);
    this._q("dialog").addEventListener("close", () => { this._answer?.(this._q("dialog").returnValue); this._answer = null; });
  }
  set hass(h) { const first = !this._h, looks = this._h?.themes !== h.themes || this._h?.selectedTheme !== h.selectedTheme; this._h = h; if (first) this._start(); else if (looks && this.list && !this.d) this._draw(); }
  get hass() { return this._h; }
  set narrow(v) { if (this._narrow !== !!v) { this._narrow = !!v; if (this.list) this._bar(); } }
  set panel(_p) { /* nothing in it for this page */ } set route(_r) { /* one page */ }
  connectedCallback() { for (const k of ["panel", "route", "narrow", "hass"]) if (Object.hasOwn(this, k)) { const v = this[k]; delete this[k]; this[k] = v; } this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
  disconnectedCallback() { this._ro?.disconnect(); clearTimeout(this._later); if (this.d) this._keep(); }
  _ws(type, more) { return this._h.callWS({ type: `halcyon/themes/${type}`, ...more }); }
  _why(e) { const code = e?.code || "", d = e?.detail || e?.message || ""; if (code === "not_yaml" && /^\d+$/.test(d)) return say("themes.error.not_yaml_line", { detail: d }); return has(`themes.error.${code}`) ? say(`themes.error.${code}`, { detail: d }) : say("themes.error.unknown", { detail: d || code || "?" }); }

  async _start() {
    const lang = this._h.locale?.language || "en", own = await this._h.callWS({ type: "halcyon/texts", language: lang }).catch(() => null);
    if (own?.texts) M.setWords(Object.fromEntries(Object.entries(own.texts).filter(([k, v]) => k.startsWith("themes.") && typeof v === "string")), lang);
    this._q("main").innerHTML = `<p class="lib">${t("themes.loading")}</p>`;
    await this._load(); this._draw();
  }
  async _load() { try { this.list = await this._ws("list"); this._bad = ""; } catch (e) { this.list ||= { themes: {}, builtin: [], files: [] }; this._bad = this._why(e); } }
  get _known() { return this._h.themes?.themes || {}; }
  _theme(name) { return this.list.themes[name] || this._known[name]; }
  _free(name) { const used = new Set([...Object.keys(this.list.themes), ...Object.keys(this._known), ...this.list.builtin].map((x) => x.toLowerCase())); let out = name.slice(0, 56).trim(); for (let i = 2; used.has(out.toLowerCase()); i++) out = `${name.slice(0, 56).trim()} ${i}`; return out; }

  // ---------- The list of themes
  _mini(theme) { const f = (k, plain) => esc(value(theme, isHalcyon(theme) ? k : plain, mode)), have = modesOf(theme), want = this._h.themes?.darkMode ? "dark" : "light", mode = !have.length || have.includes(want) ? want : have[0];
    return `<span class="mini" aria-hidden="true" style="background:${f("halcyon-bg", "primary-background-color")};color:${f("halcyon-text", "primary-text-color")}"><i style="background:${f("halcyon-surface", "card-background-color")}"><u></u><u></u></i><i style="background:${f("halcyon-on", "primary-color")}"></i><i style="background:${f("halcyon-surface-2", "secondary-background-color")}"></i></span>`; }
  _drawList() {
    const mine = Object.keys(this.list.themes).sort((x, y) => x.localeCompare(y)), base = [...ORDER, ...this.list.builtin.filter((n) => !ORDER.includes(n))].filter((n) => this._known[n]), now = this._h.selectedTheme?.theme || this._h.themes?.default_theme, files = this.list.files.filter((n) => this._known[n] && typeof this._known[n] === "object"), draft = this._draft();
    const by = (th) => (th[AUTHOR] ? `<span class="mu sm" style="display:block">${t("themes.by", { name: th[AUTHOR] })}</span>` : "");
    const act = (a, ic, name) => `<button class="ib" data-a="${a}" data-n="${esc(name)}" title="${t(`themes.${a}`)}" aria-label="${t(`themes.${a}`)}: ${esc(name)}">${icon(ic)}</button>`;
    const start = (n) => `<button class="card" data-a="new" data-n="${esc(n)}">${this._mini(this._known[n])}<span><b>${esc(short(n))}</b>${by(this._known[n])}</span></button>`;
    this._q("main").innerHTML = `<div class="lib"><div class="intro"><h1>${t("themes.headline")}</h1><p class="mu">${t("themes.intro")}</p></div>${this._bad ? `<p class="err" role="alert">${esc(this._bad)}</p>` : ""}
      ${draft ? `<div class="note"><span class="grow">${t("themes.draft", { name: draft.name })}</span><button class="btn" data-a="drop">${t("themes.draft_drop")}</button><button class="btn go" data-a="resume">${t("themes.draft_open")}</button></div>` : ""}
      <section><div class="row wrap"><h2 class="grow">${t("themes.mine")}</h2><button class="btn" data-a="import">${icon("mdi:tray-arrow-up")}${t("themes.import")}</button></div>
        ${mine.length ? `<div class="grid">${mine.map((n) => { const th = this.list.themes[n]; return `<div class="card">${this._mini(th)}<div><b>${esc(n)}</b>${by(th)}</div>${n === now ? `<p class="sm row now">${icon("mdi:check-circle")}${t("themes.in_use")}</p>` : `<button class="btn" data-a="use" data-n="${esc(n)}" aria-label="${t("themes.use")}: ${esc(n)}">${t("themes.use")}</button>`}<div class="row" style="gap:6px"><button class="btn grow" data-a="edit" data-n="${esc(n)}" aria-label="${t("themes.edit")}: ${esc(n)}">${t("themes.edit")}</button>${act("duplicate", "mdi:content-copy", n)}${act("export", "mdi:tray-arrow-down", n)}${act("delete", "mdi:trash-can-outline", n)}</div></div>`; }).join("")}</div>` : `<p class="mu">${t("themes.mine_none")}</p>`}</section>
      <section><h2>${t("themes.start")}</h2><div class="grid">${base.map(start).join("")}</div></section>
      ${files.length ? `<section><div><h2>${t("themes.files")}</h2><p class="mu">${t("themes.files_text")}</p></div><div class="grid">${files.map(start).join("")}</div></section>` : ""}
      <section><div><h2>${t("themes.community")}</h2><p class="mu">${t("themes.community_text")}</p></div>${Array.isArray(this._gal) ? `<div class="grid">${this._gal.map((x) => { const s = x.swatch[this._h.themes?.darkMode ? "dark" : "light"];
        return `<div class="card" style="grid-template-rows:auto auto 1fr">${this._mini({ "halcyon-bg": s.bg, "halcyon-surface": s.surface, "halcyon-surface-2": s.surface, "halcyon-on": s.on, "halcyon-text": "#888" })}<div><b>${esc(short(x.name))}</b><span class="mu sm" style="display:block">${t("themes.by", { name: x.by })}</span><span class="sm" style="display:block">${t(x.community ? "themes.community_tag" : "themes.community_own")}</span></div><p class="mu sm">${esc(x.text)}</p>${x.picture ? `<p class="mu sm"><a style="color:inherit" href="${esc(gallery(x.picture))}" target="_blank" rel="noopener noreferrer">${t("themes.community_picture")}</a></p>` : ""}<button class="btn" data-a="get" data-n="${esc(x.file)}" aria-label="${t("themes.import_go")}: ${esc(x.name)}">${t("themes.import_go")}</button></div>`; }).join("")}</div>`
        : `<div class="row"><button class="btn" data-a="community" ${this._gal === "loading" ? "disabled" : ""}>${t(this._gal === "loading" ? "themes.community_loading" : "themes.community_show")}</button></div>`}</section></div>`;
  }

  // ---------- The draft: the theme on screen, how it was, and the steps between
  _draft() { try { const d = JSON.parse(store.get(DRAFT)); return d?.theme && d.start && typeof d.name === "string" ? d : null; } catch { return null; } }
  _keep() { clearTimeout(this._later); const d = this.d; try { if (d && this._dirty()) store.set(DRAFT, JSON.stringify({ name: this._full(), pre: d.pre, theme: d.theme, start: d.start, was: d.was })); else store.del(DRAFT); } catch { /* no room in this browser: the draft lives as long as the page */ } }
  _dirty() { const d = this.d; return !!d && (!same(d.theme, d.start) || (d.was ? this._full() !== d.was : d.fresh !== this._full())); }
  _full() { return (this.d.pre + this.d.name).trim(); }
  async _open(name, theme, was, more) {
    if (!more && this._draft() && !await this._ask(say("themes.draft", { name: this._draft().name }), "", say("themes.draft_drop"))) return;
    const pre = name.startsWith(PRE) ? PRE : "", th = copy(theme); delete th["halcyon-extends"];
    this.d = { pre, name: name.slice(pre.length), theme: th, start: copy(th), was: was || null, fresh: name, past: [], next: [], ...more };
    if (!more) store.del(DRAFT);
    const have = modesOf(this.d.theme), want = this._h.themes?.darkMode ? "dark" : "light"; this.mode = !have.length || have.includes(want) ? want : have[0];
    this.size ||= this.clientWidth < 820 ? "phone" : "desktop"; this.view = "home"; this._cards = null; this._draw(true);
  }
  _change(theme, key) { const d = this.d; if (same(theme, d.theme)) return; if (!key || this._now !== key) { d.past.push(this._base || d.theme); if (d.past.length > 200) d.past.shift(); } d.next = []; this._now = key; d.theme = theme; this._after(); }
  _step(by) { const d = this.d, [from, to] = by < 0 ? [d.past, d.next] : [d.next, d.past]; if (!from.length) return; to.push(d.theme); d.theme = from.pop(); this._now = this._base = null; const have = modesOf(d.theme); if (have.length && !have.includes(this.mode)) this.mode = have[0]; this._after(); this._tell(say(by < 0 ? "themes.undo" : "themes.redo")); }
  _after() { clearTimeout(this._later); this._later = setTimeout(() => this._keep(), 500); this._paint(); this._sync(); this._bar(); }
  _tell(text) { this._q(".live").textContent = text; }

  // ---------- Drawing
  _draw(top) { this._bar(); if (this.d) this._drawEdit(); else this._drawList(); if (top) { scrollTo(0, 0); this._q("main").focus({ preventScroll: true }); } }
  _bar() {
    const d = this.d, el = this.shadowRoot.activeElement?.dataset?.a, b = (a, ic, off = false) => `<button class="ib" data-a="${a}" title="${t(`themes.${a}`)}" aria-label="${t(`themes.${a}`)}" ${off ? "disabled" : ""}>${icon(ic)}</button>`, dirty = this._dirty();
    const html = d ? `${b("back", "mdi:arrow-left")}<div class="grow"><b>${esc(this._full() || say("themes.name"))}</b>${dirty || !d.was ? `<span class="mu sm">${t("themes.unsaved")}</span>` : ""}</div>${b("undo", "mdi:undo", !d.past.length)}${b("redo", "mdi:redo", !d.next.length)}<span class="lg">${b("export", "mdi:tray-arrow-down")}</span><button class="btn go" data-a="save" ${this._busy || (!dirty && d.was) ? "disabled" : ""}>${t(this._busy ? "themes.saving" : "themes.save")}</button>`
      : `${this._narrow ? b("menu", "mdi:menu") : ""}<div class="grow"><b>${t("themes.title")}</b></div>`;
    if (html === this._barHtml) return; this._barHtml = html; this._q("header").innerHTML = html;
    if (el) (this._q(`header [data-a="${el}"]:not(:disabled)`) || (["undo", "redo", "save"].includes(el) ? this._q("header [data-a=back]") : null))?.focus({ preventScroll: true });
  }
  _drawEdit() {
    const d = this.d, groups = M.groupsFor(d.theme), fold = (g, ic, open, body, title = `themes.group.${g}`) => `<details data-g="${g}" ${open ? "open" : ""}><summary>${icon(ic)}<span class="grow">${t(title)}</span>${icon("mdi:chevron-down", "ch")}</summary><div class="in">${body}</div></details>`;
    this._q("main").innerHTML = `<div class="edit"><div class="ctl">
      ${fold("about", "mdi:tag-outline", !d.was, `<div class="f"><label for="nm">${t("themes.name")}</label><div class="pre">${d.pre ? `<span>${esc(d.pre)}</span>` : ""}<input id="nm" type="text" maxlength="${60 - d.pre.length}" value="${esc(d.name)}" autocomplete="off" ${d.was ? 'aria-describedby="nmh"' : ""}></div>${d.was ? `<span class="mu sm" id="nmh">${t("themes.rename_hint")}</span>` : ""}</div>
        <div class="f"><label for="au">${t("themes.author")}</label><input id="au" type="text" maxlength="60" value="${esc(d.theme[AUTHOR] || "")}" autocomplete="off" aria-describedby="auh"><span class="mu sm" id="auh">${t("themes.author_hint")}</span></div>`)}
      <div class="warn"></div>
      ${groups.map((g) => fold(g.id, g.icon, g.open, g.items.map((i) => this._row(...i)).join(""))).join("")}
      ${fold("more", "mdi:code-braces", false, `<p class="mu sm">${t("themes.more_text")}</p><div class="f"><label for="fd">${t("themes.more_find")}</label><input id="fd" type="search" autocomplete="off"></div><div class="all"></div>`)}
      <div class="row wrap"><button class="btn" data-a="reset">${icon("mdi:restore")}${t("themes.reset_all")}</button><button class="btn nr" data-a="export">${icon("mdi:tray-arrow-down")}${t("themes.export")}</button></div></div>
      <div class="view"><div class="row wrap"><div class="seg" role="group" aria-label="${t("themes.mode")}">${[["light", "mdi:white-balance-sunny"], ["dark", "mdi:weather-night"]].map(([m, ic]) => `<button data-a="mode" data-v="${m}">${icon(ic)}<span>${t(`themes.${m}`)}</span></button>`).join("")}</div>
        <div class="seg" role="group" aria-label="${t("themes.size")}">${[["phone", "mdi:cellphone"], ["desktop", "mdi:monitor"]].map(([m, ic]) => `<button data-a="size" data-v="${m}">${icon(ic)}<span>${t(`themes.${m}`)}</span></button>`).join("")}</div><span class="only"></span></div>
        <div class="seg tabs" role="group" aria-label="${t("themes.view")}">${M.VIEWS.map(([v, ic]) => `<button data-a="view" data-v="${v}">${icon(ic)}<span>${t(`themes.view.${v}`)}</span></button>`).join("")}</div>
        <div class="scroll" tabindex="0" role="region" aria-label="${t("themes.preview")}"><div></div></div></div></div>`;
    this._stage(); this._paint(); this._sync();
  }
  /** One setting. key is any text at all: Home Assistant takes a theme file's setting names as they are. */
  _row(key, kind, o) {
    const id = esc(`s-${key}`), hid = esc(`h-${key}`), name = esc(nameOf(key)), hint = has(`themes.hint.${key}`) ? `<span class="mu sm" id="${hid}">${t(`themes.hint.${key}`)}</span>` : "", at = `data-k="${esc(key)}" data-t="${kind}"${o.each ? " data-e" : ""}`, desc = hint ? `aria-describedby="${hid}"` : "";
    const back = `<button class="ib" data-a="one" data-k="${esc(key)}"${o.each ? " data-e" : ""} title="${t("themes.reset")}" aria-label="${t("themes.reset_one", { name: nameOf(key) })}">${icon("mdi:restore")}</button>`, lab = (f) => `<div class="lab"><label for="${id}">${name}</label>${hint}${o.only || o.not ? `<span class="sm why" hidden></span>` : ""}</div>${f}`;
    const pick = (opts) => lab(`<div class="put">${back}</div><div class="full"><select id="${id}" ${desc}>${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></div>`), opt = (x) => [x, say(`themes.opt.${x}`)], asis = ["?", say("themes.opt.asis")];
    const body = kind === "colour" ? lab(`<div class="put">${back}<input type="color" id="${id}" ${desc}><input type="text" class="hex" aria-label="${t("themes.code", { name: nameOf(key) })}" autocomplete="off" spellcheck="false"></div><div class="full clear" hidden><input type="range" min="0" max="100" aria-label="${t("themes.see_through", { name: nameOf(key) })}"><output></output></div>`)
      : kind === "range" ? lab(`<div class="put">${back}<output></output></div><div class="full"><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step}" data-u="${o.unit || ""}" ${o.pct ? "data-p" : ""} ${desc}></div>`)
      : kind === "switch" ? lab(`<div class="put">${back}<span class="sw"><input type="checkbox" role="switch" id="${id}" data-on="${o.on ?? ""}" data-off="${o.off ?? ""}" ${desc}><i></i></span></div>`)
      : kind === "gradient" ? `<div class="lab">${name}${hint}</div><div class="put">${back}${[1, 2, 3].map((n) => `<input type="color" aria-label="${t("themes.stop", { name: nameOf(key), n })}">`).join("")}</div>`
      : kind === "font" ? pick([asis, ...Object.keys(M.FONTS).map((f) => [f, has(`themes.opt.${f}`) ? say(`themes.opt.${f}`) : f])])
      : kind === "list" ? pick(o.options.map((x) => [x, x ? x[0].toUpperCase() + x.slice(1) : say("themes.opt.plain")]))
      : kind === "depth" ? pick([asis, ...Object.keys(M.DEPTHS).map(opt)]) : kind === "shadow" ? pick([asis, ...Object.keys(M.SHADOWS).map(opt)]) : kind === "choice" ? pick([asis, ...Object.keys(M.CHOICES[o.options]).map(opt)])
      : kind === "backdrop" ? `${pick([asis, ...[...Object.keys(M.BACKDROPS), "picture"].map(opt)])}<div class="full pic" hidden><label for="${id}-p">${t("themes.picture")}</label><input type="text" id="${id}-p" autocomplete="off" spellcheck="false" aria-describedby="${id}-ph"><span class="mu sm" id="${id}-ph">${t("themes.picture_hint")}</span></div>`
      : lab(`<div class="put">${back}</div><div class="full"><input type="text" id="${id}" autocomplete="off" spellcheck="false" placeholder="${t("themes.unset")}"></div>`);
    return `<div class="set" ${at}>${body}</div>`;
  }
  /** Every other setting of the theme, drawn when its part is opened. */
  _more() {
    const box = this._q(".all"); if (!box) return; const shown = new Set(M.groupsFor(this.d.theme).flatMap((g) => g.items.map((i) => i[0]))), f = flat(this.d.theme, this.mode), start = flat(this.d.start, this.mode);
    const keys = [...new Set([...Object.keys(f), ...Object.keys(start), ...(isHalcyon(this.d.theme) ? M.RARE : [])])].filter((k) => !shown.has(k) && k !== AUTHOR).sort(), sig = keys.map((k) => k + !!parse(f[k])).join();
    if (this._sig !== sig || !box.childElementCount) { this._sig = sig; box.innerHTML = `${keys.map((k) => this._row(k, parse(f[k]) ? "colour" : "text", { each: true })).join("")}<p class="mu none" hidden>${t("themes.more_none")}</p>`; }
    this._find(); this._sync();
  }
  _find() { const q = (this._q("#fd")?.value || "").trim().toLowerCase(); let n = 0; for (const r of this._all(".all .set")) { r.hidden = !r.dataset.k.includes(q); n += !r.hidden; } const no = this._q(".all .none"); if (no) no.hidden = n > 0; }

  /** Every control shows what the theme says now, except the one a person is using. */
  _sync() {
    const d = this.d, th = d.theme, mode = this.mode, busy = this.shadowRoot.activeElement, set = (el, v) => { if (el !== busy || el.type !== "text") { if (el.value !== v) el.value = v; } };
    const opts = new Map(M.groupsFor(th).flatMap((g) => g.items.map((i) => [i[0], i[2]])));
    for (const r of this._all(".set")) {
      const why = r.closest(".all") ? "" : M.idle(th, opts.get(r.dataset.k) || {}), note = r.querySelector(".why"); if (note) { note.hidden = !why; if (why) note.textContent = say(why); r.querySelectorAll("input").forEach((x) => { x.disabled = !!why; }); r.classList.toggle("off", !!why); }
      const k = r.dataset.k, v = value(th, k, mode), kind = r.dataset.t, main = r.querySelector("input, select");
      r.querySelector("[data-a=one]").style.visibility = v === value(d.start, k, mode) && (kind !== "depth" || M.depthOf(th, mode) === M.depthOf(d.start, mode)) ? "hidden" : "";
      if (kind === "colour") { const c = parse(v), code = r.querySelector(".hex"), see = r.querySelector(".clear"); set(main, c ? M.hex(c) : "#888888"); set(code, c ? M.hex(c) : v); if (code !== busy) code.removeAttribute("aria-invalid");
        const can = !!c && (c.a < 1 || this._clear(k)); see.hidden = !can; if (can) { const p = Math.round(c.a * 100); set(see.firstElementChild, String(p)); see.lastElementChild.textContent = `${p}%`; } }
      else if (kind === "range") { const n = parseFloat(v) || 0; set(main, String(n)); r.querySelector("output").textContent = "p" in main.dataset ? `${Math.round(n * 100)}%` : `${n}${main.dataset.u}`; }
      else if (kind === "switch") main.checked = main.dataset.on ? v === main.dataset.on : v !== main.dataset.off;
      else if (kind === "gradient") { const s = M.stopsOf(v) || []; r.querySelectorAll("input").forEach((el, i) => set(el, s[i] ? M.hex(parse(s[i])) : "#888888")); }
      else if (kind === "font") main.value = M.fontOf(v) || "?"; else if (kind === "depth") main.value = M.depthOf(th, mode) || "?"; else if (kind === "choice") { const all = M.CHOICES[opts.get(k).options]; main.value = Object.keys(all).find((x) => all[x] === v) || "?"; }
      else if (kind === "backdrop") { const is = M.backdropOf(th, mode), pic = r.querySelector(".pic"), at = pic.querySelector("input"); if (is) this._pic = false; main.value = this._pic ? "picture" : is || "?"; pic.hidden = main.value !== "picture"; if (is === "picture") { set(at, M.pictureOf(th, mode)); at.removeAttribute("aria-invalid"); } }
      else if (kind === "shadow") main.value = Object.keys(M.SHADOWS).find((x) => (M.SHADOWS[x] ?? "") === v) || "?";
      else if (kind === "list") main.value = v; else set(main, v);
    }
    const have = modesOf(th);
    for (const b of this._all(".seg [data-a=mode]")) { b.setAttribute("aria-pressed", b.dataset.v === mode); b.disabled = have.length === 1 && !have.includes(b.dataset.v); }
    for (const b of this._all(".seg [data-a=view]")) b.setAttribute("aria-pressed", b.dataset.v === this.view);
    for (const b of this._all(".seg [data-a=size]")) b.setAttribute("aria-pressed", b.dataset.v === this.size);
    const only = have.length === 1 && isHalcyon(th) ? `<button class="btn" data-a="both" title="${t(`themes.one_mode_${have[0]}`)}">${icon("mdi:plus")}${t(have[0] === "dark" ? "themes.add_light" : "themes.add_dark")}</button>` : ""; if (this._q(".only").innerHTML !== only && this._onlyWas !== only) this._q(".only").innerHTML = this._onlyWas = only;
    this._warn();
  }
  _clear(k) { return M.groupsFor(this.d.theme).some((g) => g.items.some((i) => i[0] === k && i[2].clear)); }
  _warn() {
    const list = this._hard = M.unreadable(this.d.theme), html = list.length ? `<details open><summary>${icon("mdi:eye-off-outline")}<span class="grow">${t("themes.contrast")} (${list.length})</span>${icon("mdi:chevron-down", "ch")}</summary><ul>${list.map((x, i) => `<li><span class="grow">${t("themes.contrast_row", { name: nameOf(x.name), mode: say(`themes.${x.mode}`), ratio: x.ratio.toFixed(1) })}</span><button class="btn" data-a="fix" data-i="${i}" aria-label="${t("themes.fix")}: ${esc(nameOf(x.name))}">${t("themes.fix")}</button></li>`).join("")}</ul></details>`
      : `<p class="mu sm row">${icon("mdi:check")}${t("themes.contrast_ok")}</p>`;
    const box = this._q(".warn"); if (!box || this._warnHtml === html && box.childElementCount) return; const was = this._hardN; this._warnHtml = html; box.innerHTML = html; this._hardN = list.length; if (was !== undefined && list.length > was) this._tell(`${say("themes.contrast")}: ${nameOf(list[0].name)}`);
  }

  // ---------- The preview
  _stage() {
    const box = this._q(".scroll > div"), small = this.size === "phone", w = small ? 390 : 1280, d = (k) => t(`themes.demo.${k}`); this._w = w;
    const st = document.createElement("div"); st.className = `stage${small ? " phone" : ""}`; st.inert = true; st.style.width = `${w}px`; st.style.gridTemplateColumns = small ? "minmax(0, 1fr)" : "210px minmax(0, 1fr)";
    const view = this.view, pages = view === "pages", menu = small ? pages : true, bell = `<i class="count">3</i>`;
    st.innerHTML = `<div class="field"></div>${menu ? `<div class="side" data-about="menu"><span class="open">${icon("mdi:view-dashboard")}${d("home")}</span><span>${icon("mdi:lightning-bolt")}${d("energy")}</span><span>${icon("mdi:cog")}${d("settings")}</span><span>${icon("mdi:bell")}${d("notifications")}${bell}</span></div>` : ""}<div><div class="bar"><span class="open">${d("home")}</span><span>${d("living")}</span><span>${d("energy")}</span></div><div class="cells"></div></div>`;
    const cells = st.querySelector(".cells"), hass = this._fake(); this._cards = [];
    for (const [cols, cfg, tall, hour] of M.CARDS(view)) {
      if (!customElements.get(cfg.type)) continue; const el = document.createElement(cfg.type); if (hour != null) el.hour = hour;
      try { el.setConfig({ ...cfg, type: `custom:${cfg.type}` }); el.hass = hass; } catch (e) { console.warn("Halcyon: a card in the theme preview", e); continue; }
      const rows = tall || el.getGridOptions?.()?.rows; el.style.gridColumn = `span ${cols}`; if (typeof rows === "number") el.style.height = `${rows * 64 - 8}px`; el.dataset.about = M.about(cfg); cells.append(el); this._cards.push(el);
    }
    // the real pop-ups, drawn in the page. They sit in it like cards, so several show at once
    if (view === "popups") { cells.classList.add("pops"); for (const id of M.POPUPS) { const p = document.createElement("halcyon-popup"); if (!p.open) break; const home = p.inside = { hass }; p.dataset.about = id; cells.append(p); try { p.open(id, { footer: false }); } catch (e) { console.warn("Halcyon: a pop-up in the theme preview", e); p.remove(); continue; }
      const own = document.createElement("style"); own.textContent = "dialog { position:static !important; margin:0 !important; width:100% !important; max-width:none !important; max-height:none !important; animation:none !important; border-radius:var(--ha-dialog-border-radius, 28px) !important; } .grab { display:none !important; }"; p.shadowRoot.append(own);
      this._cards.push({ set hass(h) { home.hass = h; p._redraw(); } }); } }
    if (pages) cells.insertAdjacentHTML("beforeend", `<div class="ha" data-about="ha"><b>${d("settings")}</b>${[["mdi:check-circle", "good", "success-color"], ["mdi:alert", "warning", "warning-color"], ["mdi:alert-circle", "problem", "error-color"]].map(([ic, k, c]) => `<div class="line">${icon(ic).replace("<ha-icon", `<ha-icon style="color:var(--${c})"`)}<span><span>${d(k)}</span><small>${d("text")}</small></span></div>`).join("")}<div class="line"><span class="link">${d("link")}</span><i class="tog"></i></div></div>`);
    if (view === "home" || pages) cells.insertAdjacentHTML("beforeend", `<div class="shade" data-about="dialog"><div class="pop"><b>${d("door")}</b><p>${d("alarm")}</p><div><span>${t("themes.save")}</span><span>${t("themes.cancel")}</span></div></div></div>`);
    box.replaceChildren(st); this._st = st; this._sz?.disconnect(); (this._sz = new ResizeObserver(() => this._fit())).observe(st); this._set = new Set(); this._fit(); this._fonts();
  }
  /** Shows another part of the made-up home. */
  _show(view) { if (!view || view === this.view || !this._st) return; this.view = view; this._stage(); this._paint(); this._sync(); this._q(".scroll").scrollTop = 0; this._q(`[data-a=view][data-v=${view}]`).scrollIntoView({ block: "nearest", inline: "nearest" }); }
  /** Brings the card that shows a setting into the preview's window, which is small on a phone. */
  _reveal(key) { const el = this._st?.querySelector(`[data-about="${M.seenAt(key) || "-"}"]`), box = this._q(".scroll"); if (!el) return; const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top >= b.top && a.bottom <= b.bottom) return; const end = /-sky-(panel|line)$|-kind-(lock|media)$|accent-text$/.test(key); box.scrollTop += a.height > b.height ? (end ? a.bottom - b.bottom + 8 : a.top - b.top - 8) : a.top - b.top - (b.height - a.height) / 2; }
  _fake() { this._demo ||= M.demo(this._h); return Object.assign(Object.create(Object.getPrototypeOf(this._demo)), this._demo, { themes: { ...this._h.themes, darkMode: this.mode === "dark" } }); }
  _fit() { const sc = this._q(".scroll"), st = this._st; if (!sc || !st?.isConnected) return; const k = Math.min(1, sc.clientWidth / this._w), box = st.parentElement; st.style.transform = k < 1 ? `scale(${k})` : ""; st.style.minHeight = `${Math.ceil(sc.clientHeight / k)}px`; box.style.width = `${Math.floor(this._w * k)}px`; box.style.height = `${Math.round(st.offsetHeight * k)}px`; }
  _paint() {
    const st = this._st; if (!st) return; const th = this.d.theme, f = flat(th, this.mode), known = this._known, page = known[this._h.selectedTheme?.theme] || known[this._h.themes?.default_theme] || {};
    // nothing of the theme this page itself has may shine through: what the edited one doesn't set is unset
    if (!this._every) { this._every = new Set(["halcyon-gradients-pick"]); for (const x of Object.values(known)) for (const l of [x, x?.modes?.light, x?.modes?.dark]) for (const k of Object.keys(l || {})) if (k.startsWith("halcyon-")) this._every.add(k); }
    const want = new Map(); for (const k of [...this._every, ...Object.keys(flat(page, "light")), ...Object.keys(flat(page, "dark"))]) want.set(k, "initial");
    for (const [k, v] of Object.entries(M.PLAIN[this.mode])) want.set(k, v); for (const [k, v] of Object.entries(f)) if (typeof v !== "object") want.set(k, String(v));
    for (const k of this._set) if (!want.has(k)) st.style.removeProperty(`--${k}`); for (const [k, v] of want) st.style.setProperty(`--${k}`, v);
    this._set = new Set(want.keys()); st.style.colorScheme = this.mode;
  }
  _look() { const hass = this._fake(); for (const c of this._cards || []) c.hass = hass; this._paint(); }
  /** Halcyon's fonts are in its page styles, which are there only while the person uses a Halcyon theme. */
  async _fonts() { if (document.getElementById("halcyon-theme-fonts")) return; const s = document.createElement("style"); s.id = "halcyon-theme-fonts"; document.head.append(s); try { const css = await (await fetch(new URL(`halcyon-ui.css${V}`, here))).text(); s.textContent = (css.match(/@font-face\s*{[^}]*}/g) || []).join("\n"); } catch { s.remove(); } }

  // ---------- Controls
  _input(el, live) {
    const d = this.d; if (el.type === "file") { if (!live && el.files[0]) this._read(el.files[0]); return; } if (!d) return;
    if (el.id === "fd") { this._find(); return; }
    if (el.id === "nm") { d.name = el.value; this._bar(); clearTimeout(this._later); this._later = setTimeout(() => this._keep(), 500); return; }
    if (el.id === "au") { const th = copy(d.theme), v = el.value.trim(); if (v) th[AUTHOR] = v; else delete th[AUTHOR]; this._change(th, "author"); if (!live) this._now = null; return; }
    const r = el.closest(".set"); if (!r) return;
    const k = r.dataset.k, kind = r.dataset.t, each = "e" in r.dataset, mode = this.mode, id = `${k}|${mode}|${el.type}`;
    // one drag of a slider or colour is one step to undo, always counted from where it began
    if (this._now !== id || !this._base) this._base = d.theme; const from = this._base, old = value(from, k, mode), put = (v) => this._change(M.put(from, k, v, mode, each), id);
    if (el.type === "color" && kind === "colour") { const a = parse(old)?.a ?? 1; put(M.write({ ...parse(el.value), a: a || 1 })); }
    else if (el.classList.contains("hex")) { const s = el.value.trim(), c = parse(s) || parse(`#${s}`); el.toggleAttribute("aria-invalid", !c); if (!c) el.setAttribute("aria-invalid", "true"); if (c && (!live || /^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s))) put(M.write(c.a < 1 ? c : { ...c, a: parse(old)?.a || 1 })); }
    else if (kind === "colour" && el.type === "range") { const c = parse(old); if (c) put(M.write({ ...c, a: el.value / 100 })); }
    else if (kind === "range") put(`${+el.value}${el.dataset.u}`);
    else if (kind === "switch") put((el.checked ? el.dataset.on : el.dataset.off) || null);
    else if (kind === "gradient") put(M.gradient([...r.querySelectorAll("input")].map((x) => x.value)));
    else if (live) return; // the rest changes once, when it is chosen
    else if (kind === "backdrop") {
      if (el.type === "text") { const s = el.value.trim(), ok = M.isPicture(s); el.toggleAttribute("aria-invalid", !ok); if (!ok) { el.setAttribute("aria-invalid", "true"); this._toast(say("themes.picture_bad"), "", true); return; } this._toast(""); this._change(M.setBackdrop(from, "picture", s), id); }
      else if (el.value === "picture") { this._pic = true; r.querySelector(".pic").hidden = false; r.querySelector(".pic input").focus(); return; }
      else if (el.value !== "?") { this._pic = false; this._change(M.setBackdrop(from, el.value), id); }
    }
    else if (kind === "text") { if (el.value.trim()) put(el.value.trim()); else if (!(k in flat(d.start, mode))) put(null); }
    else if (el.value !== "?") { if (kind === "font") put(M.FONTS[el.value]); else if (kind === "depth") this._change(M.setDepth(from, el.value), id); else if (kind === "shadow") put(M.SHADOWS[el.value]); else if (kind === "choice") { const x = M.groupsFor(d.theme).flatMap((g) => g.items).find((i) => i[0] === k); put(M.CHOICES[x[2].options][el.value]); } else put(el.value || null); }
    // show where the change can be seen, once it is in the theme: this fills in the controls again
    for (const g of M.groupsFor(d.theme)) { const i = r.closest(".all") ? null : g.items.find((x) => x[0] === k); if (i) { this._show(M.viewOf(g, i)); this._reveal(k); } }
    if (!live) { this._now = this._base = null; if (el.classList.contains("hex") || kind === "text") { el.blur === undefined || this._settle(el, k); } }
  }
  _settle(el, k) { const v = value(this.d.theme, k, this.mode), c = parse(v); el.value = el.classList.contains("hex") && c ? M.hex(c) : v; el.removeAttribute("aria-invalid"); }

  async _act(a, x) {
    const d = this.d;
    switch (a) {
      case "menu": this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })); break;
      case "new": { const n = x.n; await this._open(this._free((isHalcyon(this._known[n]) ? PRE : "") + say("themes.new_name", { name: short(n) })), (() => { const th = copy(this._known[n]); delete th[AUTHOR]; return th; })()); break; }
      case "edit": this._open(x.n, this.list.themes[x.n], x.n); break;
      case "duplicate": this._open(this._free(say("themes.copy_name", { name: x.n })), this.list.themes[x.n]); break;
      case "resume": { const s = this._draft(); if (s) this._open(s.name, s.theme, s.was && this.list.themes[s.was] ? s.was : null, { start: s.start, fresh: "" }); break; }
      case "drop": store.del(DRAFT); this._draw(); break;
      case "back": this._keep(); this.d = this._st = this._cards = this._demo = this._every = null; this._sig = this._warnHtml = this._hardN = this._onlyWas = undefined; await this._load(); this._draw(true); break;
      case "undo": this._step(-1); break; case "redo": this._step(1); break;
      case "mode": this.mode = x.v; this._now = this._base = null; this._look(); if (this._q("[data-g=more]").open) this._more(); else this._sync(); break;
      case "view": this._show(x.v); break;
      case "size": this.size = x.v; this._stage(); this._paint(); this._sync(); break;
      case "both": { const base = this._known[PRE + "Modern"]; if (base) this._change(M.addMode(d.theme, base)); break; }
      case "one": this._now = this._base = null; this._change(M.putBack(d.theme, d.start, x.k, this.mode, "e" in x)); this._q(`#s-${CSS.escape(x.k)}`)?.focus({ preventScroll: true }); break;
      case "reset": this._now = this._base = null; this._change(copy(d.start)); this._q("#au").value = d.start[AUTHOR] || ""; break;
      case "fix": { const h = this._hard[x.i]; if (!h) break; this._now = this._base = null; this._change(M.put(d.theme, h.key, M.readable(d.theme, h), h.mode, true)); (this._q("[data-a=fix]") || this._q("main")).focus({ preventScroll: true }); break; }
      case "save": this._save(); break;
      case "export": this._export(x.n || this._full(), x.n ? this.list.themes[x.n] : d.theme); break;
      case "delete": this._delete(x.n); break;
      case "community": await this._community(); break;
      case "get": await this._get(x.n); break;
      case "import": { const f = this._q("input[type=file]"); f.value = ""; f.click(); break; }
      case "use": this._use(x.n); break;
      case "close": this._toast(""); break;
      default:
    }
  }

  // ---------- Saving, files and questions
  _toast(text, use, bad) { const b = this._q(".toast"); clearTimeout(this._gone); b.hidden = !text; if (!text) { b.innerHTML = ""; return; } b.innerHTML = `<span class="grow${bad ? " err" : ""}">${esc(text)}</span>${use ? `<button class="btn go" data-a="use" data-n="${esc(use)}">${t("themes.use")}</button>` : ""}<button class="ib" data-a="close" aria-label="${t("themes.close")}">${icon("mdi:close")}</button>`; if (!use && !bad) this._gone = setTimeout(() => this._toast(""), 6000); }
  _ask(title, text, go, bad) {
    this._toast("");
    const box = this._q("dialog"), back = this.shadowRoot.activeElement; box.returnValue = "";
    box.innerHTML = `<form method="dialog" aria-labelledby="dt"><h2 id="dt">${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}<div class="end"><button class="btn" value="">${t("themes.cancel")}</button><button class="btn ${bad ? "bad" : "go"}" value="yes">${esc(go)}</button></div></form>`; box.setAttribute("aria-labelledby", "dt");
    return new Promise((done) => { this._answer = (v) => { back?.isConnected && back.focus({ preventScroll: true }); done(v === "yes"); }; box.showModal(); });
  }
  async _save(overwrite = false) {
    const d = this.d; if (!d || this._busy) return; const name = this._full(), sent = copy(d.theme);
    if (!d.name.trim()) { this._toast(say("themes.error.name_empty"), "", true); this._q("[data-g=about]").open = true; this._q("#nm").focus(); return; }
    this._busy = true; this._bar(); let again = false;
    try {
      const got = await this._ws("save", { name, theme: sent, was: d.was, overwrite });
      d.was = got.name; d.start = copy(got.theme); if (same(d.theme, sent)) d.theme = copy(got.theme); await this._load();
      if (this.d === d) { this._keep(); this._sync(); } this._toast(say("themes.saved", { name: got.name }), got.name);
    } catch (e) { if (e?.code === "exists") again = true; else this._toast(this._why(e), "", true); }
    this._busy = false; this._bar();
    if (again && await this._ask(say("themes.replace_title", { name }), say("themes.replace_text"), say("themes.replace"), true)) await this._save(true);
  }
  async _use(name) {
    for (let i = 0; i < 20 && !this._known[name]; i++) await new Promise((r) => setTimeout(r, 150)); // Home Assistant sends the new list a moment later
    const sel = this._h.selectedTheme || {}; this.dispatchEvent(new CustomEvent("settheme", { detail: { theme: name, dark: sel.dark }, bubbles: true, composed: true })); this._toast(say("themes.using", { name }));
  }
  async _delete(name) {
    if (!await this._ask(say("themes.delete_title", { name }), say("themes.delete_text"), say("themes.delete"), true)) return;
    try { await this._ws("delete", { name }); this._toast(say("themes.deleted", { name })); } catch (e) { this._toast(this._why(e), "", true); }
    await this._load(); this._draw(); this._q("main").focus({ preventScroll: true });
  }
  async _export(name, theme) {
    try {
      const { text } = await this._ws("write", { name, theme }), a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], { type: "application/yaml" }));
      a.href = url; a.download = `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "theme"}.yaml`; this.shadowRoot.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) { this._toast(this._why(e), "", true); }
  }
  async _community() {
    this._gal = "loading"; this._draw();
    try { const r = await fetch(gallery("index.json"), { credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(`${r.status}`); this._gal = clean(await r.json()); if (!this._gal.length) throw new Error("empty"); }
    catch (e) { this._gal = null; this._toast(say("themes.community_failed", { detail: e?.message || "" }), "", true); }
    this._draw();
  }
  async _get(file) {
    const one = Array.isArray(this._gal) && this._gal.find((x) => x.file === file); if (!one) return;
    let body; try { const r = await fetch(gallery(one.file), { credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(`${r.status}`); body = await r.text(); } catch (e) { this._toast(say("themes.community_failed", { detail: e?.message || "" }), "", true); return; }
    await this._read(new File([body], one.file, { type: "application/yaml" }));
  }
  async _read(file) {
    this._toast("");
    let got; try { if (file.size > BIG * 1024) throw { code: "too_big", detail: String(BIG) }; got = await this._ws("read", { text: await file.text(), filename: file.name }); } catch (e) { this._toast(this._why(e), "", true); return; }
    const has1 = (n) => Object.keys(this.list.themes).find((x) => x === n), clash = (n) => !has1(n) && (this.list.builtin.some((x) => x.toLowerCase() === n.toLowerCase()) || this.list.files.includes(n));
    const box = this._q("dialog"), back = this.shadowRoot.activeElement, rows = got.themes.map((x) => ({ ...x, to: clash(x.name) ? this._free(x.name) : x.name })); box.returnValue = "";
    box.innerHTML = `<form method="dialog"><h2 id="dt">${t("themes.import_title", { file: file.name })}</h2><div>${rows.map((x, i) => `<div class="one"><div class="row"><span style="width:92px;flex:none">${this._mini(x.theme)}</span><div class="grow"><b>${esc(x.name)}</b>${x.theme[AUTHOR] ? `<span class="mu sm" style="display:block">${t("themes.by", { name: x.theme[AUTHOR] })}</span>` : ""}</div></div>
      ${x.to !== x.name ? `<p class="sm">${t("themes.import_clash", { name: x.to })}</p>` : ""}${has1(x.name) ? `<label class="sm" for="i${i}">${t("themes.import_again")}</label>` : ""}<select id="i${i}" ${has1(x.name) ? "" : `aria-label="${esc(x.name)}"`}>${(has1(x.name) ? [["both", "import_both"], ["replace", "import_replace"], ["skip", "import_skip"]] : [["add", "import_go"], ["skip", "import_skip"]]).map(([v, l]) => `<option value="${v}">${t(`themes.${l}`)}</option>`).join("")}</select>
      ${x.left_out.length ? `<p class="mu sm">${t("themes.left_out", { n: x.left_out.length, list: x.left_out.slice(0, 12).join(", ") + (x.left_out.length > 12 ? "…" : "") })}</p>` : ""}</div>`).join("")}
      ${got.problems.map((x) => `<div class="one"><b>${esc(x.name)}</b><p class="err sm">${esc(this._why(x))}</p></div>`).join("")}</div>
      <div class="end"><button class="btn" value="">${t("themes.cancel")}</button><button class="btn go" value="yes" ${rows.length ? "" : "disabled"}>${t("themes.import_go")}</button></div></form>`; box.setAttribute("aria-labelledby", "dt");
    const yes = await new Promise((done) => { this._answer = (v) => { back?.isConnected && back.focus({ preventScroll: true }); done(v === "yes"); }; box.showModal(); }); if (!yes) return;
    const picks = rows.map((x, i) => this._q(`#i${i}`).value); let n = 0, last = "", bad = "";
    for (const [i, x] of rows.entries()) { if (picks[i] === "skip") continue; const name = picks[i] === "both" ? this._free(x.name) : x.to; try { await this._ws("save", { name, theme: x.theme, overwrite: picks[i] === "replace" }); n++; last = name; await this._load(); } catch (e) { bad = `${x.name}: ${this._why(e)}`; } }
    this._draw(); if (bad) this._toast(bad, "", true); else if (n) this._toast(say("themes.imported", { n }), n === 1 ? last : "");
  }
}
if (!customElements.get("halcyon-theme-editor")) customElements.define("halcyon-theme-editor", HalcyonThemeEditor);
