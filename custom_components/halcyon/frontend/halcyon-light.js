// The Light card's slider, its layouts for a card one, two or three rows high, and its controls: a switch between brightness, colour
// and colour temperature, and the light's effects. What a light can't do isn't drawn. halcyon-cards.js loads this file for the first Light card.
const { esc, num } = window.__halcyonShared;
const HUES = ["hs", "rgb", "rgbw", "rgbww", "xy"];

const icon = (m) => `<ha-icon icon="mdi:${{ bright: "brightness-6", hue: "palette-outline", temp: "sun-thermometer-outline" }[m]}"></ha-icon>`;

/** tabs: what the slider sets. bar: the slider for a colour or a temperature (none: the card's own, for brightness). fx: the effects.
    pick: the one button of a card with no room for more. It shows what the slider sets, and a tap goes on to the next */
export function html(card, s, [bright, colour, temp, effect, plain], switches) {
  const a = s.attributes, modes = a.supported_color_modes || [], can = ["bright"], all = card._c.controls && !(card._rows() < 2); // one row has no room for more than one button
  if (modes.some((m) => HUES.includes(m))) can.push("hue");
  if (modes.includes("color_temp")) can.push("temp");
  const at = can.includes(card._lm) ? card._lm : "bright", words = { bright, hue: colour, temp };
  const next = can[(can.indexOf(at) + 1) % can.length], short = { ...words, bright: plain };
  const pick = all && !(card._rows() <= 3) || can.length < 2 ? "" : `<button class="pick${at === "bright" ? "" : " on"}" data-act="lmode" data-m="${next}" aria-label="${esc(switches(short[at], short[next]))}">${icon(at)}</button>`;
  const tabs = !all || can.length < 2 ? "" : `<div class="lt" role="group">${can.map((m) => `<button data-act="lmode" data-m="${m}" class="${m === at ? "on" : ""}" aria-pressed="${m === at}" aria-label="${esc(words[m])}">${icon(m)}</button>`).join("")}</div>`;
  let bar = "";
  if (at !== "bright") {
    const hue = at === "hue", lo = hue ? 0 : num(a.min_color_temp_kelvin, 2000), hi = hue ? 360 : num(a.max_color_temp_kelvin, 6500);
    // a light that shows a colour has no temperature, and one that is off has neither: the slider has no handle then
    const says = hue ? (a.color_mode === "color_temp" ? NaN : num(a.hs_color?.[0])) : num(a.color_temp_kelvin), v = wanted(card, at, says), none = !Number.isFinite(v);
    bar = `<div class="ls ${at}${none ? " none" : ""}"><i></i><input type="range" data-l="${at}" min="${lo}" max="${hi}" step="${hue ? 1 : 50}" value="${none ? (lo + hi) / 2 : v}" aria-label="${esc(words[at])}" aria-valuetext="${none ? "–" : `${Math.round(v)}${hue ? "°" : " K"}`}"></div>`;
  }
  const list = (all && Array.isArray(a.effect_list) ? a.effect_list : []).filter((x) => typeof x === "string"), now = list.includes(a.effect) ? a.effect : "";
  const say = (x) => { try { return card._h.formatEntityAttributeValue(s, "effect", x) || x; } catch { return x; } };
  const fx = list.length ? `<label class="fx${now && now !== "off" ? " on" : ""}"><ha-icon icon="mdi:${now && now !== "off" ? "creation" : "creation-outline"}"></ha-icon><span><small class="muted">${esc(effect)}</small><b>${now ? esc(say(now)) : "–"}</b></span>
    <select data-l="fx" aria-label="${esc(effect)}">${now ? "" : `<option value="" selected disabled>–</option>`}${list.map((x) => `<option value="${esc(x)}"${x === now ? " selected" : ""}>${esc(say(x))}</option>`).join("")}</select></label>` : "";
  return { tabs, bar, fx, pick };
}

export function act(card, name, el) { if (name === "lmode") { card._lm = el.dataset.m; card._up = null; card._redraw(); } }

/** A slider was let go, or an effect picked. The arrow keys change a slider many times: the light follows once they stop */
export function change(card, el) {
  const kind = el.dataset.l, s = card._s(card._c.entity); if (!kind || !s) return;
  const send = (data) => card._call("light.turn_on", { entity_id: card._c.entity, ...data });
  if (kind === "fx") return send({ effect: el.value });
  const v = +el.value, hs = s.attributes.color_mode === "color_temp" ? null : s.attributes.hs_color;
  el.parentNode.classList.remove("none"); el.setAttribute("aria-valuetext", `${v}${kind === "hue" ? "°" : " K"}`);
  // it stays there until the light has answered, or for 5 seconds, also when the card is drawn again in between
  clearTimeout(card._wantT); card._want = { kind, v }; card._wantT = setTimeout(() => { card._want = null; card._redraw(); }, 5000);
  clearTimeout(card._lT); card._lT = setTimeout(() => send(kind === "hue" ? { hs_color: [v, hs?.[1] >= 20 ? hs[1] : 100] } : { color_temp_kelvin: v }), 250);
}

/** What the slider for a colour or a temperature shows: what was picked, until the light says about the same */
function wanted(card, kind, says) {
  const w = card._want; if (w?.kind !== kind) return says;
  const off = Math.abs(says - w.v); if ((kind === "hue" ? Math.min(off, 360 - off) <= 3 : off <= 60)) { card._want = null; return says; }
  return w.v;
}

/** While a finger is on that slider the card isn't drawn again, as with the brightness slider. The change event comes after the finger has left, so the card waits a moment longer */
export function still(card) {
  const input = card.shadowRoot.querySelector(".ls input"); if (!input || input.__wired) return;
  input.__wired = true; let rest = 0;
  input.addEventListener("pointerdown", () => {
    clearTimeout(rest); card._up = input;
    const end = () => { for (const t of ["pointerup", "pointercancel"]) window.removeEventListener(t, end, true); rest = setTimeout(() => { if (card._up === input) card._up = null; card._redraw(); }, 200); };
    for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, end, true);
  });
}

/** What the slider shows. A light takes a moment to say its new brightness, says steps on the way there, and may round it by a
    point or two. Until it has arrived (or 5 seconds have passed) the slider stays where it was let go, and doesn't move for the rounding */
export function hold(card, p) {
  const s = card._s(card._c.entity); clearTimeout(card._heldT);
  card._held = { p, on: s?.state === "on" }; card._heldT = setTimeout(() => { if (card._held && !card._held.there) { card._held = null; card._redraw(); } }, 5000);
}
export function level(card, now) {
  const h = card._held; if (!h) return null;
  if (!now === !h.p && Math.abs(now - h.p) <= 2) h.there = true;
  else if (h.there || !now && h.on && h.p) return card._held = null; // it changed for another reason, such as a switch on the wall
  if (now) h.on = true;
  return h.p;
}

/** The brightness slider. Pressed in front of the handle or behind it, the handle comes to the finger and follows it. Taken by the
    handle, it moves by as much as the finger does, so it doesn't jump, and a tap there changes nothing. It ends at 1%: the bulb
    turns the light off. The light follows along, with a call every 400 ms at most and one for where it stops. A swipe across the
    slider scrolls the page. Where the slider stands up, a finger that starts away from the handle holds for a moment first */
export function wire(card, bar, show, send, up) {
  let d = null, later = 0, rest = 0;
  // the card is drawn again once the handle is back to its size, not in the middle of that
  const end = () => { clearTimeout(d?.wait); clearTimeout(later); later = 0; d = null; bar.classList.remove("go"); clearTimeout(rest); rest = setTimeout(() => { card._up = null; card._redraw(); }, 200); };
  const set = (p) => { if (p === d.p) return; show(d.p = p); later ||= setTimeout(() => { later = 0; if (d && d.p !== d.sent) send(d.sent = d.p); }, 400); };
  // to the finger: the handle's middle is 10 px before the end of the fill
  const come = () => { if (d.near) return; d.near = true; d.from = Math.min(100, Math.max(1, (d.now + 6) / d.size * 100)); set(Math.round(d.from)); };
  const go = () => { d.on = true; d.at = d.now; come(); bar.classList.add("go"); try { bar.setPointerCapture(d.id); } catch {} };
  bar.addEventListener("pointerdown", (ev) => {
    if (!ev.isPrimary || ev.button > 0) return;
    if (d) end();
    const r = bar.getBoundingClientRect(), tall = up(), from = num(bar.getAttribute("aria-valuenow"), 0), size = (tall ? r.height : r.width) - 8;
    // how far along the slider, and across it
    const at = (e) => tall ? r.bottom - e.clientY : e.clientX - r.left, side = (e) => tall ? e.clientX : e.clientY, now = at(ev);
    if (size < 1) return;
    clearTimeout(rest); card._up = bar;
    d = { id: ev.pointerId, near: from && Math.abs(now + 6 - size * from / 100) < 14, from, p: from, sent: from, now, at: now, size, where: at, side, across: side(ev), tall };
    if (ev.pointerType === "mouse" || tall && Math.abs(now - 4 - size * from / 100 + 9) < 28) go(); else if (tall) d.wait = setTimeout(go, 250);
  });
  bar.addEventListener("pointermove", (ev) => {
    if (!d || ev.pointerId !== d.id) return;
    d.now = d.where(ev);
    if (!d.on) {
      const by = Math.abs(d.now - d.at), off = Math.abs(d.side(ev) - d.across);
      if (Math.max(by, off) > 8) { if (d.tall || off > by) end(); else go(); }
      return;
    }
    const by = (d.now - d.at) / d.size * 100, p = d.from || by > 0 ? Math.round(Math.min(100, Math.max(1, d.from + by))) : 0;
    set(p);
  });
  bar.addEventListener("pointerup", (ev) => {
    if (!d || ev.pointerId !== d.id) return;
    if (!d.on) come(); // a short tap
    const { p, sent } = d; end();
    if (p !== sent) send(p);
  });
  bar.addEventListener("pointercancel", () => { if (!d) return; show(d.sent); end(); });
  bar.addEventListener("touchmove", (ev) => { if (d?.on && ev.cancelable) ev.preventDefault(); }, { passive: false });
  bar.addEventListener("contextmenu", (ev) => { if (d) ev.preventDefault(); });
}

const R = (n) => `calc(${n}px * var(--halcyon-round, 1))`, THUMB = "width:14px; height:100%; box-sizing:border-box; border:0; border-radius:8px; background:#fff; box-shadow:0 0 0 1px rgba(0,0,0,.22), 0 1px 6px rgba(0,0,0,.35);";
export const css = `
  /* --f: how much of the slider is filled, never less than the handle and its two round corners need, and nothing when the light is off */
  .slider { user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; --f:min(var(--p) * 1000, max(var(--p), 22px, 28px * var(--halcyon-round, 1) - 4px)); }
  .slider i::after { content:""; position:absolute; border-radius:2px; background:#fff; box-shadow:0 0 0 .5px rgba(0,0,0,.25); transition:scale .15s; } .slider.go i::after { scale:var(--go, 1 1.4); }
  :where(.slider i)::after { left:calc(var(--f) - 12px); top:50%; width:4px; height:28px; translate:0 -50%; } /* not transform: scale would move that as well, and the handle aside */
  @container not style(--halcyon-style: monochrome) { .slider i { background:color-mix(in srgb, var(--lc) 70%, #fff); } }
  @container style(--halcyon-style: monochrome) { .slider i::after { background:var(--halcyon-on-ink, #fff); } }
  @container style(--halcyon-style: dot) { .slider i::after { display:none; } }
  /* two rows high: a smaller header and slider, and one button at the top right in place of the row of colours */
  .low { container-type:inline-size; position:relative; padding-block:12px; gap:8px; } .wrap.low .top { flex-flow:row; align-items:center; } .wrap.low .top .tx { flex:1 1 60px; width:auto; } .low .bubble { width:40px; height:40px; } .low :is(.sv, .slider, .ls) { min-height:44px; } .low .tx { line-height:1.25; }
  .lb:not(:where(:has(.sws, .fx, .pick.on))) { display:none; } .wrap.low .lb { display:flex; position:absolute; top:12px; right:calc(16px * var(--halcyon-pad, 1)); } .low .lb > :not(.pick) { display:none; } .low .pick { display:grid; flex:none; width:40px; border-radius:var(--halcyon-circle, 50%); }
  /* the buttons for the slider where there is room for them, else the one for the colour */
  @container (min-width:280px) { .low:not(.one) .top:has(.lt) ~ .lb { display:none; } } @container (max-width:279.9px) { .low .lt { display:none; } .low:not(.one):has(.pick) .top { padding-right:48px; } }
  @container (min-width:280px) { .low:not(.one) .top:not(:has(.lt)):has(~ .lb .pick) { padding-right:48px; } } .low .slider { --go:1 1.2; }
  /* three rows high: just enough room for all three parts. On a narrow card the one button stands beside the effects */
  .wrap.mid { container-type:inline-size; padding-block:12px; gap:8px; } .mid :is(.sv, .slider, .ls) { min-height:44px; } @container (min-width:130px) { .wrap.mid .top { flex-flow:row; align-items:center; } .wrap.mid .top .tx { flex:1 1 60px; width:auto; } }
  @container (max-width:279.9px) { .mid .lt, .mid .top:has(.lt) ~ .lb .sws { display:none; } .wrap.mid .top:has(.lt) ~ .lb { display:flex; } .mid .top:has(.lt) ~ .lb .pick { display:grid; flex:none; width:40px; border-radius:var(--halcyon-circle, 50%); } }
  @container (min-width:280px) { .mid .top:has(.lt) ~ .lb .pick { display:none; } }
  /* one row high: everything side by side. The slider keeps its room: the name is cut short first, and a narrow card has no button */
  .one { flex-direction:row; align-items:stretch; padding:8px 10px; gap:10px; } .one .bubble { width:36px; height:36px; --mdc-icon-size:18px; }
  .wrap.one.low .top { flex:0 1 auto; min-width:0; max-width:46%; flex-wrap:nowrap; gap:8px; padding:0; } .wrap.one.low .top .tx { flex:0 1 auto; line-height:1.2; } .one .tx b { font-size:14px; } .one .tx small { font-size:12px; }
  .one :is(.sv, .slider, .ls) { min-height:0; min-width:70px; } .one :where(.slider i)::after { height:18px; }
  .wrap.one .lb { position:static; flex:none; } .one .pick { width:36px; height:36px; } @container (max-width:279.9px) { .wrap.one .lb { display:none; } } @container (max-width:179px) { .one .top .tx b { display:none; } }
  .top { flex-wrap:wrap; } .top .tx { flex:1 1 60px; min-width:0; } .top .tx b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:100%; }
  .lt { display:flex; flex:none; padding:4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
  .lt button { width:40px; height:36px; display:grid; place-items:center; --mdc-icon-size:20px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .lt button.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  @container style(--halcyon-style: tactile) { .lt button.on { box-shadow:inset 0 0 0 2px var(--halcyon-on-ink, currentColor); } } /* its chosen button is close to the panel's own colour */
  /* it shows on a very narrow card, and stays while the slider sets the colour, so there is a way back once the card is wider */
  .pick { display:none; flex:1; height:40px; place-items:center; border-radius:${R(14)}; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
  .pick.on { display:grid; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  @container style(--halcyon-style: tactile) { .pick.on { box-shadow:inset 0 0 0 2px var(--halcyon-on-ink, currentColor); } }
  .ls { position:relative; flex:1; min-height:52px; border-radius:${R(18)}; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
  .ls > i { position:absolute; inset:4px; border-radius:${R(14)}; }
  .ls.hue > i { background:linear-gradient(90deg, #f44, #ff4, #4f4, #4ff, #44f, #f4f, #f44); } .ls.temp > i { background:linear-gradient(90deg, #ffa63d, #ffe2bd 40%, #fff 62%, #a6d1ff); }
  .ls input { -webkit-appearance:none; appearance:none; position:absolute; inset:4px; width:calc(100% - 8px); height:calc(100% - 8px); margin:0; background:none; cursor:ew-resize; touch-action:pan-y; border-radius:${R(14)}; }
  .ls input:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:7px; }
  .ls input::-webkit-slider-runnable-track { height:100%; background:none; } .ls input::-webkit-slider-thumb { -webkit-appearance:none; ${THUMB} }
  .ls input::-moz-range-track { height:100%; background:none; } .ls input::-moz-range-thumb { ${THUMB} }
  .ls.none input::-webkit-slider-thumb { opacity:0; } .ls.none input::-moz-range-thumb { opacity:0; }
  @container sv (max-aspect-ratio: 4/3) { /* a fluid card: the slider stands up, from the bottom to the top */
    .ls.hue > i { background:linear-gradient(0deg, #f44, #ff4, #4f4, #4ff, #44f, #f4f, #f44); } .ls.temp > i { background:linear-gradient(0deg, #ffa63d, #ffe2bd 40%, #fff 62%, #a6d1ff); }
    .ls input { writing-mode:vertical-lr; direction:rtl; cursor:ns-resize; touch-action:pan-x; }
    .ls input::-webkit-slider-runnable-track { width:100%; } .ls input::-webkit-slider-thumb { width:100%; height:14px; }
    .ls input::-moz-range-track { width:100%; } .ls input::-moz-range-thumb { width:100%; height:14px; }
  }
  .lb { flex-wrap:wrap; align-items:center; } .lb > .fx:first-child { margin-left:0; }
  .lb .sws { flex:99 1 150px; max-width:max-content; } /* gives way first, so the effects stay beside it; on a narrow card they go under it */
  .fx { position:relative; flex:1 1 98px; min-width:0; max-width:220px; margin-left:auto; box-sizing:border-box; height:40px; padding:0 10px; display:flex; align-items:center; gap:8px; --mdc-icon-size:20px; cursor:pointer;
    border-radius:${R(14)}; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
  .fx span { display:flex; flex-direction:column; min-width:0; line-height:1.2; } .fx small { font-size:11px; } .fx b { font-size:13px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .fx select { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; font-size:16px; } .fx:focus-within:has(:focus-visible) { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
`;
