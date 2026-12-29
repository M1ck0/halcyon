// The basic elements of the Canvas card (shapes, progress, loaders and tables), a device panel's own text sizes, and how fluid
// cards change their layout. halcyon-cards.js loads this file the first time a card needs it, so other pages never do.
const { CLIPS, wxClip, esc, num, isObj, cvColor, cvPoly, cvSlide, CV_FONTS, CV_FOCUS, CV } = window.__halcyonShared, { fmt } = window.Halcyon;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), two = (n) => Math.round(n * 100) / 100;
const ACCENT = "var(--halcyon-accent, var(--primary-color))", FAINT = "color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 14%, transparent)";
// the colour a number has reached: colors is a list of { from, color }
const reached = (list, v) => { let c = ""; for (const x of (Array.isArray(list) ? list : []).filter(isObj).sort((a, b) => num(a.from, 0) - num(b.from, 0))) if (v >= num(x.from, 0)) c = cvColor(x.color) || c; return c; };
const own = (p) => (cvColor(p.color) ? "currentColor" : ACCENT);
let ids = 0;

// ---------- Shapes ----------
const regular = (n) => Array.from({ length: n }, (_, k) => { const a = (k / n) * 2 * Math.PI - Math.PI / 2 + (n % 4 ? 0 : Math.PI / n); return [50 + 50 * Math.cos(a), 50 + 50 * Math.sin(a)]; });
const fitBox = (pts) => { const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y; return pts.map((q) => [two(((q[0] - x) / w) * 100), two(((q[1] - y) / h) * 100)]); };
const STAR = Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 2 * Math.PI - Math.PI / 2, r = k % 2 ? 21 : 50; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
const POINTS = { triangle: [[50, 0], [100, 100], [0, 100]], diamond: [[50, 0], [100, 50], [50, 100], [0, 50]], pentagon: fitBox(regular(5)), hexagon: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]],
  octagon: fitBox(regular(8)), star: fitBox(STAR), arrow: [[0, 30], [58, 30], [58, 0], [100, 50], [58, 100], [58, 70], [0, 70]] };
const HALF = { up: [100, 50, "M0 50A50 50 0 0 1 100 50Z"], down: [100, 50, "M0 0A50 50 0 0 0 100 0Z"], left: [50, 100, "M50 0A50 50 0 0 0 50 100Z"], right: [50, 100, "M0 0A50 50 0 0 1 0 100Z"] };
const TURNED = { up: 0, right: 90, down: 180, left: 270 };
// part of a circle, in degrees clockwise from the top
const arc = (r, from, to) => { const at = (d) => { const a = ((d - 90) * Math.PI) / 180; return `${two(50 + r * Math.cos(a))} ${two(50 + r * Math.sin(a))}`; }, span = to - from;
  return span >= 360 ? `M${at(from)}A${r} ${r} 0 1 1 ${at(from + 180)}A${r} ${r} 0 1 1 ${at(from + 360)}` : `M${at(from)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${at(to)}`; };
const blend = (id, a, b, turn) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1" gradientTransform="rotate(${turn} .5 .5)"><stop offset="0" style="stop-color:${esc(a)}"/><stop offset="1" style="stop-color:${esc(b)}"/></linearGradient></defs>`;

// a size in pixels that grows with the card when its pieces are placed freely (--hu, in halcyon-cards.js)
const U = (n) => `calc(${n} * var(--hu, 1px))`;
function shape(p, s, x) {
  const bad = !!p.entity && (!s || s.state === "unavailable"), on = !p.entity || (!bad && (x._isOn(s) || s.state === "home" || Number.isFinite(parseFloat(s.state))));
  const c = on ? reached(p.colors, parseFloat(s?.state)) || own(p) : cvColor(p.color_off) || FAINT, c2 = on ? cvColor(p.color_2) : "", turn = clamp(num(p.gradient_angle, 0), -360, 360);
  const kind = cvPoly(p.shape) ? "own" : p.shape || "box", line = clamp(num(p.outline, 0), 0, 40), lc = cvColor(p.outline_color) || c, strong = clamp(num(p.fill_strength, 100), 0, 100), none = p.fill === false;
  const dash = p.outline_style === "dashed" ? [4, 3] : p.outline_style === "dotted" ? [0.01, 2] : null;
  if (kind === "box") {
    const bg = none ? "none" : c2 ? `linear-gradient(${180 + turn}deg, ${c}, ${c2})` : c;
    return `<span class="shb" aria-hidden="true"><i style="background:${esc(bg)}; opacity:${strong / 100}"></i>${line ? `<i style="border:max(1px, ${U(line)}) ${dash ? p.outline_style : "solid"} ${esc(lc)}"></i>` : ""}</span>`;
  }
  const id = `hxs${++ids}`, paint = c2 ? `url(#${id})` : c, open = kind === "ring" || kind === "arc";
  let vb = [100, 100], el, spin = 0;
  if (open) { const th = clamp(num(p.thickness, 12), 1, 50), from = kind === "ring" ? 0 : num(p.from, -90), to = kind === "ring" ? 360 : clamp(num(p.to, 90), from + 1, from + 360);
    el = `<path d="${arc(50 - th / 2, from, to)}" style="fill:none; stroke:${esc(paint)}; stroke-width:${th}; stroke-linecap:${kind === "ring" || p.rounded === false ? "butt" : "round"}; opacity:${strong / 100}"/>`; }
  else {
    const st = `fill:${none ? "none" : esc(paint)}; fill-opacity:${strong / 100}${line ? `; stroke:${esc(lc)}; stroke-width:${U(line)}; stroke-linejoin:round${dash ? `; stroke-dasharray:${dash.map((n) => U(n * line)).join(" ")}; stroke-linecap:${p.outline_style === "dotted" ? "round" : "butt"}` : ""}` : ""}`, more = `vector-effect="non-scaling-stroke" style="${st}"`;
    if (kind === "circle") el = `<circle cx="50" cy="50" r="50" ${more}/>`;
    else if (kind === "half_circle") { const h = HALF[p.direction] || HALF.up; vb = h; el = `<path d="${h[2]}" ${more}/>`; }
    else { spin = (TURNED[p.direction] ?? (kind === "arrow" ? 90 : 0)) - (kind === "arrow" ? 90 : 0);
      el = kind === "quarter_circle" ? `<path d="M100 100V0A100 100 0 0 0 0 100Z" ${more}/>` : `<polygon points="${(cvPoly(p.shape) || POINTS[kind] || POINTS.diamond).map((q) => q.join()).join(" ")}" ${more}/>`; }
  }
  // a shape fills its space, but what is round stays round unless it is asked to stretch
  const fill = p.stretch ?? !(open || ["circle", "half_circle", "quarter_circle", "star"].includes(kind));
  return `<svg class="shp" viewBox="0 0 ${vb[0]} ${vb[1]}" preserveAspectRatio="${fill ? "none" : "xMidYMid meet"}" aria-hidden="true">${c2 ? blend(id, c, c2, turn) : ""}${spin ? `<g transform="rotate(${spin} 50 50)">${el}</g>` : el}</svg>`;
}

// ---------- Progress ----------
// what it shows: a template, an attribute, a number, or what a slider would move (a light's brightness, how far a blind is open)
// the unit Home Assistant gives a detail of a device, such as % for a fan's speed
function unitOf(s, k, x) { try { return String(x._h.formatEntityAttributeValueToParts(s, k).find((q) => q.type === "unit")?.value || "").trim(); } catch { return ""; } }
function amount(p, s, x) {
  const a = s?.attributes || {}, sl = p.value == null && p.attribute == null && s && !Number.isFinite(parseFloat(s.state)) ? cvSlide(s) : null;
  const raw = p.value != null ? parseFloat(x._text(String(p.value))) : p.attribute != null ? parseFloat(a[p.attribute]) : sl ? sl[0] : parseFloat(s?.state);
  // (a thermostat's temperatures go from its lowest to its highest; other details are taken as 0 to 100)
  const own = p.attribute == null ? ["min", "max"] : /temp/.test(p.attribute) ? ["min_temp", "max_temp"] : /humidity/.test(p.attribute) ? ["min_humidity", "max_humidity"] : [], end = (v, d) => { const n = x._n(v); return Number.isFinite(n) ? n : d; };
  const lo = end(p.min, sl ? sl[1] : num(a[own[0]], 0)), hi = end(p.max, sl ? sl[2] : num(a[own[1]], 100)), v = Number.isFinite(raw) ? raw : null;
  const unit = p.unit === false ? "" : typeof p.unit === "string" ? p.unit : p.value != null ? "" : p.attribute != null ? unitOf(s, p.attribute, x) : String(sl ? sl[5] : a.unit_of_measurement || "").trim();
  return { v, lo, hi, pc: v == null || hi <= lo ? 0 : clamp(((v - lo) / (hi - lo)) * 100, 0, 100), says: v == null ? "–" : fmt(v, p.precision ?? (v % 1 ? 1 : 0)), unit };
}
function progress(p, s, x, name) {
  const g = amount(p, s, x), look = ["ring", "half", "gauge", "steps"].includes(p.look) ? p.look : "bar", round = look === "ring" || look === "half" || look === "gauge";
  const c = reached(p.colors, g.v) || own(p), c2 = cvColor(p.color_2), track = p.track === false ? "transparent" : cvColor(p.track) || FAINT, soft = p.rounded !== false, shows = p.show_value ?? round;
  const words = shows || p.label ? `<span class="pgv">${shows ? `<b>${esc(g.says)}${g.unit ? `<small>${esc(g.unit)}</small>` : ""}</b>` : ""}${p.label ? `<span class="pgl">${name}</span>` : ""}</span>` : "";
  const role = `role="progressbar" aria-label="${name || "Progress"}" aria-valuemin="${g.lo}" aria-valuemax="${g.hi}"${g.v == null ? "" : ` aria-valuenow="${clamp(g.v, g.lo, g.hi)}" aria-valuetext="${esc(g.says + g.unit)}"`}`;
  if (round) {
    const th = clamp(num(p.thickness, 12), 1, 50), r = 50 - th / 2, [from, to] = look === "ring" ? [0, 360] : look === "half" ? [-90, 90] : [-135, 135];
    const h = look === "ring" ? 100 : look === "half" ? 50 + (soft ? th / 2 : 0) : two(50 + r * Math.SQRT1_2 + th / 2), d = arc(r, from, to), id = `hxs${++ids}`, cap = soft ? "round" : "butt";
    return `<span class="pg2 ${look}" ${role}><svg viewBox="0 0 100 ${h}" aria-hidden="true">${c2 ? blend(id, c, c2, look === "ring" ? 0 : -90) : ""}<path d="${d}" style="stroke:${esc(track)}; stroke-width:${th}; stroke-linecap:${look === "ring" ? "butt" : cap}"/>${g.pc > 0 ? `<path d="${d}" pathLength="100" style="stroke:${c2 ? `url(#${id})` : esc(c)}; stroke-width:${th}; stroke-linecap:${g.pc >= 100 && look === "ring" ? "butt" : cap}; stroke-dasharray:${two(g.pc)} 200"/>` : ""}</svg>${words}</span>`;
  }
  const up = p.direction === "up", thick = p.thickness != null ? U(clamp(num(p.thickness, 14), 1, 200)) : `min(100%, ${U(14)})`;
  const n = clamp(Math.round(num(p.steps, 10)), 2, 60), fill = c2 ? `linear-gradient(var(--ga), ${c}, ${c2})` : c;
  const bar = look === "steps" ? `<span class="pgs">${Array.from({ length: n }, (_, k) => `<i style="background:${esc(k < Math.round((g.pc / 100) * n) ? c2 ? `color-mix(in srgb, ${c2} ${Math.round((k / (n - 1)) * 100)}%, ${c})` : c : track)}"></i>`).join("")}</span>`
    : `<span class="pgt" style="background:${esc(track)}"><i style="background:${esc(fill)}"></i></span>`;
  return `<span class="pg2 line${up ? " up" : p.direction ? " flat" : ""}${soft ? "" : " sq"}" style="--th:${thick}; --p:${two(g.pc)}%" ${role}>${bar}${words}</span>`;
}

// ---------- Loaders ----------
// something that moves: always, or while a device is on (a washing machine that runs, a printer that prints)
function loader(p, s, x, name) {
  const on = !p.entity || (!!s && s.state !== "unavailable" && (x._isOn(s) || ["cleaning", "returning", "printing", "running"].includes(s.state)));
  if (!on && p.when_off === "hide" && !x._studio) return "";
  const look = ["dots", "bars", "pulse", "line"].includes(p.look) ? p.look : "spinner", sec = ({ slow: 2.4, fast: 0.7 })[p.speed] || 1.3, th = clamp(num(p.thickness, 12), 2, 40);
  // each new drawing carries on where the last one was, so a reading that changes doesn't make it jump
  const at = `--t:${sec}s; --d:-${two((Date.now() / 1000) % (sec * 60))}s; color:${esc(on ? own(p) : cvColor(p.color_off) || FAINT)}`;
  const inner = look === "spinner" ? `<svg viewBox="0 0 100 100"><path d="${arc(50 - th / 2, 0, 360)}" style="stroke-width:${th}; opacity:.18"/><path d="${arc(50 - th / 2, 0, 100)}" style="stroke-width:${th}; stroke-linecap:round"/></svg>` : look === "line" || look === "pulse" ? "<i></i>" : "<i></i>".repeat(look === "bars" ? 4 : 3);
  return `<span class="ldr ${look}${on ? "" : " still"}" style="${at}"${name ? ` role="img" aria-label="${name}"` : ' aria-hidden="true"'}>${inner}</span>`;
}

// a callout: a small label, and a thin line from it to a point. Both are inside the piece's own space, so they keep their
// places when the card gets narrower. place: where the label sits (one of nine spots); point: [across, down] in percent
function callout(p, s, x, name) {
  const at = CV_FOCUS.includes(p.place) ? p.place : "top left", y = at.includes("top") ? 0 : at.includes("bottom") ? 1 : 0.5, ax = at.includes("left") ? 0 : at.includes("right") ? 1 : 0.5;
  const q = Array.isArray(p.point) && p.point.length === 2 && p.point.every((n) => Number.isFinite(+n)) ? p.point.map((n) => Math.min(100, Math.max(0, +n))) : [ax === 1 ? 5 : 95, y === 1 ? 5 : 95];
  const r = p.entity || p.value != null ? x._readNow(p, s) : { v: x._text(p.text ?? "Label"), u: "" }, from = [12 + ax * 76, 10 + y * 80];
  return `<svg class="cll" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${from[0]}" y1="${from[1]}" x2="${q[0]}" y2="${q[1]}"/></svg><i class="cld" style="left:${q[0]}%; top:${q[1]}%"></i>
    <span class="clb" style="left:${ax * 100}%; top:${y * 100}%; translate:${-ax * 100}% ${-y * 100}%"><b>${esc(r.v)}${r.u && p.unit !== false ? `<small>${esc(r.u.trim())}</small>` : ""}</b>${p.label === false || !name || (!p.entity && !p.name) ? "" : `<span class="muted">${name}</span>`}</span>`;
}

// ---------- Weather that moves ----------
// look: rain, snow, clouds, sun, stars, lightning or fog, or a list of them. With a weather device and no look it shows what
// the weather is now. With another device, such as a rain sensor, it shows only while that is on
const SKY = { sunny: ["sun"], "clear-night": ["stars"], partlycloudy: ["sun", "clouds"], cloudy: ["clouds"], windy: ["clouds"], "windy-variant": ["clouds"], fog: ["fog"], rainy: ["clouds", "rain"], pouring: ["clouds", "rain"],
  lightning: ["clouds", "lightning"], "lightning-rainy": ["clouds", "rain", "lightning"], snowy: ["clouds", "snow"], "snowy-rainy": ["clouds", "rain", "snow"], hail: ["clouds", "snow"] };
function effect(p, s, x, name) {
  const wx = String(p.entity || "").startsWith("weather."), dark = x._s("sun.sun")?.state === "below_horizon", list = [].concat(p.look ?? []).filter((k) => k && k !== "weather");
  if (p.entity && !wx && !x._studio && !(s && x._isOn(s))) return "";
  const kinds = list.length ? list : wx ? (SKY[s?.state] || []).map((k) => (k === "sun" && dark ? "stars" : k)) : ["rain"], much = p.amount || (wx && !list.length && s?.state === "pouring" ? "heavy" : ""), many = ({ light: 0.5, heavy: 1.8 })[much] || 1, fast = ({ slow: 1.7, fast: 0.6 })[p.speed] || (/^windy/.test(s?.state || "") && !list.length ? 0.4 : 1);
  // spread evenly but not in a pattern, and always the same way, and each new drawing carries on where the last one was
  const now = Date.now() / 1000, at = (n, k) => (n * k + 0.13) % 1, one = (n, sec, more, inner = "") => { const t = two(sec * fast); return `<i style="--t:${t}s; --d:-${two((now + at(n, 0.618) * t * 7) % (t * 2))}s; ${more}">${inner}</i>`; }, some = (n, f) => Array.from({ length: Math.max(1, Math.round(n * many)) }, (_, k) => f(k + 1)).join("");
  const draw = { rain: () => some(34, (n) => one(n, 0.7 + at(n, 0.37) * 0.6, `left:${two(at(n, 0.7548) * 108 - 4)}%; opacity:${two(0.5 + at(n, 0.29) * 0.5)}; height:${two(9 + at(n, 0.53) * 11)}%; --y:${two(at(n, 0.5698) * 92)}%`)),
    snow: () => some(24, (n) => { const d = two(3 + at(n, 0.41) * 5); return one(n, 5 + at(n, 0.37) * 6, `left:${two(at(n, 0.7548) * 100)}%; width:${d}px; height:${d}px; opacity:${two(0.5 + at(n, 0.29) * 0.5)}; --x:${two(at(n, 0.83) * 40 - 20)}px; --y:${two(at(n, 0.5698) * 92)}%`); }),
    stars: () => some(26, (n) => { const d = two(1.5 + at(n, 0.41) * 2); return one(n, 2.5 + at(n, 0.37) * 4, `left:${two(at(n, 0.7548) * 98)}%; top:${two(at(n, 0.5698) * 58)}%; width:${d}px; height:${d}px`); }),
    clouds: () => some(5, (n) => one(n, 16 + at(n, 0.37) * 12, `left:${two(((n - 1) / Math.max(1, Math.round(5 * many) - 1)) * 84 - 14)}%; top:${two(at(n, 0.618) * 16 - 7)}%; opacity:${two(0.65 + at(n, 0.29) * 0.35)}`)),
    fog: () => some(5, (n) => one(n, 14 + at(n, 0.37) * 10, `top:${two(at(n, 0.618) * 85)}%; opacity:${two(0.4 + at(n, 0.29) * 0.4)}`)),
    sun: () => one(1, 9, ""),
    lightning: () => one(1, 7, "") };
  return `<span class="fx${cvColor(p.color) ? " own" : ""}"${name && p.name ? ` role="img" aria-label="${name}"` : ' aria-hidden="true"'}>${["stars", "sun", "lightning", "clouds", "fog", "rain", "snow"].filter((k) => kinds.includes(k)).map((k) => `<span class="fx-${k}">${draw[k]()}</span>`).join("")}</span>`;
}

// ---------- Your own picture, video or drawing ----------
// src: a web address, an upload, or weather for a video of the weather now. {sensor.x} in it is what that device says.
// svg: the code of a drawing, shown as a picture, so nothing in it can run or reach the page. A colour paints all of it
const FILM = /\.(mp4|m4v|webm|mov|ogv)([?#]|$)/i;
// an upload among Home Assistant's media: it signs a link for it, good for a day
function linkOf(id, x) {
  if (!/^media-source:\/\//.test(id)) return id;
  const all = (x._links ||= {}), had = all[id]; if (had && Date.now() - had.at < (had.url ? 72e6 : 3e4)) return had.url;
  all[id] = { at: Date.now(), url: had?.url || "" };
  x._h.callWS({ type: "media_source/resolve_media", media_content_id: id, expires: 86400 }).then((r) => { all[id] = { at: Date.now(), url: r.url }; x._sig = null; x._paint(); }, () => {});
  return all[id].url;
}
function media(p, s, x, name) {
  const read = (v) => { const t = String(v ?? ""); return /\{[{%]/.test(t) ? x._text(t) : t; }, fill = p.fit === "fill", label = p.name ? name : "", dim = clamp(num(p.dim, 0), 0, 80);
  let t = read(p.svg), src = ""; const from = t.search(/<svg[\s>]/i);
  if (from >= 0) { t = t.slice(from); if (!/^<svg[^>]*\sxmlns=/i.test(t)) t = t.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"'); src = `data:image/svg+xml,${encodeURIComponent(t)}`; }
  else src = read(p.src).trim().replace(/\{([a-z_]+\.\w+)(?:\.(\w+))?\}/g, (m, id, k, _i, all) => { const q = x._s(id), v = String((k ? q?.attributes?.[k] : q?.state) ?? ""); return m === all ? v : encodeURIComponent(v); }); // alone it is the whole address, such as an album cover
  const own = src, over = dim ? `<span class="ddm" style="opacity:${dim / 100}"></span>` : ""; let still = "";
  if (src === "weather") { const w = `${CLIPS}wx-${wxClip(s?.state, x._s("sun.sun")?.state === "below_horizon")}`; src = `${w}.mp4`; still = `${w}.jpg`; }
  else src = linkOf(src, x);
  if (!src) return x._studio && !own ? '<span class="muted pic"><ha-icon icon="mdi:image-plus-outline"></ha-icon><small>Drop a picture, video or drawing here</small></span>' : "";
  if (FILM.test(own) || still) return `<span class="drw flm${fill ? " fill" : ""}" data-film="${esc(src)}"${still ? ` data-still="${esc(still)}"` : ""}${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}></span>${over}`;
  if (!cvColor(p.color)) return `<img class="drw${fill ? " fill" : ""}" src="${esc(src)}" alt="${label}" draggable="false">${over}`;
  const m = `url("${src.replace(/["\\\n]/g, encodeURIComponent)}") center / ${fill ? "cover" : "contain"} no-repeat`; return `<span class="drw" style="${esc(`background:currentColor; -webkit-mask:${m}; mask:${m}`)}"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}></span>${over}`;
}
// the videos of a card, each kept between draws so a reading that changes doesn't start it over. Still with reduced motion
function films(x) {
  const had = x._films || new Map(), now = new Map(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, seen = {};
  for (const el of x.shadowRoot.querySelectorAll("[data-film]")) {
    const src = el.dataset.film, key = `${src}|${(seen[src] = (seen[src] || 0) + 1)}`; let v = had.get(key);
    if (!v) { v = document.createElement("video"); v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true; v.autoplay = !calm; for (const a of ["muted", "playsinline", "disableremoteplayback"]) v.setAttribute(a, "");
      if (el.dataset.still) v.poster = el.dataset.still; v.preload = calm ? "metadata" : "auto"; v.src = src; }
    now.set(key, v); el.replaceChildren(v); if (!calm && v.paused) v.play().catch(() => {});
  }
  for (const [k, v] of had) if (!now.has(k)) { v.pause(); v.removeAttribute("src"); v.load(); }
  x._films = now;
}

// ---------- Any piece can move, and change with a device ----------
// motion: how it moves; motion_while: on lets it move only while its device is on. Each new drawing carries on where it was
const MOVES = { spin: [6, "linear"], swing: [3], float: [4], slide: [5], pulse: [2.4], shake: [2.5, "linear"], blink: [2] };
function motion(p, s, x) {
  const m = Object.hasOwn(MOVES, p.motion) && MOVES[p.motion]; if (!m || (p.motion_while === "on" && !(s && x._isOn(s)))) return "";
  const t = two(m[0] * (({ slow: 2, fast: 0.45 })[p.motion_speed] || 1)); return `${p.type === "icon" ? "--mv" : "animation"}:hx-mv-${p.motion} ${t}s ${m[1] || "ease-in-out"} -${two((Date.now() / 1000) % t)}s infinite`;
}
// changes: a list of { when: conditions, and any looks }. Each one whose conditions hold lays its looks over the piece's own,
// the later in the list on top. What the piece is, where it goes and what a tap does stay the same
const FIXED = ["when", "type", "entity", "at", "phone", "visibility", "changes", "tap_action", "popup", "group", "locked"];
function now(p, i, x) {
  let out = p;
  (Array.isArray(p.changes) ? p.changes : []).forEach((c, n) => { if (!isObj(c) || !(x._studio && x._try ? x._try === `${i}:${n}` : c.when != null && x._ok({ entity: p.entity, visibility: c.when }))) return;
    out = { ...out, ...(c.src ? { svg: undefined } : {}), ...Object.fromEntries(Object.entries(c).filter(([k]) => !FIXED.includes(k))) }; });
  return out;
}

// ---------- Up to the card's edges ----------
// edges: true. A piece that lies along a side of the card's space reaches over the empty border, up to the card's own edge
const edges = ([x, y, w, h], cols, rows, free, p) => {
  const l = +(x <= 0.05), r = +(x + w >= cols - 0.05), t = +(y <= 0.05), b = +(y + h >= rows - 0.05), pd = (n) => `calc(var(--pd) * ${-n})`;
  // (the card rounds its own corners, so the piece has none of its own there unless it is asked for)
  const flat = p.corners == null ? "; border-radius:0 !important" : "";
  return flat + (free ? `; margin:${pd(t)} 0 0 ${pd(l)}; width:calc(${w / cols} * (100% + var(--cvg)) - var(--cvg) + var(--pd) * ${l + r}); height:calc(${h} * (var(--row) + var(--cvg)) - var(--cvg) + var(--pd) * ${t + b})` : `; margin:${pd(t)} ${pd(r)} ${pd(b)} ${pd(l)}`);
};

// ---------- Tables ----------
// rows: a list of rows, each a list of cells or "a | b | c". A cell is words, a template, a device, or { entity, attribute, ... }
// (a | inside a template is the template's own)
const cells = (r) => (Array.isArray(r) ? r : typeof r === "string" ? r.split(/\|(?![^{]*[}%]\})/).map((q) => q.trim()) : [r]);
function table(p, s, x) {
  let rows = Array.isArray(p.rows) ? p.rows : [];
  if (p.template != null) { const t = x._text(String(p.template)); try { rows = JSON.parse(t); } catch { rows = t.split(/\r?\n/).filter((q) => q.trim()); } if (!Array.isArray(rows)) rows = []; }
  const cell = (q) => {
    if (q == null) return { t: "" };
    if (!isObj(q)) { const id = String(q).trim(); return /^[a-z_]+\.\w+$/.test(id) && x._s(id) ? cell({ entity: id }) : { t: x._text(String(q)) }; }
    const st = q.entity && x._s(q.entity), r = q.text != null ? { v: x._text(String(q.text)), u: "" } : st ? x._readNow(q, st) : { v: "–", u: "" };
    return { t: `${r.v}${q.unit === false ? "" : r.u || ""}`, icon: q.icon, c: reached(q.colors, parseFloat(st?.state)) || cvColor(q.color) };
  };
  const list = rows.slice(0, 100).map((r) => cells(r).map(cell)), head = p.columns && (Array.isArray(p.columns) || typeof p.columns === "string") ? cells(p.columns).map((q) => ({ t: x._text(String(q ?? "")) })) : null;
  const n = Math.max(head?.length || 0, ...list.map((r) => r.length), 1), side = cells(p.column_align ?? []), wide = cells(p.widths ?? []).map((w) => Math.max(0.1, num(w, 1))), all = wide.length ? Array.from({ length: n }, (_, k) => wide[k] ?? 1) : null, sum = all?.reduce((a, b) => a + b, 0);
  const al = (k) => (["left", "center", "right"].includes(side[k]) ? side[k] : k && k === n - 1 ? "right" : "left"), one = (tag) => (q, k) => `<${tag}${tag === "th" ? ' scope="col"' : ""} style="text-align:${al(k)}${q.c ? `; color:${esc(q.c)}` : ""}">${q.icon ? `<ha-icon icon="${esc(q.icon)}"></ha-icon>` : ""}${esc(q.t)}</${tag}>`;
  const full = (r) => Array.from({ length: n }, (_, k) => r[k] || { t: "" }), lines = ["none", "grid"].includes(p.lines) ? p.lines : "rows";
  return `<div class="tbw"${x._studio ? "" : ' tabindex="-1"'}><table class="tb l-${lines}${p.stripes ? " str" : ""}${all ? " fix" : ""}">${all ? `<colgroup>${all.map((w) => `<col style="width:${two((w / sum) * 100)}%">`).join("")}</colgroup>` : ""}${head ? `<thead><tr>${full(head).map(one("th")).join("")}</tr></thead>` : ""}<tbody>${list.map((r) => `<tr>${full(r).map(one("td")).join("")}</tr>`).join("")}</tbody></table></div>`;
}

// ---------- Values in a text ----------
// "Sofa is {sensor.sofa_temperature:0}, set to {climate.sofa.temperature}": a device's state, one of its attributes, its name or
// when it last changed, with the decimals after a colon. What isn't a device stays as it is, and {{ }} is a template's own
const LIVE = /(?<!\{)\{([a-z_]+\.\w+)(?:\.([^{}:]+))?(?::(\d))?\}(?!\})/g;
const words = (t, x) => String(t).replace(LIVE, (all, id, key, dec) => {
  const s = x._s(id), a = s?.attributes || {}; if (!s) return all;
  const read = (q) => { const r = x._readNow(q, s), u = String(r.u || "").trim(); return `${r.v}${!u || /^[°%]/.test(u) ? u : ` ${u}`}`; }, time = (v) => read({ value: v, format: "time" });
  if (!key) return a.device_class === "timestamp" && Number.isFinite(Date.parse(s.state)) ? time(s.state) : read({ precision: dec });
  if (a[key] == null) return key === "name" ? x._name(id) : key === "last_changed" || key === "last_updated" ? time(s[key]) : "–";
  let t = ""; try { t = x._h.formatEntityAttributeValue(s, key); } catch { t = ""; } t ||= String(a[key]);
  // (its own decimals and Home Assistant's unit, but not for a number it says in another way, such as a brightness in percent)
  return dec != null && Math.abs(parseFloat(t.replace(",", ".")) - a[key]) < 1 ? t.replace(/-?\d+([.,]\d+)?/, () => read({ attribute: key, precision: dec })) : t;
});

// ---------- One step up or down ----------
// tap_action: { action: step, by: 0.5 }. Taps that follow each other quickly add up, without waiting for the device to answer
const asked = new Map();
function step(x, p, a) {
  const id = a.entity || p.entity, s = x._s(id), sl = cvSlide(s); if (!sl || s.state === "unavailable" || (/^(climate|water_heater)\./.test(id) && s.attributes.temperature == null)) return;
  const by = a.by === "down" ? -sl[3] : num(a.by, sl[3]), was = asked.get(id), from = was && Date.now() - was.at < 2500 ? was.v : sl[0], v = clamp(Math.round((from + by) * 1000) / 1000, sl[1], sl[2]);
  asked.set(id, { v, at: Date.now() }); x._fire("haptic", "light"); const [service, data] = sl[4](v); return x._call(service, data);
}

// ---------- A device panel's own sizes and colours ----------
function part(p, cfg) {
  const px = (v, lo, hi) => (v == null || v === "" || !Number.isFinite(+v) ? null : clamp(+v, lo, hi)), big = px(p.text_size, 6, 200), small = px(p.small_size, 6, 100), look = { ...(isObj(p.look) ? p.look : {}) }, css = [];
  if (p.scale != null) look.scale = p.scale; if (cvColor(p.box_color)) look.tiles = cvColor(p.box_color); if (p.bold != null) look.weight ??= p.bold ? 200 : -200;
  if (big) css.push(`ha-card b { font-size:${big}px !important; line-height:1.15; } ha-card b :is(small, i, span) { font-size:.4em !important; }`);
  if (small) css.push(`ha-card :is(small, span:not(:has(*)), button:not(:has(*))):not(b *) { font-size:${small}px !important; }`);
  if (CV_FONTS[p.font]) css.push(`ha-card { font-family:${CV_FONTS[p.font]}; }`);
  if (typeof p.css === "string") css.push(p.css);
  return { ...cfg, ...(Object.keys(look).length ? { look } : {}), ...(css.length ? { css: css.join("\n") } : {}), ...(cvColor(p.color) ? { color: cvColor(p.color) } : {}) };
}

// ---------- Fluid pieces ----------
// fluid: true, for a whole card or for one piece. A piece asks how wide and tall it is itself (a container query), and lies
// down in a wide space, stands up in a tall one, and keeps only the most important in a small one. Only CSS, so it follows at once
const TALL = "(max-aspect-ratio: 5/4) and (min-height: 76px)", SLIM = "(max-aspect-ratio: 4/5) and (min-height: 90px)", WIDE = "(min-aspect-ratio: 9/2)", TINY = "(max-width: 75px) and (max-height: 75px)";
const BT = ".fld:not(.chip) .bt:not(.b-round, .b-pill, .b-soft_pill, .stack)", UP = ".fld:not(.chip) .sl:not(.up)", BAR = ".fld .pg2.line:not(.up, .flat)";
const FLUID = /* css */ `
  @container ${TALL} {
    ${BT} { flex-direction:column; align-items:var(--al, flex-start); justify-content:space-between; gap:6px; padding:min(12px, 10cqw); }
    ${BT}.noi { justify-content:flex-end; } ${BT} .bubble { width:min(44px, 42cqh, 60cqw); height:min(44px, 42cqh, 60cqw); --mdc-icon-size:min(24px, 24cqh, 34cqw); }
    ${BT} .bn { width:100%; align-items:var(--al, flex-start); text-align:var(--ta, left); } ${BT} b { max-width:100%; white-space:normal; overflow-wrap:break-word; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; line-height:1.2; font-size:calc(clamp(11px, 13cqw, 16px) * var(--k)); } ${BT} small { max-width:100%; font-size:calc(clamp(10px, 11cqw, 13px) * var(--k)); }
    .fld.k-switch:not(.chip) .tw { flex-direction:column; align-items:var(--al, flex-start); justify-content:space-between; gap:8px; padding-block:min(12px, 8cqh); box-sizing:border-box; } .fld.k-switch:not(.chip) .twn { flex:none; width:100%; } .fld.k-switch:not(.chip) .twn b { white-space:normal; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; } .fld.k-switch:not(.chip) .tk { margin-left:0; }
    .fld:not(.chip) :is(.rd, .ck) .v { font-size:calc(min(34cqh, 32cqw) * var(--k)); } .fld:not(.chip) :is(.rd, .ck, .wxt) .l { white-space:normal; max-height:2.6em; line-height:1.25; font-size:var(--ls, calc(clamp(11px, 11cqw, 15px) * max(var(--k), 1))); }
    .fld:not(.chip) .ck .v { font-size:calc(min(34cqh, 20cqw) * var(--k)); } .fld.k-text .tx { font-size:calc(clamp(12px, 9cqw, 18px) * var(--k)); }
    .fld .wx { flex-direction:column; justify-content:center; align-items:var(--al, flex-start); gap:min(10px, 4cqh); } .fld .wxi { --mdc-icon-size:calc(min(36cqh, 48cqw) * var(--k)); } .fld .wxt { max-width:100%; } .fld .wxt .v { font-size:calc(min(26cqh, 32cqw) * var(--k)); }
    .fld.k-name .tx { white-space:normal; font-size:calc(min(30cqh, 15cqw) * var(--k)); max-height:100%; }
  }
  @container ${SLIM} {
    ${UP} input { writing-mode:vertical-lr; direction:rtl; background:linear-gradient(0deg, color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 55%, transparent) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); }
    ${UP} input::-webkit-slider-thumb { width:60%; height:6px; } ${UP} input::-moz-range-thumb { width:60%; height:6px; } ${UP}.thin input { width:8px; height:100%; margin:0 auto; display:block; }
    ${UP} .sn { left:50%; top:auto; bottom:10px; transform:translateX(-50%); max-width:90%; } ${UP} .sv { left:50%; right:auto; top:12px; transform:translateX(-50%); }
    ${UP}.solid input { background:linear-gradient(0deg, var(--sf) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); } ${UP} .so { flex-direction:column-reverse; padding:14px 0; } ${UP} .so b { margin:auto 0 0; order:1; } ${UP} .so.in { clip-path:inset(calc(100% - var(--p, 0%)) 0 0 0); }
    .fld .ch:not(.grid) { grid-auto-flow:row; grid-auto-columns:auto; grid-template-columns:minmax(0, 1fr); grid-auto-rows:minmax(0, 1fr); }

    ${BAR} { flex-direction:column-reverse; --ga:0deg; } ${BAR} .pgt { width:var(--th); height:auto; } ${BAR} .pgt i { width:100%; height:var(--p); } ${BAR} .pgs { flex-direction:column-reverse; width:var(--th); height:auto; } ${BAR} .pgv { flex-direction:column; gap:0; max-width:100%; } ${BAR} .pgv b { font-size:var(--fs, calc(min(16px, 30cqw) * var(--k))); }
  }
  @container (min-aspect-ratio: 2/1) and (max-height: 70px) { .fld .wxd small { font-size:calc(min(12px, 46cqh) * var(--k)); } .fld .wxd b { font-size:calc(min(14px, 52cqh) * var(--k)); } .fld .wxd ha-icon { --mdc-icon-size:calc(min(20px, 74cqh) * var(--k)); } }
  @container (max-width: 130px) and (min-aspect-ratio: 2/1) { .fld .wxd small:not(:first-child) { display:none; } }
  @container (max-height: 60px) and (max-aspect-ratio: 2/1) { .fld .wxd small:not(:first-child) { display:none; } .fld .wxd small { font-size:calc(min(12px, 24cqh) * var(--k)); line-height:1.1; } .fld .wxd b { font-size:calc(min(14px, 28cqh) * var(--k)); line-height:1.1; } .fld .wxd ha-icon { --mdc-icon-size:calc(min(20px, 36cqh) * var(--k)); } }
  @container (max-aspect-ratio: 1/1) and (min-height: 110px) {
    .fld .wxs { grid-template-columns:minmax(0, 1fr); grid-auto-rows:minmax(0, 1fr); } .fld .wxd { flex-direction:row; justify-content:space-between; gap:6px; }
  }
  @container ${WIDE} {
    .fld:not(.chip) :is(.rd, .ck) { flex-direction:row-reverse; align-items:center; justify-content:space-between; gap:10px; } .fld:not(.chip) :is(.rd, .ck) .l { margin:0; font-size:var(--ls, calc(min(15px, 46cqh) * max(var(--k), 1))); } .fld:not(.chip) :is(.rd, .ck) .v:only-child { margin-inline:var(--fa, 0 auto); }
  }
  @container (min-aspect-ratio: 2/1) and (max-height: 180px) {
    .fld .ply { flex-direction:row; justify-content:flex-start; gap:12px; } .fld .pa { --d:min(100cqh, 34cqw); } .fld .pti { display:none; } .fld .pw { flex:1; min-width:0; height:auto; text-align:left; } .fld .pc3 { height:auto; gap:4px; } .fld .pbt { width:min(46px, 90cqh); height:min(46px, 90cqh); }
  }
  @container (min-aspect-ratio: 2/1) and (max-width: 330px) { .fld .pbt[data-c=prev] { display:none; } }
  @container (max-width: 170px) { .fld .dv { flex-wrap:wrap; justify-content:center; } .fld .dvs { order:-1; flex:1 0 100%; justify-content:center; } }
  @container (max-width: 170px) and (max-height: 100px) { .fld .dva { display:none; } }
  @container ${TINY} {
    ${BT} { justify-content:center; align-items:center; padding:0; } ${BT}:not(.noi) .bn { display:none; } ${BT} .bubble { width:min(40px, 80cqw); height:min(40px, 80cqh); }
    .fld.k-switch:not(.chip) .twn { display:none; } .fld.k-switch:not(.chip) .tw { justify-content:center; } .fld.k-switch:not(.chip) .tk { --th:min(20px, 90cqh); margin:0; } .fld .wxs { grid-template-columns:minmax(0, 1fr); } .fld .wxd:nth-child(n+2), .fld .ply > :not(.pa) { display:none; } .fld .pa { --d:min(100cqw, 100cqh); } .fld .sl:not(.up) :is(.sn, .so b) { display:none; } .fld .sl:not(.up) .sv { left:50%; right:auto; transform:translate(-50%, -50%); font-size:min(13px, 32cqw); } .fld .sl:not(.up) .so { justify-content:center; padding:0; }
  }
`;

const css = `
  .shp { display:block; width:100%; height:100%; overflow:visible; transition:opacity .2s; }
  .shb { position:absolute; inset:0; border-radius:inherit; } .shb i { position:absolute; inset:0; border-radius:inherit; box-sizing:border-box; }
  .k-progress, .k-loader { justify-content:center; }
  .pg2 { position:relative; display:flex; align-items:center; justify-content:center; width:100%; height:100%; min-width:0; } .pg2 svg { width:100%; height:100%; overflow:visible; } .pg2 path { fill:none; }
  .pgv { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; min-width:0; color:var(--halcyon-text, var(--primary-text-color)); }
  .pg2.half .pgv { justify-content:flex-end; }
  .pgv b { font-size:var(--fs, calc(min(24cqw, 24cqh) * var(--k))); line-height:1.1; font-weight:var(--w, calc(600 + var(--halcyon-weight-shift, 0))); font-variant-numeric:tabular-nums; white-space:nowrap; } .pg2.half .pgv b { font-size:var(--fs, calc(min(19cqw, 38cqh) * var(--k))); }
  .pgv b small { font-size:.5em; margin-left:2px; opacity:.7; } .pgl { max-width:62%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:var(--ls, calc(min(9cqw, 11cqh, 15px) * max(var(--k), 1))); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pg2.line { gap:10px; --ga:90deg; } .pgt { position:relative; flex:1; height:var(--th); overflow:hidden; border-radius:999px; } .pgt i { position:absolute; left:0; bottom:0; width:var(--p); height:100%; border-radius:inherit; }
  .pg2.line .pgv { position:static; flex:none; flex-direction:row; gap:6px; max-width:60%; } .pg2.line .pgl { max-width:100%; font-size:var(--ls, min(13px, 70cqh)); } .pg2.line .pgv b { font-size:var(--fs, calc(min(16px, 70cqh) * var(--k))); }
  .pg2.line.up { flex-direction:column-reverse; --ga:0deg; } .pg2.up .pgt i { width:100%; height:var(--p); } .pg2.up .pgt { width:var(--th); height:auto; } .pg2.up .pgv { flex-direction:column; gap:0; max-width:100%; }
  .pgs { flex:1; display:flex; gap:3px; height:var(--th); } .pgs i { flex:1; border-radius:999px; } .pg2.up .pgs { flex-direction:column-reverse; width:var(--th); height:auto; } .pg2.sq :is(.pgt, .pgs i) { border-radius:0; }
  .cv { --pd:calc(${CV.pad}px * var(--halcyon-pad, 1)); } .cv.free { --pd:calc(${CV.pad} * var(--cvu) * var(--halcyon-pad, 1)); } :host([in-pop]) .cv { --pd:calc(${CV.popPad}px * var(--halcyon-pad, 1)); }
  /* a callout: a label, a thin line and the point it is about */
  .k-callout { overflow:visible; color:var(--halcyon-text, var(--primary-text-color)); } .cll { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; filter:drop-shadow(0 0 1px var(--primary-background-color, #fff)) drop-shadow(0 0 1px var(--primary-background-color, #fff)); } .cll line { stroke:var(--clc, var(--halcyon-text, var(--primary-text-color))); stroke-width:1.5; vector-effect:non-scaling-stroke; opacity:.7; }
  .cld { position:absolute; width:9px; height:9px; translate:-50% -50%; border-radius:50%; box-sizing:border-box; background:var(--halcyon-text, var(--primary-text-color)); box-shadow:0 0 0 3px color-mix(in srgb, var(--primary-background-color, #fff) 75%, transparent); }
  :is(.cv.hasbg .pc, .pc.onpic).k-callout { --clc:#fff; } :is(.cv.hasbg .pc, .pc.onpic).k-callout :is(.cll, .cld) { filter:drop-shadow(0 0 2px rgb(0 0 0 / .7)); } :is(.cv.hasbg .pc, .pc.onpic).k-callout .cld { background:#fff; box-shadow:0 0 0 3px rgb(0 0 0 / .45); }
  .clb { position:absolute; display:flex; flex-direction:column; gap:2px; max-width:100%; box-sizing:border-box; padding:calc(8px * var(--halcyon-pad, 1)) calc(12px * var(--halcyon-pad, 1)); border-radius:calc(14px * var(--halcyon-round, 1)); background:linear-gradient(var(--halcyon-surface-2, transparent), var(--halcyon-surface-2, transparent)), var(--primary-background-color, #fff); box-shadow:0 2px 10px rgb(0 0 0 / .16); text-align:left; }
  .clb b::first-letter { text-transform:uppercase; } .clb b { display:block; font-size:var(--fs, calc(17px * var(--k))); line-height:1.15; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .clb b small { font-size:.7em; margin-left:1px; } .clb span { font-size:calc(12.5px * var(--k)); line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .wxs.rows { grid-template-columns:minmax(0, 1fr); grid-auto-rows:minmax(0, 1fr); gap:0; } .wxs.rows .wxd { display:grid; grid-template-columns:minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, max-content); align-items:center; gap:10px; }
  .wxs.rows .wxd > * { font-size:var(--fs, calc(min(16px, 52cqh) * var(--k))); text-align:left; } .wxs.rows .wxd ha-icon { --mdc-icon-size:calc(min(28px, 84cqh) * var(--k)); } .wxs.rows .wxd b { text-align:right; } .wxs.rows .wxd small + small, .wxs.rows .wxd b + small { min-width:2.2em; text-align:right; } .wxs.rows .wxr { display:none; }
  .wxs.rows .wxd > small:first-child { font-size:var(--fs, calc(min(16px, 52cqh) * var(--k))); } .wxs.rows .wxd:first-child > small:first-child { color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  :is(.wx, .wxs).color ha-icon { color:#8fa3b0; } :is(.wx, .wxs).color ha-icon:is([icon*="rainy"], [icon*="pouring"]) { color:#4a9fe0; } :is(.wx, .wxs).color ha-icon:is([icon*="sunny"], [icon*="partly-cloudy"], [icon*="lightning"]) { color:#f2b632; } :is(.wx, .wxs).color ha-icon[icon*="night"] { color:#8a93d6; } :is(.wx, .wxs).color ha-icon:is([icon*="snow"], [icon*="hail"]) { color:#6fb9dc; }
  .k-effect, .k-media { overflow:hidden; } .k-effect:not([data-act]) { pointer-events:none; } .drw { display:block; width:100%; height:100%; object-fit:contain; } .drw.fill { object-fit:cover; } .flm video { display:block; width:100%; height:100%; object-fit:contain; pointer-events:none; } .flm.fill video { object-fit:cover; } .ddm { position:absolute; inset:0; background:#000; pointer-events:none; }
  .fx, .fx > span { position:absolute; inset:0; overflow:hidden; border-radius:inherit; } .fx i { position:absolute; animation:var(--t) linear var(--d) infinite; } .fx svg { display:block; overflow:visible; width:100%; height:100%; fill:currentColor; }
  .fx-rain { rotate:7deg; scale:1.15; color:#e4f0fa; } .fx-rain i { top:0; width:2px; border-radius:2px; background:linear-gradient(transparent, currentColor 60%); box-shadow:0 0 1.5px rgb(50 95 140 / .45); animation-name:hx-fx-rain; }
  .fx-snow { color:#fff; } .fx-snow i { top:0; border-radius:50%; background:currentColor; box-shadow:0 0 3px rgb(70 100 130 / .4); animation-name:hx-fx-snow; }
  .fx-stars { color:#ffe9a8; } .fx-stars i { border-radius:50%; background:currentColor; box-shadow:0 0 4px currentColor; animation-name:hx-fx-star; animation-timing-function:ease-in-out; }
  .fx-clouds { color:#dfe7ec; } .fx-clouds i { width:max(60%, 60cqh); aspect-ratio:2.4; background:radial-gradient(closest-side at 32% 62%, currentColor, transparent), radial-gradient(closest-side at 62% 45%, currentColor, transparent), radial-gradient(closest-side at 78% 66%, currentColor, transparent); filter:blur(8px); animation-name:hx-fx-drift; animation-direction:alternate; animation-timing-function:ease-in-out; }
  .fx-fog { color:#c9d3da; } .fx-fog i { left:-20%; width:140%; height:16%; border-radius:999px; background:linear-gradient(90deg, transparent, currentColor 30%, currentColor 70%, transparent); filter:blur(6px); animation-name:hx-fx-drift; animation-direction:alternate; animation-timing-function:ease-in-out; }
  .fx-sun { color:#ffd98a; } .fx-sun i { right:-30cqh; top:-45cqh; width:150cqh; aspect-ratio:1; background:radial-gradient(closest-side, #fff 6%, currentColor 16%, color-mix(in srgb, currentColor 35%, transparent) 42%, transparent); animation-name:hx-fx-glow; animation-timing-function:ease-in-out; }
  .fx-lightning { color:#fff; } .fx-lightning i { inset:0; background:radial-gradient(circle at 65% 0, currentColor, transparent 75%); animation-name:hx-fx-flash; opacity:0; --o:.75; }
  .fx.own > span { color:inherit; }
  @keyframes hx-fx-rain { from { transform:translateY(-30cqh); } to { transform:translateY(115cqh); } } @keyframes hx-fx-snow { from { transform:translate(0, -10px); } 50% { transform:translate(var(--x), 52cqh); } to { transform:translate(0, 106cqh); } }
  @keyframes hx-fx-glow { 0%, 100% { opacity:.8; } 50% { opacity:1; } } @keyframes hx-fx-star { 0%, 100% { opacity:.25; } 50% { opacity:1; } } @keyframes hx-fx-drift { from { transform:translateX(-9%); } to { transform:translateX(9%); } } @keyframes hx-fx-flash { 0%, 91%, 100% { opacity:0; } 93%, 95% { opacity:var(--o, 1); } }
  .k-icon .ic { animation:var(--mv); } /* (around its own middle, wherever it is in its place) */
  @keyframes hx-mv-spin { to { transform:rotate(360deg); } } @keyframes hx-mv-swing { 0%, 100% { transform:rotate(-8deg); } 50% { transform:rotate(8deg); } } @keyframes hx-mv-float { 0%, 100% { transform:translateY(5%); } 50% { transform:translateY(-5%); } }
  @keyframes hx-mv-slide { 0%, 100% { transform:translateX(-6%); } 50% { transform:translateX(6%); } } @keyframes hx-mv-pulse { 0%, 100% { transform:none; } 50% { transform:scale(1.07); } } @keyframes hx-mv-blink { 0%, 100% { opacity:1; } 50% { opacity:.25; } }
  @keyframes hx-mv-shake { 0%, 76%, 100% { transform:none; } 80%, 88%, 96% { transform:translateX(-2.5%) rotate(-2deg); } 84%, 92% { transform:translateX(2.5%) rotate(2deg); } }
  @media (prefers-reduced-motion: reduce) { .pc, .k-icon .ic { animation:none !important; } }
  .ldr { display:flex; align-items:center; justify-content:center; gap:8%; width:100%; height:100%; } .ldr :is(svg, i) { animation:var(--t) linear var(--d) infinite; } .ldr i { background:currentColor; }
  .ldr.spinner svg { width:min(100cqw, 100cqh); height:min(100cqw, 100cqh); animation-name:hx-ld-turn; } .ldr path { fill:none; stroke:currentColor; }
  .ldr.dots i { width:min(22cqw, 60cqh); height:min(22cqw, 60cqh); border-radius:50%; animation-name:hx-ld-dot; animation-timing-function:ease-in-out; }
  .ldr.bars { gap:6%; } .ldr.bars i { width:min(14cqw, 30cqh); height:80%; border-radius:999px; animation-name:hx-ld-bar; animation-timing-function:ease-in-out; }
  .ldr:is(.dots, .bars) i:nth-child(2) { animation-delay:calc(var(--d) + var(--t) * .15); } .ldr:is(.dots, .bars) i:nth-child(3) { animation-delay:calc(var(--d) + var(--t) * .3); } .ldr.bars i:nth-child(4) { animation-delay:calc(var(--d) + var(--t) * .45); }
  .ldr.pulse i { width:min(90cqw, 90cqh); height:min(90cqw, 90cqh); border-radius:50%; animation-name:hx-ld-pulse; animation-timing-function:ease-out; }
  .ldr.line { position:relative; overflow:hidden; height:min(100%, 8px); border-radius:999px; background:color-mix(in srgb, currentColor 18%, transparent); } .ldr.line i { position:absolute; left:0; width:40%; height:100%; border-radius:inherit; animation-name:hx-ld-line; animation-timing-function:ease-in-out; }
  .ldr.still :is(svg, i) { animation:none; }
  @keyframes hx-ld-turn { to { transform:rotate(360deg); } } @keyframes hx-ld-dot { 0%, 60%, 100% { opacity:.3; transform:scale(.7); } 30% { opacity:1; transform:none; } } @keyframes hx-ld-bar { 0%, 100% { transform:scaleY(.35); } 50% { transform:none; } }
  @keyframes hx-ld-pulse { from { transform:scale(.3); opacity:1; } to { transform:none; opacity:0; } } @keyframes hx-ld-line { from { transform:translateX(-100%); } to { transform:translateX(250%); } }
  @media (prefers-reduced-motion: reduce) { .ldr :is(svg, i) { animation:none; } .fx i { animation:none; } .fx :is(.fx-rain, .fx-snow) i { top:var(--y); } }
  .tbw { width:100%; height:100%; overflow:auto; scrollbar-width:none; display:grid; align-content:safe center; } .tb { width:100%; border-collapse:collapse; font-size:var(--fs, calc(14px * var(--k))); line-height:1.35; font-variant-numeric:tabular-nums; } .tb.fix { table-layout:fixed; }
  .tb :is(th, td) { padding:.45em .5em; font-weight:var(--w, calc(450 + var(--halcyon-weight-shift, 0))); overflow-wrap:anywhere; } .tb th { font-size:.86em; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); } .tb ha-icon { --mdc-icon-size:1.25em; margin-right:.35em; vertical-align:-.2em; }
  .tb:is(.l-rows, .l-grid) tr + tr > *, .tb:is(.l-rows, .l-grid) thead + tbody tr:first-child > * { border-top:1px solid var(--halcyon-line, var(--divider-color, rgba(127,127,127,.25))); } .tb.l-grid :is(th, td) + :is(th, td) { border-left:1px solid var(--halcyon-line, var(--divider-color, rgba(127,127,127,.25))); }
  .tb.str tbody tr:nth-child(odd) { background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
  ${FLUID}
`;
// ---------- Fluid cards ----------
// fluid: true on the other cards that lie down by nature: how each one stands up once it is narrow
const box = "ha-card { container-type:inline-size; }", narrow = (css, w = 230) => `@container (max-width:${w}px) { ${css} }`;
const fluid = {
  "halcyon-canvas-card": css.replace(/@(?:container|media)[^{]*|(-?[\d.]+)px/g, (m, n) => (n ? `calc(${n} * max(.8px, var(--hu, 1px)))` : m)),
  "halcyon-media-card": box + narrow(`
    .wrap { flex-direction:column; align-items:stretch; justify-content:space-between; gap:12px; } .wrap .cover { width:72px; } .wrap .info { flex:none; width:100%; } .wrap .row { justify-content:space-between; }
    .wrap.art .cover { width:100%; height:calc(100cqw - 36px); flex:0 1 auto; min-height:56px; } .wrap.art .cover img { width:100%; height:100%; }`, 260),
  "halcyon-modes-card": narrow(`
    .row:not(.chips) { grid-auto-flow:row; grid-template-columns:minmax(0, 1fr) !important; } .row:not(.cols, .chips, .slim) { grid-template-rows:none; grid-auto-rows:minmax(48px, 1fr); overflow:visible; }
    .row:not(.cols, .chips, .slim) > .m { flex-direction:row; align-items:center; justify-content:flex-start; gap:12px; min-height:48px; padding:8px 14px; } .row:not(.cols, .chips, .slim) .bubble { flex:none; }`, 285),
  "halcyon-energy-card": narrow(".hd { flex-direction:column; align-items:stretch; gap:10px; } .hd .seg { width:100%; box-sizing:border-box; } .hd .seg button { flex:1; padding-inline:4px; text-align:center; }"),
  "halcyon-energy-tips-card": box + narrow(".hd { flex-wrap:wrap; }"),
  "halcyon-security-card": box + narrow(`
    .al { flex-direction:column; align-items:flex-start; gap:8px; } .arms { grid-template-columns:repeat(2, minmax(0, 1fr)); height:auto; } .arms .arm { min-height:40px; }
    .r { grid-template-columns:auto minmax(0, 1fr); height:auto; row-gap:2px; } .r .ic { grid-row:span 2; } .r > b { grid-column:2; justify-self:start; }`),
  "halcyon-vacuum-card": box + narrow(".top { flex-direction:column; align-items:flex-start; gap:8px; }", 200),
  // the slider stands up when its place is at least three quarters as tall as wide; Dot fills its rows of dots from the bottom (halcyon-light.js draws the handle)
  "halcyon-light-card": box + narrow(`
    .top { flex-direction:column; align-items:flex-start; gap:8px; } .wrap .top .tx { width:100%; min-width:0; flex:none; }
    .top .tx b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:100%; }
    .wrap .lt { max-width:100%; box-sizing:border-box; } .wrap .lt button { flex:0 1 40px; min-width:0; padding:0; }`, 160) + narrow(`
    .wrap { padding:12px; gap:10px; } .wrap .top { align-items:center; } .wrap .top .tx { text-align:center; align-items:center; } .wrap .lb { justify-content:center; } .wrap .sws { gap:8px; } .wrap .sv, .wrap .slider, .wrap .ls { min-height:44px; }
    .wrap .bubble { width:40px; height:40px; --mdc-icon-size:20px; }
    .wrap .top .tx b { order:2; font-size:11px; font-weight:calc(450 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .wrap .top .tx small { font-size:22px; line-height:1.2; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; color:var(--halcyon-text, var(--primary-text-color)); }
    .wrap .lt { width:100%; padding:3px; } .wrap .lt button { flex:1; --mdc-icon-size:16px; }
    .wrap .fx { flex:none; width:40px; padding:0; margin:0; justify-content:center; border-radius:var(--halcyon-circle, 50%); } .wrap .fx span { display:none; }
    .wrap .fx.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } @container style(--halcyon-style: tactile) { .wrap .fx.on { box-shadow:inset 0 0 0 2px var(--halcyon-on-ink, currentColor); } }
    .wrap .lb:has(.pick) { display:flex; } .wrap .pick { display:grid; flex:none; width:40px; border-radius:var(--halcyon-circle, 50%); } .lb:has(.pick) .sws, .wrap:has(.lt [data-m=hue]) .sws, .wrap:has(.lt [data-m=hue]) .lb:not(:has(.fx)) { display:none; }`, 130) + `
    .sv { container:sv / size; } .sv > * { min-height:0; }
    @container sv (max-aspect-ratio: 4/3) {
      .slider { cursor:ns-resize; --go:1.5 1; }
      .slider i { clip-path:inset(calc(100% - var(--f)) 0 0 0 round var(--r) var(--r) 0 0); }
      .slider i::after { left:50%; top:auto; bottom:calc(var(--f) - 12px); width:28px; height:4px; translate:-50% 0; }
      @container style(--halcyon-style: dot) { .slider i { clip-path:none; mask:var(--dots), linear-gradient(0deg, #000 round(up, var(--p), 13px), transparent round(up, var(--p), 13px)) !important; mask-composite:intersect !important; } }
    }`,
  "halcyon-weather-card": box + narrow(".days { grid-template-columns:repeat(3, minmax(0, 1fr)) !important; } .days .d:nth-child(n+4) { display:none; } .now { flex-direction:column; }"),
  "halcyon-compact-weather": box + narrow(".wrap { flex-direction:column; align-items:flex-start; justify-content:center; gap:8px; }", 200),
  "halcyon-welcome-card": narrow(".chips { flex-direction:column; align-items:stretch; } .chips .chip { max-width:100%; min-width:0; box-sizing:border-box; } .chips .chip > :first-child { flex:none; } .chips .chip span { min-width:0; } .chips .chip :is(b, small) { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }", 260),
  "halcyon-network-totals": narrow(".th { flex-direction:column; align-items:flex-start; gap:8px; } .th .nowc { max-width:100%; box-sizing:border-box; padding-inline:8px; } .tg { grid-template-columns:minmax(0, 1fr) !important; } .tt { min-width:0; max-width:100%; box-sizing:border-box; } .th .nowc i { flex:none; }"),
};
fluid["halcyon-weather-backdrop-card"] = fluid["halcyon-weather-card"];
fluid["halcyon-welcome-glass-card"] = fluid["halcyon-welcome-card"];
export default { shape, progress, loader, table, callout, effect, media, films, edges, motion, now, words, step, part, fluid };
