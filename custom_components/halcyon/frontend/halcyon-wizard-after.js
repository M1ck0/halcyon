// After the setup wizard: a few tips the first time a person opens the dashboard it made, and a note when a device was connected
// since. halcyon-theme-menu.js loads this file, only on a dashboard the wizard made. What it knows about devices, and its words,
// are in halcyon-wizard-build.js, which is loaded only when there is something to show.
const here = new URL(import.meta.url);
let W; const words = async (h) => { W ||= await import(new URL(`halcyon-wizard-build.js${here.search}`, here).href); const lang = h.locale?.language || "en", own = await h.callWS({ type: "halcyon/texts", language: lang }).catch(() => null);
  if (own?.texts) W.setWords(Object.fromEntries(Object.entries(own.texts).filter(([k, v]) => k.startsWith("wizard.") && typeof v === "string")), lang); return W; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (key, v) => esc(W.say(key, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const page = () => location.pathname.split("/")[1];
const LATER = "halcyon-new-later"; // until when this browser doesn't ask about new devices
// This browser's storage, when it has one that works. Storage that is blocked, missing or full (a private window, a kiosk app,
// a full disk) must never stop Halcyon: reading gives nothing, and what can't be written is skipped
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked or full */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* blocked */ } },
};

const STYLE = /* css */ `
:host { --a:var(--halcyon-accent, var(--primary-color)); --on:var(--halcyon-on, var(--a)); --on-ink:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); --s:var(--halcyon-surface, var(--card-background-color)); --s2:var(--halcyon-surface-2, var(--secondary-background-color));
  --tx:var(--halcyon-text, var(--primary-text-color)); --mu:var(--halcyon-muted, var(--secondary-text-color)); --li:var(--halcyon-line, var(--divider-color)); --ro:var(--halcyon-round, 1); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); font-size:16px; line-height:1.45; color:var(--tx); }
* { box-sizing:border-box; } h2, p { margin:0; } h2 { font-size:18px; line-height:1.3; overflow-wrap:anywhere; } button, select { font:inherit; color:inherit; } button { cursor:pointer; } .mu { color:var(--mu); font-size:14px; }
.box { background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color))); color:var(--tx); border:1px solid var(--li); border-radius:calc(22px * var(--ro)); padding:18px; box-shadow:0 18px 50px rgba(0,0,0,.35); display:grid; gap:12px; }
.btn { min-height:44px; padding:0 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--ro)); border:1px solid var(--li); background:var(--s2); font-weight:600; text-decoration:none; color:inherit; display:inline-flex; align-items:center; } .btn.go { background:var(--on); color:var(--on-ink); border-color:transparent; } .btn.flat { background:none; border-color:transparent; } .btn:disabled { opacity:.5; }
.end { display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end; } :is(button, select, a):focus-visible { outline:3px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
dialog { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; background:none; color:inherit; overflow:hidden; } dialog::backdrop { background:none; }
.ring { position:absolute; border-radius:calc(20px * var(--ro)); box-shadow:0 0 0 3px var(--a), 0 0 0 200vmax rgba(0,0,0,.6); pointer-events:none; } dialog .box { position:absolute; width:min(340px, calc(100vw - 24px)); }
.note { position:fixed; z-index:6; right:20px; bottom:calc(20px + env(safe-area-inset-bottom)); width:min(380px, calc(100vw - 24px)); } .top { display:flex; gap:12px; align-items:flex-start; } .top > div { flex:1; min-width:0; } ha-icon { --mdc-icon-size:24px; display:inline-flex; flex:none; }
.x { width:44px; height:44px; margin:-10px -10px 0 0; border:0; background:none; display:grid; place-items:center; border-radius:calc(14px * var(--ro)); } .x:hover { background:var(--s2); }
select { width:100%; min-height:48px; padding:10px 14px; border:1px solid color-mix(in srgb, var(--tx) 45%, transparent); border-radius:calc(14px * var(--ro)); background:var(--s); color:var(--tx); font-size:16px; appearance:none; padding-right:38px; text-overflow:ellipsis; background-image:linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%); background-position:calc(100% - 20px) 52%, calc(100% - 14px) 52%; background-size:6px 6px; background-repeat:no-repeat; } select option { color:#111; background:#fff; }
@media (max-width:767px) { .note { right:12px; bottom:calc(96px + env(safe-area-inset-bottom)); } }
`;
const layer = (html) => { const el = document.createElement("div"); el.className = "halcyon-after"; el.attachShadow({ mode: "open" }).innerHTML = `<style>${STYLE}</style>${html}`; document.body.append(el); return el; };

// ---------- The tips. Each points at something on the page, and one that isn't there is left out
const all = (root, name, out = []) => { for (const el of root.querySelectorAll("*")) { if (el.matches(name)) out.push(el); if (el.shadowRoot) all(el.shadowRoot, name, out); } return out; };
const seen = (el) => { const r = el?.getBoundingClientRect(); return r && r.width > 20 && r.height > 20 && el.checkVisibility?.() !== false; };
const spots = (root, admin) => {
  const one = (name, inner) => { const el = all(root.shadowRoot, name).find(seen); return (inner && [...(el?.shadowRoot?.querySelectorAll(inner) || [])].find(seen)) || el; };
  return [["devices", one("halcyon-devices-card")], ["modes", one("halcyon-modes-card")], ["pages", document.querySelector("#halcyon-nav.show") || one("ha-tab-group, sl-tab-group, ha-tabs, paper-tabs")], [admin ? "look_setup" : "look", one("halcyon-theme-menu", "button.open")]].filter(([, el]) => el);
};
async function tips(root, h) {
  let list = []; for (let i = 0; i < 12; i++) { await wait(500); if (!root.isConnected) return false; list = spots(root, h.user?.is_admin); if (list.some(([k]) => k === "devices") && list.length > 1) break; }
  if (!list.length || document.querySelector("dialog[open]")) return false; await words(h); await wait(600);
  const el = layer(`<dialog aria-labelledby="h"><div class="ring"></div><div class="box"><div role="status"><p class="mu"></p><h2 id="h"></h2><p class="say"></p></div><div class="end"><button class="btn flat skip">${t("wizard.tour.skip")}</button><button class="btn go next"></button></div></div></dialog>`);
  const q = (s) => el.shadowRoot.querySelector(s), box = q("dialog"), back = document.activeElement; let n = 0;
  const place = () => { const r = list[n][1].getBoundingClientRect(), b = q(".box"), top = Math.max(6, r.top - 6), low = Math.min(innerHeight - 6, r.bottom + 6), left = Math.max(6, r.left - 6), w = Math.min(innerWidth - 6, r.right + 6) - left;
    Object.assign(q(".ring").style, { top: `${top}px`, left: `${left}px`, width: `${w}px`, height: `${Math.max(0, low - top)}px` });
    const bh = b.offsetHeight, bw = b.offsetWidth, y = low + 14 + bh < innerHeight ? low + 14 : top - 14 - bh > 0 ? top - 14 - bh : innerHeight - bh - 16; // under it, above it, or over its lower part
    Object.assign(b.style, { top: `${y}px`, left: `${Math.min(Math.max(12, left), innerWidth - bw - 12)}px` }); };
  const show = () => { const [k, at] = list[n], last = n === list.length - 1, r = at.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 40) at.scrollIntoView({ block: r.height > innerHeight * 0.6 ? "start" : "center" });
    q(".mu").textContent = W.say("wizard.tour.count", { n: n + 1, all: list.length }); q("h2").textContent = W.say(`wizard.tour.${k.split("_")[0]}`); q(".say").textContent = W.say(k.includes("_") ? `wizard.tour.${k}` : `wizard.tour.${k}_text`);
    q(".next").textContent = W.say(last ? "wizard.tour.end" : "wizard.tour.next"); q(".skip").hidden = last; q(".skip").style.display = last ? "none" : ""; place(); q(".next").focus(); };
  return new Promise((done) => {
    const watch = setInterval(() => { if (!root.isConnected || !list[n][1].isConnected) box.close(); else place(); }, 300);
    box.addEventListener("close", () => { clearInterval(watch); removeEventListener("resize", place); el.remove(); back?.focus?.({ preventScroll: true }); h.callWS({ type: "frontend/set_user_data", key: "halcyon_tips", value: { seen: true } }).catch(() => {}); done(true); });
    q(".skip").onclick = () => box.close(); q(".next").onclick = () => { if (++n < list.length) show(); else box.close(); };
    addEventListener("resize", place); box.showModal(); show();
  });
}

// ---------- A device that is new since the dashboard was made: which room, and it is on the dashboard. For administrators
let note;
const drop = () => { note?.remove(); note = null; };
async function news(root) {
  const h = root.hass; drop(); if (Number(store.get(LATER)) > Date.now()) return;
  const s = await h.callWS({ type: "halcyon/wizard/get", keys: ["dashboard", "built", "known"] }).catch(() => null); if (!s?.known || s.dashboard !== page()) return;
  const old = new Set(s.known); if (Object.keys(h.devices).every((d) => old.has(d)) && Object.keys(h.states).every((id) => old.has(id) || h.entities[id]?.device_id || /^(sensor|binary_sensor|person|zone|sun|script|scene|automation|input_\w+)\./.test(id))) return; // nothing new: the usual case
  await words(h); const list = W.newThings(h, s.built, s.known); if (!list.length || !root.isConnected || note) return;
  const later = () => { store.set(LATER, Date.now() + 864e5); drop(); }, put = (html) => { drop(); note = layer(`<section class="box note" aria-label="${t("wizard.title")}">${html}</section>`); note.shadowRoot.querySelector(".x")?.addEventListener("click", later); return (q) => note.shadowRoot.querySelector(q); };
  const x = `<button class="x" aria-label="${t("wizard.new.later")}" title="${t("wizard.new.later")}"><ha-icon icon="mdi:close"></ha-icon></button>`;
  if (list.length > 4) { put(`<div class="top"><ha-icon icon="mdi:creation-outline"></ha-icon><div><h2>${t("wizard.new.many", { n: list.length })}</h2><p>${t("wizard.new.many_text")}</p></div>${x}</div><div class="end"><a class="btn go" href="/halcyon-setup#rooms">${t("wizard.new.many_go")}</a></div>`); return; }
  const it = list[0], nm = { name: it.name }, areas = Object.values(h.areas).sort((p, q) => p.name.localeCompare(q.name)), at = it.area || W.guessRoom(h, it.name);
  const q = put(`<div class="top"><ha-icon icon="${esc(it.icon)}"></ha-icon><div><h2>${t("wizard.new.title", nm)}</h2><label for="r">${t("wizard.new.text")}</label></div>${x}</div>
    <select id="r"><option value="">${t("wizard.rooms.whole")}</option>${areas.map((p) => `<option value="${esc(p.area_id)}" ${p.area_id === at ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select><div class="end"><button class="btn flat off">${t("wizard.new.off")}</button><button class="btn go add">${t("wizard.new.add")}</button></div>`);
  const act = async (on) => {
    const room = q("#r").value; for (const b of note.shadowRoot.querySelectorAll("button, select")) b.disabled = true; let text;
    try {
      if (on && room && room !== it.area) await (it.device && !h.entities[it.id]?.area_id ? h.callWS({ type: "config/device_registry/update", device_id: it.device, area_id: room }) : h.entities[it.id] ? h.callWS({ type: "config/entity_registry/update", entity_id: it.id, area_id: room }) : null);
      const got = await h.callWS({ type: "halcyon/wizard/get", keys: ["answers", "built", "known", "mark"] }), now = await h.callWS({ type: "lovelace/config", url_path: s.dashboard, force: true });
      const rooms = { ...got.built?.rooms, ...(on && it.area && !room ? { [it.id]: "" } : on && room && !h.entities[it.id] ? { [it.id]: room } : {}) }, made = on ? W.addThing(h, now, it.id, { rooms: { ...rooms, ...(room ? { [it.id]: room } : {}) } }) : { config: W.hideThing(now, it.id) };
      if (W.markOf(made.config) !== W.markOf(now)) await root.lovelace.saveConfig(made.config);
      const saved = W.markOf(await h.callWS({ type: "lovelace/config", url_path: s.dashboard, force: true })), keep = (a) => ({ ...a, rooms, ...(on ? {} : { hide: [...new Set([...(a?.hide || []), it.id])] }) });
      // one the person changed by hand stays marked as theirs
      await h.callWS({ type: "halcyon/wizard/save", state: { known: [...new Set([...(got.known || []), it.key])], built: keep(got.built), answers: keep(got.answers), ...(W.markOf(now) === got.mark ? { mark: saved } : {}) } });
      text = on ? W.say(made.where === "room" ? "wizard.new.in_room" : made.where === "page" ? "wizard.new.on_page" : "wizard.new.saved", { ...nm, room: made.room, page: made.page && W.say(`wizard.page.${made.page}`) }) : W.say("wizard.new.hidden", nm);
    } catch (e) { text = W.say("wizard.problem", { error: e?.message || e?.code || "?" }); store.set(LATER, Date.now() + 36e5); }
    put(`<div role="status">${esc(text)}</div>`); await wait(5000); drop(); if (root.isConnected) news(root);
  };
  q(".add").onclick = () => act(true); q(".off").onclick = () => act(false);
}

// Called after each draw of the dashboard's header: does its work once, and again when Home Assistant's devices changed
let busy = false, was = [];
export async function visit(root) {
  const h = root.hass; if (busy || !h?.user || "halcyonKiosk" in document.documentElement.dataset) return;
  if (was[0] === h.devices && was[1] === h.entities && was[2] === page() && was[3] === root) return;
  busy = true; const first = was[3] !== root; was = [h.devices, h.entities, page(), root];
  try {
    if (first) { const d = await h.callWS({ type: "frontend/get_user_data", key: "halcyon_tips" }); if (!d?.value?.seen) await tips(root, h); }
    if (h.user.is_admin && root.isConnected && !store.get("halcyon-simple") && !store.get("halcyon-simple-account")) await news(root);
  } finally { busy = false; }
}
// away from the dashboard, its note goes too
window.addEventListener("location-changed", () => { if (note && !was[3]?.isConnected) drop(); else if (note && page() !== was[2]) drop(); });
