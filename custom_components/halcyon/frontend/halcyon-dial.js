// The Climate card with dial: ring or ring-arc. A ring of ticks, or an arc, with a handle at the set temperature, the room's temperature as a dot that fits in it, and both
// numbers in the middle. halcyon-cards.js loads this for the first such card and hands it what it shares with the other two dials.
const num = (v, d = NaN) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
let words = null;

// Ticks, or one arc, lit up to the target with a handle there. The room's temperature is a dot as large as the white of the handle, which it fills when the
// two are the same; its number is in the middle
const ring = (from, to, knobs, room, off, arc) => {
  const N = 54, at = (t, r) => { const g = (135 + 270 * t) * Math.PI / 180; return [120 + r * Math.cos(g), 120 + r * Math.sin(g)].map((v) => v.toFixed(1)); };
  const same = knobs.find((k) => Math.abs(k - room) < 0.012), dot = same ?? room; // as good as the same: it sits in the middle of the handle
  const lit = (t) => !off && t >= from - 1e-6 && t <= to + 1e-6, edge = knobs.some((k) => Math.abs(k - dot) < 0.048) || (arc && lit(dot)); // a hairline round the dot, only where it lies on its own colour
  const line = (t) => { const [x1, y1] = at(t, 98), [x2, y2] = at(t, 112); return `<line class="${lit(t) ? "lit" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
  const path = (a, b, cls) => (b - a < 0.002 ? "" : `<path class="${cls}" d="M${at(a, 105)}A105 105 0 ${b - a > 2 / 3 ? 1 : 0} 1 ${at(b, 105)}"/>`);
  const face = arc ? path(0, 1, "track") + (off ? "" : path(from, to, "val")) : Array.from({ length: N }, (_, i) => i / (N - 1)).filter((t) => !(Math.abs(t - dot) < 0.022)).map(line).join("");
  const spot = (t, cls, r) => { const [x, y] = at(t, 105); return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`; };
  return `<svg viewBox="0 0 240 208" aria-hidden="true"><circle class="face" cx="120" cy="120" r="86"/>${face}${knobs.filter(Number.isFinite).map((t) => spot(t, "knob", 10.5)).join("")}${Number.isFinite(dot) ? spot(dot, `now${same !== undefined ? " in" : edge ? " edge" : ""}`, 8) : ""}</svg>`;
};

// What was picked shows at once and stays until the device says the same, or for 5 seconds after it was sent. It was picked for one mode, with one temperature
// or a range: in another it is forgotten, also when it was still to be sent
const kind = (s) => `${s.state} ${s.attributes.temperature == null}`;
export function at(card, s) {
  const a = s.attributes; if (card._mode === s.state) card._mode = null;
  if (card._want && card._for !== kind(s)) { card._want = null; clearTimeout(card._sendT); card._sendT = 0; }
  const w = card._want; if (!w) return a;
  if (!card._sendT && !card._up && Object.entries(w).every(([k, v]) => Math.abs(num(a[k]) - v) < 0.05)) { card._want = null; return a; }
  return { ...a, ...w };
}
function keep(card) { clearTimeout(card._wantT); card._wantT = setTimeout(() => { if (card._sendT || card._up) return; card._want = card._mode = null; card._redraw(); }, 5000); }
// sent a moment after the last tap, so four quick taps are one call
function send(card, now) {
  if (!card._sendT && !now) return; clearTimeout(card._sendT); card._sendT = 0; if (!card._want) return; keep(card);
  card._call("climate.set_temperature", { entity_id: card._c.entity, ...card._want })?.then?.(null, () => { card._want = null; card._redraw(); });
}
export function act(card, name, el) {
  const s = card._s(card._c.entity); if (!s) return;
  const a = at(card, s), step = num(a.target_temp_step, card._h.config.unit_system.temperature === "°F" ? 1 : 0.5), d = name === "up" ? step : name === "down" ? -step : 0;
  if (name === "mode") { send(card); card._mode = el.dataset.mode; keep(card); card._redraw(); return card._call("climate.set_hvac_mode", { entity_id: card._c.entity, hvac_mode: card._mode })?.then?.(null, () => { card._mode = null; card._redraw(); }); }
  if (!d) return;
  const lo = num(a.min_temp, -Infinity), hi = num(a.max_temp, Infinity), keys = a.temperature != null ? ["temperature"] : a.target_temp_low != null ? ["target_temp_low", "target_temp_high"] : [];
  const next = keys.map((k) => +Math.min(hi, Math.max(lo, num(a[k]) + d)).toFixed(2)); if (!keys.length || (keys[1] ? next.some((v, i) => v !== +(num(a[keys[i]]) + d).toFixed(2)) : next[0] === num(a.temperature))) return;
  card._for = kind(s); card._want = Object.fromEntries(keys.map((k, i) => [k, next[i]])); clearTimeout(card._sendT); card._sendT = setTimeout(() => send(card), 600); card._redraw();
}

export function html(card, s, W = words) {
  words = W; const { esc, say, word2, has, fmt, icons: MI } = W;
  const a = at(card, s), lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), mode = s.state, off = mode === "off";
  const dual = a.temperature == null && a.target_temp_low != null;
  const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN, cur = num(a.current_temperature);
  const act = a.hvac_action || mode, tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : off ? "off" : "idle";
  const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  const area = (() => { const e = card._h.entities?.[card._c.entity], dv = card._h.devices?.[e?.device_id], id = e?.area_id || dv?.area_id; return card._h.areas?.[id]?.name || ""; })();
  // humidity: a sensor shown next to the room; area: your own words for the room
  const hs = card._s(card._c.humidity), hum = hs && Number.isFinite(num(hs.state)) ? `${Math.round(num(hs.state))}%` : "";
  const order = ["heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
  const list = [...order.filter((m) => (a.hvac_modes || []).includes(m)).slice(0, 3), ...((a.hvac_modes || []).includes("off") ? ["off"] : [])];
  const f1 = (x) => fmt(x, Number.isInteger(x) ? 0 : 1);
  const set = !Number.isFinite(target) ? "" : dual ? say("climate.set_to", { t: `${f1(target)}–${f1(target2)}` }) : say("climate.set_to", { t: f1(target) });
  // four rows is as low as the card gets: then the buttons are beside the ring. Only a size someone has set can be that low, the default is five
  const low = (card._c.grid_options?.rows ?? card._c.layout_options?.grid_rows) <= 4;
  return `<div class="tw"><div class="tk ${tone}${off ? " is-off" : ""}${low ? " low" : ""}">
    <button class="hd" data-act="more" data-e="${esc(card._c.entity)}"><b class="disp">${esc(card._name(card._c.entity, card._c.name))}</b><span class="muted">${esc([card._c.area ?? area, hum].filter(Boolean).join(" · "))}</span></button>
    <div class="td"><div class="rg"><div class="rd"${off || !Number.isFinite(target) ? "" : ` role="slider" tabindex="0" aria-label="${esc(card._name(card._c.entity, card._c.name))}" aria-valuemin="${lo}" aria-valuemax="${hi}" aria-valuenow="${target}" aria-valuetext="${esc(set)}"`}>${ring(dual ? f(target) : 0, dual ? f(target2) : f(target), off ? [] : [f(target), f(target2)], f(cur), off, card._c.dial === "ring-arc")}</div>
      <div class="tt">${off || !Number.isFinite(target)
        ? `<small>${off ? `${esc(say("off"))} · ` : ""}${say("inside")}</small><b class="disp">${fmt(cur, 1)}°</b>`
        : `<small>${esc(has(`hvac_to.${a.hvac_action}`) ? say(`hvac_to.${a.hvac_action}`) : say("climate.set"))}</small><b class="disp${dual ? " two" : ""}">${f1(target)}${dual ? `–${f1(target2)}` : ""}°</b>${Number.isFinite(cur) ? `<i class="rm"><span>${say("inside")} </span>${fmt(cur, 1)}°</i>` : ""}`}</div></div>
      ${off ? "" : `<div class="pm2"><button data-act="down" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button><button data-act="up" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>`}</div>
    <div class="hv n${list.some((m) => word2("mode", m).length > 8) ? 4 : list.length}" style="--n:${list.length || 1}">${list.map((m) => `<button class="m-${esc(m)} ${m === (card._mode || mode) ? "on" : ""}" aria-pressed="${m === (card._mode || mode)}" data-act="mode" data-mode="${esc(m)}" title="${esc(word2("mode", m))}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon><span>${esc(word2("mode", m))}</span></button>`).join("")}</div></div></div>`;
}

/** Sets the ring by hand: el is the ring (.rd) of a card that has just been drawn. While it is held the card isn't drawn again (card._up). A finger has to rest
    on it for a moment, or just tap it, so the page can be scrolled over it */
export function wire(card, el) {
  if (el.__wired) return; el.__wired = true;
  let key = "", part = 0, by = 0, wait = 0, from = null;
  const s = () => card._s(card._c.entity), where = (ev) => { const b = el.getBoundingClientRect(), k = 240 / b.width, x = (ev.clientX - b.left) * k - 120, y = (ev.clientY - b.top) * k - 120; return { r: Math.hypot(x, y), t: ((Math.atan2(y, x) * 180 / Math.PI + 225) % 360) / 270 }; };
  const now = () => { const a = at(card, s()), lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), dual = a.temperature == null; return { a, lo, hi, dual, keys: dual ? ["target_temp_low", "target_temp_high"] : ["temperature"], part: (k) => (num(a[k]) - lo) / (hi - lo) }; };
  // the handle nearest to the pointer, and whether the pointer is on it
  const near = (ev) => { const { t } = where(ev), n = now(), k = n.keys.reduce((x, y) => (Math.abs(n.part(y) - t) < Math.abs(n.part(x) - t) ? y : x)); return { k, by: n.part(k) - t, on: Math.abs(n.part(k) - t) < 0.03 }; };
  const on = (ev) => { const { r, t } = where(ev); return r > 84 && r < 134 && (t <= 1.02 || near(ev).on); };
  const set = (ev) => {
    const { a, lo, hi, dual, keys } = now(), step = num(a.target_temp_step, card._h.config.unit_system.temperature === "°F" ? 1 : 0.5); let t = where(ev).t; if (!keys.includes(key)) key = "";
    if (t > 1) t = t > 1.167 ? 0 : 1; if (key && Math.abs(t - part) > 0.5) return; // it doesn't jump over the opening
    if (!key) { const n = near(ev); key = n.k; by = n.on ? n.by : 0; } // taken by its handle it moves by as much as the pointer does; elsewhere the handle comes to the pointer
    part = t; const v = lo + Math.min(1, Math.max(0, t + by)) * (hi - lo);
    let x = Math.min(hi, Math.max(lo, +(lo + Math.round((v - lo) / step) * step).toFixed(2)));
    if (dual) x = key === keys[0] ? Math.min(x, num(a[keys[1]]) - step) : Math.max(x, num(a[keys[0]]) + step);
    card._for = kind(s()); card._want = { ...Object.fromEntries(keys.map((k) => [k, num(a[k])])), [key]: x };
    const t2 = document.createElement("template"); t2.innerHTML = html(card, s()); el.innerHTML = t2.content.querySelector(".rd").innerHTML; el.closest(".rg").querySelector(".tt").replaceWith(t2.content.querySelector(".tt"));
  };
  // turned off, offline or without a temperature to set, since the ring was taken: there is nothing left to hold
  const gone = () => { const x = s(), a = x?.attributes; return !a || x.state === "off" || (a.temperature == null && a.target_temp_low == null); };
  const start = (ev) => { if (gone()) return end(); clearTimeout(card._sendT); card._sendT = 0; card._up = el; key = ""; el.classList.add("go"); set(ev); };
  // only the finger that took the ring counts, whatever the others on the screen do
  const other = (ev) => from && ev.pointerId !== from.pointerId;
  const move = (ev) => { if (other(ev)) return; if (gone()) return end(); if (card._up) set(ev); else if (from && Math.hypot(ev.clientX - from.clientX, ev.clientY - from.clientY) > 8) stop(); };
  const stop = () => { clearTimeout(wait); from = null; for (const [t, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", off]]) window.removeEventListener(t, f, true); };
  const end = () => { stop(); if (!card._up) return; card._up = null; card._want = null; card._redraw(); };
  const off = (ev) => { if (!other(ev)) end(); };
  const up = (ev) => { if (other(ev)) return; if (gone() || (card._up && card._for !== kind(s()))) return end(); const tap = from; stop(); if (!card._up) { if (!tap) return; start(tap); } card._up = null; el.classList.remove("go"); send(card, true); card._redraw(); };
  el.addEventListener("pointerdown", (ev) => {
    if (ev.button || from || !on(ev) || card.hasAttribute("hx-pick")) return; from = ev;
    for (const [t, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", off]]) window.addEventListener(t, f, true);
    if (ev.pointerType === "touch" && !near(ev).on) wait = setTimeout(() => start(ev), 200); else start(ev);
  });
  el.addEventListener("pointermove", (ev) => el.classList.toggle("on", on(ev)));
  el.addEventListener("touchmove", (ev) => { if (card._up) ev.preventDefault(); }, { passive: false });
  el.addEventListener("contextmenu", (ev) => { if (from) ev.preventDefault(); });
  el.addEventListener("keydown", (ev) => { const name = { ArrowUp: "up", ArrowRight: "up", ArrowDown: "down", ArrowLeft: "down" }[ev.key]; if (name && !card.hasAttribute("hx-pick")) { ev.preventDefault(); act(card, name, el); } });
}

// The ring of ticks. Its middle is only for the temperature it is set to; minus and plus are under its two ends, outside it. --w is how wide the
// ring can be so they fit there: as wide as the card, or as high as .td with a little less on a card too narrow for the buttons beside it
const HIDE = "position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden; white-space:nowrap;";
// a mode that shows only its icon is as round as minus and plus
const ROUND = "width:min(44px, 100%); height:auto; aspect-ratio:1; padding:0; justify-self:center; align-self:center; border-radius:var(--halcyon-circle, 50%);";
export const css = `
  .tw { height:100%; container:climate / inline-size; }
  /* the room is beside the name where all of it fits; where it doesn't, it wraps to a second line, which is cut off */
  .hd { flex-wrap:wrap; height:1.5em; line-height:1.5; font-size:19px; overflow:hidden; } .hd b { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .hd span { max-width:100%; box-sizing:border-box; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .hd, .hv { flex:none; }
  .td { flex:0 1 auto; margin-top:auto; container-type:size; place-items:start center; height:min((100cqw - 44px * var(--halcyon-pad, 1)) * .72 + 58px, 330px); }
  .is-off .td { height:min((100cqw - 44px * var(--halcyon-pad, 1)) * .817, 294px); }
  .rg, .pm2 { --w:min(90cqw, 318px, 115.4cqh, max(115.4cqh - clamp(0px, (260px - 100cqw) * .6, 46px), 63cqw)); } .is-off .rg { --w:min(100cqw, 318px, 115.4cqh); }
  .rg { position:relative; width:var(--w); aspect-ratio:240/208; } .td svg { max-height:none; display:block; pointer-events:none; }
  .rd { height:100%; border-radius:50% 50% 30% 30%; outline-offset:-2px; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; } .rd.on { cursor:grab; } .rd.go { cursor:grabbing; }
  .td .now { fill:var(--tone); } .now.edge { stroke:#fff; stroke-width:2; paint-order:stroke; } .rg .track, .rg .val { stroke-width:12; } .now.in { r:9px; } .rd:is(.on, .go) .now.in { r:11px; } .is-off .now { fill:var(--halcyon-muted, var(--secondary-text-color)); }
  .td .knob { filter:drop-shadow(0 1px 4px rgba(0,0,0,.3)); } .rd:is(.on, .go) .knob { r:12.5px; }
  .rg .tt { container-type:size; inset:16.3% 14.2% 1%; }
  .tt small { font-size:min(12px, 9.4cqw); letter-spacing:.08em; white-space:nowrap; } .tt b { font-size:min(60px, 31cqw); white-space:nowrap; } .tt b.two { font-size:min(40px, 18cqw); }
  .tt .rm { display:flex; align-items:center; gap:.4em; font-style:normal; font-size:clamp(11px, 9.6cqw, 16px); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:1.3; white-space:nowrap; color:var(--halcyon-text, var(--primary-text-color)); }
  .rm::before { content:""; width:.55em; height:.55em; border-radius:50%; background:var(--tone); } .tt .rm span { font:inherit; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:inherit; }
  @container (max-width: 66px) { .tt small { ${HIDE} } }
  @container (max-width: 118px) { .tt .rm span { ${HIDE} } }
  .pm2 { position:absolute; bottom:0; left:50%; translate:-50%; width:min(100cqw, var(--w) * .9333 + 104px); justify-content:space-between; pointer-events:none; } .pm2 button { pointer-events:auto; }
  @container (max-width: 112px) { .hv.n2 button span { ${HIDE} } .hv.n2 button ha-icon { display:block; } .hv.n2 button { ${ROUND} } }
  @container (max-width: 172px) { .hv.n3 button span { ${HIDE} } .hv.n3 button ha-icon { display:block; } .hv.n3 button { ${ROUND} } }
  @container (max-width: 236px) { .hv.n4 button span { ${HIDE} } .hv.n4 button ha-icon { display:block; } .hv.n4 button { ${ROUND} } }
  /* on a phone's half of the page the ring goes a little into the card's padding, with the buttons under it */
  @container climate (max-width: 200px) {
    .td { grid-template-columns:100%; height:min((100cqw - 44px * var(--halcyon-pad, 1)) * .97 + 47px, 330px); } .is-off .td { height:calc((100cqw - 44px * var(--halcyon-pad, 1)) * .97 + 2px); }
    .rg { --w:min(112cqw, max(115.4cqh - 53px, 63cqw)); } .is-off .rg { --w:min(112cqw, 115.4cqh); }
  }
  @container climate (min-width: 340px) {
    .tk.low { display:grid; grid-template:auto 1fr auto / minmax(0, 1.35fr) minmax(0, 1fr); gap:8px 20px; }
    .low .td { grid-area:1 / 1 / 4 / 3; height:100%; margin:0; place-items:center start; } .low .rg, .low.is-off .rg { --w:min(54cqw, 115.4cqh); }
    .low .hd { grid-area:1 / 2; z-index:1; flex-direction:column; flex-wrap:nowrap; height:auto; gap:2px; align-items:flex-start; } .low .hd span { max-width:100%; } .low .hv { grid-area:3 / 2; z-index:1; }
    .low .pm2 { width:auto; translate:none; left:58%; right:0; bottom:calc(50% - 22px); justify-content:center; gap:20px; }
  }
`;
