// The setup wizard: a page of its own at /halcyon-setup that asks a person what they have, connects it, puts it in rooms and
// makes them a dashboard. Loaded only when that page opens (wizard.py). What it knows about devices and dashboards, and its
// words, are in halcyon-wizard-build.js. It talks to Home Assistant only through the calls its own pages use, and keeps the answers
// with the halcyon/wizard commands, so it can be run again at any time with them filled in.
const here = new URL(import.meta.url), V = here.search;
const { say, setWords, KINDS, STICK_BRANDS, brandOf, ROOMS, MODES, HELPER, PAGES, things, counts, guessRoom, picks, choices, nameOf, areaOf, modeActs, modeSteps, modeText, modesOn, ownModes, pagesFor, pagesOn, LAYOUTS, layoutsFor, layoutOf, hasNow, hasHealth, build, markOf, tidyNames, kindsOf, kindsHere, knownNow }
  = await import(new URL(`halcyon-wizard-build.js${V}`, here).href);

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (key, v) => esc(say(key, v));
const icon = (i, cls = "") => `<ha-icon icon="${esc(i)}"${cls ? ` class="${cls}"` : ""} aria-hidden="true"></ha-icon>`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errText = (e) => (typeof e === "string" ? e : e?.body?.message || e?.message || e?.error || e?.code || "?");
const THEMES = ["Modern", "Glass", "Porcelain", "Minimal", "Mono", "Condensed", "Tactile", "Mission", "Dot", "Monochrome", "Night"];
const STEP_ICONS = { have: "mdi:devices", connect: "mdi:connection", rooms: "mdi:sofa-outline", home: "mdi:home-variant-outline", modes: "mdi:gesture-tap-button", pages: "mdi:tab", look: "mdi:palette-outline", finish: "mdi:view-dashboard-outline" };
const STEPS = { simple: ["start", "have", "connect", "rooms", "modes", "look", "finish"], detailed: ["start", "have", "connect", "rooms", "home", "modes", "pages", "look", "finish"] };

// Descriptions from integrations are markdown: links, bold, code, lists and line breaks are kept, everything else is plain text
const md = (s) => esc(s).replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>')
  .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noreferrer noopener">$2</a>')
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^\s*[-*] /gm, "• ").replace(/^#+ (.*)$/gm, "<b>$1</b>").replace(/\n/g, "<br>");

const STYLE = /* css */ `
:host { --a:var(--halcyon-accent, var(--primary-color)); --on:var(--halcyon-on, var(--a)); --on-ink:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); --s:var(--halcyon-surface, var(--card-background-color)); --s2:var(--halcyon-surface-2, var(--secondary-background-color));
  --tx:var(--halcyon-text, var(--primary-text-color)); --mu:var(--halcyon-muted, var(--secondary-text-color)); --li:var(--halcyon-line, var(--divider-color)); --ro:var(--halcyon-round, 1);
  display:flex; flex-direction:column; min-height:100vh; min-height:100dvh; box-sizing:border-box; background:var(--primary-background-color); color:var(--tx); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); font-size:16px; line-height:1.45; }
* { box-sizing:border-box; }
ha-icon { --mdc-icon-size:24px; flex:none; display:inline-flex; }
button, input, select { font:inherit; color:inherit; }
button { cursor:pointer; -webkit-tap-highlight-color:transparent; }
:is(button, input, select, a, summary):focus-visible { outline:3px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
h1, h2, h3, p { margin:0; } a { color:var(--halcyon-accent-text, var(--primary-color)); }
h1 { font-family:var(--halcyon-font-display, inherit); font-size:clamp(26px, 5vw, 36px); line-height:1.15; font-weight:700; letter-spacing:-.01em; text-wrap:balance; }
h2 { font-size:19px; font-weight:650; } .mu { color:var(--mu); } .sm { font-size:14px; }
.vh { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
header { position:sticky; top:0; z-index:3; display:flex; align-items:center; gap:12px; padding:calc(10px + env(safe-area-inset-top)) max(16px, calc(50% - 434px)) 10px; background:var(--primary-background-color); }
header .grow { flex:1; min-width:0; } header .sm { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.bar { height:6px; border-radius:6px; background:var(--s2); overflow:hidden; margin-top:6px; } .bar i { display:block; height:100%; border-radius:6px; background:var(--a); transition:width .25s; }
.ib { width:44px; height:44px; border:0; border-radius:calc(14px * var(--ro)); background:none; display:grid; place-items:center; flex:none; } .ib:hover { background:var(--s2); }
.seg { display:inline-flex; padding:3px; gap:2px; border-radius:calc(14px * var(--ro)); background:var(--s2); flex:none; }
.seg button { border:0; background:none; min-height:38px; padding:0 14px; border-radius:calc(11px * var(--ro)); } .seg button[aria-checked=true] { background:var(--on); color:var(--on-ink); font-weight:600; }
main { flex:1; align-content:start; width:100%; max-width:900px; margin:0 auto; padding:18px 16px 40px; display:grid; grid-template-columns:minmax(0, 1fr); gap:20px; } main:focus { outline:none; }
.intro { display:grid; gap:8px; max-width:640px; }
.card { background:var(--s); border:var(--halcyon-line-width, 1px) solid var(--li); border-radius:calc(22px * var(--ro)); padding:18px; display:grid; grid-template-columns:minmax(0, 1fr); gap:14px; box-shadow:var(--halcyon-tile-shadow, none); }
.two { display:grid; gap:14px; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items:start; } .two > .pick { height:100%; }
.grid { display:grid; gap:10px; grid-template-columns:repeat(auto-fill, minmax(min(100%, 222px), 1fr)); }
.pick { display:flex; align-items:center; gap:12px; text-align:left; min-height:68px; padding:12px 14px; border:2px solid var(--li); border-radius:calc(18px * var(--ro)); background:var(--s); }
.pick > span { flex:1; min-width:0; } .big > span { flex:none; } .pick b { display:block; font-weight:600; line-height:1.25; overflow-wrap:anywhere; } .pick:hover { border-color:color-mix(in srgb, var(--a) 45%, var(--li)); }
.pick[aria-pressed=true], .pick[aria-checked=true] { border-color:var(--a); background:color-mix(in srgb, var(--a) 12%, var(--s)); } .pick .ck { opacity:0; color:var(--halcyon-accent-text, var(--primary-color)); } .pick:is([aria-pressed=true], [aria-checked=true]) .ck { opacity:1; }
.big { flex-direction:column; align-items:flex-start; justify-content:flex-start; padding:20px; gap:10px; } .tag { display:inline-block; font-size:13px; font-weight:600; padding:3px 10px; border-radius:99px; background:var(--on); color:var(--on-ink); }
.btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:48px; padding:0 22px; border-radius:calc(var(--halcyon-pill, 999px) * var(--ro)); border:1px solid var(--li); background:var(--s2); font-weight:600; text-decoration:none; color:inherit; }
.btn.go { background:var(--on); color:var(--on-ink); border-color:transparent; } .btn:is(:disabled, [aria-disabled=true]) { opacity:.5; cursor:default; } .btn.sml { min-height:44px; padding:0 16px; } .btn.flat { background:none; border-color:transparent; }
.row { display:flex; align-items:center; gap:12px; } .wrap { flex-wrap:wrap; } .row > .grow { flex:1; min-width:0; } .row.wrap > .grow { flex:1 1 220px; } .row b { overflow-wrap:anywhere; }
footer { position:sticky; bottom:0; z-index:3; background:var(--primary-background-color); border-top:1px solid var(--li); padding:12px 16px calc(12px + env(safe-area-inset-bottom)); }
footer > div { max-width:868px; margin:0 auto; display:flex; gap:12px; justify-content:space-between; }
input[type=text], input[type=password], input[type=number], input[type=email], input[type=url], input[type=tel], input[type=search], textarea, select { width:100%; min-height:48px; padding:10px 14px; border:1px solid color-mix(in srgb, var(--tx) 45%, transparent); border-radius:calc(14px * var(--ro)); background:var(--s); color:var(--tx); font-size:16px; }
textarea { font:inherit; min-height:96px; } select { appearance:none; padding-right:38px; text-overflow:ellipsis; background-image:linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%); background-position:calc(100% - 20px) 52%, calc(100% - 14px) 52%; background-size:6px 6px; background-repeat:no-repeat; } select option { color:#111; background:#fff; }
.f { display:grid; gap:6px; } .f > label, .lab { font-weight:600; } .f .err, .err { color:var(--error-color, #c62828); font-weight:600; }
.sw { display:flex; align-items:center; gap:12px; min-height:48px; padding:4px 0; cursor:pointer; } .sw > span { flex:1; } .sw input { position:absolute; opacity:0; width:1px; height:1px; }
.sw i { width:50px; height:30px; flex:none; border-radius:30px; background:var(--s2); border:2px solid color-mix(in srgb, var(--tx) 50%, transparent); position:relative; transition:background .15s; } .sw i::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:color-mix(in srgb, var(--tx) 65%, transparent); transition:left .15s; }
.sw input:checked + i { background:var(--on); border-color:transparent; background-clip:border-box; } .sw input:checked + i::after { left:23px; background:var(--on-ink); } .sw input:focus-visible + i { outline:3px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
.chip { display:inline-flex; align-items:center; gap:8px; min-height:44px; padding:0 16px; border-radius:99px; border:1px solid var(--li); background:var(--s); --mdc-icon-size:20px; } button.chip:hover { background:var(--s2); } .chip.on { background:color-mix(in srgb, var(--a) 14%, var(--s)); border-color:var(--a); }
details { border-top:1px solid var(--li); } details:first-of-type { border-top:0; } summary { list-style:none; cursor:pointer; display:flex; align-items:center; gap:12px; min-height:60px; } summary::-webkit-details-marker { display:none; } summary .grow { flex:1; min-width:0; } summary .ch { transition:transform .15s; } details[open] > summary .ch { transform:rotate(180deg); } .in { padding:4px 0 18px; display:grid; grid-template-columns:minmax(0, 1fr); gap:12px; }
.ok { color:var(--success-color, #2e7d32); } .dev { display:grid; grid-template-columns:auto minmax(0, 1fr) minmax(150px, 230px) auto; gap:10px 12px; align-items:center; padding:10px 0; border-top:1px solid var(--li); } .dev:first-of-type { border-top:0; } .dev.off { opacity:.62; }
.dev .ib[aria-label] { background:var(--s2); } .note { display:flex; gap:10px; align-items:flex-start; padding:12px 14px; border-radius:calc(16px * var(--ro)); background:color-mix(in srgb, var(--a) 10%, var(--s)); } .note.bad { background:color-mix(in srgb, var(--error-color, #c62828) 14%, var(--s)); }
.tile { flex-direction:column; align-items:stretch; gap:8px; min-height:0; padding:8px 8px 10px; text-align:center; } .tile b { font-size:15px; }
.looks { grid-template-columns:repeat(5, minmax(0, 1fr)); } .mini { display:grid; grid-template-columns:2fr 1fr; grid-template-rows:1fr 1fr; gap:5px; aspect-ratio:3 / 2; padding:8px; border-radius:calc(11px * var(--ro)); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); } .mini i { border-radius:calc(6px * var(--ro)); } .mini i:first-child { grid-row:span 2; padding:7px 6px; display:grid; gap:4px; align-content:start; } .mini u { height:4px; border-radius:4px; background:currentColor; } .mini u + u { width:60%; opacity:.5; }
.lays { display:grid; grid-template-columns:minmax(0, 1fr); gap:10px; } .lay { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(132px, 1fr); gap:10px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; padding:4px; margin:-4px; position:relative; } .lay svg { width:100%; fill:color-mix(in srgb, currentColor 32%, transparent); } .lay [aria-checked=true] svg { fill:var(--a); }
.help ul { margin:6px 0 0; padding-left:20px; display:grid; gap:6px; } .phone { display:flex; gap:20px; align-items:center; flex-wrap:wrap; } .phone ol { flex:1 1 260px; } .qr { flex:none; min-width:165px; min-height:165px; padding:10px; border-radius:calc(14px * var(--ro)); background:#fff; color:#000; display:grid; place-items:center; }
.fold { padding-block:4px; } .m2 { grid-template-columns:repeat(auto-fit, minmax(min(100%, 330px), 1fr)); align-items:start; } .m2 .card { gap:4px; } .m2 summary { min-height:48px; font-weight:600; } .nr { display:none; } footer .end { margin-left:auto; }
.pv { overflow:hidden; border-radius:calc(18px * var(--ro)); border:1px solid var(--li); background:var(--primary-background-color); position:relative; } .pv > div { transform-origin:0 0; position:absolute; top:0; left:0; padding:20px; display:grid; gap:16px; align-items:start; pointer-events:none; } .pv .sec { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:14px; align-content:start; }
ol { margin:0; padding-left:22px; display:grid; gap:8px; } ul.do { list-style:none; margin:0; padding:0; display:grid; gap:10px; } .do li { display:flex; gap:12px; align-items:center; }
.spin { width:22px; height:22px; flex:none; border-radius:50%; border:3px solid var(--s2); border-top-color:var(--a); animation:sp 1s linear infinite; } @keyframes sp { to { transform:rotate(1turn); } } @media (prefers-reduced-motion: reduce) { .spin { animation-duration:4s; } .bar i, .sw i, .sw i::after, summary .ch { transition:none; } }
dialog { width:min(560px, calc(100vw - 24px)); max-height:calc(100dvh - 24px); padding:0; border:1px solid var(--li); border-radius:calc(26px * var(--ro)); background:var(--primary-background-color); color:var(--tx); box-shadow:0 24px 70px rgba(0,0,0,.35); } dialog::backdrop { background:rgba(0,0,0,.5); }
dialog form, dialog .body { display:grid; grid-template-columns:minmax(0, 1fr); gap:16px; padding:20px; } .dh { display:flex; align-items:center; gap:12px; padding:16px 12px 0 20px; } .dh h2 { flex:1; min-width:0; overflow-wrap:anywhere; } dialog .end { display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap; } code { background:var(--s2); padding:1px 5px; border-radius:5px; overflow-wrap:anywhere; }
@media (max-width:600px) { header .seg button { padding:0 10px; font-size:14px; } .dev { grid-template-columns:auto minmax(0, 1fr) auto; } .dev .rm { grid-row:2; grid-column:2 / -1; min-height:44px; } .lg { display:none; } .nr { display:inline; } .have { grid-template-columns:repeat(2, minmax(0, 1fr)); } .have .pick { flex-direction:column; align-items:flex-start; gap:8px; position:relative; min-height:108px; } .have .ck { position:absolute; top:10px; right:10px; } .have .pick b { font-size:15px; } footer .btn { flex:1 0 auto; padding:0 14px; white-space:nowrap; } footer .btn.go { flex:2 0 auto; } footer > div { gap:8px; } .looks { grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; } .looks b { font-size:14px; } .lay { margin-inline:-16px; padding-inline:16px; } dialog { width:100vw; max-width:100vw; margin:auto 0 0; border-radius:calc(26px * var(--ro)) calc(26px * var(--ro)) 0 0; } }
`;

// ---------- The window that connects a device: Home Assistant's own setup questions for an integration, asked here
const HARD = (f) => { // a question this form can't ask: Home Assistant's own form element is used for the whole step
  if (f.type === "expandable") return (f.schema || []).some(HARD);
  if (f.selector) return !["text", "number", "boolean", "select", "area", "entity", "constant"].includes(Object.keys(f.selector)[0]);
  return !["string", "integer", "float", "boolean", "select", "multi_select", "constant"].includes(f.type);
};
class Flow {
  constructor(page, box) { this.p = page; this.box = box; this.words = {}; box.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) this._tap(b); });
    box.addEventListener("cancel", (e) => { e.preventDefault(); this.close(); });
    box.addEventListener("submit", (e) => { e.preventDefault(); this._send(); });
  }
  get h() { return this.p._h; }
  async open(domain, name, flowId) {
    this.domain = domain; this.name = name; this.mine = !flowId; this.step = null; this.n = (this.n || 0) + 1; const n = this.n;
    this.back = this.p.shadowRoot.activeElement; this._busy(say("wizard.flow.starting")); if (!this.box.open) this.box.showModal();
    try {
      await this._learn(domain);
      const step = flowId ? await this._api("GET", flowId) : await this._api("POST", "", { handler: domain, show_advanced_options: false });
      if (n !== this.n) { if (!flowId && step?.flow_id) this._drop(step.flow_id); return; } // closed meanwhile
      await this._show(step);
    } catch (e) { if (n === this.n) this._fail(e); }
  }
  _api(method, path, data) { return this.h.callApi(method, `config/config_entries/flow${path ? `/${path}` : ""}`, data, { "HA-Frontend-Base": location.origin }); }
  _drop(id) { this.h.callApi("DELETE", `config/config_entries/flow/${id}`).catch(() => {}); }
  async _learn(domain) { // the integration's own words, with English for what isn't translated
    if (this.words[domain]) return;
    const get = (category) => this.h.callWS({ type: "frontend/get_translations", language: this.h.locale?.language || this.h.language || "en", category, integration: [domain] }).then((r) => r.resources).catch(() => ({}));
    const [a, b, c] = await Promise.all([get("config"), get("selector"), get("title")]); this.words[domain] = { ...a, ...b, ...c };
  }
  w(key, v = this.step?.description_placeholders, domain = this.step?.translation_domain || this.step?.handler || this.domain) {
    const s = this.words[domain]?.[`component.${domain}.${key}`] ?? this.words[this.domain]?.[`component.${this.domain}.${key}`];
    return s?.replace(/'?\{(\w+)\}'?/g, (m, k) => v?.[k] ?? m);
  }
  close() {
    const s = this.step; this.n++; this._still();
    if (s && this.mine && !["create_entry", "abort"].includes(s.type)) this._drop(s.flow_id);
    this.step = null; if (this.box.open) this.box.close(); this.box.innerHTML = ""; this.back?.isConnected && this.back.focus(); this.p._flowDone();
  }
  _still() { this.unsub?.then((u) => u()).catch(() => {}); this.unsub = null; }
  _head(title) { return `<div class="dh"><h2 id="fh">${esc(title || say("wizard.flow.title", { name: this.name }))}</h2><button type="button" class="ib" data-f="close" aria-label="${t("wizard.close")}">${icon("mdi:close")}</button></div>`; }
  _put(html, title, form) { this.box.setAttribute("aria-labelledby", "fh"); this.box.innerHTML = `${this._head(title)}<${form ? "form novalidate" : "div"} class="body">${html}</${form ? "form" : "div"}>`; }
  _busy(text) { this._put(`<div class="row" role="status"><span class="spin"></span><span>${esc(text)}</span></div>`); }
  _inHa() { return `<a class="btn" href="/config/integrations/dashboard/add?domain=${encodeURIComponent(this.domain)}" target="_blank">${t("wizard.flow.in_ha")}${icon("mdi:open-in-new")}</a>`; }
  // what a person can check themselves, by what the brand needs
  _help() {
    const need = (brandOf(this.domain) || { need: "general" }).need, v = { name: this.name }, own = say(`wizard.help.${need}`, v), near = ["local", "usb_none", "general", "hue", "tradfri", "homekit_controller", "tv", "camera", "pi_hole"].includes(need);
    return `<div class="help"><b>${t("wizard.help.title")}</b><ul>${[...(near ? [say("wizard.help.wifi")] : []), ...(own.startsWith("wizard.") ? [] : [own]), ...(near && need !== "pi_hole" ? [say("wizard.help.restart")] : [])].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  }
  _late() { return `<button type="button" class="btn flat" data-f="later">${t("wizard.flow.later")}</button>`; }
  _stop(text, extra = "", again = true) {
    this._put(`<div class="note bad" role="alert">${icon("mdi:alert-circle-outline")}<div>${text}</div></div>${again ? this._help() : ""}<div class="end">${this._late()}${extra}<button type="button" class="btn" data-f="close">${t("wizard.close")}</button>${again ? `<button type="button" class="btn go" data-f="again">${t("wizard.retry")}</button>` : ""}</div>`, say("wizard.flow.stopped"));
  }
  _fail(e) {
    const code = e?.status_code; this.step = null;
    this._stop(code === 404 && !this.mine ? t("wizard.flow.gone") : code === 404 ? t("wizard.flow.gone") : code ? t("wizard.problem", { error: errText(e) }) : t("wizard.offline"), code ? this._inHa() : "");
  }
  async _show(step) {
    if (!step) { this._fail({ status_code: 404 }); return; }
    this._still(); this.step = step; const n = this.n; if (step.translation_domain) await this._learn(step.translation_domain); if (step.handler !== this.domain) await this._learn(step.handler); if (n !== this.n) return;
    const base = `config.step.${step.step_id}`, title = this.w(`${base}.title`), text = this.w(`${base}.description`);
    if (step.type === "form") {
      this.data = {}; const fill = (list, into) => { for (const f of list) {
        if (f.type === "expandable") { into[f.name] = {}; fill(f.schema || [], into[f.name]); continue; }
        const v = f.description?.suggested_value ?? f.default ?? (f.type === "constant" ? f.value : f.selector?.constant ? f.selector.constant.value : undefined);
        const opts = this._options(f); if (v !== undefined && v !== null) into[f.name] = v; else if (f.required && (f.type === "boolean" || f.selector?.boolean)) into[f.name] = false;
        else if (f.required && opts?.length === 1 && !this._many(f)) into[f.name] = opts[0][0]; } };
      fill(step.data_schema || [], this.data); this._form(title, text, step.errors || {});
    } else if (step.type === "menu") {
      const list = Array.isArray(step.menu_options) ? step.menu_options.map((o) => [o, this.w(`${base}.menu_options.${o}`) || o]) : Object.entries(step.menu_options);
      this._put(`${text ? `<p>${md(text)}</p>` : ""}${list.map(([o, l]) => { const d = this.w(`${base}.menu_option_descriptions.${o}`); return `<button type="button" class="pick" data-f="menu" data-v="${esc(o)}"><span><b>${esc(l)}</b>${d ? `<span class="mu sm">${esc(d)}</span>` : ""}</span>${icon("mdi:chevron-right")}</button>`; }).join("")}`, title);
    } else if (step.type === "external") {
      const url = /^https?:\/\//i.test(step.url || "") ? step.url : ""; this._listen(step.flow_id);
      this._put(`${text ? `<p>${md(text)}</p>` : ""}<p>${t("wizard.flow.site_text")}</p><a class="btn go" href="${esc(url)}" target="_blank" rel="opener">${t("wizard.flow.open_site")}${icon("mdi:open-in-new")}</a><div class="row mu" role="status"><span class="spin"></span>${t("wizard.flow.waiting")}</div>`, title);
    } else if (step.type === "progress") {
      this._listen(step.flow_id); const d = this.w(`config.progress.${step.progress_action}`);
      this._put(`<div class="row" role="status"><span class="spin"></span><span>${d ? md(d) : t("wizard.flow.working")}</span></div>`, title);
    } else if (step.type === "create_entry") {
      this.p._connected(this.domain);
      if (step.next_flow?.[0] === "config_flow") { this.mine = true; const m = this.n; const next = await this._api("GET", step.next_flow[1]).catch(() => null); if (m !== this.n) return; if (next) return this._show(next); }
      const d = step.description && this.w(`config.create_entry.${step.description}`);
      this._put(`<div class="note" role="status">${icon("mdi:check-circle", "ok")}<div>${d ? md(d) : t("wizard.flow.done_text")}</div></div><div class="end"><button type="button" class="btn go" data-f="close" autofocus>${t("wizard.flow.ok")}</button></div>`, say("wizard.flow.done", { name: this.name }));
    } else if (step.type === "abort") {
      const r = step.reason, said = this.w(`config.abort.${r}`);
      if (["already_configured", "single_instance_allowed", "already_in_progress"].includes(r) && r !== "already_in_progress") { this.p._connected(this.domain); this._put(`<div class="note" role="status">${icon("mdi:check-circle", "ok")}<div>${t("wizard.flow.already")}</div></div><div class="end"><button type="button" class="btn go" data-f="close">${t("wizard.flow.ok")}</button></div>`, this.name); }
      else if (r === "missing_credentials" || r === "missing_configuration") this._stop(t("wizard.flow.needs_keys", { name: this.name }), this._inHa(), false);
      else this._stop(r === "no_devices_found" ? t("wizard.flow.none_found") : md(said || r));
    } else this._stop(t("wizard.flow.unsupported"), this._inHa(), false);
    this._focus();
  }
  _focus() { this.box.querySelector("[autofocus], form input:not([type=hidden]), form select, .pick, .btn.go")?.focus(); }
  // a step that goes on by itself: Home Assistant says when, and asking now and then covers a message that was missed
  _listen(id) {
    const n = this.n, step = this.step; let busy = false, over = false, timer;
    const look = async () => { if (busy || over || n !== this.n || this.step !== step) return; busy = true;
      try { const next = await this._api("GET", id); if (!over && n === this.n && this.step === step && (next.type !== step.type || next.step_id !== step.step_id || next.progress_action !== step.progress_action)) await this._show(next); }
      catch (e) { if (e?.status_code === 404 && !over && n === this.n && this.step === step) this._fail(e); } finally { busy = false; } };
    timer = setInterval(look, 4000);
    const sub = this.h.connection.subscribeEvents((ev) => { if (ev.data.flow_id === id) look(); }, "data_entry_flow_progressed").catch(() => () => {});
    this.unsub = sub.then((u) => () => { over = true; clearInterval(timer); u(); });
  }
  _many(f) { return f.type === "multi_select" || !!f.selector?.select?.multiple; }
  _options(f) {
    const o = f.selector?.select, key = o?.translation_key;
    if (o) return (o.options || []).map((x) => (typeof x === "string" ? [x, (key && this.w(`selector.${key}.options.${x}`)) || x] : [x.value, x.label ?? x.value]));
    if (f.selector?.area) return Object.values(this.h.areas || {}).map((x) => [x.area_id, x.name]);
    if (f.selector?.entity) { const only = [f.selector.entity.domain ?? f.selector.entity.filter?.domain ?? (Array.isArray(f.selector.entity.filter) ? f.selector.entity.filter.flatMap((x) => x.domain || []) : [])].flat(); return Object.keys(this.h.states).filter((id) => !only.length || only.includes(id.split(".")[0])).map((id) => [id, nameOf(this.h, id)]).sort((x, y) => x[1].localeCompare(y[1])); }
    if (f.type === "select" || f.type === "multi_select") return Array.isArray(f.options) ? f.options.map((x) => (Array.isArray(x) ? x : [x, x])) : Object.entries(f.options || {});
    return null;
  }
  _form(title, text, errors, note) {
    const step = this.step, fields = step.data_schema || [], hard = fields.some(HARD);
    const need = this.fresh !== step.flow_id && this.mine && (brandOf(this.domain) || { need: "general" }).need; this.fresh = step.flow_id;
    const body = hard ? '<div class="haf"></div>' : fields.map((f) => this._field(f, [], errors)).join("");
    const base = errors.base && (this.w(`config.error.${errors.base}`) || errors.base);
    this._put(`${need && need !== "usb_none" ? `<div class="note">${icon("mdi:information-outline")}<div><b>${t("wizard.flow.before")}</b><br>${t(`wizard.need.${need}`, { name: this.name })}</div></div>` : ""}${text ? `<p>${md(text)}</p>` : ""}
      ${base || note ? `<div class="note bad" role="alert">${icon("mdi:alert-circle-outline")}<div>${base ? md(base) : esc(note)}</div></div>` : ""}${base ? this._help() : ""}${body}
      <div class="end">${base ? this._late() : `<button type="button" class="btn flat" data-f="close">${t("wizard.cancel")}</button>`}<button class="btn go">${esc(this.w(`config.step.${step.step_id}.submit`) || say("wizard.flow.submit"))}</button></div>`, title, true);
    if (hard) this._haForm(errors);
  }
  _field(f, path, errors) {
    const base = `config.step.${this.step.step_id}.${path.length ? `sections.${path[0]}.` : ""}`, at = path.reduce((o, k) => o?.[k], this.data) || {}, v = at[f.name], id = esc(`f-${[...path, f.name].join("-")}`), name = esc(JSON.stringify([...path, f.name]));
    if (f.type === "expandable") return `<details ${f.expanded ? "open" : ""}><summary><b class="grow">${esc(this.w(`config.step.${this.step.step_id}.sections.${f.name}.name`) || f.name)}</b>${icon("mdi:chevron-down", "ch")}</summary><div class="in">${(f.schema || []).map((x) => this._field(x, [...path, f.name], errors)).join("")}</div></details>`;
    if (f.type === "constant" || f.selector?.constant) return "";
    const label = this.w(`${base}data.${f.name}`) || f.selector?.text?.label || f.name.replace(/_/g, " "), help = this.w(`${base}data_description.${f.name}`), bad = errors[f.name] && (this.w(`config.error.${errors[f.name]}`) || errors[f.name]);
    const S = f.selector || {}, opts = this._options(f), about = `${help ? `<span class="mu sm" id="${id}-h">${md(help)}</span>` : ""}${bad ? `<span class="err sm" id="${id}-e">${esc(bad)}</span>` : ""}`, aria = `id="${id}" data-n="${name}"${help || bad ? ` aria-describedby="${help ? `${id}-h ` : ""}${bad ? `${id}-e` : ""}"` : ""}${bad ? ' aria-invalid="true"' : ""}${f.required ? ' aria-required="true"' : ""}`;
    const lab = `<label for="${id}">${esc(label)}${f.required ? " *" : ""}</label>`;
    if (f.type === "boolean" || S.boolean) return `<div class="f"><label class="sw"><span>${esc(label)}</span><input type="checkbox" ${aria} ${v ? "checked" : ""}><i></i></label>${about}</div>`;
    if (opts && this._many(f)) return `<fieldset class="f" style="border:0;padding:0;margin:0"><legend class="lab">${esc(label)}${f.required ? " *" : ""}</legend>${opts.map(([o, l]) => `<label class="sw"><span>${esc(l)}</span><input type="checkbox" data-n="${name}" data-many value="${esc(o)}" ${(v || []).map(String).includes(String(o)) ? "checked" : ""}><i></i></label>`).join("")}${about}</fieldset>`;
    if (opts && S.select?.custom_value) return `<div class="f">${lab}<input type="text" list="${id}-l" ${aria} value="${esc(v ?? "")}"><datalist id="${id}-l">${opts.map(([o, l]) => `<option value="${esc(o)}">${esc(l)}</option>`).join("")}</datalist>${about}</div>`;
    if (opts) return `<div class="f">${lab}<select ${aria}>${v === undefined || !f.required ? `<option value="">${t("wizard.flow.choose")}</option>` : ""}${opts.map(([o, l]) => `<option value="${esc(o)}" ${String(v) === String(o) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>${about}</div>`;
    const isNum = f.type === "integer" || f.type === "float" || S.number, kind = isNum ? "number" : S.text?.type && ["password", "email", "url", "tel", "search"].includes(S.text.type) ? S.text.type : /password|passwd|secret|token|api_key|^pin$/i.test(f.name) && !S.text?.multiline ? "password" : "text";
    if (S.text?.multiline) return `<div class="f">${lab}<textarea ${aria}>${esc(v ?? "")}</textarea>${about}</div>`;
    const fill = kind === "password" ? 'autocomplete="current-password"' : /user|email/i.test(f.name) ? 'autocomplete="username"' : 'autocomplete="off"';
    return `<div class="f">${lab}<input type="${kind}" ${aria} ${fill} autocapitalize="none" spellcheck="false" ${isNum ? `step="any" inputmode="decimal"` : ""} value="${esc(v ?? "")}">${about}</div>`;
  }
  // Home Assistant's own form, for a question such as a QR code to scan or a place on the map
  async _haForm(errors) {
    const step = this.step, n = this.n, slot = this.box.querySelector(".haf"); slot.innerHTML = '<span class="spin"></span>';
    if (!await haForm(this.h)) { if (n === this.n && this.step === step) { this._stop(t("wizard.flow.unsupported"), this._inHa(), false); } return; }
    if (n !== this.n || this.step !== step || !slot.isConnected) return;
    const f = this._ha = document.createElement("ha-form"), base = `config.step.${step.step_id}`, sec = (o) => (o?.path?.[0] ? `sections.${o.path[0]}.` : "");
    Object.assign(f, { hass: this.h, data: this.data, schema: step.data_schema, error: errors, computeError: (e) => this.w(`config.error.${e}`) || e, localizeValue: (k) => this.w(`selector.${k}`) || "",
      computeLabel: (s, _d, o) => (s.type === "expandable" ? this.w(`${base}.sections.${s.name}.name`) : this.w(`${base}.${sec(o)}data.${s.name}`)) || s.name, computeHelper: (s, o) => this.w(`${base}.${sec(o)}data_description.${s.name}`) || "" });
    f.addEventListener("value-changed", (e) => { e.stopPropagation(); this.data = e.detail.value; f.data = this.data; });
    slot.replaceChildren(f);
  }
  _read() {
    for (const el of this.box.querySelectorAll("[data-n]")) {
      const path = JSON.parse(el.dataset.n), key = path.pop(), at = path.reduce((o, k) => (o[k] ||= {}), this.data), f = path.reduce((l, k) => l.find((x) => x.name === k)?.schema || [], this.step.data_schema).find((x) => x.name === key);
      if (el.dataset.many !== undefined) { at[key] = [...this.box.querySelectorAll("[data-many]")].filter((x) => x.dataset.n === el.dataset.n && x.checked).map((x) => this._options(f).find(([o]) => String(o) === x.value)[0]); continue; }
      if (el.type === "checkbox") { at[key] = el.checked; continue; }
      const raw = el.type === "password" ? el.value : el.value.trim();
      if (raw === "") delete at[key]; else if (el.type === "number") at[key] = f.type === "integer" ? parseInt(raw, 10) : Number(raw); else at[key] = el.localName === "select" ? this._options(f).find(([o]) => String(o) === raw)?.[0] ?? raw : raw;
    }
  }
  async _send() {
    if (this.sending || this.step?.type !== "form") return;
    if (!this.box.querySelector(".haf")) this._read();
    const step = this.step, n = this.n, title = this.w(`config.step.${step.step_id}.title`), text = this.w(`config.step.${step.step_id}.description`);
    const empty = (list, at) => list.some((f) => (f.type === "expandable" ? empty(f.schema || [], at?.[f.name]) : f.required && (at?.[f.name] === undefined || at[f.name] === "" ) && !(f.selector && HARD(f))));
    if (empty(step.data_schema || [], this.data)) { this._form(title, text, {}, say("wizard.flow.required")); this.box.querySelector("[role=alert]").scrollIntoView({ block: "center" }); return; }
    const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, v && typeof v === "object" && !Array.isArray(v) ? clean(v) : v])), data = clean(this.data);
    this.sending = true; for (const b of this.box.querySelectorAll("form .btn.go")) { b.disabled = true; b.innerHTML = `<span class="spin"></span>${t("wizard.flow.submit")}`; }
    const slow = setTimeout(() => { if (n === this.n && this.sending) this.box.querySelector("form .end")?.insertAdjacentHTML("beforebegin", `<p class="mu" role="status">${t("wizard.flow.working")}</p>`); }, 5000); // some brands wait a minute before they give up
    try { const next = await this._api("POST", step.flow_id, data); if (n === this.n) { this.sending = false; const kept = this.data; await this._show(next); if (this.step.type === "form" && this.step.step_id === step.step_id && this.step.errors && Object.keys(this.step.errors).length) { this.data = { ...this.data, ...kept }; this._form(title, text, this.step.errors); this._focus(); } } }
    catch (e) { if (n !== this.n) return; if (e?.status_code === 400) this._form(title, text, e.body?.errors || {}, e.body?.errors ? "" : errText(e)); else this._fail(e); }
    finally { clearTimeout(slow); this.sending = false; }
  }
  async _tap(b) {
    const f = b.dataset.f, n = this.n;
    if (f === "close") this.close(); else if (f === "later") { this.p._remember(this.domain, this.name); this.close(); } else if (f === "again") { const back = this.back; await this.open(this.domain, this.name); this.back = back; }
    else if (f === "menu") { const id = this.step.flow_id; this._busy(say("wizard.loading")); try { const next = await this._api("POST", id, { next_step_id: b.dataset.v }); if (n === this.n) await this._show(next); } catch (e) { if (n === this.n) this._fail(e); } }
  }
}
// Home Assistant loads its form with the first card editor. A page of its own like this one has to ask for that
let formLoad;
function haForm(h) {
  if (customElements.get("ha-form")) return Promise.resolve(true);
  return formLoad ||= Promise.race([wait(12000).then(() => false), (async () => {
    if (!window.loadCardHelpers) {
      await customElements.whenDefined("partial-panel-resolver"); const r = document.createElement("partial-panel-resolver");
      r.hass = { panels: [{ url_path: "x", component_name: "lovelace" }] }; r._updateRoutes?.(); await r.routerOptions?.routes?.x?.load?.();
      for (let i = 0; i < 50 && !window.loadCardHelpers; i++) await wait(100);
    }
    const helpers = await window.loadCardHelpers(), card = helpers.createCardElement({ type: "tile", entity: "sun.sun" }); card.hass = h;
    await customElements.whenDefined("hui-tile-card"); await customElements.get("hui-tile-card").getConfigElement(); await customElements.whenDefined("ha-form"); return true;
  })().catch(() => false)]).then((ok) => { if (!ok) formLoad = null; return ok; });
}

// ---------- The page
const OWN_FLOWS = ["user", "reauth", "reconfigure", "import", "system", "onboarding"]; // started by a person or by Home Assistant itself, not found
// A page that was open before Halcyon was added never asked for the cards, so the preview and the new dashboard would have none:
// it is loaded again, once. Home Assistant writes the address of each script into the page, so one that is still on its way is
// there too. The mark stays with the tab: when the cards are missing again after that, or the mark can't be kept, the wizard goes on
const again = () => {
  const asked = window.__halcyonCards || [...document.scripts].some((s) => (s.src + s.textContent).includes("halcyon-cards.js")), key = "halcyon-setup-again";
  try { if (asked) sessionStorage.removeItem(key); if (asked || sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch { return false; }
  location.reload(); return true;
};
let ended = null; // the finished screen: Home Assistant builds this page anew when its place in the sidebar changes
class HalcyonWizard extends HTMLElement {
  constructor() {
    super(); this.attachShadow({ mode: "open" }).innerHTML = `<style>${STYLE}</style><header></header><main tabindex="-1"></main><footer></footer><dialog></dialog><div class="vh" role="status" aria-live="polite"></div>`;
    const r = this.shadowRoot; this._q = (s) => r.querySelector(s); this.a = {}; this.s = null; this.step = "start"; this._new = new Set(); this._found = []; this._flow = new Flow(this, this._q("dialog"));
    for (const box of ["header", "main", "footer"]) {
      this._q(box).addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b && !b.disabled && b.localName !== "select" && b.localName !== "input") this._act(b.dataset.a, b.dataset, b); });
      this._q(box).addEventListener("change", (e) => { const b = e.target.closest("[data-a]"); if (b && (b.localName === "select" || b.localName === "input")) this._act(b.dataset.a, b.dataset, b); });
    }
    r.addEventListener("input", (e) => { if (e.target.dataset.a === "find") { this._find = e.target.value; this._results(); } });
    r.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset?.enter) { e.preventDefault(); this._act(e.target.dataset.enter, {}, e.target); } });
    r.addEventListener("toggle", (e) => { const k = e.target.dataset?.k; if (k) { this._open ||= {}; this._open[k] = e.target.open; } }, true);
  }
  set hass(h) { const first = !this._h; this._h = h; if (first) this._start(); else this._tick(); for (const c of this._cards || []) c.hass = this._fake(h); if (this._flow._ha?.isConnected) this._flow._ha.hass = h; }
  get hass() { return this._h; }
  set narrow(v) { this.toggleAttribute("narrow", !!v); if (this._narrow !== !!v) { this._narrow = !!v; if (this.s) this._bars(); } }
  set panel(p) { this._panel = p; } set route(_r) { /* one page */ }
  connectedCallback() {
    // Home Assistant may have set these before this file was ready
    for (const k of ["panel", "route", "narrow", "hass"]) if (Object.hasOwn(this, k)) { const v = this[k]; delete this[k]; this[k] = v; }
    this._poll = setInterval(() => this._look(), 5000); this._size = new ResizeObserver(() => this._fit()); this._size.observe(this); }
  disconnectedCallback() { if (this._done || this._ending) ended = { done: this._done || this._ending, left: Date.now() }; clearInterval(this._poll); this._size?.disconnect(); if (this._flow.box.open) this._flow.close(); }
  _ws(type, o) { return this._h.callWS({ type, ...o }); }

  async _start() {
    if (again()) { this._draw(); return; } // before anything is asked
    const lang = this._h.locale?.language || "en";
    const [state, own] = await Promise.all([this._ws("halcyon/wizard/get").catch((e) => ({ failed: e })), this._ws("halcyon/texts", { language: lang }).catch(() => null)]);
    if (own?.texts) setWords(Object.fromEntries(Object.entries(own.texts).filter(([k, v]) => k.startsWith("wizard.") && typeof v === "string")), lang);
    this.s = state.failed ? {} : state; this.a = { v: 1, ...(this.s.answers || {}) };
    this.a.prefs = await this._ws("energy/get_prefs").then((p) => ({ energy_sources: p.energy_sources, device_consumption: p.device_consumption })).catch(() => null) || undefined;
    const to = location.hash.slice(1); if (["connect", "rooms"].includes(to)) { this._prefill(); if (this.steps.includes(to)) this.step = to; } // from a reminder, or the note about new devices
    if (ended && Date.now() - ended.left < 3000) { this._done = ended.done; this.step = "finish"; } ended = null;
    this._draw(); if (this.step === "connect") this._look(); this._handlers = this._h.callApi("GET", "config/config_entries/flow_handlers?type=integration").then((l) => new Set(l)).catch(() => null);
    this._can = await this._handlers;
    this._draw();
  }
  // the first answers: the easy form, and what Home Assistant knows already is ticked
  _prefill() { const a = this.a; a.mode ||= "simple"; if (!a.have) a.have = Object.fromEntries(kindsHere(this._h).map((k) => [k, true])); }
  get steps() { const kinds = this._kinds(); return STEPS[this.a.mode || "simple"].filter((s) => s !== "connect" || kinds.length); }
  _kinds() { const have = this.a.have || {}; return KINDS.filter((k) => have[k.id]); }
  // the answers are kept as they come, so a closed page or a sign-in elsewhere loses nothing
  _keep(more) { const { prefs, ...answers } = this.a; return this._ws("halcyon/wizard/save", { state: { answers, step: this.step, ...more } }).then((s) => { this.s = s; }); }
  _save() { clearTimeout(this._later); this._later = setTimeout(() => this._keep().catch(() => {}), 400); }

  // something in Home Assistant changed: draw again only when it matters to this step, and never under a person's fingers
  _sign() { const h = this._h, L = things(h, this.a); return `${L.map((x) => x.id + x.area + x.name).join()}|${Object.values(h.areas || {}).map((x) => x.area_id + x.name).join()}|${Object.keys(h.states).length}|${this._found.map((f) => f.flow_id).join()}|${this.step === "look" ? JSON.stringify([h.themes?.darkMode, h.selectedTheme]) : ""}`; }
  _tick() {
    if (!this.s || this._busy || this._done || this._ticking) return;
    this._ticking = setTimeout(() => { this._ticking = null; const now = this._sign(), el = this.shadowRoot.activeElement; if (now === this._sig || this._flow.box.open || (el && /^(input|select)$/.test(el.localName) && el.type !== "checkbox")) return; this._draw(); }, 400);
  }
  async _look() { // what Home Assistant found on the network by itself
    if (!this._h || this.step !== "connect" || document.hidden) return;
    const [flows, entries] = await Promise.all([this._ws("config_entries/flow/progress").catch(() => []), this._ws("config_entries/get").catch(() => null)]);
    const found = flows.filter((f) => !OWN_FLOWS.includes(f.context?.source)), was = this._found.map((f) => f.flow_id).join();
    if (entries) { const now = new Set(entries.filter((e) => e.source !== "ignore").map((e) => e.domain)); const grew = [...now].some((d) => !this._entries?.has(d)); this._entries = now; if (grew) this._sig = null; }
    this._found = found; await this._learn(found.map((f) => f.handler));
    if (was !== found.map((f) => f.flow_id).join() || this._sig === null) this._tick();
  }
  _remember(d, n) { this.a.later = { ...this.a.later, [d]: n }; this._save(); }
  _forget(d) { if (!this.a.later?.[d]) return; const { [d]: _gone, ...rest } = this.a.later; this.a.later = Object.keys(rest).length ? rest : undefined; this._save(); }
  _connected(d) { this._forget(d); this._new.add(d); (this._entries ||= new Set()).add(d); }
  _flowDone() { this._sig = null; this._draw(); this._look(); setTimeout(() => this._tick(), 2500); }

  // ---------- Drawing. A step is drawn whole; the field with the focus, open parts and the scroll place stay
  _draw(top) {
    if (!this.s) { this._q("main").innerHTML = `<div class="row" role="status"><span class="spin"></span>${t("wizard.loading")}</div>`; return; }
    if (!this.steps.includes(this.step)) this.step = "have";
    for (const d of this._q("main").querySelectorAll("details[data-k]")) if (d.open || this._open?.[d.dataset.k] !== undefined) (this._open ||= {})[d.dataset.k] = d.open; // the toggle event comes a moment later
    const main = this._q("main"), el = this.shadowRoot.activeElement, key = el?.dataset?.key || (el?.id && `#${el.id}`), y = scrollY, x = this._q(".lay")?.scrollLeft; this._cards = null;
    main.innerHTML = this._done ? this._doneHtml() : this[`_${this.step}Html`](); this._bars(); this._sig = this._sign();
    for (const d of main.querySelectorAll("details[data-k]")) if (this._open?.[d.dataset.k] !== undefined) d.open = this._open[d.dataset.k];
    const strip = this._q(".lay"); if (strip) { const on = strip.querySelector("[aria-checked=true]"); strip.scrollLeft = x ?? 0; if (on && (x === undefined || top)) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - 16; }
    if (this._done) this._qr();
    if (this.step === "connect") this._results(); if (this.step === "finish" && !this._done && !this._busy) this._preview();
    if (top) { scrollTo(0, 0); main.focus({ preventScroll: true }); const i = this.steps.indexOf(this.step); this._q("[aria-live]").textContent = say("wizard.step_of", { n: i, all: this.steps.length - 1, name: say(`wizard.step.${this.step}`) }); }
    else { if (key) (key[0] === "#" ? main.querySelector(`#${CSS.escape(key.slice(1))}`) : [...this.shadowRoot.querySelectorAll("[data-key]")].find((x) => x.dataset.key === key))?.focus({ preventScroll: true }); scrollTo(0, y); }
  }
  _bars() {
    const S = this.steps, i = S.indexOf(this.step), n = S.length - 1, mode = this.a.mode || "simple", name = say(`wizard.step.${this.step}`);
    this._q("header").innerHTML = `${this._narrow ? `<button class="ib" data-a="menu" aria-label="${t("wizard.menu")}">${icon("mdi:menu")}</button>` : ""}<div class="grow">${i > 0 ? `<div class="sm mu"><span class="lg">${t("wizard.step_of", { n: i, all: n, name })}</span><span class="nr">${t("wizard.step_short", { n: i, all: n, name })}</span></div><div class="bar" aria-hidden="true"><i style="width:${Math.round((this._done ? 1 : i / n) * 100)}%"></i></div>` : `<b>${t("wizard.title")}</b>`}</div>
      ${i > 0 && !this._done && !this._busy ? `<div class="seg" role="radiogroup">${["simple", "detailed"].map((m) => `<button role="radio" aria-checked="${m === mode}" data-a="mode" data-v="${m}" data-key="mode-${m}">${t(`wizard.${m}`)}</button>`).join("")}</div>` : ""}`;
    const f = this._q("footer"); f.hidden = i <= 0 || this._done || !!this._busy; f.style.display = f.hidden ? "none" : "";
    f.innerHTML = f.hidden ? "" : `<div><button class="btn" data-a="back" data-key="back">${t("wizard.back")}</button>${this.step === "finish" ? `<button class="btn go" data-a="make" data-key="next">${t(this._mine() && this.a.remake !== "fresh" ? "wizard.finish.remake" : "wizard.finish.make")}</button>`
      : `${this.s.done ? `<button class="btn flat end" data-a="jump" data-v="finish" data-key="now">${t("wizard.finish_now")}</button>` : ""}<button class="btn go" data-a="next" data-key="next">${t(this.step === "have" && !this._kinds().length ? "wizard.skip" : "wizard.next")}</button>`}</div>`;
  }
  _intro(step, text = `wizard.${step}.text`) { return `<div class="intro"><h1>${t(`wizard.${step}.title`)}</h1><p class="mu">${t(text)}</p></div>`; }
  _switch(a, on, label, help, data = "") { return `<label class="sw"><span>${esc(label)}${help ? `<br><span class="mu sm">${esc(help)}</span>` : ""}</span><input type="checkbox" data-a="${a}" ${data} data-key="${esc(a + data)}" ${on ? "checked" : ""}><i></i></label>`; }
  _choose(a, value, options, label, help, data = "", id = `${a}-${data.replace(/\W+/g, "")}`) { return `<div class="f"><label for="${id}">${esc(label)}</label><select id="${id}" data-a="${a}" ${data}>${options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(value ?? "") ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>${help ? `<span class="mu sm">${esc(help)}</span>` : ""}</div>`; }
  _text(a, value, label, help, type = "text", more = "") { return `<div class="f"><label for="t-${a}">${esc(label)}</label><input id="t-${a}" type="${type}" data-a="${a}" value="${esc(value ?? "")}" autocomplete="off" ${more}>${help ? `<span class="mu sm">${esc(help)}</span>` : ""}</div>`; }

  _when() { try { return new Date(this.s.backup.at).toLocaleString(this._h.locale?.language, { dateStyle: "medium", timeStyle: "short" }); } catch { return ""; } }
  _startHtml() {
    const again = !!this.s.done, mode = this.a.mode, card = (m, ic) => `<button class="pick big" role="radio" aria-checked="${(mode || "simple") === m}" data-a="mode" data-v="${m}" data-key="s-${m}"><span class="row" style="width:100%">${icon(ic)}<b class="grow" style="font-size:20px">${t(`wizard.${m}`)}</b>${icon("mdi:check-circle", "ck")}</span><span class="mu">${t(`wizard.start.${m}`)}</span>${m === "simple" ? `<span class="tag" style="flex:none">${t("wizard.start.simple_tag")}</span>` : ""}</button>`;
    const resume = !again && this.s.step && this.s.step !== "start";
    return `<div class="intro" style="padding-top:min(6vh, 48px)"><h1>${t(again ? "wizard.start.again" : "wizard.start.title")}</h1><p class="mu">${t(again ? "wizard.start.again_text" : "wizard.start.text")}</p></div>
      ${this._note ? `<div class="note" role="status">${icon("mdi:information-outline")}<div>${esc(this._note)}</div></div>` : ""}
      <div class="two" role="radiogroup">${card("simple", "mdi:gesture-tap")}${card("detailed", "mdi:tune-variant")}</div>
      <div class="row wrap"><button class="btn go" data-a="go" data-key="go">${t("wizard.start.go")}</button>${resume ? `<button class="btn" data-a="resume" data-key="resume">${t("wizard.start.resume")}</button>` : ""}</div>
      ${again ? `<section class="card"><h2>${t("wizard.start.one")}</h2><div class="row wrap" style="gap:8px">${this.steps.slice(1).map((x) => `<button class="chip" data-a="jump" data-v="${x}" data-key="j-${x}">${icon(STEP_ICONS[x])}${t(x === "finish" ? "wizard.start.layout" : `wizard.step.${x}`)}</button>`).join("")}${this._mine() ? `<button class="chip" data-a="tips" data-key="tips">${icon("mdi:lightbulb-on-outline")}${t("wizard.start.tips")}</button>` : ""}</div></section>` : ""}
      <p class="mu sm">${t("wizard.start.switch")} ${t("wizard.start.safe")}</p>
      ${this.s.backup ? `<div class="card"><div class="row wrap"><p class="grow">${t("wizard.start.undo_text", { when: this._when() })}</p><button class="btn sml" data-a="undo" data-key="undo">${t("wizard.start.undo")}</button></div></div>` : ""}`;
  }
  _haveHtml() {
    const n = counts(this._h), have = this.a.have || {}, detailed = this.a.mode === "detailed";
    return `${this._intro("have")}<div>${this._scanning ? `<div class="row" role="status"><span class="spin"></span>${t("wizard.have.scanning")}</div>` : `<button class="btn sml" data-a="scan" data-key="scan">${icon("mdi:magnify")}${t("wizard.have.scan")}</button>`}</div>${this._scanned ? `<div class="note" role="status">${icon(this._scanned.length ? "mdi:check-circle" : "mdi:information-outline", this._scanned.length ? "ok" : "")}<div>${this._scanned.length ? this._scanned.map((x) => `<p style="margin:0">${esc(x)}</p>`).join("") : t("wizard.have.scan_none")}</div></div>` : ""}<div class="grid have">${KINDS.filter((k) => !k.detailed || detailed || have[k.id]).map((k) => `<button class="pick" aria-pressed="${!!have[k.id]}" data-a="have" data-v="${k.id}" data-key="h-${k.id}">${icon(k.icon)}<span><b>${t(`wizard.kind.${k.id}`)}</b>${n[k.id] ? `<span class="sm mu">${t("wizard.have.found", { n: n[k.id] })}</span>` : ""}</span>${icon("mdi:check-circle", "ck")}</button>`).join("")}</div>`;
  }
  // "I don't know what I have": what works in Home Assistant already, and what it found by itself but isn't connected. Finding takes it a moment on a new install, so look a few times
  async _scan() {
    this._scanning = true; this._scanned = null; this._draw(); let found = []; const here = kindsHere(this._h);
    for (let i = 0; i < (here.length ? 2 : 4) && !found.length; i++) { if (i) await wait(1500); found = (await this._ws("config_entries/flow/progress").catch(() => [])).filter((f) => !OWN_FLOWS.includes(f.context?.source)); }
    const domains = [...new Set(found.map((f) => f.handler))]; await this._learn(domains); this._found = found;
    this.a.have = { ...this.a.have, ...Object.fromEntries([...here, ...kindsOf(domains)].map((k) => [k, true])) };
    const names = domains.map((d) => this._titles?.[d] || d).sort((x, y) => x.localeCompare(y));
    this._scanned = [here.length && say("wizard.have.scan_here", { n: here.length }), names.length && say("wizard.have.scan_found", { names: names.join(", ") }), (here.length || names.length) && say("wizard.have.scan_missing")].filter(Boolean); this._scanning = false; this._save(); if (this.step === "have") this._draw();
  }
  async _learn(domains) { // their names
    const missing = [...new Set(domains)].filter((d) => !this._titles?.[d]); if (!missing.length) return;
    const r = await this._ws("frontend/get_translations", { language: this._h.locale?.language || "en", category: "title", integration: missing }).catch(() => null); this._titles = { ...this._titles }; for (const d of missing) this._titles[d] = brandOf(d)?.n || r?.resources?.[`component.${d}.title`] || d;
  }
  _brand(b, at = "") { const on = this._entries?.has(b.d) || this._new.has(b.d); return `<button class="chip ${on ? "on" : ""}" data-a="connect" data-d="${esc(b.d)}" data-n="${esc(b.n)}" data-key="${esc(`c-${at}-${b.d}-${b.n}`)}">${on ? icon("mdi:check", "ok") : ""}${esc(b.n)}${on ? `<span class="vh">${t("wizard.connect.added")}</span>` : ""}</button>`; }
  _connectHtml() {
    const n = counts(this._h), can = (b) => !this._can || this._can.has(b.d), kinds = this._kinds(), shut = kinds.find((k) => !n[k.id])?.id;
    const found = this._found.length ? `<section class="card"><div><h2>${t("wizard.connect.found")}</h2><p class="mu">${t("wizard.connect.found_text")}</p></div><div class="grid">${this._found.map((f) => { const nm = this._titles?.[f.handler] || f.handler, at = f.context?.title_placeholders?.name;
      return `<button class="pick" data-a="discovered" data-id="${esc(f.flow_id)}" data-d="${esc(f.handler)}" data-n="${esc(nm)}" data-key="${esc(f.flow_id)}">${icon("mdi:access-point")}<span><b>${esc(nm)}</b>${at && at !== nm ? `<span class="sm mu">${esc(at)}</span>` : ""}</span>${icon("mdi:plus")}</button>`; }).join("")}</div></section>` : "";
    const url = /^(localhost|127\.|\[)/.test(location.host) ? "http://homeassistant.local:8123" : location.origin;
    const row = (k) => {
      const brands = k.brands.filter(can), head = brands.slice(0, 8), rest = brands.slice(8), sticks = k.sticks ? STICK_BRANDS.filter(can) : [];
      const body = k.id === "phones" ? `<ol>${[1, 2, 3].map((i) => `<li>${t(`wizard.connect.phone${i}`, { url })}</li>`).join("")}</ol><p class="mu sm">${t("wizard.connect.phone4")}</p><div><a class="btn sml" href="/config/person" target="_blank">${t("wizard.connect.phone_people")}${icon("mdi:open-in-new")}</a></div>`
        : `<span class="lab">${t("wizard.connect.which")}</span><div class="row wrap" style="gap:8px">${head.map((b) => this._brand(b, k.id)).join("")}</div>${rest.length ? `<details data-k="more-${k.id}"><summary><span class="grow">${t("wizard.connect.more")}</span>${icon("mdi:chevron-down", "ch")}</summary><div class="in"><div class="row wrap" style="gap:8px">${rest.map((b) => this._brand(b, k.id)).join("")}</div></div></details>` : ""}
          ${sticks.length ? `<details data-k="stick-${k.id}"><summary><span class="grow">${t("wizard.connect.stick")}</span>${icon("mdi:chevron-down", "ch")}</summary><div class="in"><div class="row wrap" style="gap:8px">${sticks.map((b) => this._brand(b, k.id)).join("")}</div></div></details>` : ""}`;
      return `<details data-k="k-${k.id}" ${k.id === shut ? "open" : ""}><summary>${icon(k.icon)}<span class="grow"><b>${t(`wizard.kind.${k.id}`)}</b><br><span class="sm ${n[k.id] ? "" : "mu"}">${n[k.id] ? t("wizard.connect.here", { n: n[k.id] }) : t("wizard.connect.nothing")}</span></span>${n[k.id] ? icon("mdi:check-circle", "ok") : ""}${icon("mdi:chevron-down", "ch")}</summary><div class="in">${body}</div></details>`; }, todo = kinds.filter((k) => !n[k.id]), done = kinds.filter((k) => n[k.id]);
    const later = Object.entries(this.a.later || {}), wait4 = later.length ? `<section class="card"><div><h2>${t("wizard.connect.later")}</h2><p class="mu">${t("wizard.connect.later_text")}</p></div><div class="row wrap" style="gap:8px">${later.map(([d, nm]) => `<span class="row" style="gap:0">${this._brand({ d, n: nm }, "later")}<button class="ib" data-a="forget" data-d="${esc(d)}" data-key="f-${esc(d)}" aria-label="${t("wizard.connect.forget", { name: nm })}">${icon("mdi:close")}</button></span>`).join("")}</div></section>` : "";
    return `${this._intro("connect")}${wait4}${found}${todo.length ? `<section class="card" style="gap:0">${todo.map(row).join("")}</section>` : `<div class="note">${icon("mdi:check-circle", "ok")}<div>${t("wizard.connect.all_set")}</div></div>`}
      ${done.length ? `<section class="card fold"><details data-k="connected"><summary>${icon("mdi:check-circle", "ok")}<span class="grow"><b>${t("wizard.connect.done")} (${done.length})</b><br><span class="sm mu">${t("wizard.connect.done_text")}</span></span>${icon("mdi:chevron-down", "ch")}</summary><div class="in" style="gap:0">${done.map(row).join("")}</div></details></section>` : ""}
      <section class="card"><div><h2>${t("wizard.connect.unlisted")}</h2><p class="mu">${t("wizard.connect.unlisted_text")}</p></div><label class="vh" for="find">${t("wizard.connect.search")}</label><input id="find" type="search" data-a="find" placeholder="${t("wizard.connect.search")}" value="${esc(this._find || "")}" autocomplete="off"><div class="row wrap res" style="gap:8px" aria-live="polite"></div></section>`;
  }
  async _results() { // every integration this Home Assistant has, by name
    const box = this._q(".res"), q = (this._find || "").trim().toLowerCase(); if (!box) return; if (q.length < 2) { box.innerHTML = ""; return; }
    this._all ||= Promise.all([this._ws("integration/descriptions").catch(() => null), this._handlers]).then(([d, can]) => { const out = new Map();
      const add = (id, x, brand) => { if (x.integrations) { for (const [k, v] of Object.entries(x.integrations)) add(k, v, x.name || brand); return; } const to = x.supported_by && !x.config_flow ? x.supported_by : id; if (can ? can.has(to) : x.config_flow || x.supported_by) out.set(id, { d: to, n: x.name || d?.core?.translated_name?.[id] || brand || id, brand: brand || "" }); };
      for (const set of [d?.core?.integration, d?.custom?.integration]) for (const [k, v] of Object.entries(set || {})) add(k, v);
      for (const k of KINDS) for (const b of k.brands) if (!can || can.has(b.d)) out.set(`${b.d}:${b.n}`, b); return [...out.values()]; });
    const all = await this._all; if ((this._find || "").trim().toLowerCase() !== q || !box.isConnected) return;
    const seen = new Set(), hit = all.filter((x) => `${x.n} ${x.brand || ""}`.toLowerCase().includes(q)).sort((x, y) => y.n.toLowerCase().startsWith(q) - x.n.toLowerCase().startsWith(q) || x.n.length - y.n.length).filter((x) => { const k = x.d + x.n.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12);
    box.innerHTML = hit.length ? hit.map((b) => this._brand(b)).join("") : `<p class="mu">${t("wizard.connect.no_match")}</p>`;
  }
  _roomsHtml() {
    const h = this._h, hide = new Set(this.a.hide || []), all = things(h, this.a), areas = Object.values(h.areas || {}).sort((x, y) => x.name.localeCompare(y.name)), names = new Set(areas.map((x) => x.name.toLowerCase())), detailed = this.a.mode === "detailed";
    const room = (x) => { const own = this.a.set?.[x.id]; return own !== undefined ? own : x.area || this._guess(x) || ""; };
    // without a room first, they need an answer; the others are folded away by room. A device keeps its place while this step is open
    this._place ||= {}; for (const x of all) this._place[x.id] ??= this.a.set?.[x.id] || x.area || (this.a.rooms?.[x.id] === "" ? "-" : "");
    const at = (x) => this._place[x.id], order = [...all].sort((x, y) => KINDS.findIndex((k) => k.id === x.kind) - KINDS.findIndex((k) => k.id === y.kind)), left = order.filter((x) => !at(x)), show = this._more || left.length <= 14 ? left : left.slice(0, 12);
    const placed = [...areas.map((x) => [x.area_id, x.name, x.icon || "mdi:home-outline"]), ["-", say("wizard.rooms.whole"), "mdi:home-outline"]].map(([id, name, ic]) => ({ id, name, ic, list: order.filter((x) => at(x) === id) })).filter((x) => x.list.length);
    const lights = all.some((x) => x.domain === "light"), guessed = all.some((x) => !x.area && this._guess(x) && this.a.set?.[x.id] === undefined);
    const dev = (x) => { const nm = { name: x.name }, off = hide.has(x.id); return `<div class="dev ${off ? "off" : ""}">${x.domain === "light" ? `<button class="ib" data-a="blink" data-id="${esc(x.id)}" data-key="b-${esc(x.id)}" aria-label="${t("wizard.rooms.blink", nm)}" title="${t("wizard.rooms.blink", nm)}">${icon("mdi:lightbulb-on-outline")}</button>` : `<span class="ib" style="cursor:default">${icon(x.icon)}</span>`}
          <div>${detailed ? `<input id="n-${esc(x.id)}" type="text" data-a="name" data-id="${esc(x.id)}" value="${esc(x.name)}" aria-label="${t("wizard.rooms.name", nm)}" autocomplete="off">` : `<b>${esc(x.name)}</b><div class="sm mu">${t(`wizard.kind.${x.kind}`)}</div>`}</div>
          <select class="rm" id="r-${esc(x.id)}" data-a="setroom" data-id="${esc(x.id)}" aria-label="${t("wizard.rooms.pick", nm)}"><option value="">${t("wizard.rooms.choose")}</option>${areas.map((y) => `<option value="${esc(y.area_id)}" ${room(x) === y.area_id ? "selected" : ""}>${esc(y.name)}</option>`).join("")}<option value="-" ${room(x) === "-" ? "selected" : ""}>${t("wizard.rooms.whole")}</option></select>
          <button class="ib" data-a="hide" data-id="${esc(x.id)}" data-key="e-${esc(x.id)}" role="switch" aria-checked="${!off}" aria-label="${t("wizard.rooms.show", nm)}" title="${t("wizard.rooms.show", nm)}">${icon(off ? "mdi:eye-off-outline" : "mdi:eye-outline")}</button></div>`; };
    const tidy = tidyNames(h, this.a), short = tidy.length ? `<section class="card fold"><details data-k="names"><summary>${icon("mdi:tag-text-outline")}<span class="grow"><b>${t("wizard.rooms.names", { n: tidy.length })}</b></span>${icon("mdi:chevron-down", "ch")}</summary><div class="in"><p class="mu sm">${t("wizard.rooms.names_text")}</p>${tidy.some((x) => !x.on) ? `<div><button class="btn sml" data-a="tidyall" data-key="tidyall">${t("wizard.rooms.names_all")}</button></div>` : ""}<div>${tidy.map((x) => this._switch("tidy", x.on, x.to, say("wizard.rooms.names_was", { name: x.now }), `data-id="${esc(x.id)}" data-v="${esc(x.to)}"`)).join("")}</div></div></details></section>` : "";
    return `${this._intro("rooms")}<section class="card"><h2>${t("wizard.rooms.yours")}</h2><div class="row wrap" style="gap:8px">${areas.map((x) => `<span class="chip on">${icon(x.icon || "mdi:check")}${esc(x.name)}</span>`).join("")}
        ${ROOMS.filter(([k]) => !names.has(say(`wizard.room.${k}`).toLowerCase())).map(([k, i]) => `<button class="chip" data-a="room" data-v="${k}" data-key="r-${k}">${icon("mdi:plus")}${t(`wizard.room.${k}`)}</button>`).join("")}</div>
        <div class="row"><div class="grow"><label class="vh" for="newroom">${t("wizard.rooms.new")}</label><input id="newroom" type="text" data-enter="addroom" placeholder="${t("wizard.rooms.new")}" autocomplete="off" maxlength="60"></div><button class="btn sml" data-a="addroom" data-key="addroom">${t("wizard.rooms.add")}</button></div>${this._roomErr ? `<p class="err" role="alert">${esc(this._roomErr)}</p>` : ""}</section>
      ${short}<section class="card" style="gap:4px"><h2>${t("wizard.rooms.devices")}</h2>${all.length ? `<p class="mu sm">${guessed ? `${t("wizard.rooms.suggested")} ` : ""}${lights ? `${t("wizard.rooms.blink_help")} ` : ""}${t("wizard.rooms.eye_help")}</p>` : `<p class="mu">${t("wizard.rooms.empty")}</p>`}
        ${show.map(dev).join("")}${show.length < left.length ? `<div><button class="btn sml" data-a="more" data-key="more">${t("wizard.rooms.more", { n: left.length - show.length })}</button></div>` : ""}${all.length && !left.length ? `<div class="note">${icon("mdi:check-circle", "ok")}<div>${t("wizard.rooms.all_placed")}</div></div>` : ""}</section>
      ${placed.length ? `<section class="card" style="gap:4px"><h2>${t("wizard.rooms.placed")}</h2><div>${placed.map((x) => `<details data-k="room-${esc(x.id)}"><summary>${icon(x.ic)}<span class="grow"><b>${esc(x.name)}</b></span><span class="sm mu">${t("wizard.rooms.count", { n: x.list.length })}</span>${icon("mdi:chevron-down", "ch")}</summary><div class="in" style="gap:0">${x.list.map(dev).join("")}</div></details>`).join("")}</div></section>` : ""}`;
  }
  _guess(x) { return guessRoom(this._h, x.name); }
  _homeHtml() {
    const h = this._h, a = this.a, P = picks(h, a), auto = picks(h, { ...a, pick: {} }), tiles = P.tiles, rest = P.things.filter((x) => !tiles.includes(x.id));
    const opt = (key) => { const list = choices(h, key), best = auto[key]; return list.length ? this._choose("pick", a.pick?.[key] ?? "auto", [["auto", `${say("wizard.auto")}${best ? ` (${nameOf(h, best, a)})` : ""}`], ...list, ["", say("wizard.none")]], say(`wizard.home.${key}`), "", `data-v="${key}"`) : ""; };
    return `${this._intro("home")}<section class="card two">${this._text("title", a.title || say("wizard.page.home"), say("wizard.home.name"), "", "text", 'maxlength="40"')}${this._text("greeting", a.greeting, say("wizard.home.greeting"), say("wizard.home.greeting_help"), "text", 'maxlength="40"')}</section>
      <section class="card"><div><h2>${t("wizard.home.tiles")}</h2><p class="mu sm">${t("wizard.home.tiles_help")}</p></div>${tiles.map((id, i) => { const nm = { name: nameOf(h, id, a) }; return `<div class="row">${icon(P.things.find((x) => x.id === id)?.icon || "mdi:help-circle-outline")}<b class="grow">${esc(nm.name)}</b>${i ? `<button class="ib" data-a="up" data-id="${esc(id)}" data-key="u-${esc(id)}" aria-label="${t("wizard.home.up", nm)}">${icon("mdi:arrow-up")}</button>` : ""}<button class="ib" data-a="untile" data-id="${esc(id)}" data-key="x-${esc(id)}" aria-label="${t("wizard.home.remove", nm)}">${icon("mdi:close")}</button></div>`; }).join("")}
        ${rest.length ? `<label class="vh" for="tile-">${t("wizard.home.add")}</label>${`<select id="tile-" data-a="tile"><option value="">${t("wizard.home.add")}</option>${rest.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select>`}` : ""}${a.tiles?.length ? `<div><button class="btn sml" data-a="autotiles" data-key="autotiles">${t("wizard.home.tiles_auto")}</button></div>` : ""}</section>
      <section class="card two">${["weather", "inside", "humidity", "climate", "camera", "energy", "power"].map(opt).join("")}${P.energy || P.meters.length ? this._text("price", a.price, say("wizard.home.price"), say("wizard.home.price_help"), "number", 'step="any" min="0" inputmode="decimal"') : ""}</section>`;
  }
  _modesHtml() {
    const h = this._h, a = this.a, mine = ownModes(h, a), own = mine && a.modes?.own !== false, on = modesOn(h, a), can = MODES.some(([m]) => modeSteps(h, a, m).length), detailed = a.mode === "detailed";
    const areas = Object.values(h.areas || {}).filter((x) => things(h, a).some((y) => y.domain === "light" && y.area === x.area_id)), P = picks(h, a), has = { media: P.players.length, climate: P.climate, fans: P.things.some((x) => x.domain === "fan") };
    const sel = (m, part, list) => this._choose("acts", modeActs(h, a, m)[part], list.map((v) => [v, say(`wizard.act.${v}`)]), say(`wizard.act.${part}`), "", `data-m="${m}" data-p="${part}"`);
    return `${this._intro("modes")}${mine ? `<section class="card">${this._switch("ownmodes", own, say("wizard.modes.existing", { name: mine.name }))}</section>` : ""}
      ${own ? "" : !can ? `<div class="note">${icon("mdi:information-outline")}<div>${t("wizard.modes.nothing")}</div></div>` : `<section class="two m2">${MODES.map(([m, i]) => `<div class="card"><label class="sw">${icon(i)}<span><b>${t(`wizard.mode.${m}`)}</b><br><span class="mu sm">${esc(modeText(h, a, m))}</span></span><input type="checkbox" data-a="modeon" data-v="${m}" data-key="m-${m}" ${on.includes(m) ? "checked" : ""}><i></i></label>
        ${on.includes(m) && modeSteps(h, a, m).length ? `<div class="row wrap"><button class="btn sml" data-a="try" data-v="${m}" data-key="try-${m}" aria-label="${t("wizard.modes.try_name", { name: say(`wizard.mode.${m}`) })}" aria-disabled="${!!this._trying}">${icon("mdi:play-outline")}${t("wizard.modes.try")}</button><span class="sm grow" role="status">${this._trying === m ? t("wizard.modes.trying") : this._tried?.m === m ? esc(this._tried.text) : ""}</span></div>` : ""}
        ${detailed && on.includes(m) ? `<details data-k="mode-${m}"><summary><span class="grow">${t("wizard.modes.change")}</span>${icon("mdi:chevron-down", "ch")}</summary><div class="in">${sel(m, "lights", ["leave", "on", "dim", "off"])}${modeActs(h, a, m).lights !== "leave" ? this._choose("acts", modeActs(h, a, m).where, [["", say("wizard.act.all_rooms")], ...areas.map((x) => [x.area_id, x.name])], say("wizard.act.where"), "", `data-m="${m}" data-p="where"`) : ""}${has.media ? sel(m, "media", ["leave", "on", "off"]) : ""}${has.climate ? sel(m, "climate", ["leave", "on", "off"]) : ""}${has.fans ? sel(m, "fans", ["leave", "on", "off"]) : ""}</div></details>` : ""}</div>`).join("")}</section><p class="mu sm">${t("wizard.modes.safe")} ${t("wizard.modes.try_help")}</p>`}`;
  }
  // Switches a mode's devices for ten seconds and puts them back. Home Assistant runs all of it, so they go back even if this page is closed
  async _try(m) {
    const h = this._h, steps = modeSteps(h, this.a, m), ids = [...new Set(steps.flatMap((s) => s.target.entity_id))].filter((id) => !["unavailable", "unknown"].includes(h.states[id]?.state)), scene = "scene.halcyon_try"; if (this._trying || !ids.length) return;
    this._trying = m; this._tried = null; this._draw(); let text = say("wizard.modes.tried");
    try { await this._ws("execute_script", { sequence: [{ action: "scene.create", data: { scene_id: "halcyon_try", snapshot_entities: ids } }, ...steps, { delay: { seconds: 10 } }, { action: "scene.turn_on", target: { entity_id: scene } }, { action: "scene.delete", target: { entity_id: scene }, continue_on_error: true }] }); }
    catch (e) { text = say("wizard.problem", { error: errText(e) }); }
    this._trying = null; this._tried = { m, text }; if (this.step === "modes" && !this._done) this._draw();
  }
  _pagesHtml() {
    const can = pagesFor(this._h, this.a), on = pagesOn(this._h, this.a);
    return `${this._intro("pages")}<section class="card" style="gap:4px">${PAGES.map(([p, i]) => `<label class="sw">${icon(i)}<span><b>${t(`wizard.page.${p}`)}</b><br><span class="mu sm">${can[p] ? t(`wizard.page.${p}_text`) : t("wizard.pages.none")}</span></span><input type="checkbox" data-a="page" data-v="${p}" data-key="p-${p}" ${on.includes(p) ? "checked" : ""} ${p === "home" || !can[p] ? "disabled" : ""}><i></i></label>`).join("")}</section>`;
  }
  _theme() { const h = this._h, sel = h.selectedTheme?.theme, now = sel && h.themes?.themes?.[sel] ? sel : h.themes?.default_theme; return /^Halcyon /.test(now || "") ? now : ""; }
  _lookHtml() {
    const h = this._h, all = h.themes?.themes || {}, cur = this.a.theme || this._theme(), dark = this.a.dark ?? "auto", dm = h.themes?.darkMode, only = all[cur]?.modes && !all[cur].modes.light;
    // a small drawing of each theme in its own colours
    const mini = (n) => { const m = { ...all[n], ...(all[n].modes?.[dm ? "dark" : "light"] || all[n].modes?.dark) }, c = (...keys) => { let v = keys.map((k) => m[k]).find(Boolean) || "#888"; for (let i = 0; i < 5 && /var\(/.test(v); i++) v = String(v).replace(/var\(--([\w-]+)(?:,[^()]*)?\)/g, (_x, k) => m[k] || "#888"); return esc(v); };
      return `<span class="mini" aria-hidden="true" style="--ro:${esc(parseFloat(m["halcyon-round"] ?? 1))};background:${c("primary-background-color")};color:${c("halcyon-text", "primary-text-color")}"><i style="background:${c("halcyon-surface")}"><u></u><u></u></i><i style="background:${c("halcyon-swatch", "halcyon-accent")}"></i><i style="background:${c("halcyon-surface")}"></i></span>`; };
    return `${this._intro("look")}<div class="grid looks" role="radiogroup" aria-label="${t("wizard.look.title")}">${THEMES.map((n) => `Halcyon ${n}`).filter((n) => all[n]).map((n) => `<button class="pick tile" role="radio" aria-checked="${n === cur}" data-a="theme" data-v="${esc(n)}" data-key="t-${esc(n)}">${mini(n)}<b>${esc(n.slice(8))}</b></button>`).join("")}</div>
      <section class="card"><div class="row wrap"><div class="grow"><span class="lab" id="lm">${t("wizard.look.mode")}</span>${only ? `<p class="mu sm">${t("wizard.look.only_dark")}</p>` : ""}</div><div class="seg" role="radiogroup" aria-labelledby="lm">${["auto", "light", "dark"].map((m) => `<button role="radio" aria-checked="${!only && m === dark}" ${only ? "disabled" : ""} data-a="dark" data-v="${m}" data-key="d-${m}">${t(`wizard.look.${m}`)}</button>`).join("")}</div></div>${this._switch("everyone", this.a.everyone !== false, say("wizard.look.everyone"))}</section>`;
  }
  _mine() { const u = this.s.dashboard; return u && Object.values(this._h.panels || {}).some((p) => p.url_path === u && p.component_name === "lovelace") ? u : null; }
  _finishHtml() {
    if (this._busy) return this._busyHtml();
    const a = this.a, on = pagesOn(this._h, a), detailed = a.mode === "detailed";
    const layouts = layoutsFor(this._h, a), cur = layoutOf(this._h, a);
    return `${this._intro("finish", layouts.length > 1 ? "wizard.finish.pick" : undefined)}${layouts.length > 1 ? `<section class="lays"><div class="lay" role="radiogroup" aria-label="${t("wizard.finish.layout")}">${LAYOUTS.filter(([l]) => layouts.includes(l)).map(([l, boxes]) => `<button class="pick tile" role="radio" aria-checked="${l === cur}" data-a="layout" data-v="${l}" data-key="l-${l}"><svg viewBox="0 0 120 80" aria-hidden="true">${boxes.map(([x, y, w, hh]) => `<rect x="${x * 10 + 1.5}" y="${y * 10 + 1.5}" width="${w * 10 - 3}" height="${hh * 10 - 3}" rx="3"/>`).join("")}</svg><b>${t(`wizard.layout.${l}`)}</b><span class="vh">${t(`wizard.layout.${l}_text`)}</span></button>`).join("")}</div><p class="mu" aria-hidden="true">${t(`wizard.layout.${cur}_text`)}.</p></section>` : ""}<div class="pv" role="img" aria-label="${t("wizard.finish.preview")}"><div inert></div></div>
      ${this._fail ? `<div class="note bad" role="alert">${icon("mdi:alert-circle-outline")}<div>${esc(this._fail)}</div></div>` : ""}
      ${this._changed ? `<section class="card"><h2>${t("wizard.finish.changed")}</h2><div class="two" role="radiogroup">${["fresh", "replace"].map((v) => `<button class="pick" role="radio" aria-checked="${(a.remake || "fresh") === v}" data-a="remake" data-v="${v}" data-key="c-${v}"><span><b>${t(`wizard.finish.${v}`)}</b></span>${icon("mdi:check-circle", "ck")}</button>`).join("")}</div></section>` : ""}
      <section class="card"><p class="sm"><b>${t("wizard.finish.pages")}:</b> ${PAGES.filter(([p]) => on.includes(p)).map(([p]) => t(`wizard.page.${p === "rooms" && cur === "rooms" ? "everything" : p}`)).join(", ")}</p>${hasNow(this._h, a) ? this._switch("now", a.now !== false, say("wizard.finish.now"), say("wizard.finish.now_help")) : ""}${hasHealth(this._h) ? this._switch("health", a.health !== false, say("wizard.finish.health"), say("wizard.finish.health_help")) : ""}${this._switch("first", a.first !== false, say("wizard.finish.first"), say("wizard.finish.first_help"))}
        ${detailed ? `<span class="lab" id="ic">${t("wizard.finish.icon")}</span><div class="row wrap" style="gap:8px" role="radiogroup" aria-labelledby="ic">${["mdi:home-variant", "mdi:home-heart", "mdi:sofa", "mdi:view-dashboard", "mdi:star", "mdi:tablet-dashboard"].map((i) => `<button class="chip ${i === (a.icon || "mdi:home-variant") ? "on" : ""}" role="radio" aria-checked="${i === (a.icon || "mdi:home-variant")}" aria-label="${i.slice(4).replace(/-/g, " ")}" data-a="icon" data-v="${i}" data-key="${i}">${icon(i)}</button>`).join("")}</div>` : ""}</section>`;
  }
  _busyHtml() { return `<div class="intro"><h1>${t("wizard.saving")}</h1></div><section class="card"><ul class="do" role="status">${this._busy.map((x) => `<li>${x.at === "done" ? icon("mdi:check-circle", "ok") : x.at === "bad" ? icon("mdi:alert-circle-outline", "err") : x.at === "now" ? '<span class="spin"></span>' : icon("mdi:circle-outline")}<span>${t(`wizard.do.${x.id}`)}</span></li>`).join("")}</ul></section>`; }
  _doneHtml() {
    // the cards can still be missing here, see again(): "external" makes Home Assistant leave the link to the browser, which loads the page whole
    const d = this._done, whole = window.__halcyonCards ? "" : ' rel="external"';
    return `<div class="intro" style="padding-top:min(8vh, 64px)">${icon("mdi:check-circle", "ok")}<h1>${t(d.bad.length ? "wizard.done.part" : "wizard.done.title")}</h1><p class="mu">${t(things(this._h, this.a).length ? "wizard.done.text" : "wizard.done.empty")}</p></div>${d.bad.map((b) => `<div class="note bad">${icon("mdi:alert-circle-outline")}<div>${esc(b)}</div></div>`).join("")}
      <div><a class="btn go" href="/${esc(d.url)}/home"${whole} data-a="leave">${t("wizard.done.open")}${icon("mdi:arrow-right")}</a></div>${this._phoneHtml()}${this._laterHtml()}<section class="card"><p>${t("wizard.done.again")}</p>${this._switch("sidebar", this.s.sidebar === true, say("wizard.done.sidebar"))}</section>`;
  }

  _laterHtml() { const l = Object.values(this.a.later || {}); return l.length ? `<section class="card"><h2>${t("wizard.done.later")}</h2><p>${esc(l.join(", "))}</p><p class="mu sm">${t("wizard.done.later_text")}</p></section>` : ""; }
  // The square to scan is Home Assistant's own. On a phone there is nothing to scan: only the app is left to get
  _phoneHtml() {
    const here = matchMedia("(pointer: coarse)").matches && innerWidth < 700, url = this._addr; if (!here && !url) this._address();
    return `<section class="card"><h2>${t("wizard.done.phone")}</h2>${here ? `<p>${t("wizard.done.phone_app")}</p>` : `<div class="phone"><div class="qr" aria-hidden="true"></div><ol><li>${t("wizard.done.phone_scan")}</li><li>${t("wizard.done.phone_sign")}</li><li>${t("wizard.done.phone_app")}</li></ol></div>${url ? `<p class="sm">${t("wizard.done.phone_type")} <code>${esc(url)}</code></p>` : ""}`}</section>`;
  }
  async _address() { // an address the phone can reach: this page's own, unless it is only this computer's
    if (this._asking) return; this._asking = true; const only = (u) => !u || /^https?:\/\/(localhost|127\.|\[)/.test(u); let base = location.origin;
    if (only(base)) { const n = await this._ws("network/url").catch(() => null); base = [n?.internal, n?.external, n?.cloud].find((u) => !only(u)) || "http://homeassistant.local:8123"; }
    this._addr = `${base.replace(/\/$/, "")}/${this._done.url}/home`; this._draw();
  }
  async _qr() {
    const slot = this._q(".qr"); if (!slot || !this._addr) return; if (this._qrEl?.dataset.url === this._addr) { slot.replaceChildren(this._qrEl); return; }
    if (!await haForm(this._h)) { this._q(".qr")?.remove(); return; }
    const f = document.createElement("ha-form"); Object.assign(f, { hass: this._h, data: {}, schema: [{ name: "qr", selector: { qr_code: { data: this._addr, scale: 5, error_correction_level: "medium" } } }], computeLabel: () => "" }); f.dataset.url = this._addr; this._qrEl = f; this._q(".qr")?.replaceChildren(f);
  }

  // ---------- The preview: the real cards, made small. Buttons that aren't made yet are stood in for
  _url() { return this._target || this._mine() || "halcyon-home"; }
  _stand() { const on = modesOn(this._h, this.a), made = this.a.made || {}; return { url: this._url(), helper: made.helper || "input_select.halcyon_preview", modes: Object.fromEntries(on.map((m) => [m, made.modes?.[m] || `script.halcyon_preview_${m}`])), ready: (tag) => this._ready(tag) }; }
  _ready(tag) { try { return customElements.get(tag)?.getStubConfig(this._h); } catch { return null; } }
  _fake(h) { const s = this._stand(), at = new Date().toISOString(), st = (entity_id, state, attributes) => ({ entity_id, state, attributes, last_changed: at, last_updated: at, context: {} }), more = {};
    if (!h.states[s.helper]) more[s.helper] = st(s.helper, say("wizard.mode.home"), { options: MODES.map(([m]) => say(`wizard.mode.${m}`)), friendly_name: HELPER.name });
    for (const [m, id] of Object.entries(s.modes)) if (!h.states[id]) more[id] = st(id, "off", { friendly_name: say(`wizard.mode.${m}`) });
    if (!this._proto || this._protoOf !== h) { this._protoOf = h; this._proto = Object.keys(more).length ? Object.assign(Object.create(Object.getPrototypeOf(h)), h, { states: { ...h.states, ...more } }) : h; } return this._proto; }
  _preview() {
    const box = this._q(".pv > div"); if (!box) return; const small = this._narrow || this.clientWidth < 700, w = small ? 390 : 1280; box.style.width = `${w}px`; this._pvw = w;
    let view; try { view = build(this._h, this.a, this._stand()).views[0]; } catch (e) { console.error("Halcyon: the preview", e); return; }
    box.style.gridTemplateColumns = small ? "1fr" : "repeat(3, minmax(0, 1fr))"; this._cards = []; const hass = this._fake(this._h);
    for (const s of view.sections) { const sec = document.createElement("div"); sec.className = "sec"; if (!small) sec.style.gridColumn = `span ${s.column_span || 1}`; sec.style.setProperty("--n", small ? 12 : 12 * (s.column_span || 1));
      for (const c of s.cards) { const q = c.visibility?.[0]?.media_query; if (q && (q.includes("max-width") !== small)) continue;
        if (!c.type.startsWith("custom:") || !customElements.get(c.type.slice(7))) continue; const el = document.createElement(c.type.slice(7)), g = c.grid_options || {}, { visibility, grid_options, ...cfg } = c;
        try { el.setConfig(cfg); el.hass = hass; } catch { continue; } el.style.gridColumn = g.columns === "full" || (small && !(g.columns < 12)) ? "1 / -1" : `span ${g.columns}`; if (typeof g.rows === "number") el.style.height = `${g.rows * 64 - 8}px`; sec.append(el); this._cards.push(el); }
      box.append(sec); }
    this._pvs?.disconnect(); (this._pvs = new ResizeObserver(() => this._fit())).observe(box); this._fit();
  }
  _fit() { const pv = this._q(".pv"), box = pv?.firstElementChild; if (!box || !this._pvw) return; const k = Math.min(1, pv.clientWidth / this._pvw); box.style.transform = `scale(${k})`; pv.style.height = `${Math.min(Math.round(box.offsetHeight * k), 900)}px`; }

  // ---------- What a tap does
  async _go(step) { this._note = this._fail = this._roomErr = ""; this._place = null; this._more = false; this.step = step; if (step === "look" && !this.a.theme && !this._theme()) { this.a.theme = "Halcyon Modern"; this._paintTheme(); } this._draw(true); this._save(); if (step === "connect") this._look(); if (step === "finish") this._check(); }
  async _act(act, d, el) {
    const a = this.a, S = this.steps, i = S.indexOf(this.step), again = () => { this._draw(); this._save(); };
    switch (act) {
      case "menu": this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })); break;
      case "mode": a.mode = d.v; again(); break;
      case "go": this._prefill(); this._go("have"); break;
      case "resume": this._go(S.includes(this.s.step) ? this.s.step : "have"); break;
      case "back": this._go(S[Math.max(0, i - 1)]); break;
      case "next": if (this.step === "rooms" && !await this._saveRooms(el)) break; this._go(S[i + 1]); break;
      case "jump": if (this.step === "rooms" && !await this._saveRooms(el)) break; this._go(d.v); break;
      case "undo": await this._undo(el); break;
      case "scan": this._scan(); break;
      case "forget": this._forget(d.d); this._draw(); break;
      case "tips": el.disabled = true; await this._ws("frontend/set_user_data", { key: "halcyon_tips", value: null }).catch(() => {}); location.href = `/${this._mine()}/home`; break;
      case "try": this._try(d.v); break;
      case "tidy": { const names = { ...a.names }; if (el.checked) names[d.id] = d.v; else delete names[d.id]; a.names = names; again(); break; }
      case "tidyall": a.names = { ...a.names, ...Object.fromEntries(tidyNames(this._h, a).map((x) => [x.id, x.to])) }; again(); break;
      case "have": a.have = { ...a.have, [d.v]: !a.have?.[d.v] }; again(); break;
      case "connect": this._flow.open(d.d, d.n); break;
      case "discovered": this._flow.open(d.d, d.n, d.id); break;
      case "more": this._more = true; this._draw(); break;
      case "room": await this._addRoom(say(`wizard.room.${d.v}`), ROOMS.find(([k]) => k === d.v)[1]); break;
      case "addroom": { const box = this._q("#newroom"); if (await this._addRoom(box.value.trim())) this._q("#newroom").focus(); break; }
      case "setroom": a.set = { ...a.set, [d.id]: el.value }; this._save(); break;
      case "name": { const v = el.value.trim(), names = { ...a.names }; if (v && v !== nameOf(this._h, d.id)) names[d.id] = v; else delete names[d.id]; a.names = names; this._save(); break; }
      case "hide": a.hide = (a.hide || []).includes(d.id) ? a.hide.filter((x) => x !== d.id) : [...(a.hide || []), d.id]; again(); break;
      case "blink": this._blink(d.id, el); break;
      case "title": case "greeting": a[act] = el.value.trim(); this._save(); break;
      case "price": { const n = parseFloat(el.value.replace(",", ".")); a.price = n > 0 ? n : undefined; this._save(); break; }
      case "pick": { const p = { ...a.pick }; if (el.value === "auto") delete p[d.v]; else p[d.v] = el.value; a.pick = p; again(); break; }
      case "tile": if (el.value) { a.tiles = [...picks(this._h, a).tiles, el.value]; again(); } break;
      case "untile": a.tiles = picks(this._h, a).tiles.filter((x) => x !== d.id); again(); break;
      case "up": { const l = [...picks(this._h, a).tiles], k = l.indexOf(d.id); [l[k - 1], l[k]] = [l[k], l[k - 1]]; a.tiles = l; again(); break; }
      case "autotiles": delete a.tiles; again(); break;
      case "ownmodes": a.modes = { ...a.modes, own: el.checked }; again(); break;
      case "modeon": a.modes = { ...a.modes, on: { ...a.modes?.on, [d.v]: el.checked } }; again(); break;
      case "acts": a.modes = { ...a.modes, acts: { ...a.modes?.acts, [d.m]: { ...a.modes?.acts?.[d.m], [d.p]: el.value } } }; again(); break;
      case "page": a.pages = { ...a.pages, [d.v]: el.checked }; again(); break;
      case "theme": a.theme = d.v; this._paintTheme(); again(); break;
      case "dark": a.dark = d.v; this._paintTheme(); again(); break;
      case "everyone": a.everyone = el.checked; this._save(); break;
      case "now": a.now = el.checked; again(); break;
      case "health": a.health = el.checked; again(); break;
      case "first": a.first = el.checked; this._save(); break;
      case "layout": a.layout = d.v; again(); break;
      case "icon": a.icon = d.v; again(); break;
      case "remake": a.remake = d.v; again(); break;
      case "make": this._make(); break;
      case "sidebar": await this._keep({ sidebar: el.checked }).catch(() => { el.checked = !el.checked; }); break;
      default:
    }
  }
  // Home Assistant keeps the person's own theme, the same way its theme menu does
  _paintTheme() { const a = this.a; this.dispatchEvent(new CustomEvent("settheme", { detail: { theme: a.theme || this._theme() || "Halcyon Modern", dark: a.dark === "dark" ? true : a.dark === "light" ? false : undefined }, bubbles: true, composed: true })); }
  async _blink(id, el) {
    if (this._blinking) return; this._blinking = true; el.disabled = true; const was = this._h.states[id]?.state, call = (on) => this._h.callService("light", on ? "turn_on" : "turn_off", {}, { entity_id: id }).catch(() => {});
    for (const on of [was !== "on", was === "on", was !== "on"]) { await call(on); await wait(900); } await call(was === "on"); this._blinking = false; el.disabled = false;
  }
  async _addRoom(name, ic) {
    this._roomErr = ""; if (!name) return false;
    if (Object.values(this._h.areas || {}).some((x) => x.name.toLowerCase() === name.toLowerCase())) { this._roomErr = say("wizard.rooms.exists"); this._draw(); return false; }
    try { const r = await this._ws("config/area_registry/create", { name, ...(ic ? { icon: ic } : {}) }); for (let i = 0; i < 20 && !this._h.areas?.[r.area_id]; i++) await wait(100); this._draw(); return true; }
    catch (e) { this._roomErr = say("wizard.problem", { error: errText(e) }); this._draw(); return false; }
  }
  // Rooms go on the device itself, where Home Assistant keeps them, so every page and voice assistant knows them. "The whole home"
  // is only an answer for the dashboard. A room the person left alone isn't touched
  async _saveRooms(el) {
    const h = this._h, a = this.a, own = { ...a.rooms }, bad = []; el.disabled = true; const jobs = [];
    for (const x of things(h, a)) {
      const now = areaOf(h, x.id), want = a.set?.[x.id] ?? (x.area ? undefined : this._guess(x) || undefined); if (want === undefined) continue;
      delete own[x.id]; if (want === "" || want === "-") { if (now) own[x.id] = ""; continue; }
      if (want === now || !h.areas?.[want]) continue; const e = h.entities?.[x.id], many = x.device && things(h, a).filter((y) => y.device === x.device).length > 1;
      if (!e) own[x.id] = want; else jobs.push((x.device && !many && !e.area_id ? this._ws("config/device_registry/update", { device_id: x.device, area_id: want }) : this._ws("config/entity_registry/update", { entity_id: x.id, area_id: want })).catch(() => { own[x.id] = want; bad.push(x.name); }));
    }
    a.rooms = own; await Promise.all(jobs); for (let i = 0; i < 20 && this._late(); i++) await wait(100); el.disabled = false; return true;
  }
  _late() { return Object.entries(this.a.set || {}).some(([id, v]) => v && v !== "-" && this._h.areas?.[v] && this._h.states[id] && areaOf(this._h, id, this.a) !== v); }

  // ---------- Making it
  async _check() { // did the person change the dashboard since the wizard made it?
    this._changed = false; const url = this._mine(); if (!url || !this.s.mark) return;
    const now = await this._ws("lovelace/config", { url_path: url, force: true }).catch(() => null); if (now && markOf(now) !== this.s.mark) { this._changed = true; this.a.remake ||= "fresh"; if (this.step === "finish" && !this._busy) this._draw(); } else delete this.a.remake;
  }
  async _make() {
    if (this._busy) return; const a = this.a, bad = []; this._fail = "";
    this._busy = ["rooms", "modes", "dashboard", "look", ...(a.first !== false ? ["first"] : [])].map((id) => ({ id, at: "" })); this._draw(true);
    const part = async (id, work) => { const x = this._busy.find((y) => y.id === id); x.at = "now"; this._draw(); try { await work(); x.at = "done"; } catch (e) { x.at = "bad"; this._draw(); throw e; } this._draw(); };
    const soft = (id, work) => part(id, work).catch((e) => { bad.push(`${say(`wizard.do.${id}`)}: ${errText(e)}`); });
    try {
      await soft("rooms", () => this._saveRooms({}));
      await soft("modes", async () => { if (await this._makeModes() === "plain") bad.push(say("wizard.done.modes_simple")); });
      await part("dashboard", () => this._makeDashboard());
      await soft("look", () => this._makeLook());
      if (a.first !== false) await soft("first", () => this._makeFirst());
      this._ending = { url: this._target, bad }; const { prefs: _prefs, ...built } = a; await this._remind(); await this._keep({ done: true, step: "start", built, known: knownNow(this._h), ...(this.s.sidebar == null ? { sidebar: false } : {}) }).catch(() => {}); this._done = this._ending;
    } catch (e) { this._fail = say("wizard.problem", { error: errText(e) }); }
    this._busy = null; this._draw(true);
  }
  // what was put off, in Home Assistant's own notifications
  async _remind() {
    const names = Object.values(this.a.later || {}), go = (service, data) => this._h.callService("persistent_notification", service, { notification_id: "halcyon-later", ...data }).catch(() => {});
    if (names.length) await go("create", { title: say("wizard.title"), message: `${say("wizard.later.note", { names: names.join(", ") })}\n\n[${say("wizard.later.go")}](/halcyon-setup#connect)` }); else await go("dismiss", {});
  }
  // A dropdown helper that holds the mode, and a script for each button. A script the person changed since is left as it is
  async _makeModes() {
    const h = this._h, a = this.a, on = modesOn(h, a); if (!on.length || (ownModes(h, a) && a.modes?.own !== false)) return "";
    const made = { ...(a.made || {}) }, options = MODES.map(([m]) => say(`wizard.mode.${m}`)), list = await this._ws("input_select/list"), old = list.find((x) => x.id === made.helperId);
    if (old) await this._ws("input_select/update", { input_select_id: old.id, name: old.name, icon: old.icon || HELPER.icon, options: [...new Set([...options, ...old.options])] });
    else { const before = new Set(Object.keys(this._h.states)), r = await this._ws("input_select/create", { ...HELPER, options }); made.helperId = r.id; made.helper = null;
      for (let i = 0; i < 50 && !made.helper; i++) { made.helper = Object.keys(this._h.states).find((id) => id.startsWith("input_select.") && !before.has(id)); if (!made.helper) await wait(100); } if (!made.helper) throw new Error(HELPER.name); }
    a.made = made; made.marks = { ...made.marks }; made.modes = { ...made.modes }; let plain = false;
    for (const m of on) {
      const id = `halcyon_mode_${m}`, want = { alias: say(`wizard.mode.${m}`), icon: MODES.find(([x]) => x === m)[1], mode: "single", max_exceeded: "silent", sequence: modeSteps(h, a, m, made.helper) };
      try {
        const now = !h.states[`script.${id}`] && !made.marks[m] ? null : await h.callApi("GET", `config/script/config/${id}`).catch((e) => { if (e?.status_code === 404) return null; throw e; });
        if (!now || (made.marks[m] && markOf(now) === made.marks[m])) { await h.callApi("POST", `config/script/config/${id}`, want); made.marks[m] = markOf(await h.callApi("GET", `config/script/config/${id}`)); }
        const find = () => Object.keys(this._h.entities || {}).find((e) => e === `script.${id}`) || (this._h.states[`script.${id}`] && `script.${id}`); for (let i = 0; i < 50 && !find(); i++) await wait(100);
        if (find()) made.modes[m] = find(); else { delete made.modes[m]; plain = true; }
      } catch { delete made.modes[m]; plain = true; }
    }
    made.scripts = Object.values(made.modes); return plain ? "plain" : "";
  }
  async _makeDashboard() {
    const a = this.a, title = a.title || say("wizard.page.home"), ic = a.icon || "mdi:home-variant", list = await this._ws("lovelace/dashboards/list"); let url = this._mine(), backup;
    const named = (u) => { const n = /^halcyon-home-(\d+)$/.exec(u)?.[1]; return n ? `${title} ${n}` : title; }; // a second one beside the first says so
    if (url && this._changed && a.remake !== "replace") url = null;
    if (url) { const now = await this._ws("lovelace/config", { url_path: url, force: true }).catch(() => null); if (now) backup = { url, config: now, at: new Date().toISOString() }; const x = list.find((y) => y.url_path === url); const own = named(url); if (x && (x.title !== own || (a.icon && x.icon !== ic))) await this._ws("lovelace/dashboards/update", { dashboard_id: x.id, title: own, icon: a.icon ? ic : x.icon }); }
    else { const taken = new Set([...list.map((x) => x.url_path), ...Object.keys(this._h.panels || {})]); url = "halcyon-home"; for (let i = 2; taken.has(url); i++) url = `halcyon-home-${i}`; await this._ws("lovelace/dashboards/create", { url_path: url, title: named(url), icon: ic, show_in_sidebar: true, require_admin: false }); }
    this._target = url; const config = build(this._h, a, { url, helper: a.made?.helper, modes: a.made?.modes, ready: (tag) => this._ready(tag) });
    if (backup) await this._keep({ backup }); // first the copy, then the change
    await this._ws("lovelace/config/save", { url_path: url, config }); const saved = await this._ws("lovelace/config", { url_path: url, force: true }); await this._keep({ dashboard: url, mark: markOf(saved) }); delete a.remake; this._changed = false;
  }
  async _makeLook() {
    const a = this.a, theme = a.theme || this._theme() || "Halcyon Modern"; if (!a.theme) { a.theme = theme; this._paintTheme(); }
    if (a.everyone !== false) for (const mode of ["light", "dark"]) await this._h.callService("frontend", "set_theme", { name: theme, mode });
  }
  async _makeFirst() {
    const url = this._target, now = (await this._ws("frontend/get_system_data", { key: "core" }).catch(() => null))?.value || {}; await this._ws("frontend/set_system_data", { key: "core", value: { ...now, default_panel: url } });
    const me = (await this._ws("frontend/get_user_data", { key: "core" }).catch(() => null))?.value; if (me?.default_panel && me.default_panel !== url) await this._ws("frontend/set_user_data", { key: "core", value: { ...me, default_panel: url } });
  }
  async _undo(el) {
    el.disabled = true; const b = this.s.backup;
    try { await this._ws("lovelace/config/save", { url_path: b.url, config: b.config }); const saved = await this._ws("lovelace/config", { url_path: b.url, force: true }); await this._keep({ backup: null, mark: markOf(saved) }); this._note = say("wizard.start.undone"); }
    catch (e) { this._note = say("wizard.problem", { error: errText(e) }); } this._draw();
  }
}
if (!customElements.get("halcyon-wizard")) customElements.define("halcyon-wizard", HalcyonWizard);
