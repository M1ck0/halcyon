// The Canvas card: a card you arrange yourself, with no code.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
//
// Each piece (a name, a reading, a button, a slider, a graph, a picture, a clock, a part of a device's panel, a whole card) sits on
// a grid: at: [column, row, width, height], counted in cells. Columns share the card's width, so a layout keeps its shape at any
// size. On a narrow card (a phone) each piece goes to its own place there (phone: [...]), or without one, the pieces stack in
// reading order. Where the pieces go on a wide card is worked out in halcyon-cards.js, as the card's size follows from it. The
// editor is a full screen studio (halcyon-canvas-studio in halcyon-editor.js): drag, resize, undo, and plain settings for every piece.
const shared = window.__halcyonShared;
const { esc, num, hourOf, fmt, hm, partOfDay, say, wx, WX_ICON, cssVal, hexOf, inkFor, gradCss, gradInk, gradMuted, cvBasic, isObj, meets, inPreview,
  editorEl, HalcyonCard, CTL_MODE, CTL_FAN, CTL_SWING, CTL_PRESET, label, icn, popupHost, CV, cvPx, cvU, CV_FULL, cvFree, cvAt, cvInside, cvCols,
  cvRow, CV_NONE, cvBack, cvRowRoom, cvRows, cvWide, CV_COLORS, cvColor, CV_FONTS, CV_FOCUS, cvSlide, cvPoly, cvPops, bring } = shared;

// layout: free: places are counted the same, in parts of a cell too, and pieces may lie over each other (the later in the
// list on top). The whole arrangement grows and shrinks with the card's width, like a picture, so nothing in it shifts.
// A piece may reach over the card's inner space, up to its edge
// placed freely, everything grows with the card: --hu is what one pixel is on it (1px on the grid). A size someone set follows it
// all the way; the card's own sizes stop at 80%, so they stay readable on a phone. (An old browser keeps plain pixels.)
const CV_HU = (() => { try { CSS.registerProperty({ name: "--hu", syntax: "<length>", inherits: true, initialValue: "1px" }); return true; } catch (e) { return e?.name === "InvalidModificationError"; } })();

// a picture or a room holds the pieces lying on it: they move with it, and on a phone they stay on it. Lines, rooms and
// pictures may lie over other pieces without pushing them away
const cvHolds = (p) => ["picture", "room", "shape", "progress", "effect", "media"].includes(p?.type) && !cvBack(p) && !cvRowRoom(p), cvLayer = (p) => cvHolds(p) || p?.type === "line" || p?.type === "callout";
const cvOn = (pieces, at, i) => { const a = at[i], x = a[0] + a[2] / 2, y = a[1] + a[3] / 2, size = (b) => b[2] * b[3]; let best = -1;
  if (!cvBack(pieces[i])) pieces.forEach((p, k) => { const b = at[k]; if (k !== i && cvHolds(p) && b && b[2] && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]
    && (!cvHolds(pieces[i]) || size(b) + (k < i) / 99 > size(a)) && (best < 0 || size(b) < size(at[best]))) best = k; });
  return best; };

// on a phone: a piece's own phone place, or (for the rest) reading order, small pieces two to a row, the rest full width
const cvMap = (pieces) => (pieces || []).some((p) => (p?.type === "room" && !cvRowRoom(p)) || p?.type === "line");
// a callout points at something in the picture beside it, so a card with one keeps its arrangement too, at its full height
const cvStays = (pieces) => cvMap(pieces) || (pieces || []).some((p) => p?.type === "callout");
const cvPhone = (pieces, wide, cols, free) => {
  // a home map, and pieces placed freely, keep their shape on a phone, smaller, until you arrange them for phones yourself
  if ((free || cvStays(pieces)) && !pieces.some((p) => cvAt(p?.phone))) return wide.map((a) => [...a]);
  const out = pieces.map((p) => { if (cvBack(p)) return [...CV_NONE]; const a = cvAt(p?.phone, free); return a && cvInside(a, cols, free); });
  let y = out.reduce((m, a) => (a ? Math.max(m, a[1] + a[3]) : m), 0), x = 0, rowH = 0;
  // a piece on a picture stays on it, in the same spot, and takes no room of its own
  const on = pieces.map((_, i) => (out[i] ? -1 : cvOn(pieces, wide, i)));
  const order = pieces.map((_, i) => i).filter((i) => !out[i] && on[i] < 0).sort((a, b) => wide[a][1] - wide[b][1] || wide[a][0] - wide[b][0]);
  for (const i of order) {
    const half = wide[i][2] <= cols / 3, w = half ? cols / 2 : cols, h = wide[i][3];
    if (x + w > cols) { y += rowH; x = 0; rowH = 0; }
    out[i] = [x, y, w, h]; x += w; rowH = Math.max(rowH, h);
    if (x >= cols) { y += rowH; x = 0; rowH = 0; }
  }
  const follow = (i) => { if (out[i]) return out[i]; const k = on[i], p = follow(k), a = wide[i], b = wide[k], f = p[2] / b[2];
    const w = Math.min(p[2], Math.max(1, Math.round(a[2] * f))), h = Math.min(p[3], a[3]);
    return (out[i] = [p[0] + Math.min(Math.max(0, Math.round((a[0] - b[0]) * f)), p[2] - w), p[1] + Math.min(Math.max(0, a[1] - b[1]), p[3] - h), w, h]); };
  on.forEach((k, i) => { if (k >= 0) follow(i); });
  return out;
};

// dark or white text on a colour someone picked; "" leaves it to the theme
const cvInk = (v) => { let c = cssVal(v); if (CV_COLORS.includes(c)) { const st = getComputedStyle(document.documentElement); c = st.getPropertyValue(`--halcyon-${c}`).trim() || (c === "accent" ? st.getPropertyValue("--primary-color").trim() : ""); } return c && hexOf(c) ? inkFor(c) : ""; };

// how a colour mixes into a background picture (CSS blend modes), with plain names
const CV_MIX = [["multiply", "Darker"], ["screen", "Lighter"], ["overlay", "Rich"], ["soft-light", "Soft"], ["luminosity", "Coloured"]];
const CV_SIZE = { s: 0.72, m: 0.86, l: 1, xl: 1.3 };

const CV_TAP = { bars: "none", weather: "more-info", button: "toggle", reading: "more-info", icon: "more-info", graph: "more-info", name: "more-info", picture: "more-info", ring: "more-info", days: "more-info", room: "popup", line: "more-info", switch: "toggle", callout: "more-info", player: "more-info" };
// ----- Home map pieces. A room is a shape that colours with its lights, its temperature or a state, and shows motion; given
// an area it finds its own lights, motion sensors and temperature. A spot is one device on the map, and a line joins
// pieces or draws a wall, and can follow a state too (a network link that is down)
const CV_MOTION = ["motion", "occupancy", "presence", "moving"], CV_SWITCH = ["light", "switch", "fan", "input_boolean", "siren", "humidifier"];
const CV_ROOM_CTL = ["light", "switch", "fan", "cover", "climate", "media_player", "lock", "input_boolean", "vacuum", "humidifier", "valve", "water_heater"];
const cvList = (v) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []).filter((x) => typeof x === "string" && /^[a-z_]+\.\w+$/.test(x));
const cvAreaId = (h, a) => { if (!a || !h?.areas) return null; if (h.areas[a]) return a; const low = String(a).toLowerCase(); return Object.values(h.areas).find((x) => x.name?.toLowerCase() === low)?.area_id || null; };
const CV_AREAS = new WeakMap(); // the entities in each area, worked out once for each version of the entity registry
const cvAreaEnts = (h, a) => {
  const id = cvAreaId(h, a), E = h?.entities; if (!id || !E) return [];
  let m = CV_AREAS.get(E); if (!m) CV_AREAS.set(E, (m = new Map()));
  if (!m.has(id)) { const D = h.devices || {}; m.set(id, Object.keys(E).filter((e) => { const r = E[e]; return !r.hidden && !r.entity_category && (r.area_id || D[r.device_id]?.area_id) === id; })); }
  return m.get(id).filter((e) => h.states?.[e]);
};
// m:ss, or h:mm:ss from an hour on
const cvPlayTime = (sec) => { const t = Math.max(0, Math.floor(sec)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`; };

// the devices of a switcher, as { entity, name, image }
const cvDevs = (p) => (p?.type === "switcher" ? cvSeries({ entities: p.entities }) : []);
// what a room is made of: its lights, motion sensors and temperature, given or from its area
const cvRoom = (h, p) => {
  const S = h?.states || {}, own = p?.area ? cvAreaEnts(h, p.area) : [], dc = (e) => S[e]?.attributes?.device_class, aid = cvAreaId(h, p?.area);
  const lights = p?.lights != null ? cvList(p.lights) : own.filter((e) => e.startsWith("light."));
  const motion = p?.motion != null ? cvList(p.motion) : own.filter((e) => e.startsWith("binary_sensor.") && CV_MOTION.includes(dc(e)));
  const temp = p?.temperature != null ? cvList(p.temperature)[0] : own.find((e) => e.startsWith("sensor.") && dc(e) === "temperature");
  return { own, lights, motion, temp, name: p?.name || (aid ? h.areas[aid].name : "") || (p?.entity ? S[p.entity]?.attributes?.friendly_name || "" : "") };
};
// a device that is down: unavailable, a connection that is off, or a problem that is on
const cvBad = (s) => !s || s.state === "unavailable" || s.state === "unknown" || (s.attributes?.device_class === "connectivity" && s.state === "off") || (s.attributes?.device_class === "problem" && s.state === "on");
// a temperature's colour: blue when cold, green when comfortable, orange and then red when warm
const cvHeat = (t, unit, cold, warm) => { const f = /F/.test(unit || ""), lo = num(cold, f ? 64 : 18), hi = num(warm, f ? 77 : 25); return t < lo ? "blue" : t <= hi ? "green" : t <= hi + (f ? 5 : 3) ? "orange" : "red"; };
const cvSpotTap = (p) => (CV_SWITCH.includes(String(p?.entity || "").split(".")[0]) ? "toggle" : "more-info");
// Rings and stages count a number, or the time since something started. When it started: a date and time helper, a
// timestamp sensor, or when anything else last changed (a switch turned on). A time-only helper is today at that time,
// or yesterday if that is still to come
const cvSince = (s) => {
  if (!s) return null; const a = s.attributes || {};
  if (a.has_date === false && Number.isFinite(a.timestamp)) { const d = new Date(); d.setHours(0, 0, 0, 0); let t = d.getTime() + a.timestamp * 1000; if (t > Date.now()) t -= 864e5; return t; }
  if (Number.isFinite(a.timestamp) && a.timestamp > 0) return a.timestamp * 1000;
  // a date helper or a time sensor without a time is not running; anything else counts from when it last changed
  const t = Date.parse(s.state); return Number.isFinite(t) ? t : /^(input_datetime|sensor|datetime)\./.test(s.entity_id) ? null : Date.parse(s.last_changed) || null;
};
const CV_STILL = ["off", "unavailable", "unknown", "idle", "paused", "stopped", "closed", "not_home"]; // a `running` entity in one of these doesn't count
const cvDur = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60);
  return h && m % 60 ? say("canvas.hours_minutes", { h, m: m % 60 }) : h ? say("canvas.hours", { n: h }) : say("canvas.minutes", { n: m }); };
const cvClock = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return [`${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}`, String(t % 60).padStart(2, "0")]; };
// a moment as a reader says it: 9:00 PM, Tomorrow 1:00 PM, or the weekday further off. From a date, a time stamp in
// seconds or milliseconds, or a date and time helper's state
const cvWhen = (x, h) => {
  const n = Number(x), t = Number.isFinite(n) && String(x).trim() !== "" ? (n < 1e11 ? n * 1000 : n) : Date.parse(String(x).replace(" ", "T"));
  if (!Number.isFinite(t)) return String(x ?? "");
  const lang = h?.locale?.language || undefined, time = new Date(t).toLocaleTimeString(lang, hm(h)), day = (v) => new Date(v).setHours(0, 0, 0, 0);
  const d = Math.round((day(t) - day(Date.now())) / 864e5);
  return d === 0 ? time : d === 1 ? say("canvas.tomorrow_at", { time }) : d === -1 ? say("canvas.yesterday_at", { time }) : `${new Date(t).toLocaleDateString(lang, { weekday: "short" })} ${time}`;
};
// the stretches an entity was on, as [start, end] in ms (end: null while it still is), from its history
const cvRuns = (hist) => { const out = []; let at = null;
  for (const x of hist) { const on = !CV_STILL.includes(x.s); if (on && at == null) at = x.t; else if (!on && at != null) { out.push([at, x.t]); at = null; } }
  if (at != null) out.push([at, null]); return out; };
// a days piece counts a number (the day's last, highest or lowest value) rather than the time something was on
const CV_DAYNUM = ["last", "max", "min"];
const cvDayNum = (p, s) => CV_DAYNUM.includes(p?.per_day) || (!["longest", "total"].includes(p?.per_day) && /^(sensor|input_number|number|counter)\./.test(p?.entity || "") && Number.isFinite(parseFloat(s?.state)));
// A choice: a pill for each option of a list a device has. For each list: the attribute that holds the one picked now
// ("" for the state), the action that picks one and its field, and plain names and icons for the usual values
const CV_CHOICE = { options: ["", "select_option", "option", null], hvac_modes: ["", "set_hvac_mode", "hvac_mode", CTL_MODE], fan_modes: ["fan_mode", "set_fan_mode", "fan_mode", CTL_FAN],
  swing_modes: ["swing_mode", "set_swing_mode", "swing_mode", CTL_SWING], preset_modes: ["preset_mode", "set_preset_mode", "preset_mode", CTL_PRESET], available_modes: ["mode", "set_mode", "mode", null],
  operation_list: ["", "set_operation_mode", "operation_mode", null] };
// the list a kind of device offers when none is named
const CV_CHOICE_OF = { select: "options", input_select: "options", climate: "hvac_modes", fan: "preset_modes", humidifier: "available_modes", water_heater: "operation_list" };
const cvChoiceList = (p, s) => { const d = String(p?.entity || "").split(".")[0], a = CV_CHOICE[p?.attribute] && p.attribute !== "options" ? p.attribute : CV_CHOICE_OF[d];
  return a && (a !== "options" || d === "select" || d === "input_select") && Array.isArray(s?.attributes?.[a]) ? a : null; };
// Several lines in one graph, and bars: each line or bar as { entity, name, color }, from entities (IDs or objects),
// or the piece's one entity. Lines without a colour of their own take these in turn
const CV_LINES = ["accent", "orange", "green", "purple", "cyan", "red", "yellow", "teal", "blue"];
const cvSeries = (p) => { const list = Array.isArray(p?.entities) && p.entities.length ? p.entities : p?.entity ? [p.entity] : [];
  return list.map((x) => (typeof x === "string" ? { entity: x } : isObj(x) ? x : null)).filter((x) => x && typeof x.entity === "string" && /^[a-z_]+\.\w+$/.test(x.entity)); };
// bars from long-term statistics: how long each period is, how many of them by default, and the start of the one now
const CV_PERIOD = { hour: [36e5, 24], day: [864e5, 7], week: [7 * 864e5, 8], month: [30 * 864e5, 12] };
const cvPeriodStart = (period, t = Date.now()) => { if (period === "hour") return new Date(hourOf(t));
  const d = new Date(t); d.setHours(0, 0, 0, 0); if (period === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); if (period === "month") d.setDate(1); return d; };
const cvPeriodBack = (d, period, n) => { const x = new Date(d); if (period === "month") x.setMonth(x.getMonth() - n); else if (period === "week") x.setDate(x.getDate() - 7 * n); else if (period === "day") x.setDate(x.getDate() - n); else x.setTime(x.getTime() - n * 36e5); return x; };
// a field writes to these, with their own set_value
const CV_FIELD = ["input_number", "number", "input_text", "text"];
// a list's rows: "text | value" in a line of text, or an object with a name and a value
const cvRow1 = (x) => {
  if (x == null || x === "") return null;
  if (isObj(x)) { const t = x.text ?? x.name ?? x.title ?? x.label ?? "", v = x.value ?? x.state ?? ""; return { t: String(t), v: v === "" ? "" : String(v), icon: typeof x.icon === "string" ? x.icon : "" }; }
  const str = String(x), at = str.lastIndexOf(" | ");
  return at < 0 ? { t: str, v: "", icon: "" } : { t: str.slice(0, at), v: str.slice(at + 3), icon: "" };
};
// a stage list as given: only stages with a number to start from, in order
const cvStages = (p) => (Array.isArray(p?.stages) ? p.stages : []).filter((x) => isObj(x) && Number.isFinite(num(x.from))).sort((a, b) => num(a.from) - num(b.from));
// the parts of a device's panel a piece can show (Adaptive card blocks), with plain names
const CV_PARTS = [["head", "Name and status"], ["target", "Temperature dial"], ["tiles", "Readings"], ["modes", "Modes"], ["presets", "Presets"], ["speed", "Speed"], ["actions", "Buttons"],
  ["now", "Now playing"], ["remote", "Remote control"], ["apps", "Apps"], ["speakers", "Speakers"], ["chart", "Graph"], ["options", "Settings"], ["alert", "Alerts"], ["status", "Status"], ["hint", "Hint"]];

// the title of a piece's own pop-up: the one given, or what the piece itself says
const cvPopTitle = (p, h) => p?.popup?.title || p?.name || (p?.text && !p.text.includes("{") ? p.text : "") || h?.states?.[p?.entity]?.attributes.friendly_name || "";
// a starting set of pieces for one device: its name, its reading, a button, a slider and a graph where they fit
const cvFromEntity = (hass, id, top = 0, cols = CV.cols) => {
  const s = hass?.states?.[id]; if (!s) return [];
  const d = id.slice(0, id.indexOf(".")), numeric = Number.isFinite(parseFloat(s.state)), h = cols / 2, out = [];
  out.push({ type: "name", entity: id, at: [0, top, cols, 1] });
  const canSwitch = ["light", "switch", "fan", "input_boolean", "cover", "media_player", "lock", "climate", "humidifier", "vacuum", "valve", "scene", "script", "button", "siren"].includes(d);
  if (numeric || d === "climate") out.push({ type: "reading", entity: id, ...(d === "climate" ? { attribute: "current_temperature", unit: "°" } : {}), at: [0, top + 1, canSwitch ? h : cols, 2] });
  else out.push({ type: "reading", entity: id, at: [0, top + 1, canSwitch ? h : cols, 2] });
  if (canSwitch) out.push({ type: "button", entity: id, at: [h, top + 1, h, 2] });
  if (cvSlide(s)) out.push({ type: "slider", entity: id, at: [0, top + 3, cols, 1] });
  if (numeric && d === "sensor") out.push({ type: "graph", entity: id, at: [0, top + 3, cols, 3] });
  return out;
};

const CV_BASIC = ["shape", "progress", "loader", "table", "callout", "effect", "media"];
class CanvasCard extends HalcyonCard {
  static options = ["pieces", "layout", "groups", "columns", "rows", "row_height", "min_rows", "background", "gradient", "see_through", "glass", "outline", "accent"]; // its editor is the studio, not a form
  // (the studio looks which parts a device's panel has by drawing them, so it needs the Adaptive card's file)
  static async getConfigElement() { const [el] = await Promise.all([editorEl("halcyon-canvas-editor"), bring("adaptive")]); return el; }
  // Pieces with "Show it" conditions: the card works them out itself, so the list keeps its order (a tap knows its piece)
  // and the studio can draw a hidden piece faint instead of leaving it out. Returns what showed, so a change draws again
  // A switcher shows one of several devices: every piece about the first device in its list shows the one picked instead,
  // also in its conditions, templates and actions. A device's own image takes the place of the first one's picture
  _follow(all) {
    if (this._studio || !this._picked || !Array.isArray(all)) return all;
    const swaps = all.map((p) => { const l = cvDevs(p), to = l.find((x) => x.entity === this._picked[l[0]?.entity]); return to && to !== l[0] ? [l[0].entity, to] : null; }).filter(Boolean); if (!swaps.length) return all;
    const key = JSON.stringify(swaps); if (this._fkey === key && this._ffor === all) return this._fall;
    this._fkey = key; this._ffor = all;
    return (this._fall = all.map((p) => { if (p?.type === "switcher") return p; let q = p;
      for (const [from, to] of swaps) { const s = JSON.stringify(q); if (!s.includes(from)) continue; const mine = q.entity === from;
        q = JSON.parse(s.replace(new RegExp(`(?<![\\w.])${from.replace(/[^\w]/g, "\\$&")}(?!\\w)`, "g"), () => to.entity)); if (mine && q.type === "picture" && to.image) q.image = String(to.image); }
      return q; }));
  }
  _pickDev(i, k) {
    const l = cvDevs((this._c.pieces || [])[i]); if (this._studio || !l[k]) return; this._fire("haptic", "selection");
    this._picked = { ...this._picked, [l[0].entity]: l[k].entity }; this._armed = null; this._draft = {};
    this._redraw(); if (this._realH) this.hass = this._realH; // (graphs load the new device's history)
  }
  _shown() { if (this._given) this._c.pieces = this._follow(this._given.pieces); return (this._c.pieces || []).map((p) => (this._ok(p) ? 1 : 0)).join(""); }
  _ok(p) {
    const v = p?.visibility; if (v == null || (Array.isArray(v) && !v.length)) return true;
    try { return meets(v, { h: this._h, tpl: (t) => this._text(t), mq: (q) => this._mq(q), own: typeof p.entity === "string" ? p.entity : undefined }); } catch { return true; }
  }
  _ids() { return (this._c.pieces || []).flatMap((p) => [p?.entity, p?.since, p?.running, ...(p?.type === "room" ? (({ lights, motion, temp }) => [...lights, ...motion, temp])(cvRoom(this._h, p)) : []), ...[p?.goal, p?.min, p?.max].filter((x) => typeof x === "string" && /^[a-z_]+\.\w+$/.test(x)), ...(Array.isArray(p?.visibility) ? p.visibility.map((v) => v?.entity) : []),
    ...((p?.type === "graph" || p?.type === "bars" || p?.type === "switcher") ? cvSeries(p).map((x) => x.entity) : []), ...(p?.src || p?.type === "table" || p?.type === "text" || p?.changes ? (JSON.stringify([p.rows, p.text, p.changes, p.src]).match(/\b[a-z_]+\.\w+/g) || []).filter((x) => this._s(x)) : []),
    ...(p?.type === "choice" && Array.isArray(p.options) ? p.options.flatMap((o) => [o?.entity, ...(Array.isArray(o?.active) ? o.active : [o?.active]).map((c) => c?.entity)]) : [])]).filter((x) => typeof x === "string"); }
  _deps() { return [...new Set(this._ids())]; }
  _now(p, i) { return p?.changes && shared.cvB ? shared.cvB.now(p, i, this) : p; }
  _basic() { return (this._c.pieces || []).some((p) => ["fluid", "edges", "icons", "motion", "changes"].some((k) => p?.[k]) || p?.layout === "rows" || p?.text?.includes?.("{") || CV_BASIC.includes(p?.type)); }
  _extra() {
    const clock = (this._c.pieces || []).some((p) => p?.type === "clock" || p?.type === "days" || p?.type === "timeline") ? new Date().toTimeString().slice(0, 5) : "";
    return clock + "|" + JSON.stringify(this._picked || {}) + "|" + this._coarse() + "|" + JSON.stringify(this._spick || {}) + "|" + this._armed + "|" + Object.entries(this._hist || {}).map(([k, v]) => k + v.length).join() + "|" + Object.entries(this._pts || {}).map(([k, v]) => k + v.length).join() + "|" + Object.entries(this._ser || {}).map(([k, v]) => k + v.length + (v.at(-1)?.[0] || "")).join() + "|" + Object.entries(this._stats || {}).map(([k, v]) => k + JSON.stringify(v).length).join() + "|" + Object.entries(this._fcs || {}).map(([k, v]) => k + (v[0]?.datetime || "") + JSON.stringify(v.slice(0, 12).map((f) => [f.temperature, f.condition]))).join() + "|" + (this._studio ? this.getAttribute("force-phone") + JSON.stringify(this._c.pieces) : "");
  }
  set hass(h) {
    super.hass = h;
    // graphs load their history every five minutes; a clock looks again every 20 s
    const t = Date.now(), ids = [...new Set((this._c?.pieces || []).filter((p) => p?.type === "graph" && p.entity).map((p) => `${p.entity}|${num(p.hours, 24)}`))];
    if (ids.join() !== this._gk || !this._gat || t - this._gat > 300000) { this._gk = ids.join(); this._gat = t; for (const k of ids) this._load(k); }
    // graphs with several lines load each line's history with its times; bars load long-term statistics
    const sk = [...new Set((this._c?.pieces || []).filter((p) => p?.type === "graph" && p.style !== "bars" && Array.isArray(p.entities) && p.entities.length).flatMap((p) => cvSeries(p).map((x) => `${x.entity}|${num(p.hours, 24)}`)))];
    const bk = [...new Set((this._c?.pieces || []).filter((p) => p?.type === "graph" && p.style === "bars").map((p) => this._statKey(p)).filter(Boolean))];
    if ([...sk, ...bk].join() !== this._sk || !this._sat || t - this._sat > 300000) { this._sk = [...sk, ...bk].join(); this._sat = t; for (const k of sk) this._loadT(k); for (const k of bk) this._loadStats(k); }
    // days load their history again when their entity changes, and every five minutes
    const dp = (this._c?.pieces || []).filter((p) => (p?.type === "days" || p?.type === "timeline") && p.entity), dk = dp.map((p) => `${p.entity}|${Math.min(31, Math.max(3, Math.round(num(p.days, 7))))}`);
    // (a number's today is its state now, so it needs no new history each time it changes)
    const dsig = dk.join() + "|" + dp.map((p) => (cvDayNum(p, this._s(p.entity)) ? "" : this._s(p.entity)?.last_changed)).join();
    if (dsig !== this._dk || t - (this._dat || 0) > 300000) { this._dk = dsig; this._dat = t; for (const k of new Set(dk)) this._loadDays(k); }
    // weather: Home Assistant sends each forecast it needs (by the day for today's high and low, or by the hour) and
    // sends it again when it changes
    this._wxSubs();
    // a ring or stages counting time moves every second: only its numbers change, unless it reaches a goal or a new stage
    if (!this._tk && (this._timed().length || (this._c?.pieces || []).some((p) => p?.type === "player"))) this._tk = setInterval(() => { if (!this.isConnected || !this._h) return; const was = this._ck; if (this._coarse() !== was) this._paint(); else this._live(); }, 1000);
    if (!this._tick && (this._c?.pieces || []).some((p) => p?.type === "clock" || p?.type === "days" || p?.type === "timeline")) this._tick = setInterval(() => this.isConnected && this._paint(), 20000);
  }
  async _load(k) {
    const [id, hours] = k.split("|"); if (!this._h?.callWS) return;
    const start = new Date(Date.now() - hours * 3600e3).toISOString();
    try {
      const r = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true });
      (this._pts ||= {})[k] = (r[id] || []).map((x) => num(x.s)).filter(Number.isFinite);
    } catch { (this._pts ||= {})[k] = []; }
    this._paint();
  }
  // a line's history with its times, as [time, value]
  async _loadT(k) {
    const [id, hours] = k.split("|"); if (!this._h?.callWS) return;
    try {
      const r = await this._h.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - hours * 3600e3).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true });
      (this._ser ||= {})[k] = (r[id] || []).map((x) => [(x.lu ?? x.lc) * 1000, num(x.s)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
    } catch { (this._ser ||= {})[k] = []; }
    this._paint();
  }
  // bars: what to ask the recorder for: the entities, the period and how many periods
  _statKey(p) { const ids = cvSeries(p).map((x) => x.entity); if (!ids.length) return ""; const per = CV_PERIOD[p.period] ? p.period : "day";
    return `${ids.join(",")}|${per}|${Math.min(60, Math.max(2, Math.round(num(p.count, CV_PERIOD[per][1]))))}`; }
  async _loadStats(k) {
    const [ids, period, n] = k.split("|"); if (!this._h?.callWS) return;
    const start = cvPeriodBack(cvPeriodStart(period), period, +n - 1);
    try { (this._stats ||= {})[k] = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), statistic_ids: ids.split(","), period, types: ["change", "mean", "max", "min", "sum", "state"] }) || {}; }
    catch { (this._stats ||= {})[k] = {}; }
    this._paint();
  }
  // (its first hass can come before it is on the page, and leaving the page stops its clocks and forecasts)
  connectedCallback() { if (this._h) this.hass = this._realH || this._h; }
  disconnectedCallback() { super.disconnectedCallback(); clearInterval(this._tick); clearInterval(this._tk); clearTimeout(this._armT); this._tick = this._tk = null; this._armed = null;
    for (const u of this._wxs?.values() || []) Promise.resolve(u).then((f) => f?.()).catch(() => {}); this._wxs = null; }
  // the forecasts the weather pieces need, as "entity|daily" or "entity|hourly"
  _wxWant() { return new Set((this._c?.pieces || []).filter((p) => p?.type === "weather" && typeof p.entity === "string" && p.entity.startsWith("weather."))
    .flatMap((p) => (p.show === "hours" ? [`${p.entity}|hourly`] : p.show === "days" || p.high_low !== false ? [`${p.entity}|daily`] : []))); }
  _wxSubs() {
    const want = this._wxWant(), conn = this._h?.connection; if (!conn?.subscribeMessage || !this.isConnected) return;
    this._wxs ||= new Map();
    for (const [k, u] of this._wxs) if (!want.has(k)) { Promise.resolve(u).then((f) => f?.()).catch(() => {}); this._wxs.delete(k); }
    for (const k of want) {
      if (this._wxs.has(k)) continue;
      const [entity_id, forecast_type] = k.split("|");
      const u = conn.subscribeMessage((m) => { (this._fcs ||= {})[k] = Array.isArray(m?.forecast) ? m.forecast : []; this._paint(); }, { type: "weather/subscribe_forecast", forecast_type, entity_id });
      this._wxs.set(k, u); Promise.resolve(u).catch(() => { this._wxs?.delete(k); (this._fcs ||= {})[k] = []; });
    }
  }
  // a number: as given, a number entity's state, or a template's answer
  _n(v) {
    if (v == null || v === "") return NaN; if (typeof v === "number") return v;
    const t = String(v).trim(); if (/\{[{%]/.test(t)) return num(this._text(t));
    return /^[a-z_]+\.\w+$/.test(t) ? num(this._s(t)?.state) : num(t);
  }
  // where a ring or stages piece is: { v, goal, time (counting hours), ms, idle (not running), unit, min }
  _prog(p) {
    const goal = this._n(p.goal);
    if (p.since != null) {
      const run = !p.running || !CV_STILL.includes(this._s(p.running)?.state ?? "off"), t0 = run && p.since ? cvSince(this._s(p.since)) : null;
      if (!t0) return { time: true, idle: true, v: 0, goal, unit: "h" };
      const ms = Math.max(0, Date.now() - t0); return { time: true, ms, v: ms / 36e5, goal, t0, unit: "h" };
    }
    const s = this._s(p.entity), v = num(s?.state), min = Number.isFinite(this._n(p.min)) ? this._n(p.min) : num(s?.attributes?.min, 0);
    return { v, min, goal: Number.isFinite(goal) ? goal : num(s?.attributes?.max, 100), idle: !Number.isFinite(v), unit: p.unit ?? s?.attributes?.unit_of_measurement ?? "" };
  }
  _timed() { return (this._c?.pieces || []).map((p, i) => [p, i]).filter(([p]) => (p?.type === "ring" || p?.type === "stages") && p.since != null); }
  // what changes the drawing of a timed piece, as opposed to its numbers: running or not, the goal reached, the stage
  // stage_colors on a ring: the colour of the stage it is in. true takes the stages of the card's first Stages piece that
  // has colours; a list of stages ({ from, color }) takes those
  // the colour steps of a piece: its own list of { from, color }, or { percent, color } for a percent of the goal, or the
  // stages of the card's first Stages piece that has colours
  _steps(p, goal) {
    const own = Array.isArray(p.stage_colors) ? p.stage_colors.filter(isObj).map((x) => ({ ...x, from: x.percent != null ? (num(x.percent) / 100) * num(goal) : x.from })) : null;
    return own ? cvStages({ stages: own }) : cvStages((this._c.pieces || []).find((q) => q?.type === "stages" && (q.stages || []).some((x) => x?.color)) || {});
  }
  _ringStage(p) {
    if (!p.stage_colors) return null;
    const g = this._prog(p); if (g.idle) return null; const list = this._steps(p, g.goal);
    if (!list.length) return null;
    let k = 0; list.forEach((x, n) => { if (g.v >= num(x.from)) k = n; }); return { k, color: list[k].color };
  }
  _coarse() {
    return this._ck = this._timed().map(([p, i]) => { const g = this._prog(p);
      return g.idle ? "i" : p.type === "ring" ? (g.v >= g.goal ? "d" : "r") + (this._ringStage(p)?.k ?? "") : cvStages(p).reduce((a, x, n) => (g.v >= num(x.from) ? n : a), 0) + "/" + (this._spick?.[i] ?? ""); }).join();
  }
  // the numbers of the timed pieces, without drawing the card again
  _live() {
    const r = this.shadowRoot; if (!r) return;
    (this._c?.pieces || []).forEach((p, i) => { const el = p?.type === "player" && r.querySelector(`.p${i} .ply`); if (!el) return; const n = this._playNow(this._s(p.entity)); if (!n.all) return;
      const at = el.querySelector(".pat"), t = cvPlayTime(n.at); if (at && at.textContent !== t) at.textContent = t;
      el.querySelector(".ar")?.setAttribute("stroke-dashoffset", (100 - n.pct).toFixed(2)); });
    for (const [p, i] of this._timed()) {
      const el = r.querySelector(`.p${i}`); if (!el) continue;
      if (p.type === "ring") { const n = this._ringNow(p);
        const v = el.querySelector(".rv"); if (v && v.dataset.v !== n.main + n.small) { v.dataset.v = n.main + n.small; v.innerHTML = `${esc(n.main)}${n.small ? `<small>${esc(n.small)}</small>` : ""}`; }
        const sub = el.querySelector(".rs"); if (sub && sub.textContent !== n.sub) sub.textContent = n.sub;
        el.querySelector(".ar")?.setAttribute("stroke-dashoffset", (100 - n.pct).toFixed(2)); }
      else { const g = this._prog(p), list = cvStages(p);
        el.querySelectorAll(".sb u").forEach((u, n) => { u.style.width = `${this._fill(g, list, n)}%`; });
        const w = el.querySelector(".sw[data-now]"); if (w) { const t = say("canvas.stage_now", { time: cvDur(g.ms) }); if (w.textContent !== t) w.textContent = t; } }
    }
  }
  // a ring's numbers: the big one (and its seconds), the line under it, and how full it is
  _ringNow(p) {
    const g = this._prog(p), goal = g.goal > 0 ? g.goal : g.time ? 16 : 100, down = p.count === "down", secs = p.seconds !== false;
    if (g.time) {
      if (g.idle) return { main: say("canvas.hours", { n: fmt(goal, goal % 1 ? 1 : 0) }), small: "", sub: p.idle_text != null ? this._text(p.idle_text) : say("canvas.ring_idle"), pct: 0, idle: true };
      const span = goal * 36e5, left = span - g.ms, [a, b] = cvClock(down ? left : g.ms), done = g.ms >= span;
      const sub = p.text != null ? this._text(p.text) : down ? (left > 0 ? say("canvas.ring_until", { time: new Date(g.t0 + span).toLocaleTimeString(this._h?.locale?.language || undefined, hm(this._h)) }) : say("canvas.ring_up"))
        : done ? say("canvas.ring_extra", { time: cvDur(-left) }) : say("canvas.ring_to_go", { time: cvDur(left) });
      return { main: a, small: secs ? b : "", sub, pct: Math.min(100, Math.max(0, ((down ? left : g.ms) / span) * 100)), done };
    }
    const span = goal - g.min, pct = span > 0 ? Math.min(100, Math.max(0, ((g.v - g.min) / span) * 100)) : 0, u = String(g.unit || "").trim();
    return { main: g.idle ? "–" : fmt(g.v, num(p.precision, Math.abs(g.v) < 10 && g.v % 1 ? 1 : 0)), small: u, sub: p.text != null ? this._text(p.text) : say("canvas.ring_of", { goal: `${fmt(goal)}${u === "%" ? "" : " "}${u}` }), pct, done: !g.idle && g.v >= goal, idle: g.idle };
  }
  // how full stage n's part of the bar is, in percent
  _fill(g, list, n) { if (g.idle) return 0; const a = num(list[n].from), b = list[n + 1] ? num(list[n + 1].from) : null;
    return b == null ? (g.v >= a ? 100 : 0) : Math.round(Math.min(1, Math.max(0, (g.v - a) / (b - a))) * 1000) / 10; }
  _ring(p, i, name) {
    const n = this._ringNow(p); if (n.done && p.name_done) name = esc(this._text(p.name_done)); else if (n.idle && p.name_idle) name = esc(this._text(p.name_idle));
    const sc = this._ringStage(p), goal = this._prog(p).goal > 0 ? this._prog(p).goal : p.since != null ? 16 : 100, done = cvColor(p.color_done) || "var(--halcyon-green, #4caf50)";
    const marks = (Array.isArray(p.marks) ? p.marks : []).map((m) => (isObj(m) ? m : { at: m })).filter((m) => num(m.at) > 0 && num(m.at) / goal < 0.97).map((m) => {
      const a = (num(m.at) / goal) * 2 * Math.PI, past = !n.idle && this._prog(p).v >= num(m.at);
      return `<span class="mk${past ? " in" : ""}" style="left:${(50 + Math.sin(a) * 42).toFixed(2)}%; top:${(50 - Math.cos(a) * 42).toFixed(2)}%"${m.name ? ` title="${esc(m.name)}"` : ""}>${m.icon ? `<ha-icon icon="${esc(m.icon)}"></ha-icon>` : ""}</span>`; }).join("");
    return `<div class="rg${n.done ? " done" : ""}${n.idle ? " idle" : ""}${p.gradient === false ? " solid" : ""}" style="--done:${esc(done)}${sc && !n.done ? `; --on:${esc(cvColor(sc.color))}${cvInk(sc.color) ? `; --halcyon-on-ink:${esc(cvInk(sc.color))}` : ""}` : ""}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="42"/>
      <defs><linearGradient id="rg${i}" x1="0" y1="0" x2="1" y2="1"><stop class="g1" offset="0"/><stop class="g2" offset="1"/></linearGradient></defs>
      <circle class="ar" style="stroke:url(#rg${i})" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - n.pct).toFixed(2)}" transform="rotate(-90 50 50)"/></svg>${marks}
      <div class="rc">${name ? `<span class="rl">${name}</span>` : ""}<b class="rv" role="timer" data-v="${esc(n.main + n.small)}">${esc(n.main)}${n.small ? `<small>${esc(n.small)}</small>` : ""}</b><span class="rs">${esc(n.sub)}</span></div></div>`;
  }
  // days: a bar for each of the last days, of how long something was on: the longest stretch that ended that day (a fast
  // over midnight counts for the day it ended), or all the time on that day. A goal line, and a streak, average and longest
  _days(p) {
    const n = Math.min(31, Math.max(3, Math.round(num(p.days, 7)))), hist = this._hist?.[`${p.entity}|${n}`];
    if (!p.entity) return `<span class="muted gw">${say("canvas.no_history")}</span>`;
    if (cvDayNum(p, this._s(p.entity))) return this._dayNums(p, n, hist || []);
    const runs = cvRuns(hist || []), now = Date.now(), goal = this._n(p.goal), hasGoal = goal > 0, total = p.per_day === "total", days = [];
    for (let k = n - 1; k >= 0; k--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - k); days.push(d.getTime()); }
    const bars = days.map((d0) => {
      const d1 = d0 + 864e5; let h = 0, live = false;
      for (const [a, b] of runs) {
        const end = b ?? now;
        if (total) h += Math.max(0, Math.min(end, d1) - Math.max(a, d0)) / 36e5;
        else if (end >= d0 && end < d1 && (end - a) / 36e5 > h) { h = (end - a) / 36e5; live = b == null; }
      }
      if (total && runs.some(([a, b]) => b == null && now >= d0 && now < d1)) live = true;
      return { d0, h, live, hit: hasGoal && h >= goal };
    });
    const top = Math.max(hasGoal ? goal * 1.15 : 0, ...bars.map((b) => b.h), 1), lang = this._h?.locale?.language || undefined, hrs = (v) => `${fmt(v, v % 1 && v < 100 ? 1 : 0)} h`;
    const done = bars.filter((b) => b.h > 0 && !b.live);
    let streak = 0; for (let k = bars.length - 1; k >= 0; k--) { if (bars[k].hit) streak++; else if (k === bars.length - 1) continue; else break; }
    const stat = (v, l) => `<div><b>${esc(v)}</b><span class="muted">${l}</span></div>`;
    // stage_colors: a bar takes the colour of the stage its hours reached, from the card's first Stages piece with colours
    const sl = p.stage_colors ? this._steps(p, goal) : [], bc = (h) => { let c = ""; if (h > 0) sl.forEach((x) => { if (h >= num(x.from) && x.color) c = cvColor(x.color); }); return c; };
    return `<div class="dy" style="--n:${n}${hasGoal ? `; --gl:${((goal / top) * 100).toFixed(1)}%` : ""}"><div class="dc${hasGoal ? " gl" : ""}">${bars.map((b, k) => { const lab = b.h ? cvDur(b.h * 36e5) : say("canvas.days_nothing");
      return `<div class="dd${k === n - 1 ? " today" : ""}" title="${esc(lab)}"><div class="db" role="img" aria-label="${esc(new Date(b.d0).toLocaleDateString(lang, { weekday: "long" }))}: ${esc(lab)}"><i class="${b.live ? "live" : b.hit ? "hit" : ""}${bc(b.h) ? " bc" : ""}" style="height:${((b.h / top) * 100).toFixed(1)}%${bc(b.h) ? `; --bc:${esc(bc(b.h))}` : ""}"></i></div><small>${esc(new Date(b.d0).toLocaleDateString(lang, { weekday: n > 7 ? "narrow" : "short" }))}</small></div>`; }).join("")}</div>
      ${p.stats === false ? "" : `<div class="dst">${hasGoal ? stat(say("canvas.days_count", { n: streak }), say("canvas.days_streak")) : ""}${stat(done.length ? hrs(done.reduce((a, b) => a + b.h, 0) / done.length) : say("canvas.days_none"), say("canvas.days_average"))}${stat(done.length ? hrs(Math.max(...done.map((b) => b.h))) : say("canvas.days_none"), say("canvas.days_longest"))}</div>`}</div>`;
  }
  // a timeline: a row for each day with a 24 hour track, and each stretch of time something was on (a fast) drawn from its
  // start to its end, carrying on in the next row when it crosses midnight. From a template that answers a JSON list of
  // { start, end }, or from the history of an entity, with `since` giving when the one running now began
  _tlRuns(p, n) {
    const ts = (v) => { if (v == null || v === "") return null; const x = typeof v === "number" || /^\s*\d+(\.\d+)?\s*$/.test(String(v)) ? Number(v) : Date.parse(v); return Number.isFinite(x) ? (x < 1e11 ? x * 1000 : x) : null; };
    if (p.template != null) { const t = this._text(String(p.template)); let j = null; try { j = /^\s*\[/.test(t) ? JSON.parse(t) : null; } catch { j = null; }
      return (Array.isArray(j) ? j : []).map((x) => (isObj(x) ? [ts(x.start), ts(x.end)] : null)).filter((x) => x && x[0] != null); }
    const runs = cvRuns(this._hist?.[`${p.entity}|${n}`] || []);
    if (p.since && runs.length && runs.at(-1)[1] == null) { const a = cvSince(this._s(p.since)); if (a) runs.at(-1)[0] = a; }
    return runs;
  }
  _timeline(p) {
    const n = Math.min(31, Math.max(3, Math.round(num(p.days, 7)))), now = Date.now(), goal = this._n(p.goal), lang = this._h?.locale?.language || undefined;
    if (p.template == null && !p.entity) return `<span class="muted gw">${say("canvas.no_history")}</span>`;
    const runs = this._tlRuns(p, n).filter(([a, b]) => (b ?? now) > a).sort((x, y) => x[0] - y[0]), days = [];
    for (let k = n - 1; k >= 0; k--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - k); days.push(d.getTime()); }
    const sl = p.stage_colors ? this._steps(p, goal) : [], bc = (h) => { let c = ""; sl.forEach((x) => { if (h >= num(x.from) && x.color) c = cvColor(x.color); }); return c; };
    const when = (t) => new Date(t).toLocaleString(lang, { weekday: "short", hour: "numeric", minute: "2-digit" });
    const rows = days.map((d0, k) => { const d1 = d0 + 864e5; let live = false;
      const segs = runs.filter(([a, b]) => a < d1 && (b ?? now) > d0).map(([a, b]) => { const e = b ?? now, c = bc((e - a) / 36e5); if (b == null) live = true;
        return `<span class="sg${b == null ? " live" : ""}" style="left:${(((Math.max(a, d0) - d0) / 864e5) * 100).toFixed(2)}%; width:${(((Math.min(e, d1) - Math.max(a, d0)) / 864e5) * 100).toFixed(2)}%${c ? `; --tc:${esc(c)}` : ""}" title="${esc(`${when(a)} → ${b == null ? say("canvas.timeline_now") : when(b)}, ${cvDur(e - a)}`)}"></span>`; }).join("");
      return `<div class="tlr${k === n - 1 ? " today" : ""}"><small>${esc(new Date(d0).toLocaleDateString(lang, { weekday: n > 7 ? "narrow" : "short" }))}</small><div class="tlt" role="img" aria-label="${esc(new Date(d0).toLocaleDateString(lang, { weekday: "long" }))}">${segs}${live && k === n - 1 ? `<u style="left:${(((now - d0) / 864e5) * 100).toFixed(2)}%"></u>` : ""}</div></div>`; }).join("");
    const hrs = (v) => `${fmt(v, v % 1 && v < 100 ? 1 : 0)} h`, from = days[0], done = runs.filter(([a, b]) => b != null && b > from).map(([a, b]) => (b - a) / 36e5);
    const stat = (v, l) => `<div><b>${esc(v)}</b><span class="muted">${l}</span></div>`;
    const tick = (h) => `<span>${esc(new Date(2000, 0, 1, h).toLocaleTimeString(lang, { hour: "numeric" }))}</span>`;
    return `<div class="tlw"><div class="tla"><span></span><div class="tax">${[0, 6, 12, 18].map(tick).join("")}</div></div><div class="tls">${rows}</div>
      ${p.stats === false ? "" : `<div class="dst">${stat(done.length ? hrs(done.reduce((a, b) => a + b, 0) / done.length) : say("canvas.days_none"), say("canvas.days_average"))}${stat(done.length ? hrs(Math.max(...done)) : say("canvas.days_none"), say("canvas.days_longest"))}</div>`}</div>`;
  }
  // days of a number: each day's last, highest or lowest value, such as the calories eaten or a weight. Today's bar is its
  // value now. A goal line, and a streak of days at the goal (or under it, with under_goal), the average and the highest
  _dayNums(p, n, hist) {
    const s = this._s(p.entity), how = CV_DAYNUM.includes(p.per_day) ? p.per_day : "last", now = Date.now(), goal = this._n(p.goal), hasGoal = goal > 0, under = !!p.under_goal;
    const pts = hist.map((x) => ({ t: x.t, v: parseFloat(x.s) })).filter((x) => Number.isFinite(x.v) && Number.isFinite(x.t)).sort((a, b) => a.t - b.t);
    const cur = parseFloat(s?.state), days = [];
    for (let k = n - 1; k >= 0; k--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - k); days.push(d.getTime()); }
    const bars = days.map((d0, k) => {
      const d1 = d0 + 864e5, today = k === n - 1, before = pts.filter((x) => x.t < d0).at(-1), inside = pts.filter((x) => x.t >= d0 && x.t < d1).map((x) => x.v);
      // the value it had as the day began counts too: a number that didn't change all day still had that value
      const all = [...(before ? [before.v] : []), ...inside, ...(today && Number.isFinite(cur) ? [cur] : [])];
      let v = null;
      if (all.length) v = how === "max" ? Math.max(...all) : how === "min" ? Math.min(...all) : today && Number.isFinite(cur) ? cur : all.at(-1);
      const hit = hasGoal && v != null && (under ? v > 0 && v <= goal : v >= goal);
      return { d0, v, live: today, hit };
    });
    const unit = p.unit ?? s?.attributes?.unit_of_measurement ?? "", vals = bars.filter((b) => b.v != null).map((b) => b.v);
    const top = Math.max(hasGoal ? goal * 1.15 : 0, ...vals, 1), lang = this._h?.locale?.language || undefined;
    const dec = p.precision != null ? num(p.precision, 0) : null, say1 = (v) => `${fmt(v, dec ?? (Math.abs(v) < 10 && v % 1 ? 1 : 0))}${unit ? ` ${unit}` : ""}`;
    const done = bars.filter((b) => b.v != null && !b.live);
    let streak = 0; for (let k = bars.length - 1; k >= 0; k--) { if (bars[k].hit) streak++; else if (k === bars.length - 1) continue; else break; }
    const stat = (v, l) => `<div><b>${esc(v)}</b><span class="muted">${l}</span></div>`, none = say("canvas.days_none");
    const sl = p.stage_colors ? this._steps(p, goal) : [], bc = (v) => { let c = ""; if (v > 0) sl.forEach((x) => { if (v >= num(x.from) && x.color) c = cvColor(x.color); }); return c; };
    return `<div class="dy" style="--n:${n}${hasGoal ? `; --gl:${((goal / top) * 100).toFixed(1)}%` : ""}"><div class="dc${hasGoal ? " gl" : ""}">${bars.map((b, k) => { const lab = b.v != null ? say1(b.v) : say("canvas.days_nothing");
      return `<div class="dd${k === n - 1 ? " today" : ""}" title="${esc(lab)}"><div class="db" role="img" aria-label="${esc(new Date(b.d0).toLocaleDateString(lang, { weekday: "long" }))}: ${esc(lab)}"><i class="${b.hit ? "hit" : b.live ? "now" : ""}${bc(b.v) ? " bc bf" : ""}" style="height:${b.v != null ? ((Math.max(0, b.v) / top) * 100).toFixed(1) : 0}%${bc(b.v) ? `; --bc:${esc(bc(b.v))}` : ""}"></i></div><small>${esc(new Date(b.d0).toLocaleDateString(lang, { weekday: n > 7 ? "narrow" : "short" }))}</small></div>`; }).join("")}</div>
      ${p.stats === false ? "" : `<div class="dst">${hasGoal ? stat(say("canvas.days_count", { n: streak }), say("canvas.days_streak")) : ""}${stat(done.length ? say1(done.reduce((a, b) => a + b.v, 0) / done.length) : none, say("canvas.days_average"))}${stat(vals.length ? say1(Math.max(...vals)) : none, say("canvas.days_highest"))}</div>`}</div>`;
  }
  // a field: a box to type a number or words into, which sets an input_number, number, input_text or text when you press
  // Enter or leave the box. What is typed stays while the card draws again
  _fieldBox(p, i, s, name) {
    const d = String(p.entity || "").split(".")[0], words = d === "input_text" || d === "text", a = s?.attributes || {}, ok = s && CV_FIELD.includes(d) && s.state !== "unavailable";
    const draft = this._draft?.[i], has = s && !["unknown", "unavailable"].includes(s.state);
    const v = draft ?? (p.clear || !has ? "" : words ? s.state : String(num(s.state, "")));
    const ph = p.placeholder != null ? this._text(p.placeholder) : "", unit = !words && p.unit !== false ? a.unit_of_measurement || "" : "";
    const lim = words ? `${a.max != null ? ` maxlength="${num(a.max, 255)}"` : ""}` : ` inputmode="decimal"${a.min != null ? ` min="${num(a.min, 0)}"` : ""}${a.max != null ? ` max="${num(a.max, 0)}"` : ""} step="${a.step != null ? num(a.step, 1) : "any"}"`;
    return `<label class="fd">${p.label === false || !name ? "" : `<span class="fl muted">${name}</span>`}<span class="fb"><input class="fi" type="${words ? (a.mode === "password" ? "password" : "text") : "number"}" data-field="${i}" value="${esc(v)}" placeholder="${esc(ph)}" enterkeyhint="done" autocomplete="off" aria-label="${name || say("canvas.field")}"${lim}${ok && !this._studio ? "" : " disabled"}>${unit ? `<small>${esc(unit)}</small>` : ""}${p.send ? `<button type="button" class="fs" data-send="${i}" aria-label="${esc(say("canvas.field_send"))}"${ok && !this._studio ? "" : " disabled"}><ha-icon icon="${esc(typeof p.send === "string" ? p.send : "mdi:check")}"></ha-icon></button>` : ""}</span></label>`;
  }
  // the state as a word: your own for it (states: { on: Camera on }), or Home Assistant's
  _stateWord(p, s) { const own = isObj(p.states) && s && Object.prototype.hasOwnProperty.call(p.states, String(s.state)) ? p.states[String(s.state)] : null; return own != null ? this._text(String(own)) : this._state(s); }
  // a choice's options: { name, icon, on, run }. From your own options (each with a tap action and an active condition),
  // or from a list the device has: a select's options, a thermostat's modes, a fan's presets. names, icons and hide
  // change what the device's list shows
  _choices(p, s) {
    const ok = (x) => isObj(x) && x.hide !== true;
    // options_template: pills from a template that answers a JSON list of { name, icon, data }. A tap runs the piece's
    // tap_action with each pill's own data added to the action's data
    if (p.options_template != null) {
      const t = this._text(String(p.options_template)); let j = null; try { j = /^\s*\[/.test(t) ? JSON.parse(t) : null; } catch { j = null; }
      return (Array.isArray(j) ? j : []).filter((o) => isObj(o) || typeof o === "string").map((o) => { const x = isObj(o) ? o : { name: o };
        return { name: String(x.name ?? ""), icon: x.icon || "", on: false, run: () => (p.tap_action ? this._hassAction({ ...p.tap_action, data: { ...(p.tap_action.data || {}), ...(isObj(x.data) ? x.data : {}) }, entity: p.tap_action.entity || p.entity }) : null) }; });
    }
    if (Array.isArray(p.options)) return p.options.filter(ok).map((o) => {
      const a = o.active; let on = false;
      if (a != null && a !== false) try { on = a === true || meets(Array.isArray(a) ? a : [a], { h: this._h, tpl: (t) => this._text(t), mq: (q) => this._mq(q), own: o.entity || p.entity }); } catch { on = false; }
      else if (o.option != null && s) on = String(o.option) === String(cvChoiceList(p, s) ? this._choiceNow(p, s) : s.state);
      return { name: o.name != null ? this._text(String(o.name)) : String(o.option ?? ""), icon: o.icon || "", on, run: () => o.tap_action ? this._hassAction({ ...o.tap_action, entity: o.tap_action.entity || o.entity || p.entity }) : o.option != null ? this._pick(p, s, o.option) : null };
    });
    const list = cvChoiceList(p, s); if (!list) return [];
    const [, , , map] = CV_CHOICE[list], now = this._choiceNow(p, s), hide = (Array.isArray(p.hide) ? p.hide : p.hide != null ? [p.hide] : []).map(String);
    const names = isObj(p.names) ? p.names : {}, icons = isObj(p.icons) ? p.icons : {}, key = CV_CHOICE[list][0];
    return s.attributes[list].filter((v) => !hide.includes(String(v))).map((v) => {
      // Home Assistant's own name for the value, in the person's language; a plain one when it has none
      let n = ""; try { n = key ? this._h.formatEntityAttributeValue(s, key, v) : this._h.formatEntityState(s, v); } catch { n = ""; }
      if (!n || n === v) n = map ? label(map, v) : String(v);
      return { name: names[v] != null ? String(names[v]) : n, icon: icons[v] || (p.show_icon === false || !map ? "" : icn(map, v, "")), on: String(v) === String(now), run: () => this._pick(p, s, v) };
    });
  }
  _choiceNow(p, s) { const key = CV_CHOICE[cvChoiceList(p, s)]?.[0]; return key ? s.attributes[key] : s.state; }
  _pick(p, s, v) { const list = cvChoiceList(p, s); if (!list) return; const [, svc, field] = CV_CHOICE[list];
    this._fire("haptic", "light"); this._call(`${s.entity_id.split(".")[0]}.${svc}`, { entity_id: s.entity_id, [field]: v }); }
  // a row or grid of pills, or a drop-down, with the one picked now in the piece's colour
  _choiceBox(p, i, s, name) {
    const all = this._choices(p, s), lay = ["grid", "dropdown"].includes(p.layout) ? p.layout : "row", dead = this._studio || (p.entity && (!s || s.state === "unavailable") && !Array.isArray(p.options) && p.options_template == null);
    const lab = p.label === true && name ? `<span class="cl muted">${name}</span>` : "";
    if (!all.length) return `<div class="chw">${lab}<span class="muted cn">${esc(say("canvas.choice_none"))}</span></div>`;
    if (lay === "dropdown") { const cur = all.findIndex((o) => o.on);
      return `<div class="chw">${lab}<span class="chd"><select data-choice="${i}" aria-label="${name || say("canvas.choice")}"${this._studio ? ' tabindex="-1"' : dead ? ' aria-disabled="true" tabindex="-1"' : ""}>${cur < 0 ? `<option value="" selected disabled>${esc(say("canvas.choice_pick"))}</option>` : ""}${all.map((o, k) => `<option value="${k}"${k === cur ? " selected" : ""}>${esc(o.name)}</option>`).join("")}</select><ha-icon icon="mdi:chevron-down"></ha-icon></span></div>`; }
    const cols = Math.min(all.length, Math.max(1, Math.round(num(p.columns, Math.min(all.length, 3)))));
    return `<div class="chw">${lab}<div class="ch ${lay}" role="group" aria-label="${name || say("canvas.choice")}" style="--cc:${cols}; --cr:${Math.ceil(all.length / cols)}">${all.map((o, k) =>
      `<button type="button" class="co${o.on ? " on" : ""}${o.icon ? "" : " noi"}" data-act="choice" data-c="${k}" aria-pressed="${o.on}" aria-label="${esc(o.name)}"${dead ? " disabled" : ""} title="${esc(o.name)}">${o.icon ? `<ha-icon icon="${esc(o.icon)}"></ha-icon>` : ""}${p.show_names === false && o.icon ? "" : `<span>${esc(o.name)}</span>`}</button>`).join("")}</div></div>`;
  }
  // sets the field's entity to what was typed, then runs its enter_action
  _sendField(i) {
    const p = (this._c.pieces || [])[i], el = this.shadowRoot.querySelector(`[data-field="${i}"]`); if (!p || !el || this._studio) return;
    const d = String(p.entity || "").split(".")[0], s = this._s(p.entity); if (!s || !CV_FIELD.includes(d)) return;
    const raw = el.value; delete this._draft?.[i];
    let done;
    if (d === "input_text" || d === "text") done = this._call(`${d}.set_value`, { entity_id: p.entity, value: raw });
    else { if (raw.trim() === "" || !Number.isFinite(Number(raw))) { this._paint(); return; }
      const a = s.attributes || {}, x = Math.min(num(a.max, Infinity), Math.max(num(a.min, -Infinity), Number(raw)));
      done = this._call(`${d}.set_value`, { entity_id: p.entity, value: x }); }
    if (p.clear) el.value = "";
    // the action runs once the value is set, so a script it starts reads the new value
    if (isObj(p.enter_action)) Promise.resolve(done).then(() => this._hassAction({ ...p.enter_action, entity: p.enter_action.entity || p.entity }), () => {});
  }
  // a list: rows from items, a template (a line each), or an entity's attribute that holds a list
  _listBox(p) {
    let rows = [];
    if (p.template != null) { const t = this._text(String(p.template)); let j = null; try { j = /^\s*\[/.test(t) ? JSON.parse(t) : null; } catch { j = null; }
      rows = Array.isArray(j) ? j : t.split(/\r?\n/).map((x) => x.trim()).filter(Boolean); }
    else if (Array.isArray(p.items)) rows = p.items.map((x) => (typeof x === "string" ? this._text(x) : isObj(x) ? { ...x, text: x.text != null ? this._text(String(x.text)) : x.text, value: x.value != null ? this._text(String(x.value)) : x.value } : x));
    else if (p.entity) { const s = this._s(p.entity), v = p.attribute ? s?.attributes?.[p.attribute] : null; rows = Array.isArray(v) ? v : typeof v === "string" ? v.split(/\r?\n|;/).map((x) => x.trim()).filter(Boolean) : []; }
    rows = rows.map(cvRow1).filter((r) => r && (r.t || r.v));
    if (p.reverse) rows.reverse();
    const most = Math.round(num(p.max, 0)); if (most > 0) rows = rows.slice(0, most);
    if (!rows.length) return `<div class="ls none1 muted">${esc(p.empty != null ? this._text(p.empty) : say("canvas.list_empty"))}</div>`;
    return `<ul class="ls${p.dividers === false ? " nodiv" : ""}">${rows.map((r) => { const ic = r.icon || p.icon || "";
      return `<li>${ic ? `<ha-icon icon="${esc(ic)}"></ha-icon>` : ""}<span class="lt">${esc(r.t)}</span>${r.v !== "" ? `<b class="lv">${esc(r.v)}</b>` : ""}</li>`; }).join("")}</ul>`;
  }
  async _loadDays(k) {
    const [id, n] = k.split("|"); if (!this._h?.callWS) return;
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n - 2); // two more days, for a stretch that began before the first
    try {
      const r = await this._h.callWS({ type: "history/history_during_period", start_time: d.toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true });
      (this._hist ||= {})[k] = (r[id] || []).map((x) => ({ s: x.s, t: (x.lu ?? x.lc) * 1000 })).filter((x) => Number.isFinite(x.t));
    } catch { (this._hist ||= {})[k] = []; }
    this._paint();
  }
  _stageBox(p, i) {
    const list = cvStages(p); if (!list.length) return `<span class="muted gw">${say("canvas.stages_none")}</span>`;
    const g = this._prog(p), cur = g.idle ? -1 : list.reduce((a, x, n) => (g.v >= num(x.from) ? n : a), 0), k = this._spick?.[i] ?? Math.max(0, cur), s = list[k], nx = list[k + 1];
    const u = g.time ? "h" : String(g.unit || "").trim(), at = (v) => `${fmt(num(v), num(v) % 1 ? 1 : 0)}${u ? `${u === "%" ? "" : " "}${u}` : ""}`;
    const span = nx ? say("canvas.stage_span", { from: at(s.from), to: at(nx.from) }) : say("canvas.stage_from", { from: at(s.from) });
    const now = k === cur, when = now ? (g.time ? say("canvas.stage_now", { time: cvDur(g.ms) }) : say("canvas.stage_now_at", { value: at(g.v) })) : k > cur && cur >= 0 && g.time ? say("canvas.stage_in", { time: cvDur((num(s.from) - g.v) * 36e5) }) : span;
    const url = typeof s.url === "string" && /^https:\/\//.test(s.url) ? s.url : "", src = s.source || (url ? url.replace(/^https:\/\/(www\.)?([^/]+).*/, "$2") : "");
    const note = p.note ? this._text(p.note) : "";
    // view: now, only the stage it is in and what comes next, for beside a ring
    if (p.view === "now") { const c = list[Math.max(0, cur)], n2 = list[Math.max(0, cur) + 1];
      return `<div class="sx sv1" aria-live="polite"><b>${esc(c.name || "")}</b><p>${n2 ? esc(say("canvas.stage_next", { from: at(n2.from), name: String(n2.name || "").toLowerCase() })) : esc(say("canvas.stage_last"))}</p></div>`; }
    const sc = (x) => { const c = cvColor(x?.color); return c ? ` style="--sc:${esc(c)}${cvInk(x.color) ? `; --halcyon-on-ink:${esc(cvInk(x.color))}` : ""}"` : ""; };
    return `<div class="sx"><div class="sm"${sc(s)}><span class="si${now ? " now" : ""}"><ha-icon icon="${esc(s.icon || "mdi:circle-medium")}"></ha-icon></span>
      <div class="stx" aria-live="polite"><span class="sw${now ? " now" : ""}"${now && g.time ? " data-now" : ""}>${esc(when)}</span>${s.name ? `<b>${esc(s.name)}</b>` : ""}${s.text ? `<p>${esc(this._text(s.text))}</p>` : ""}</div>
      ${this._spick?.[i] != null && cur >= 0 ? `<button class="sbk" data-act="stage" data-s="now">${say("canvas.stage_back")}</button>` : ""}</div>
      <div class="sb" style="--n:${list.length}">${list.map((x, n) => `<button data-act="stage" data-s="${n}" aria-pressed="${n === k}" title="${esc(x.name || "")}" class="${n === cur ? "cur" : ""}${n === k ? " sel" : ""}"${sc(x)}><i><u style="width:${this._fill(g, list, n)}%"></u></i><small>${esc(fmt(num(x.from), num(x.from) % 1 ? 1 : 0))}<span class="su">${u ? `${u === "%" ? "" : " "}${esc(u)}` : ""}</span></small></button>`).join("")}</div>
      ${src || note ? `<p class="sn2">${src ? `${say("canvas.stage_source")}: ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(src)}</a>` : esc(src)}. ` : ""}${esc(note)}</p>` : ""}</div>`;
  }
  // a click on the card in Home Assistant's edit dialog opens the studio at that piece
  _editPick(ev) {
    if (!this.hasAttribute("hx-pick") && !inPreview(this)) return;
    ev.stopPropagation(); ev.preventDefault();
    const el = ev.composedPath().find((n) => n.dataset?.i != null && n.classList?.contains("pc"));
    window.dispatchEvent(new CustomEvent("halcyon-canvas-open", { detail: { piece: el ? +el.dataset.i : null } }));
  }
  _dragDown() {} // pieces are moved in the studio, not by the list dragging of other cards
  _html() {
    const c = this._c, cols = cvCols(c), row = cvRow(c), all = c.pieces || [];
    const free = cvFree(c), wide = cvWide(all, cols, free), phone = cvPhone(all, wide, cols, free), studio = !!this._studio;
    // (placed freely, a piece lies in the whole grid as its box, at the same spot its cells would have)
    const area = ([x, y, w, h], i, at) => (free ? `left:calc(${x / cols} * (100% + var(--cvg))); top:calc(${y} * (var(--row) + var(--cvg))); width:calc(${w / cols} * (100% + var(--cvg)) - var(--cvg)); height:calc(${h} * (var(--row) + var(--cvg)) - var(--cvg))`
      : `grid-area:${y + 1} / ${x + 1} / span ${h} / span ${w}`) + (all[i]?.edges && shared.cvB?.edges([x, y, w, h], cols, cvRows(c, at), free, all[i]) || "");
    const sel = free ? ".cv.free > .p" : ".p", rowsOf = (at) => (free ? `calc(${cvRows(c, at)} * (var(--row) + var(--cvg)) - var(--cvg))` : `repeat(${cvRows(c, at)}, var(--row))`);
    const pos = all.map((_, i) => `${sel}${i} { ${area(wide[i], i, wide)}; }`).join(" "), pph = `.cv { grid-template-rows:${rowsOf(phone)}; } ` + all.map((_, i) => `${sel}${i} { ${area(phone[i], i, phone)}; }`).join(" ");
    // in the studio the card shows the arrangement being edited, whatever its width; on a dashboard, the phone one on a narrow card
    const css = `.cv { --cols:${cols}; --row:${free ? `calc(${row} * var(--cvu))` : `${row}px`}; grid-template-rows:${rowsOf(wide)}; } ${pos} ${this.hasAttribute("force-phone") ? pph : studio ? "" : `@container cv (max-width:${CV.narrow}px) { ${pph}${!free && cvMap(all) && !all.some((p) => cvAt(p?.phone)) ? ` .cv { --row:max(${Math.round(row * 0.45)}px, calc(100cqw * ${(row / 640).toFixed(4)})); gap:${CV.gap / 2}px; }` : ""} }`}`;
    const off = (p) => !this._ok(p);
    { const here = studio && this.hasAttribute("force-phone") ? phone : wide; this._on = all.map((_, i) => { const k = cvOn(all, here, i); return k >= 0 && (!free || k < i) && all[k].type === "picture" && all[k].shape !== "cutout" && !Array.isArray(all[k].shape); }); }
    const bare = c.background === "none", bg = bare ? "" : cvColor(c.background), acc = cvColor(c.accent);
    // the card can let the page behind it show: see-through, frosted glass, no card at all, or only without its outline and shadow
    const clear = Math.min(95, Math.max(0, num(c.see_through, c.glass ? 40 : 0))), blur = c.glass ? `blur(${c.glass === "strong" ? 28 : 14}px) saturate(1.3)` : "none", mixed = !bare && (clear > 0 || !!c.glass);
    const cardBg = bg || "var(--ha-card-background, var(--card-background-color, #1c1c1c))", grad = bare ? "" : gradCss(c.gradient, cardBg, mixed ? clear : 0), gink = grad ? gradInk(c.gradient) : hexOf(bg) && !mixed ? inkFor(bg) : "";
    const box = bare ? "ha-card { background:none; border-color:transparent; box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }"
      : (mixed ? `ha-card { background:${grad || `color-mix(in srgb, ${cardBg} ${100 - clear}%, transparent)`}; -webkit-backdrop-filter:${blur}; backdrop-filter:${blur}; }` : "")
        + (c.outline === false ? " ha-card { border-color:transparent; box-shadow:none; }" : "");
    const style = (grad && !mixed ? `background:${grad};` : bg && !mixed ? `background:${bg};` : "") + (gink ? `color:${gink}; --halcyon-text:${gink}; --halcyon-text-2:${gink}; --primary-text-color:${gink}; --halcyon-surface-2:color-mix(in srgb, ${gink} 14%, transparent);` : "") + (grad || gink ? `--halcyon-muted:${gradMuted(gink)}; --secondary-text-color:${gradMuted(gink)};` : "") + (acc ? `--halcyon-accent:${acc}; --halcyon-on:${acc};${cvInk(c.accent) ? ` --halcyon-on-ink:${cvInk(c.accent)};` : ""}` : "");
    // a picture set as the card's background lies under everything, across the whole card
    const bgo = all.find((p) => cvBack(p) && this._ok(p)), bgp = this._now(bgo || (studio ? all.find(cvBack) : undefined)), bgs = bgp && (bgp.image || this._s(bgp.entity)?.attributes?.entity_picture);
    // it can fade into the card, be fainter, and take a colour that mixes with it
    const to = ({ bottom: "to bottom", top: "to top", left: "to left", right: "to right" })[bgp?.fade], tint = bgp && cvColor(bgp.tint);
    const mask = bgp?.fade === "edges" ? "radial-gradient(closest-side, #000 55%, transparent)" : to ? `linear-gradient(${to}, #000 35%, transparent 95%)` : "";
    const mix = tint ? (CV_MIX.some(([k]) => k === bgp.blend) ? bgp.blend : "multiply") : "";
    const back = bgs ? `<div class="cbg" style="${esc([tint ? `background:${tint}` : "", mask ? `-webkit-mask-image:${mask}; mask-image:${mask}` : ""].filter(Boolean).join("; "))}">${this._img({ ...bgp, shape: undefined, mix, op: bgo ? bgp.opacity : 30 }, bgs, "")}</div>` : "";
    return `<style>${css} ${box}</style><div class="cv${free ? " free" : ""}${bare ? " bare" : ""}${back ? " hasbg" : ""}${back && (mask || num(bgp.opacity, 100) < 60) ? " faint" : ""}"${style ? ` style="${esc(style)}"` : ""}>${back}${all.map((p, i) => { const hide = off(p); if (cvBack(p) || (hide && !studio)) return "";
        try { return this._piece(p || {}, i, hide); } catch (err) { return `<div class="pc p${i} bad" data-i="${i}"><span class="muted">${esc(say("canvas.bad", { error: err?.message || err }))}</span></div>`; } }).join("")}
      ${!all.length || (studio && all.every(cvBack)) ? `<div class="none muted">${studio ? "Your pieces go here" : say("canvas.empty")}</div>` : ""}</div>`;
  }
  _piece(p, i, off) {
    p = this._now(p, i);
    const t = p.type || "text", s = this._s(p.entity), k = CV_SIZE[p.size] || 1, col = cvColor(p.color), bgc = p.background && !["tile", "none", "chip", "chip_light"].includes(p.background) ? cvColor(p.background) : "";
    const n = (v, lo, hi) => { const x = Number(v); return v == null || v === "" || !Number.isFinite(x) ? null : Math.min(hi, Math.max(lo, x)); };
    const rad = n(p.corners, 0, 200), op = n(p.opacity, 5, 100), pad = n(p.padding, 0, 60), bw = ({ thin: 1, medium: 2, thick: 4 })[p.border];
    const st = [`--k:${k}`, col && !["room", "spot", "line"].includes(t) ? (["button", "slider", "ring", "stages", "choice", "bars", "days", "timeline", "switch", "player"].includes(t) ? `--halcyon-on:${col}; --halcyon-accent:${col}${cvInk(p.color) ? `; --halcyon-on-ink:${cvInk(p.color)}` : ""}` : `color:${col}`) : "",
      // a button's background fills the button itself (with text that reads on it once it is strong)
      bgc ? (t === "button" ? `--pbg:color-mix(in srgb, ${bgc} ${n(p.background_strength, 5, 100) ?? 22}%, transparent)${(n(p.background_strength, 5, 100) ?? 22) >= 60 && cvInk(p.background) ? `; --pink:${cvInk(p.background)}` : ""}`
        : `background:color-mix(in srgb, ${bgc} ${n(p.background_strength, 5, 100) ?? 22}%, transparent)`) : "",
      n(p.text_size, 6, 200) != null ? `--fs:max(${Math.min(10, n(p.text_size, 6, 200))}px, ${cvU(n(p.text_size, 6, 200))})` : "",
      n(p.label_size, 6, 100) ? `--ls:max(${Math.min(10, n(p.label_size, 6, 100))}px, ${cvU(n(p.label_size, 6, 100))})` : "",
      p.align ? `--al:${({ left: "flex-start", center: "center", right: "flex-end" })[p.align] || "flex-start"}; --ta:${esc(p.align)}` : "",
      rad != null ? `border-radius:${cvU(rad)}` : "", op != null ? `opacity:${op / 100}` : "", pad != null ? `padding:${cvU(pad)}` : "",
      bw ? `--bd:inset 0 0 0 max(1px, ${cvU(bw)}) ${cvColor(p.border_color) || "var(--halcyon-line, var(--divider-color, rgba(127,127,127,.35)))"}` : "",
      p.shadow ? `filter:drop-shadow(${p.shadow === "strong" ? "0 10px 24px rgb(0 0 0 / .35)" : "0 3px 10px rgb(0 0 0 / .18)"})` : "",
      CV_FONTS[p.font] ? `font-family:${CV_FONTS[p.font]}` : "", n(p.weight, 100, 900) ? `--w:${n(p.weight, 100, 900)}` : p.bold === true ? "--w:750" : p.bold === false ? "--w:400" : "", p.italic ? "font-style:italic" : "", n(p.letter_spacing, -5, 30) ? `letter-spacing:${cvU(+p.letter_spacing)}` : "", p.caps ? "text-transform:uppercase; letter-spacing:.04em" : "",
      p.rotate ? `rotate:${n(p.rotate, -180, 180)}deg` : "", p.motion && shared.cvB?.motion(p, s, this)].filter(Boolean).join("; ");
    const tap = p.tap_action?.action || (p.entity || (t === "ring" && p.since) || (t === "graph" && cvSeries(p).length) || (t === "room" && (p.area || p.lights)) ? (t === "spot" ? cvSpotTap(p) : CV_TAP[t]) : "") || "none", acts = tap !== "none" && !["slider", "part", "card", "stages", "field", "choice", "switcher", "player"].includes(t);
    const name = esc(t === "room" ? cvRoom(this._h, p).name : p.name || (p.entity ? this._name(p.entity) : ""));
    let body = "";
    if (t === "name") body = `<b class="tx">${esc(p.text || p.name || (p.entity ? this._name(p.entity) : "Name"))}</b>`;
    else if (t === "text") body = `<span class="tx">${esc((shared.cvB?.words || String)(this._text(p.text ?? "Text"), this)).replace(/\n/g, "<br>")}</span>`;
    else if (t === "reading") {
      const r = this._readNow(p, s);
      const lab = `<span class="muted l">${name}${p.label_icon ? `<ha-icon class="li" icon="${esc(p.label_icon)}"></ha-icon>` : ""}</span>`;
      const ic = p.with_icon ? `<span class="ri">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : ""}</span>` : "";
      body = `<div class="rd">${p.label_on_top && p.label !== false ? lab : ""}<b class="v">${ic}${esc(r.v)}${r.u && p.unit !== false ? `<small>${esc(r.u.trim())}</small>` : ""}</b>${p.label === false || p.label_on_top ? "" : lab}</div>`;
    }
    else if (t === "icon") body = `<span class="ic${s && this._isOn(s) ? " on" : ""}${p.circle ? " circ" : ""}">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:star-four-points-outline"></ha-icon>`}</span>`;
    else if (t === "button") {
      // a pill is in the main colour, but one for a device that turns on and off only while it is on
      const on = s && this._isOn(s), main = p.look === "pill" && (!s || on || (p.tap_action && p.tap_action.action !== "toggle") || ["scene", "script", "button", "input_button"].includes(s.entity_id.split(".")[0]));
      body = `<div class="bt${on ? " on" : ""}${main ? " main" : ""} b-${esc(p.look || "filled")}${p.show_icon === false ? " noi" : ""}${p.layout === "stack" ? " stack" : ""}"><span class="bubble">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:gesture-tap"></ha-icon>`}</span>
        <span class="bn"><b>${name || say("canvas.button")}</b>${p.state === false || !s ? "" : `<small>${esc(this._stateWord(p, s))}</small>`}</span></div>`;
    }
    else if (t === "slider") {
      const sl = cvSlide(s), [v, lo, hi, step, , unit] = sl || [0, 0, 100, 1, null, ""], pc = hi > lo ? ((v - lo) / (hi - lo)) * 100 : 0;
      if (p.look === "solid") {
        // what is on the bar is drawn twice, the second time in the fill's own ink and cut off where the fill ends
        const on = `${p.show_icon === false ? "" : p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:brightness-6"></ha-icon>`}${p.values === false ? "" : `<b class="sv1x">${esc(fmt(v, step % 1 ? 1 : 0))}${esc(unit)}</b>`}`;
        body = `<label class="sl solid${p.direction === "up" ? " up" : ""}" style="--p:${pc}%" data-unit="${esc(unit)}"><input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}" data-slide="${i}" aria-label="${name || say("canvas.slider")}"${sl && !this._studio ? "" : " disabled"}><span class="so" aria-hidden="true">${on}</span><span class="so in" aria-hidden="true">${on}</span></label>`;
      }
      else body = `<label class="sl${p.direction === "up" ? " up" : ""}${p.thin ? " thin" : ""}${p.values === false ? " nov" : ""}"><input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}" style="--p:${pc}%" data-slide="${i}" aria-label="${name || say("canvas.slider")}"${sl && !this._studio ? "" : " disabled"}>
        <span class="sn">${name}</span><span class="sv">${esc(fmt(v, step % 1 ? 1 : 0))}${esc(unit)}</span></label>`;
    }
    else if (t === "graph" && (p.style === "bars" || (Array.isArray(p.entities) && p.entities.length))) body = p.style === "bars" ? this._graphBars(p, name) : this._graphLines(p, name);
    else if (t === "bars") body = this._bars(p);
    else if (t === "graph") {
      const pts = [...(this._pts?.[`${p.entity}|${num(p.hours, 24)}`] || []), num(s?.state)].filter(Number.isFinite);
      let path = "";
      if (pts.length > 1) { const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo;
        path = pts.map((x, j) => `${j ? "L" : "M"}${((j / (pts.length - 1)) * 100).toFixed(2)} ${(sp ? 36 - ((x - lo) / sp) * 30 - 3 : 20).toFixed(2)}`).join(" "); }
      const r = s ? this._value(s, p) : { v: "–", u: "" };
      body = `<div class="gr${p.fill === false ? " nofill" : ""} lw-${esc(p.line || "m")}">${p.label === false ? "" : `<span class="gl"><span class="muted">${name}</span><b>${esc(r.v)}${esc(r.u)}</b></span>`}
        ${path ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${path} L100 40 L0 40 Z"/><path class="ln" d="${path}" vector-effect="non-scaling-stroke"/></svg>` : `<span class="muted gw">${say("canvas.no_history")}</span>`}</div>`;
    }
    else if (t === "picture") {
      const src = p.image || s?.attributes?.entity_picture || "";
      body = src ? this._img(p, src, name) : `<span class="muted pic"><ha-icon icon="mdi:image-outline"></ha-icon><small>${this._studio ? "Pick a picture in its settings" : say("canvas.no_picture")}</small></span>`;
    }
    else if (t === "clock") {
      const d = new Date(), time = d.toLocaleTimeString(this._h?.locale?.language || undefined, { hour: "2-digit", minute: "2-digit", ...(p.hours24 != null ? { hour12: !p.hours24 } : {}) }), date = d.toLocaleDateString(this._h?.locale?.language || undefined, { weekday: "long", day: "numeric", month: "long" });
      body = `<div class="ck">${p.show !== "date" ? `<b class="v">${esc(time)}</b>` : ""}${p.show !== "time" ? `<span class="${p.show === "date" ? "tx" : "muted l"}">${esc(date)}</span>` : ""}</div>`;
    }
    else if (t === "weather") body = this._weather(p, s, name);
    else if (t === "ring") body = this._ring(p, i, name);
    else if (t === "stages") body = this._stageBox(p, i);
    else if (t === "days") body = this._days(p);
    else if (t === "timeline") body = this._timeline(p);
    else if (t === "field") body = this._fieldBox(p, i, s, name);
    else if (t === "list") body = this._listBox(p);
    else if (t === "choice") body = this._choiceBox(p, i, s, name);
    else if (t === "room") body = cvRowRoom(p) ? this._roomRow(p, s) : this._room(p, s);
    else if (t === "switch") body = this._switch(p, s, name);
    else if (t === "player") body = this._player(p, i, s, name);
    else if (t === "switcher") body = this._switcher(p, i);
    else if (t === "spot") body = this._spot(p, s, name);
    else if (t === "line") body = this._line(p, s);
    else if (CV_BASIC.includes(t)) body = shared.cvB?.[t](p, s, this, name) || "";
    else if (t === "part" || t === "card") body = `<div class="slot" data-slot="${i}"></div>`;
    if (this._armed === i) body = `<div class="arm" role="status">${esc(p.confirm_text ? this._text(p.confirm_text) : say("canvas.tap_again"))}</div>`;
    const cls = `pc p${i} k-${esc(t)}${p.background === "tile" ? " tile" : p.background === "chip" ? " chip" : p.background === "chip_light" ? " chip lite" : ""}${cvRowRoom(p) ? " row" : ""}${t === "picture" ? (p.shape === "circle" ? " circle" : p.shape === "cutout" || cvPoly(p.shape) ? " cutout" : "") : ""}${off ? " off" : ""}${this._on?.[i] ? " onpic" : ""}${p.fluid ?? this._c.fluid ? " fld" : ""}`;
    return `<div class="${cls}" data-i="${i}"${st ? ` style="${esc(st)}"` : ""}${acts ? ` data-act="piece" ${t === "switch" && tap === "toggle" ? `role="switch" aria-checked="${this._isOn(s)}"` : `role="button"`} tabindex="0" aria-label="${[name || esc(t), t !== "switch" && s && !["scene", "script", "button", "input_button"].includes(s.entity_id.split(".")[0]) ? esc(this._state(s)) : ""].filter(Boolean).join(", ")}"` : ""}>${body}</div>`;
  }
  // what a reading says now, as { v, u }. value: a template instead of the state; format: time says a moment as "Tomorrow 1:00 PM"
  _readNow(p, s) {
    const raw = p.value != null ? this._text(String(p.value)) : null;
    let r = raw != null ? { v: raw, u: "" } : s ? (p.format === "time" ? { v: s.state, u: "" } : this._value(s, p)) : { v: "–", u: "" };
    if (raw == null && s && isObj(p.states) && /\{[{%]/.test(r.v)) r = { v: this._text(r.v), u: "" }; // a word of your own can be a template
    if (p.format === "time" && r.v !== "–" && r.v !== "") r = { v: cvWhen(r.v, this._h), u: "" };
    return raw === "" ? { v: "–", u: "" } : r;
  }
  // a switch: a track and a knob, with the name in front. The whole piece is the switch, so it is easy to hit
  _switch(p, s, name) {
    const on = this._isOn(s);
    return `<span class="tw">${p.with_icon ? `<span class="twi">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:power"></ha-icon>`}</span>` : ""}${p.label === false ? "" : `<span class="twn"><b>${name || esc(say("canvas.button"))}</b>${p.state === true && s ? `<small class="muted">${esc(this._stateWord(p, s))}</small>` : ""}</span>`}<span class="tk${on ? " on" : ""}"><i></i></span></span>`;
  }
  // where a player is in what it plays: seconds, the whole length (0 when it doesn't say), and percent
  _playNow(s) {
    const a = s?.attributes || {}, all = num(a.media_duration, 0) > 0 ? num(a.media_duration) : 0, moved = s?.state === "playing" ? (Date.now() - Date.parse(a.media_position_updated_at)) / 1000 : 0;
    const live = ["playing", "paused", "buffering"].includes(s?.state), at = Math.min(all || Infinity, Math.max(0, num(a.media_position, 0) + (Number.isFinite(moved) ? moved : 0)));
    return live && all ? { at, all, pct: (at / all) * 100 } : { at: 0, all: 0, pct: 0 };
  }
  // a player: what plays, its artwork in a circle, and a ring around it for how far it is
  _player(p, i, s, name) {
    const a = s?.attributes || {}, n = this._playNow(s), src = a.entity_picture || p.image || "", acts = (p.tap_action?.action || "more-info") !== "none" && p.entity, title = a.media_title || "", by = a.media_artist || a.media_series_title || a.app_name || "";
    const ft = a.supported_features, can = (b) => ft == null || (ft & b) !== 0, playing = s?.state === "playing", dead = !s || s.state === "unavailable" || this._studio;
    const btn = (c, ic, label, off) => `<button type="button" class="pbt${c === "play" ? " main" : ""}" data-act="play" data-c="${c}" aria-label="${esc(label)}" title="${esc(label)}"${off || dead ? " disabled" : ""}><ha-icon icon="${ic}"></ha-icon></button>`;
    const words = p.label !== false, times = p.times !== false && n.all > 0, foot = (words ? 44 : 0) + (p.controls ? 56 : 0) + (p.times !== false ? 22 : 0);
    return `<div class="ply" style="--ft:${cvPx(foot + "px")}"><${acts ? `button type="button" data-act="piece"` : "span"} class="pa" aria-label="${esc([name, title, times ? say("canvas.played", { at: cvPlayTime(n.at), all: cvPlayTime(n.all) }) : ""].filter(Boolean).join(", "))}">${src ? `<img src="${esc(src)}" alt="">` : `<span class="pno"><ha-icon icon="mdi:music-note"></ha-icon></span>`}
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="48.5"/>${n.all ? `<circle class="ar" cx="50" cy="50" r="48.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - n.pct).toFixed(2)}" transform="rotate(-90 50 50)"/>` : ""}</svg></${acts ? "button" : "span"}>
      ${p.times === false ? "" : `<div class="pti">${times ? `<span class="pat">${cvPlayTime(n.at)}</span><span>${cvPlayTime(n.all)}</span>` : ""}</div>`}
      ${words ? `<div class="pw"><b>${esc(title || say("nothing_playing"))}</b><span class="muted">${esc(by || this._name(p.entity || "") || "")}</span></div>` : ""}
      ${p.controls ? `<div class="pc3">${btn("prev", "mdi:skip-previous", say("previous"), !can(16))}${btn("play", playing ? "mdi:pause" : "mdi:play", say(playing ? "pause" : "play"), !can(1 | 16384))}${btn("next", "mdi:skip-next", say("next"), !can(32))}</div>` : ""}</div>`;
  }
  // a switcher: arrows and a drop-down that pick which of several devices the card shows
  _switcher(p, i) {
    const l = cvDevs(p); if (!l.length) return `<span class="muted cn">${esc(say("canvas.choice_none"))}</span>`;
    const at = Math.max(0, l.findIndex((x) => x.entity === (this._picked?.[l[0].entity] || l[0].entity))), nm = (x) => (x.name != null ? this._text(String(x.name)) : this._name(x.entity)), dead = this._studio || l.length < 2;
    const go = (d) => { const k = (at + d + l.length) % l.length; return `<button type="button" class="dva" data-act="dev" data-d="${d}" data-k="${k}" aria-label="${esc(say(d < 0 ? "canvas.device_before" : "canvas.device_after", { name: nm(l[k]) }))}"${dead ? " disabled" : ""}><ha-icon icon="mdi:chevron-${d < 0 ? "left" : "right"}"></ha-icon></button>`; };
    const arrows = p.arrows !== false;
    return `<div class="dv${arrows ? "" : " noa"}">${arrows ? go(-1) : ""}<span class="dvs"><select data-dev="${i}" tabindex="${this._studio ? -1 : 0}" aria-label="${esc(p.name || say("canvas.device"))}"${dead ? " disabled" : ""}>${l.map((x, k) => `<option value="${k}"${k === at ? " selected" : ""}>${esc(nm(x))}</option>`).join("")}</select><ha-icon icon="mdi:chevron-down"></ha-icon></span>${arrows ? go(1) : ""}</div>`;
  }
  // a room as a row of a list: its icon in a circle, its name, what is on, and an arrow. A pill while its lights are on
  _roomRow(p, s) {
    const S = this._h?.states || {}, r = cvRoom(this._h, p), lit = r.lights.filter((e) => S[e]?.state === "on").length, aid = cvAreaId(this._h, p.area), show = Array.isArray(p.show) ? p.show : ["name", "temperature", "lights", "motion"];
    const bad = p.entity && cvBad(s), by = p.color_by || (r.lights.length ? "lights" : p.entity ? "state" : "none"), on = by === "state" ? !bad && (this._isOn(s) || s?.state === "home") : by !== "none" && lit > 0, moving = r.motion.some((e) => S[e]?.state === "on");
    const ts = S[r.temp], tv = ts && Number.isFinite(num(ts.state)) ? this._value(ts, { precision: p.precision ?? 0 }) : null, count = new Set(r.own.filter((e) => CV_ROOM_CTL.includes(e.split(".")[0])).map((e) => this._h?.entities?.[e]?.device_id || e)).size;
    const line = [bad ? say("offline") : !show.includes("lights") ? "" : r.lights.length ? (lit ? say("canvas.room_lights", { n: lit }) : say("canvas.room_dark")) : p.entity && s ? this._state(s) : count ? say("canvas.room_devices", { n: count }) : "",
      tv && show.includes("temperature") ? `${tv.v}${String(tv.u || "").trim().startsWith("°") ? "°" : tv.u || ""}` : ""].filter(Boolean).join(" · ");
    const c = on ? cvColor(p.color) : "", k = Math.min(100, Math.max(5, num(p.fill_strength, 28)));
    return `<span class="rr${on ? " lit" : ""}${bad ? " bad" : ""}"${c ? ` style="${esc(`--rf:color-mix(in srgb, ${c} ${k}%, transparent)`)}"` : ""}><span class="rri"><ha-icon icon="${esc(p.icon || this._h?.areas?.[aid]?.icon || "mdi:home-outline")}"></ha-icon></span>
      <span class="rrn">${show.includes("name") ? `<b>${esc(r.name)}</b>` : ""}${line ? `<small>${esc(line)}</small>` : ""}</span>${show.includes("motion") && moving ? `<ha-icon class="rmv" icon="mdi:motion-sensor" title="${esc(say("canvas.motion"))}"></ha-icon>` : ""}${(p.tap_action?.action || "popup") === "none" ? "" : `<ha-icon class="rrc" icon="mdi:chevron-right"></ha-icon>`}</span>`;
  }
  // a line's or bar's colour, and its name
  _serColor(x, n, p) { return cvColor(x.color) || (n === 0 && p.color ? cvColor(p.color) : cvColor(CV_LINES[n % CV_LINES.length])); }
  _serName(x) { return x.name != null ? this._text(String(x.name)) : this._name(x.entity); }
  // the names, with a dot of each line's colour and its value now
  _legend(p, list, vals) { return p.label === false ? "" : `<span class="gl gk">${list.map((x, n) => `<span class="gki"><i style="background:${esc(this._serColor(x, n, p))}"></i><span class="muted">${esc(this._serName(x))}</span><b>${esc(vals[n])}</b></span>`).join("")}</span>`; }
  // several lines in one graph, each over the same hours, on one scale
  _graphLines(p, name) {
    const list = cvSeries(p), hours = num(p.hours, 24), t1 = Date.now(), t0 = t1 - hours * 36e5;
    const lines = list.map((x) => { const s = this._s(x.entity), now = num(s?.state), pts = [...(this._ser?.[`${x.entity}|${hours}`] || []), ...(Number.isFinite(now) ? [[t1, now]] : [])];
      return { x, s, pts: pts.map(([t, v]) => [Math.max(t0, t), v]) }; });
    const all = lines.flatMap((l) => l.pts.map(([, v]) => v)), lo = Math.min(...all), hi = Math.max(...all), sp = hi - lo;
    const vals = lines.map((l) => { if (!l.s) return "–"; const r = this._value(l.s, p); return `${r.v}${r.u || ""}`; });
    const paths = lines.map((l, n) => l.pts.length > 1 ? `<path class="ln" style="stroke:${esc(this._serColor(l.x, n, p))}" d="${l.pts.map(([t, v], j) => `${j ? "L" : "M"}${(((t - t0) / (t1 - t0)) * 100).toFixed(2)} ${(sp ? 36 - ((v - lo) / sp) * 30 - 3 : 20).toFixed(2)}`).join(" ")}" vector-effect="non-scaling-stroke"/>` : "").join("");
    return `<div class="gr nofill lw-${esc(p.line || "m")}">${this._legend(p, list, vals)}${paths ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>` : `<span class="muted gw">${say("canvas.no_history")}</span>`}</div>`;
  }
  // bars of a reading per hour, day, week or month from long-term statistics: the change in a total (sum), or the average or
  // highest. Several entities stand side by side in each period
  _graphBars(p, name) {
    const list = cvSeries(p), k = this._statKey(p), data = this._stats?.[k], per = CV_PERIOD[p.period] ? p.period : "day";
    const n = Math.min(60, Math.max(2, Math.round(num(p.count, CV_PERIOD[per][1])))), lang = this._h?.locale?.language || undefined;
    const starts = []; for (let j = n - 1; j >= 0; j--) starts.push(cvPeriodBack(cvPeriodStart(per), per, j).getTime());
    const pick = (x, row) => { const sc = this._s(x.entity)?.attributes?.state_class, stat = ["sum", "mean", "max"].includes(p.stat) ? p.stat : /^total/.test(sc || "") ? "sum" : "mean";
      const v = stat === "sum" ? (row.change ?? null) : row[stat]; return v == null ? null : num(v); };
    // a day, week or month may start up to two hours off (summer time, a server in another time zone). An hour is its own
    // hour only, or every bar would show the hour before it
    const cols = starts.map((t0) => list.map((x) => { const row = (data?.[x.entity] || []).find((r) => { const s0 = typeof r.start === "number" ? r.start : Date.parse(r.start); return (per !== "hour" && Math.abs(s0 - t0) < 36e5 * 2) || (s0 >= t0 && s0 < t0 + CV_PERIOD[per][0]); }); return row ? pick(x, row) : null; }));
    const vals = cols.flat().filter((v) => v != null), span = Math.max(0, ...vals) || 1;
    const unit = (x) => String(this._s(x.entity)?.attributes?.unit_of_measurement || ""), say1 = (v, x) => (v == null ? "–" : `${fmt(v, num(p.precision, Math.abs(v) < 10 && v % 1 ? 1 : 0))}${unit(x) ? ` ${unit(x)}` : ""}`);
    const label = (t) => per === "hour" ? new Date(t).toLocaleTimeString(lang, { hour: "numeric" }) : per === "month" ? new Date(t).toLocaleDateString(lang, { month: "short" })
      : per === "week" ? new Date(t).toLocaleDateString(lang, { day: "numeric", month: "short" }) : new Date(t).toLocaleDateString(lang, { weekday: n > 7 ? "narrow" : "short" });
    const legend = this._legend(p, list, list.map((x, j) => say1(cols.at(-1)[j], x)));
    if (!data) return `<div class="gr">${legend}<span class="muted gw">${say("canvas.no_history")}</span></div>`;
    return `<div class="gr">${legend}<div class="gb" style="--n:${n}">${cols.map((c, j) => `<div class="gbc${j === n - 1 ? " now" : ""}" title="${esc(label(starts[j]))}"><div class="gbb">${c.map((v, m) =>
      `<i role="img" aria-label="${esc(`${this._serName(list[m])}, ${label(starts[j])}: ${say1(v, list[m])}`)}" style="background:${esc(this._serColor(list[m], m, p))}; height:${v == null || v <= 0 ? 0 : ((v / span) * 100).toFixed(1)}%"></i>`).join("")}</div>${p.labels === false ? "" : `<small>${esc(label(starts[j]))}</small>`}</div>`).join("")}</div></div>`;
  }
  // several readings as bars across, with their name and value, sorted, against the largest or a maximum. One reading is a
  // meter (a CPU at 45%)
  _bars(p) {
    const list = cvSeries(p); if (!list.length) return `<span class="muted gw">${say("canvas.bars_none")}</span>`;
    let rows = list.map((x, n) => { const s = this._s(x.entity), v = num(s?.state), r = s ? this._value(s, p) : { v: "–", u: "" }; return { x, n, s, v: Number.isFinite(v) ? v : null, txt: `${r.v}${r.u || ""}` }; });
    if (p.sort === "desc" || p.sort === "asc") rows = rows.sort((a, b) => (a.v == null) - (b.v == null) || (p.sort === "asc" ? a.v - b.v : b.v - a.v));
    const most = Math.round(num(p.count, 0)); if (most > 0) rows = rows.slice(0, most);
    const u = String(rows[0]?.s?.attributes?.unit_of_measurement || "");
    const max = Number.isFinite(this._n(p.max)) && this._n(p.max) > 0 ? this._n(p.max) : u === "%" ? 100 : rows.length === 1 && Number.isFinite(num(rows[0].s?.attributes?.max)) ? num(rows[0].s.attributes.max) : Math.max(0, ...rows.map((r) => r.v ?? 0));
    const one = rows.length === 1;
    return `<ul class="bz${one ? " one" : ""}" style="--n:${rows.length}">${rows.map((r) => { const pc = max > 0 && r.v != null ? Math.min(100, Math.max(0, (r.v / max) * 100)) : 0;
      return `<li data-e="${esc(r.x.entity)}">${p.label === false ? "" : `<span class="bzn">${r.x.icon ? `<ha-icon icon="${esc(r.x.icon)}"></ha-icon>` : ""}${esc(this._serName(r.x))}</span>`}<b class="bzv">${esc(r.txt)}</b><span class="bzb" role="meter" aria-label="${esc(this._serName(r.x))}" aria-valuenow="${r.v ?? 0}" aria-valuemin="0" aria-valuemax="${max}"><i style="width:${pc.toFixed(1)}%${r.x.color ? `; background:${esc(cvColor(r.x.color))}` : ""}"></i></span></li>`; }).join("")}</ul>`;
  }
  // weather: the sky's icon, the temperature now and the sky in words (with today's high and low), or a strip of the
  // next hours or days from Home Assistant's forecast, with the same icons as the Weather card
  _weather(p, s, name) {
    if (!s) return `<span class="muted gw">${esc(p.entity ? say("missing", { id: p.entity }) : say("canvas.no_forecast"))}</span>`;
    const a = s.attributes || {}, lang = this._h?.locale?.language || undefined, t = (v) => (v == null || !Number.isFinite(num(v)) ? "–" : `${fmt(num(v), num(p.precision, 0))}°`);
    const night = (iso) => partOfDay(new Date(iso || Date.now()).getHours()) === "night";
    const icon = (c, iso) => (c === "sunny" && night(iso) ? WX_ICON["clear-night"] : c === "partlycloudy" && night(iso) ? "mdi:weather-night-partly-cloudy" : WX_ICON[c] || "mdi:weather-cloudy");
    const sun = (c, iso) => ((c === "sunny" || c === "partlycloudy") && !night(iso) ? " sun" : "");
    const lab = p.label === true && name ? `<span class="l muted wxn">${name}</span>` : "";
    if (p.show === "hours" || p.show === "days") {
      const hours = p.show === "hours", all = this._fcs?.[`${p.entity}|${hours ? "hourly" : "daily"}`];
      const n = Math.min(hours ? 24 : 10, Math.max(2, Math.round(num(p.count, hours ? 6 : 5)))), now = Date.now();
      const list = (all || []).filter((f) => !hours || Date.parse(f.datetime) > now - 36e5).slice(0, n);
      if (!list.length) return `<div class="wxw">${lab}<span class="muted gw">${esc(say("canvas.no_forecast"))}</span></div>`;
      // every column has the same lines, so they line up: a low and a chance of rain where any has one
      const rainy = p.rain !== false && list.some((f) => num(f.precipitation_probability, 0) >= 30), lows = !hours && list.some((f) => f.templow != null);
      return `<div class="wxw">${lab}<div class="wxs ${esc(p.layout)} ${esc(p.icons)}" style="--n:${list.length}">${list.map((f) => {
        const when = hours ? new Date(f.datetime).toLocaleTimeString(lang, { hour: "numeric", ...(this._h?.locale?.time_format === "24" ? { hourCycle: "h23" } : this._h?.locale?.time_format === "12" ? { hour12: true } : {}) })
          : new Date(f.datetime).toLocaleDateString(lang, { weekday: p.layout === "rows" ? "long" : "short" }), rain = num(f.precipitation_probability, NaN);
        return `<div class="wxd" title="${esc(wx(f.condition))}"><small class="muted">${esc(when)}</small><ha-icon class="${sun(f.condition, hours ? f.datetime : null).trim()}" icon="${icon(f.condition, hours ? f.datetime : null)}"></ha-icon><b>${t(f.temperature)}</b>${lows ? `<small class="muted">${f.templow != null ? t(f.templow) : "&nbsp;"}</small>` : ""}${rainy ? (rain >= 30 ? `<small class="wxr" title="${esc(say("canvas.rain_chance", { n: Math.round(rain) }))}">${Math.round(rain)}%</small>` : `<small class="wxr" aria-hidden="true">&nbsp;</small>`) : ""}</div>`; }).join("")}</div></div>`;
    }
    const today = this._fcs?.[`${p.entity}|daily`]?.[0], hl = p.high_low !== false && today?.temperature != null ? (today.templow != null ? say("weather.hi_lo", { hi: fmt(num(today.temperature), 0), lo: fmt(num(today.templow), 0) }) : say("weather.hi", { hi: fmt(num(today.temperature), 0) })) : "";
    const bad = ["unavailable", "unknown"].includes(s.state);
    return `<div class="wx ${esc(p.icons)}">${bad ? "" : `<ha-icon class="wxi${sun(s.state)}" icon="${icon(s.state)}"></ha-icon>`}<div class="wxt">${lab}<b class="v">${bad ? "–" : t(a.temperature)}</b><span class="l">${esc(bad ? say("offline") : wx(s.state))}${hl ? ` · ${esc(hl)}` : ""}</span></div></div>`;
  }
  // a room: its shape, coloured by its lights, its temperature or a state, with its name, temperature, lights on and motion
  _room(p, s) {
    const S = this._h?.states || {}, r = cvRoom(this._h, p), lit = r.lights.filter((e) => S[e]?.state === "on"), moving = r.motion.some((e) => S[e]?.state === "on");
    const ts = S[r.temp], tv = num(ts?.state), by = p.color_by || (r.lights.length ? "lights" : p.entity ? "state" : "none");
    const show = Array.isArray(p.show) ? p.show : ["name", "temperature", "lights", "motion"], strength = num(p.fill_strength, NaN), bad = by === "state" && !!p.entity && cvBad(s);
    let fill = "", k = 0;
    if (by === "lights" && lit.length) { fill = cvColor(p.color) || "var(--halcyon-yellow, #f2b632)"; k = 18 + Math.round((22 * lit.length) / r.lights.length); }
    else if (by === "temperature" && Number.isFinite(tv)) { fill = cvColor(cvHeat(tv, ts.attributes?.unit_of_measurement, p.cold, p.warm)); k = 24; }
    else if (by === "state" && p.entity && !bad && (this._isOn(s) || s?.state === "home")) { fill = cvColor(p.color) || "var(--halcyon-accent, var(--primary-color))"; k = 28; }
    if (fill && Number.isFinite(strength)) k = Math.min(100, Math.max(5, strength));
    const pts = Array.isArray(p.shape) ? p.shape.filter((q) => Array.isArray(q) && q.length === 2 && q.every((x) => Number.isFinite(+x))).map((q) => q.map((x) => Math.min(100, Math.max(0, +x)))) : null, poly = pts && pts.length >= 3;
    const mc = cvColor(p.motion_color), cls = `${bad ? " bad" : ""}${moving ? " mv" : ""}${p.shape === "round" ? " round" : ""}${poly ? " poly" : ""}${p.outline === false ? " nol" : ""}`;
    const st = [fill ? `--fill:color-mix(in srgb, ${fill} ${k}%, transparent)` : "", mc ? `--mvc:${mc}` : "", poly ? `clip-path:polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(", ")})` : ""].filter(Boolean).join("; ");
    let t = "";
    if (ts && Number.isFinite(tv) && show.includes("temperature")) { const v = this._value(ts, { precision: p.precision ?? 1 }), u = String(v.u || "").trim(); t = `${v.v}${u.startsWith("°") ? "°" : u ? " " + u : ""}`; }
    const head = [p.icon ? `<ha-icon class="ric" icon="${esc(p.icon)}"></ha-icon>` : "", show.includes("name") && r.name ? `<b>${esc(r.name)}</b>` : "", t ? `<span class="rt">${esc(t)}</span>` : "",
      show.includes("lights") && lit.length ? `<span class="rb" title="${esc(say("canvas.lights_on", { n: lit.length }))}"><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon>${lit.length}</span>` : "",
      show.includes("motion") && moving ? `<ha-icon class="rmv" icon="mdi:motion-sensor" title="${esc(say("canvas.motion"))}"></ha-icon>` : "",
      bad ? `<ha-icon class="rbad" icon="mdi:alert-circle-outline" title="${esc(say("offline"))}"></ha-icon>` : ""].filter(Boolean).join("");
    return `<div class="rm${cls}"${st ? ` style="${esc(st)}"` : ""}></div>${poly && p.outline !== false ? `<svg class="ro${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${pts.map((q) => q.join(",")).join(" ")}"/></svg>` : ""}${head ? `<div class="rh">${head}</div>` : ""}`;
  }
  // a spot: one device on the map, a round marker that lights up while it is on, pulses with motion and turns red when down
  _spot(p, s, name) {
    const bad = !!p.entity && cvBad(s), on = !bad && !!s && (this._isOn(s) || s.state === "home"), dc = s?.attributes?.device_class, d = String(p.entity || "").split(".")[0];
    const value = p.show === "value" || (p.show == null && d === "sensor" && Number.isFinite(parseFloat(s?.state))), dot = p.show === "dot";
    const c = cvColor(p.color) || (d === "light" ? "var(--halcyon-yellow, #f2b632)" : "var(--halcyon-accent, var(--primary-color))");
    const ink = p.color ? cvInk(p.color) : d === "light" ? "#231a00" : "";
    let inner = "";
    if (value && s) { const v = this._value(s, { precision: p.precision ?? 0 }), u = String(v.u || "").trim(); inner = `<b>${esc(v.v)}${u.startsWith("°") ? "°" : u === "%" ? "%" : ""}</b>`; }
    else if (!dot) inner = p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:map-marker-outline"></ha-icon>`;
    const pulse = on && (p.pulse ?? CV_MOTION.includes(dc));
    return `<span class="spw${p.label ? " lab" : ""}"><span class="sp${on || (value && !bad) ? " on" : ""}${bad ? " bad" : ""}${pulse ? " pl" : ""}${dot ? " dot" : ""}${value ? " val" : ""}" style="--sc:${esc(c)}${ink ? `; --si:${esc(ink)}` : ""}">${inner}</span>${p.label ? `<span class="spl">${name}</span>` : ""}</span>`;
  }
  // a line across its space, down it or corner to corner. With a device it is coloured while on, dashed while off, red when down
  _line(p, s) {
    const dir = ["down", "diagonal", "diagonal_up"].includes(p.direction) ? p.direction : "across", th = ({ thin: 2, medium: 4, thick: 8 })[p.thickness] ?? Math.min(40, Math.max(1, num(p.thickness, 3)));
    const bad = !!p.entity && cvBad(s), on = !p.entity || (!bad && (this._isOn(s) || s?.state === "home"));
    const c = bad ? "var(--halcyon-red, #db4437)" : on && (p.entity || p.color) ? cvColor(p.color) || "var(--halcyon-accent, var(--primary-color))" : "color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 32%, transparent)";
    const look = ["dashed", "dotted"].includes(p.style) ? p.style : p.entity && !on ? "dashed" : "solid", flow = !!p.flow && on && !bad;
    return `<span class="lnb d-${dir} ls-${look}${flow ? ` fl${p.flow === "reverse" ? " rev" : ""}` : ""}" style="--lc:${esc(c)}; --lt:max(1px, ${cvU(th)})"></span>`;
  }
  // the pop-up a room opens by itself: its readings, then a button for each light and device in it
  _roomPop(p) {
    const S = this._h?.states || {}, r = cvRoom(this._h, p), dc = (e) => S[e]?.attributes?.device_class;
    const reads = [r.temp, r.own.find((e) => e.startsWith("sensor.") && dc(e) === "humidity"), r.motion[0]].filter((e) => e && S[e]);
    const ids = [...new Set([...r.lights, ...r.own.filter((e) => CV_ROOM_CTL.includes(e.split(".")[0])), ...(p.entity && !reads.includes(p.entity) ? [p.entity] : [])])].filter((e) => S[e]).slice(0, 16);
    const pieces = reads.map((e, n) => ({ type: "reading", entity: e, ...(e.startsWith("binary_sensor.") ? { size: "m" } : {}), at: [n * (12 / reads.length), 0, 12 / reads.length, 2] }));
    const top = reads.length ? 2 : 0; ids.forEach((e, n) => pieces.push({ type: "button", entity: e, at: [(n % 2) * 6, top + Math.floor(n / 2) * 2, 6, 2] }));
    return pieces.length ? { title: r.name, pieces } : null;
  }
  // a picture with its fit, focus point, zoom, darkening, blur and black and white
  _img(p, src, alt) {
    // when_off: dim makes it dark and grey while its device is off
    if (p.when_off === "dim" && p.entity && ["off", "unavailable", "standby", "idle"].includes(this._s(p.entity)?.state)) p = { ...p, gray: true, dim: Math.max(45, num(p.dim, 0)) };
    // (an outline of your own is in percent of the picture itself, so the picture keeps its own shape)
    const poly = cvPoly(p.shape), cut = p.shape === "cutout" || poly, sh = ({ bottom: "to top", top: "to bottom", left: "to right", right: "to left" })[p.shade];
    const z = Math.min(400, Math.max(100, num(p.zoom, 100))), f = [p.blur ? `blur(${Math.min(30, num(p.blur, 0))}px)` : "", p.gray ? "grayscale(1)" : "", p.dim ? `brightness(${1 - Math.min(90, num(p.dim, 0)) / 100})` : ""].filter(Boolean).join(" ");
    const fit = ({ whole: "contain", stretch: "fill", actual: "none" })[p.fit] || (cut && !poly ? "contain" : "cover"), pos = CV_FOCUS.includes(p.focus) ? p.focus : "center";
    return `<img src="${esc(src)}" alt="${alt}" style="object-fit:${fit}; object-position:${pos}; transform-origin:${pos}${z !== 100 ? `; transform:scale(${z / 100})` : ""}${f ? `; filter:${f}` : ""}${CV_MIX.some(([k]) => k === p.mix) ? `; mix-blend-mode:${p.mix}` : ""}${p.op != null && p.op !== "" ? `; opacity:${Math.min(100, Math.max(5, num(p.op, 100))) / 100}` : ""}${poly && !p.fit ? "; width:auto; height:auto; max-width:100%; max-height:100%; flex:none; margin:auto" : ""}${poly ? `; clip-path:polygon(${poly.map(([x, y]) => `${x}% ${y}%`).join(", ")})` : ""}">${sh ? `<i class="shd" style="background:linear-gradient(${sh}, var(--halcyon-shade, rgb(0 0 0 / .66)), transparent 62%)"></i>` : ""}`;
  }
  _act(act, el) {
    // a stage on a stages piece: show what it says, or go back to the one it is in now
    if (act === "stage") { const i = +el.closest(".pc")?.dataset.i, v = el.dataset.s; this._spick ||= {}; if (v === "now") delete this._spick[i]; else this._spick[i] = +v; this._paint();
      this.shadowRoot.querySelector(`.p${i} .sb .sel`)?.focus({ preventScroll: true }); return; }
    // a pill of a choice: its own action, or the option it picks
    if (act === "choice") { if (this._studio) return; const pi = +el.closest(".pc")?.dataset.i, p = (this._c.pieces || [])[pi]; if (!p) return; this._choices(p, this._s(p.entity))[+el.dataset.c]?.run?.(); return; }
    if (act === "dev") { this._pickDev(+el.closest(".pc")?.dataset.i, +el.dataset.k); return; }
    if (act === "play") { const id = (this._c.pieces || [])[+el.closest(".pc")?.dataset.i]?.entity; if (this._studio || !id) return; this._fire("haptic", "light");
      this._call(`media_player.${{ prev: "media_previous_track", play: "media_play_pause", next: "media_next_track" }[el.dataset.c]}`, { entity_id: id }); return; }
    if (act !== "piece" || this._studio) return;
    const pi = +el.closest(".pc")?.dataset.i, p = (this._c.pieces || [])[pi]; if (!p) return;
    // confirm: twice, the first tap only asks; a second one within 4 s does it
    if (p.confirm === "twice" && this._armed !== pi) { clearTimeout(this._armT); this._armed = pi; this._paint(); this._armT = setTimeout(() => { this._armed = null; this._paint(); }, 4000); return; }
    if (p.confirm === "twice") { clearTimeout(this._armT); this._armed = null; this._paint(); }
    const a = p.tap_action || { action: p.type === "spot" ? cvSpotTap(p) : CV_TAP[p.type] || "none" };
    // a pop-up of the piece's own pieces, drawn by a Canvas card in it, so those can open pop-ups too. A room without one
    // opens one of its own, with what is in it; with nothing in it, it shows more about its device
    if (a.action === "popup") { const pop = isObj(p.popup) ? p.popup : p.type === "room" ? this._roomPop(p) : null;
      if (!pop) { if (p.type === "room" && p.entity) this._hassAction({ action: "more-info", entity: p.entity }); return; }
      this._fire("haptic", "light"); const el = document.createElement("halcyon-popup"); popupHost().append(el); el.openCanvas(pop, cvPopTitle(pop === p.popup ? p : { ...p, name: pop.title }, this._h)); return; }
    if (a.action === "step") { cvBasic().then((m) => m.step(this, p, a)); return; }
    if (a.action === "navigate" && this.hasAttribute("in-pop")) cvPops().forEach((x) => x.shadowRoot?.querySelector("dialog")?.close());
    this._hassAction({ ...a, entity: a.entity || p.entity || p.since || cvSeries(p)[0]?.entity });
  }
  // what each card gets once, as it is made
  _setUp() {
    // a piece that can be tapped works with Enter and Space too
    this.shadowRoot.addEventListener("keydown", (ev) => { const el = ev.target; if ((ev.key === "Enter" || ev.key === " ") && !ev.repeat && el?.dataset?.act === "piece" && el.localName !== "button") { ev.preventDefault(); el.click(); } });
    // a solid slider says its value as it moves
    this.shadowRoot.addEventListener("input", (ev) => { const f = ev.target?.dataset?.slide != null && ev.target.closest(".sl.solid"); if (!f) return; const el = ev.target, lo = num(el.min, 0), hi = num(el.max, 100);
      f.style.setProperty("--p", `${((el.value - lo) / (hi - lo || 1)) * 100}%`); f.querySelectorAll(".sv1x").forEach((x) => { x.textContent = `${fmt(num(el.value, 0), num(el.step, 1) % 1 ? 1 : 0)}${f.dataset.unit}`; }); });
    // what is typed in a field is kept, so a new draw while typing doesn't lose it; Enter sets it
    this.shadowRoot.addEventListener("input", (ev) => { const f = ev.target?.dataset?.field; if (f != null) (this._draft ||= {})[f] = ev.target.value; });
    this.shadowRoot.addEventListener("keydown", (ev) => { const f = ev.target?.dataset?.field; if (f != null && ev.key === "Enter") { ev.preventDefault(); this._sendField(+f); }
      else if (f != null && ev.key === "Escape") { delete this._draft?.[f]; this._paint(); } });
    this.shadowRoot.addEventListener("click", (ev) => { const b = ev.composedPath().find((x) => x.dataset?.send != null); if (b) { ev.stopPropagation(); this._sendField(+b.dataset.send); } });
  }
  _change(ev) {
    const el = ev.target;
    // leaving a field sets what was typed (Enter has set it already)
    if (el?.dataset?.field != null) { if (this._draft?.[el.dataset.field] != null) this._sendField(+el.dataset.field); return; }
    if (el?.dataset?.choice != null) { if (this._studio || el.hasAttribute("aria-disabled")) return; const p = (this._c.pieces || [])[+el.dataset.choice]; if (p) this._choices(p, this._s(p.entity))[+el.value]?.run?.(); return; }
    if (el?.dataset?.dev != null) { this._pickDev(+el.dataset.dev, +el.value); return; }
    if (!el?.dataset?.slide || this._studio) return;
    const p = (this._c.pieces || [])[+el.dataset.slide], sl = cvSlide(this._s(p?.entity)); if (!sl) return;
    const [svc, data] = sl[4](num(el.value, 0)); this._call(svc, data);
  }
  _paint() {
    // a field being typed in keeps its focus and where the caret is
    const a = this.shadowRoot?.activeElement, f = a?.dataset?.field, at = f != null ? [a.selectionStart, a.selectionEnd] : null;
    super._paint();
    const r = this.shadowRoot; if (!r) return;
    // (a new ha-card shows its contents a moment later, and only what shows can take the focus)
    if (f != null) { const back = () => { const el = r.querySelector(`[data-field="${f}"]`); if (el && r.activeElement !== el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(...at); } catch { /* a number box has no caret to set */ } } };
      back(); Promise.resolve(r.querySelector("ha-card")?.updateComplete).then(back); }
    this._mount(); shared.cvB?.films(this);
  }
  // parts of a device's panel and whole cards: their own elements, kept between draws and put back in their slots
  async _mount() {
    const r = this.shadowRoot, all = this._c?.pieces || []; if (!r) return;
    this._kids ||= new Map();
    const want = new Set();
    for (const [i, p] of all.entries()) {
      if (p?.type !== "part" && p?.type !== "card") continue;
      let cfg = p.type === "part" ? (p.entity ? { type: "custom:halcyon-adaptive-card", entity: p.entity, sections: [p.part || "head"] } : null) : p.card;
      if (!cfg) continue;
      if (p.type === "part" && ["scale", "text_size", "small_size", "look", "css", "color", "box_color", "font", "bold"].some((k) => p[k] != null)) try { cfg = (await cvBasic()).part(p, cfg); } catch { /* without its own sizes */ }
      const key = JSON.stringify(cfg); want.add(key);
      let kid = this._kids.get(key);
      if (!kid) {
        if (p.type === "part") { kid = document.createElement("halcyon-adaptive-card"); try { kid.setConfig(cfg); } catch { continue; } }
        else { try { const helpers = await window.loadCardHelpers?.(); if (!helpers) continue; kid = helpers.createCardElement(cfg); } catch { continue; } }
        kid.setAttribute("in-panel", ""); this._kids.set(key, kid);
      }
      kid.hass = this._h;
      const slot = r.querySelector(`.slot[data-slot="${i}"]`); if (slot && kid.parentNode !== slot) slot.replaceChildren(kid);
      // a part this device has nothing for draws nothing: in the studio, say so instead of leaving an empty box
      if (slot && this._studio) setTimeout(() => { if (!slot.isConnected || slot.querySelector(".pn")) return;
        if (kid.offsetHeight < 12) slot.append(Object.assign(document.createElement("span"), { className: "pn muted", textContent: "This device has nothing to show in this part. Pick another part on the right." })); }, 400);
    }
    for (const k of [...this._kids.keys()]) if (!want.has(k)) this._kids.delete(k);
  }
}
CanvasCard.grows = true; CanvasCard.css = `
  ha-card { display:block; height:auto; overflow:hidden; container:cv / inline-size; }
  :host([in-pop]) ha-card { background:none !important; box-shadow:none !important; border:0 !important; -webkit-backdrop-filter:none !important; backdrop-filter:none !important; }
  .cv { --hu:1px; display:grid; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:var(--row); gap:${CV.gap}px; padding:calc(${CV.pad}px * var(--halcyon-pad, 1)); border-radius:inherit; min-height:var(--row); }
  .cv.bare { background:none; }
  .cv.free { ${CV_HU ? `--hu:calc(100cqw / ${CV_FULL}); ` : ""}--cvu:calc(100cqw / ${CV_FULL}); --cvg:calc(${CV.gap} * var(--cvu) * var(--halcyon-gap, 1)); gap:var(--cvg); padding:calc(${CV.pad} * var(--cvu) * var(--halcyon-pad, 1)); }
  .cv.free > .pc { grid-area:1 / 1 / -1 / -1; position:absolute; }
  :host([in-pop]) .cv { padding:calc(${CV.popPad}px * var(--halcyon-pad, 1)); }
  .none { grid-column:1 / -1; grid-row:1 / span 2; display:grid; place-items:center; font-size:14px; }
  .pc { position:relative; min-width:0; min-height:0; container-type:size; display:flex; align-items:center; justify-content:var(--al, flex-start); text-align:var(--ta, left); border-radius:calc(14px * var(--halcyon-round, 1)); box-sizing:border-box; }
  .pc.tile { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); padding:0 calc(12px * var(--halcyon-pad, 1)); }
  .pc[data-act] { cursor:pointer; } .pc[data-act]:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  .pc.off { opacity:.35; } .pc[style*="--bd:"]::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:var(--bd); pointer-events:none; z-index:2; }
  .tx { display:block; width:100%; font-size:calc(min(62cqh, 9cqw) * var(--k)); line-height:1.2; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
  .k-name .tx { font-weight:calc(700 + var(--halcyon-weight-shift, 0)); }
  .k-text .tx { white-space:normal; font-size:calc(min(52cqh, 7cqw) * var(--k)); max-height:100%; }
  .rd, .ck { display:flex; flex-direction:column; justify-content:center; align-items:var(--al, flex-start); width:100%; height:100%; min-width:0; }
  .rd .v, .ck .v { font-size:calc(min(52cqh, 24cqw) * var(--k)); line-height:1; font-weight:calc(400 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .rd .v small { font-size:.5em; margin-left:2px; opacity:.7; vertical-align:top; }
  .l { font-size:var(--ls, calc(min(18cqh, 9cqw, 15px) * max(var(--k), 1))); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; margin-top:4px; }
  .ic { display:grid; place-items:center; width:100%; height:100%; --mdc-icon-size:calc(min(70cqh, 70cqw) * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .ic.on { color:var(--halcyon-accent, var(--primary-color)); }
  .k-icon[style*="color:"] .ic { color:inherit; }
  .bt { display:flex; align-items:center; gap:10px; width:100%; height:100%; padding:0 12px; box-sizing:border-box; border-radius:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); transition:background .2s, color .2s; }
  .bt.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .bt .bubble { flex:none; display:grid; place-items:center; width:min(40px, 70cqh); height:min(40px, 70cqh); border-radius:50%; background:color-mix(in srgb, currentColor 10%, transparent); --mdc-icon-size:min(22px, 40cqh); }
  .bt .bn { display:flex; flex-direction:column; min-width:0; } .bt b { font-size:calc(min(15px, 30cqh) * var(--k)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .bt small { font-size:calc(min(13px, 24cqh) * var(--k)); opacity:.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sl { position:relative; display:block; width:100%; height:100%; }
  .sl input { -webkit-appearance:none; appearance:none; margin:0; width:100%; height:100%; border-radius:calc(14px * var(--halcyon-round, 1)); cursor:pointer;
    background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 55%, transparent) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); }
  .sl input::-webkit-slider-thumb { -webkit-appearance:none; width:6px; height:60%; border-radius:3px; background:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:0 0 0 1px rgb(0 0 0 / .1); }
  .sl input::-moz-range-thumb { width:6px; height:60%; border:0; border-radius:3px; background:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .sl input:disabled { cursor:default; }
  .sn, .sv { position:absolute; top:50%; transform:translateY(-50%); pointer-events:none; font-size:calc(min(14px, 36cqh) * var(--k)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; }
  .sn { left:14px; max-width:60%; overflow:hidden; text-overflow:ellipsis; } .sv { right:14px; font-variant-numeric:tabular-nums; }
  .gr { position:relative; width:100%; height:100%; display:flex; flex-direction:column; }
  .gl { display:flex; justify-content:space-between; gap:8px; font-size:calc(min(14px, 20cqh) * var(--k)); padding:2px 2px 0; } .gl b { font-variant-numeric:tabular-nums; }
  .gr svg { flex:1; width:100%; min-height:0; } .gw { margin:auto; font-size:13px; }
  .gr .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
  .gr .ln { fill:none; stroke:var(--halcyon-accent, var(--primary-color)); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
  .k-graph[style*="color:"] .gr .ln { stroke:currentColor; } .k-graph[style*="color:"] .gr .a { fill:color-mix(in srgb, currentColor 16%, transparent); }
  .k-picture img { width:100%; height:100%; border-radius:inherit; display:block; }
  .pic { display:grid; place-items:center; width:100%; height:100%; border-radius:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:32px; }
  .slot { width:100%; height:100%; overflow:auto; scrollbar-width:none; border-radius:inherit; display:grid; align-content:center; }
  .cv { position:relative; isolation:isolate; } .cbg { position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; } .cbg img { width:100%; height:100%; display:block; }
  /* over a picture: white text, and dark glass for the boxes it sits on. A device's panel has a card of its own, so it keeps its colours */
  .pc.onpic:is(.k-name, .k-text, .k-reading, .k-clock):not(.tile) { padding-inline:12px; }
  .pc[style*="background:color-mix"]:is(.k-name, .k-text, .k-reading, .k-clock, .k-icon) { padding-inline:calc(12px * var(--halcyon-pad, 1)); }
  .cv.hasbg .pc:not(.k-part, .k-card, .k-callout, .lite), .pc.onpic:not(.k-part, .k-card, .k-callout, .lite) { color:#fff; --halcyon-muted:rgb(255 255 255 / .78); --secondary-text-color:rgb(255 255 255 / .78); --halcyon-surface-2:rgb(0 0 0 / .46); text-shadow:0 1px 3px rgb(0 0 0 / .35); }
  /* where the picture fades into a light card, white text needs a darker edge to stay readable */
  .cv.hasbg.faint .pc:not(.k-part, .k-card, .k-callout, .lite) { text-shadow:0 0 2px rgb(0 0 0 / .75), 0 1px 8px rgb(0 0 0 / .6); --halcyon-muted:#fff; --secondary-text-color:#fff; }
  :is(.cv.hasbg .pc, .pc.onpic) .bt.on { text-shadow:none; }
  :is(.cv.hasbg .pc, .pc.onpic) .bt:not(.on) .bubble { color:inherit; }
  .k-picture { overflow:hidden; } .cv.hasbg .none { color:#fff; text-shadow:0 1px 3px rgb(0 0 0 / .6); }
  .pic { flex-direction:column; gap:4px; } .pic small { font-size:12px; }
  .pc[style*="--w:"] :is(.tx, .rd .v, .ck .v, .bt b) { font-weight:var(--w) !important; }
  .rd .v .ri { display:inline-grid; vertical-align:middle; margin-right:.15em; --mdc-icon-size:.7em; opacity:.85; } .rd .v .ri ha-state-icon { --mdc-icon-size:.7em; }
  .ic.circ { width:min(100cqw, 100cqh); height:min(100cqw, 100cqh); margin:auto; border-radius:50%; background:color-mix(in srgb, currentColor 14%, transparent); --mdc-icon-size:calc(min(46cqh, 46cqw) * var(--k)); }
  .bt.on:is(.b-outline, .b-plain) .bubble { background:color-mix(in srgb, currentColor 16%, transparent); color:inherit; }
  .bt.b-outline { background:none; box-shadow:inset 0 0 0 2px var(--halcyon-line, rgba(127,127,127,.35)); } .bt.b-outline.on { background:none; color:var(--halcyon-on, var(--primary-color)); box-shadow:inset 0 0 0 2px currentColor; }
  .bt.b-plain { background:none; } .bt.b-plain.on { background:none; color:var(--halcyon-on, var(--primary-color)); }
  .bt.b-round { justify-content:center; padding:0; border-radius:50%; width:min(100cqw, 100cqh); height:min(100cqw, 100cqh); margin:auto; } .bt.b-round .bn { display:none; }
  .bt.b-round .bubble { background:none; width:auto; height:auto; --mdc-icon-size:min(50cqh, 50cqw); }
  .bt.noi .bubble { display:none; } .bt.stack { flex-direction:column; justify-content:center; text-align:center; gap:4px; } .bt.stack .bn { align-items:center; }
  .sl.thin input { height:8px; margin-top:calc(50cqh - 4px); } .sl.thin .sn, .sl.thin .sv { top:calc(50cqh - 20px); } .sl.nov .sn, .sl.nov .sv { display:none; }
  .sl.up input { writing-mode:vertical-lr; direction:rtl; background:linear-gradient(0deg, color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 55%, transparent) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); }
  .sl.up input::-webkit-slider-thumb { width:60%; height:6px; } .sl.up .sn { left:50%; top:auto; bottom:10px; transform:translateX(-50%); max-width:90%; } .sl.up .sv { left:50%; right:auto; top:12px; transform:translateX(-50%); }
  .gr.nofill .a { display:none; } .gr.lw-s .ln { stroke-width:1.2; } .gr.lw-l .ln { stroke-width:3.5; }
  .slot > * { display:block; } .pn { padding:12px; font-size:13px; text-align:center; }
  /* a chip: the piece as a small, fully rounded pill as wide as what it says */
  .pc.chip :is(.rd, .ck, .tx) { flex-direction:row; align-items:center; gap:.45em; width:auto; height:auto; max-width:100%; box-sizing:border-box; padding:.4em .95em; border-radius:calc(999px * var(--halcyon-round, 1));
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:var(--fs, calc(min(15px, 42cqh) * var(--k))); line-height:1.2; }
  .pc.chip :is(.rd, .ck) .v { font-size:1em; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); letter-spacing:0; } .pc.chip :is(.rd, .ck) .l { margin:0; font-size:1em; }
  .pc.chip .rd .v small { vertical-align:baseline; } .pc.chip .rd .v .ri, .pc.chip .rd .v .ri ha-state-icon { --mdc-icon-size:1.15em; } .pc.chip .tx { display:block; }
  .pc.chip .bt { width:auto; max-width:100%; height:min(100%, 40px); padding:0 16px 0 5px; gap:8px; border-radius:calc(999px * var(--halcyon-round, 1)); }
  .pc.chip .bt .bubble { width:min(30px, 76cqh); height:min(30px, 76cqh); --mdc-icon-size:min(18px, 46cqh); } .pc.chip .bt.noi { padding-left:16px; }
  .pc.chip .bt .bn { flex-direction:row; align-items:baseline; gap:6px; } .pc.chip .bt b { font-size:var(--fs, calc(min(14px, 36cqh) * var(--k))); }
  /* a choice: a row or grid of pills, or a drop-down */
  .chw { display:flex; flex-direction:column; gap:4px; width:100%; height:100%; min-width:0; }
  .cl { font-size:calc(min(13px, 22cqh) * max(var(--k), 1)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .cn { margin:auto; font-size:13px; }
  .ch { flex:1; min-height:0; display:grid; gap:6px; grid-auto-flow:column; grid-auto-columns:minmax(0, 1fr); }
  .ch.grid { grid-auto-flow:row; grid-template-columns:repeat(var(--cc), minmax(0, 1fr)); grid-template-rows:repeat(var(--cr), minmax(0, 1fr)); }
  .co { display:flex; align-items:center; justify-content:center; gap:6px; min-width:0; min-height:0; padding:0 8px; border:0; border-radius:calc(999px * var(--halcyon-round, 1)); cursor:pointer; font:inherit; color:inherit;
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:var(--fs, calc(min(14px, 36cqh) * var(--k))); font-weight:calc(550 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:min(20px, 1.4em); transition:background .2s, color .2s; }
  .ch.grid .co { font-size:var(--fs, calc(min(14px, 30cqh / var(--cr)) * var(--k))); }
  .ch:not(.grid) .co { height:100%; max-height:56px; align-self:center; }
  .co span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .co ha-icon { flex:none; }
  /* a narrow pill keeps its name and drops its icon; a very narrow one keeps only its icon */
  .co { container:co / inline-size; } @container co (max-width:84px) { .co:not(.noi) > ha-icon { display:none; } }
  @container co (max-width:46px) { .co:not(.noi) > ha-icon { display:inline-block; } .co:not(.noi) > span { display:none; } }
  .co:hover:not(:disabled) { background:color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 16%, var(--halcyon-surface-2, rgba(127,127,127,.12))); }
  .co.on, .co.on:hover { background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .co:disabled { cursor:default; } .co:focus-visible, .chd select:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  .chd { position:relative; flex:1; min-height:0; display:flex; } .chd ha-icon { position:absolute; right:12px; top:50%; translate:0 -50%; pointer-events:none; --mdc-icon-size:20px; opacity:.7; }
  .chd select { -webkit-appearance:none; appearance:none; width:100%; height:100%; max-height:52px; margin:auto 0; padding:0 40px 0 14px; border:0; border-radius:calc(14px * var(--halcyon-round, 1)); font:inherit; color:inherit; cursor:pointer;
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:var(--fs, calc(min(15px, 36cqh) * var(--k))); font-weight:calc(550 + var(--halcyon-weight-shift, 0)); }
  /* several lines: a legend with each line's colour and value; bars by period, side by side */
  .gk { flex-wrap:wrap; justify-content:flex-start; gap:2px 14px; } .gki { display:inline-flex; align-items:center; gap:6px; min-width:0; white-space:nowrap; }
  .gki i { width:8px; height:8px; border-radius:50%; flex:none; } .gki b { font-variant-numeric:tabular-nums; }
  .gb { flex:1; min-height:0; display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:max(2px, min(6px, 1.2cqw)); padding-top:6px; }
  .gbc { display:flex; flex-direction:column; min-width:0; min-height:0; gap:3px; }
  .gbb { flex:1; min-height:0; display:flex; align-items:flex-end; justify-content:center; gap:2px; }
  .gbb i { flex:1; max-width:28px; min-height:0; border-radius:calc(4px * var(--halcyon-round, 1)) calc(4px * var(--halcyon-round, 1)) 1px 1px; background:var(--halcyon-accent, var(--primary-color)); opacity:.8; transition:height .3s; }
  .gbc.now .gbb i { opacity:1; } .gbc small { font-size:calc(min(11px, 9cqh) * var(--k)); text-align:center; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; }
  @container (max-height:90px) { .gbc small { display:none; } }
  /* bars: a reading a row, its name and value over a bar */
  .bz { list-style:none; margin:0; padding:0; width:100%; height:100%; display:flex; flex-direction:column; justify-content:space-evenly; gap:4px; min-width:0; overflow:auto; scrollbar-width:none; }
  .bz li { display:grid; grid-template-columns:minmax(0, 1fr) auto; align-items:baseline; gap:2px 10px; min-width:0; }
  .bzn { display:flex; align-items:center; gap:6px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:var(--fs, calc(min(14px, 9cqh * 4 / max(var(--n), 2)) * var(--k))); --mdc-icon-size:1.2em; }
  .bzv { font-size:var(--fs, calc(min(14px, 9cqh * 4 / max(var(--n), 2)) * var(--k))); font-variant-numeric:tabular-nums; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; }
  .bzb { grid-column:1 / -1; height:max(4px, min(10px, 5cqh * 4 / max(var(--n), 2))); border-radius:99px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); overflow:hidden; }
  .bzb i { display:block; height:100%; border-radius:inherit; background:var(--halcyon-on, var(--halcyon-accent, var(--primary-color))); transition:width .3s; }
  .bz.one { justify-content:center; } .bz.one .bzn, .bz.one .bzv { font-size:var(--fs, calc(min(16px, 24cqh) * var(--k))); } .bz.one .bzb { height:max(6px, min(14px, 18cqh)); }
  /* weather: now, or a strip of hours or days */
  .wx { display:flex; align-items:center; justify-content:var(--al, flex-start); gap:min(14px, 6cqw); width:100%; height:100%; min-width:0; }
  .wxi { flex:none; --mdc-icon-size:calc(min(64cqh, 30cqw) * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .wx .sun, .wxd .sun { color:var(--halcyon-yellow, #f2b632); }
  .wxt { display:flex; flex-direction:column; min-width:0; } .wxt .v { font-size:calc(min(46cqh, 22cqw) * var(--k)); line-height:1; font-weight:calc(400 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .wxt .wxn { margin:0 0 2px; }
  .wxw { display:flex; flex-direction:column; gap:4px; width:100%; height:100%; min-width:0; }
  .wxs { flex:1; min-height:0; display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:4px; }
  .wxd { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-width:0; text-align:center; container-type:size; }
  .wxd small { font-size:calc(min(13px, 14cqh, 30cqw) * var(--k)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; line-height:1.2; }
  .wxd ha-icon { --mdc-icon-size:calc(min(26px, 30cqh, 60cqw) * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .wxd b { font-size:calc(min(16px, 18cqh, 34cqw) * var(--k)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .wxd .wxr { color:var(--halcyon-blue, #4a90e2); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .k-weather[style*="color:"] :is(.wxi, .wxd ha-icon) { color:inherit; } .k-weather[style*="color:"] :is(.muted, .wxr) { color:inherit; opacity:.8; }
  .chd select[aria-disabled] { pointer-events:none; opacity:.5; }
  .chd select option { color:var(--primary-text-color, #1c2430); background:var(--card-background-color, #fff); }
  :is(.cv.hasbg .pc, .pc.onpic) .co.on { text-shadow:none; }
  /* Home map: a room, a spot and a line */
  .k-room { align-items:flex-start; }
  .rm { position:absolute; inset:0; border-radius:inherit; background:var(--fill, color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 5%, transparent));
    box-shadow:inset 0 0 0 1.5px var(--halcyon-line, rgba(127,127,127,.35)); transition:background .3s, box-shadow .3s; }
  .rm.round { border-radius:50%; } .rm.poly, .rm.nol { box-shadow:none; }
  .rm.mv:not(.poly) { box-shadow:inset 0 0 0 3px var(--mvc, var(--halcyon-accent, var(--primary-color))); }
  .rm.bad:not(.poly) { box-shadow:inset 0 0 0 2px var(--halcyon-red, #db4437); }
  .rm.bad { background-image:repeating-linear-gradient(135deg, color-mix(in srgb, var(--halcyon-red, #db4437) 14%, transparent) 0 6px, transparent 6px 14px); }
  .ro { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
  .ro polygon { fill:none; stroke:var(--halcyon-line, rgba(127,127,127,.35)); stroke-width:1.5; vector-effect:non-scaling-stroke; stroke-linejoin:round; }
  .ro.mv polygon { stroke:var(--mvc, var(--halcyon-accent, var(--primary-color))); stroke-width:3; } .ro.bad polygon { stroke:var(--halcyon-red, #db4437); stroke-width:2; }
  .rh { position:relative; display:flex; flex-wrap:wrap; align-items:center; justify-content:var(--al, flex-start); gap:2px 8px; width:100%; box-sizing:border-box; min-width:0;
    padding:calc(7px * var(--halcyon-pad, 1)) calc(10px * var(--halcyon-pad, 1)); font-size:var(--fs, calc(clamp(11px, 14cqmin, 15px) * var(--k))); line-height:1.3; }
  .rh b { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .rh .rt { font-variant-numeric:tabular-nums; white-space:nowrap; opacity:.8; }
  .rh .rb { display:inline-flex; align-items:center; gap:1px; white-space:nowrap; --mdc-icon-size:1.15em; opacity:.85; }
  .rh .ric { --mdc-icon-size:1.3em; margin-right:-2px; opacity:.85; } .rh .rmv { --mdc-icon-size:1.25em; color:var(--mvc, var(--halcyon-accent, var(--primary-color))); } .rh .rbad { --mdc-icon-size:1.2em; color:var(--halcyon-red, #db4437); }
  .k-spot { justify-content:center; }
  .spw { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; width:100%; height:100%; min-width:0; }
  .sp { --d:min(100cqw, 100cqh); position:relative; flex:none; width:var(--d); height:var(--d); border-radius:50%; display:grid; place-items:center; box-sizing:border-box;
    background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted, var(--secondary-text-color)); box-shadow:inset 0 0 0 1.5px var(--halcyon-line, rgba(127,127,127,.35));
    --mdc-icon-size:calc(var(--d) * .54 * var(--k)); transition:background .2s, color .2s, box-shadow .2s; }
  .spw.lab .sp { --d:min(100cqw, calc(100cqh - 20px)); }
  .sp b { font-size:calc(var(--d) * .34 * var(--k)); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
  .sp.on { background:var(--sc); color:var(--si, var(--halcyon-on-ink, var(--halcyon-ink, #fff))); box-shadow:0 0 0 calc(var(--d) * .08) color-mix(in srgb, var(--sc) 30%, transparent); }
  .sp.val.on { background:var(--halcyon-surface, var(--card-background-color, #fff)); color:inherit; box-shadow:inset 0 0 0 2px var(--sc); }
  .sp.bad { background:color-mix(in srgb, var(--halcyon-red, #db4437) 16%, transparent); color:var(--halcyon-red, #db4437); box-shadow:inset 0 0 0 2px var(--halcyon-red, #db4437); }
  .sp.dot { --d:min(100cqw, 100cqh, 18px); }
  .sp.pl::after { content:""; position:absolute; inset:0; border-radius:50%; animation:hx-pulse 1.8s ease-out infinite; pointer-events:none; }
  @keyframes hx-pulse { from { box-shadow:0 0 0 0 color-mix(in srgb, var(--sc) 55%, transparent); } to { box-shadow:0 0 0 calc(var(--d) * .5) transparent; } }
  .spl { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:var(--fs, calc(13px * var(--k))); line-height:16px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .k-line { overflow:visible; }
  .lnb { position:absolute; left:50%; top:50%; width:100cqw; height:var(--lt); border-radius:var(--lt); translate:-50% -50%; background:var(--lc); pointer-events:none; }
  .lnb.d-down { width:100cqh; rotate:90deg; }
  .lnb.d-diagonal, .lnb.d-diagonal_up { width:141cqmin; rotate:45deg; width:hypot(100cqw, 100cqh); rotate:atan2(100cqh, 100cqw); }
  .lnb.d-diagonal_up { rotate:-45deg; rotate:calc(-1 * atan2(100cqh, 100cqw)); }
  .lnb.ls-dashed { background:repeating-linear-gradient(90deg, var(--lc) 0 calc(var(--lt) * 3), transparent 0 calc(var(--lt) * 5)); border-radius:0; }
  .lnb.ls-dotted { background:radial-gradient(circle closest-side, var(--lc) 96%, transparent) 0 50% / calc(var(--lt) * 2.2) var(--lt) repeat-x; border-radius:0; }
  .lnb.fl { background:repeating-linear-gradient(90deg, var(--lc) 0 12px, color-mix(in srgb, var(--lc) 35%, transparent) 0 20px); animation:hx-flow .9s linear infinite; }
  .lnb.fl.rev { animation-direction:reverse; }
  @keyframes hx-flow { to { background-position-x:20px; } }
  @media (prefers-reduced-motion: reduce) { .sp.pl::after, .lnb.fl { animation:none; } }
  /* ring: a progress ring that fills toward a goal, with marks on it */
  .k-ring { justify-content:center; }
  .rg { position:relative; width:min(100cqw, 100cqh); aspect-ratio:1; margin:auto; container-type:inline-size; --on:var(--halcyon-accent, var(--primary-color)); }
  .rg.done { --on:var(--done); }
  .rg svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .rg circle { fill:none; stroke-width:calc(7px * var(--k)); }
  .rg .tr { stroke:color-mix(in srgb, currentColor 10%, transparent); } .rg .ar { stroke:var(--on); stroke-linecap:round; transition:stroke-dashoffset .9s linear, stroke .4s; filter:drop-shadow(0 0 6px color-mix(in srgb, var(--on) 45%, transparent)); }
  .rg.idle .ar { opacity:0; }
  .rg .mk { position:absolute; width:12cqw; height:12cqw; max-width:34px; max-height:34px; transform:translate(-50%, -50%); border-radius:50%; display:grid; place-items:center; --mdc-icon-size:min(6cqw, 17px);
    color:var(--halcyon-muted, var(--secondary-text-color)); background:var(--halcyon-surface-2, rgba(127,127,127,.2)); box-shadow:0 0 0 3px var(--ha-card-background, var(--card-background-color, #1c1c1c)); }
  .rg .mk.in { background:var(--on); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .rc { position:absolute; inset:16%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2cqw; text-align:center; }
  .rl { font-size:calc(6.5cqw * var(--k)); font-weight:calc(560 + var(--halcyon-weight-shift, 0)); color:var(--on); max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .rv { font-size:calc(17cqw * var(--k)); line-height:1; font-weight:calc(680 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; letter-spacing:-.02em; white-space:nowrap; }
  .rv small { font-size:.42em; font-weight:calc(560 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); margin-left:.12em; letter-spacing:0; }
  .rs { font-size:calc(5.6cqw * var(--k)); line-height:1.3; color:var(--halcyon-muted, var(--secondary-text-color)); text-wrap:balance; }
  /* stages: what the stage you are in says, and a bar of all of them that fills as you go */
  .k-stages { align-items:stretch; }
  .sx { display:flex; flex-direction:column; gap:12px; width:100%; height:100%; min-height:0; }
  .sm { display:flex; gap:14px; align-items:flex-start; flex:1; min-height:0; overflow:auto; scrollbar-width:none; }
  .si { flex:none; width:44px; height:44px; display:grid; place-items:center; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; }
  .sm { --sc:var(--halcyon-accent, var(--primary-color)); } .si.now { background:var(--sc, var(--halcyon-on, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .stx { display:grid; gap:4px; min-width:0; flex:1; } .sw { font-size:calc(14px * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); } .sw.now { color:var(--sc, var(--halcyon-accent, var(--primary-color))); font-weight:calc(560 + var(--halcyon-weight-shift, 0)); }
  .stx b { font-size:calc(20px * var(--k)); line-height:1.25; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 640) + var(--halcyon-weight-shift, 0)); } .stx p { margin:0; font-size:calc(15px * var(--k)); line-height:1.5; max-width:64ch; text-wrap:pretty; }
  .sbk { flex:none; font:inherit; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); background:none; border:0; padding:6px 0; cursor:pointer; }
  .sb { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:5px; flex:none; }
  .sb button { font:inherit; color:var(--halcyon-muted, var(--secondary-text-color)); background:none; border:0; padding:6px 0 0; display:grid; gap:7px; justify-items:center; min-height:40px; cursor:pointer; border-radius:8px; }
  .sb i { position:relative; display:block; width:100%; height:7px; border-radius:99px; overflow:hidden; background:color-mix(in srgb, currentColor 22%, transparent); }
  .sb button { --sc:var(--halcyon-accent, var(--primary-color)); } .sb u { position:absolute; inset:0 auto 0 0; border-radius:inherit; background:color-mix(in srgb, var(--sc) 50%, transparent); } .sb .cur u { background:var(--sc); }
  .sb small { font-size:12.5px; font-variant-numeric:tabular-nums; white-space:nowrap; } .sb .sel small { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(640 + var(--halcyon-weight-shift, 0)); }
  .sb button:focus-visible, .sbk:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  .sn2 { margin:0; flex:none; font-size:12.5px; line-height:1.5; color:var(--halcyon-muted, var(--secondary-text-color)); } .sn2 a { color:inherit; text-underline-offset:3px; }
  @container (max-width: 420px) { .sb .su { display:none; } .sb { gap:3px; } }
  .rg .g1 { stop-color:var(--on); } .rg .g2 { stop-color:color-mix(in srgb, var(--on) 60%, var(--halcyon-purple, #c79bff)); } .rg.solid .g2 { stop-color:var(--on); }
  .sv1 { justify-content:center; gap:6px; } .sv1 b { font-size:calc(26px * var(--k)); line-height:1.2; font-weight:calc(var(--halcyon-number-weight, 640) + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); }
  .sv1 p { margin:0; font-size:calc(15px * var(--k)); line-height:1.45; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .l .li { --mdc-icon-size:1em; margin-left:6px; vertical-align:-.1em; opacity:.8; }
  .arm { display:grid; place-items:center; width:100%; height:100%; border-radius:inherit; font-weight:calc(640 + var(--halcyon-weight-shift, 0)); font-size:calc(min(16px, 34cqh) * var(--k));
    background:var(--halcyon-red, var(--error-color, #e5484d)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .k-days { align-items:stretch; }
  .dy { display:flex; flex-direction:column; gap:16px; width:100%; height:100%; min-height:0; }
  .tlw { display:flex; flex-direction:column; gap:10px; width:100%; height:100%; min-height:0; }
  .tla, .tlr { display:grid; grid-template-columns:2.6em 1fr; gap:8px; align-items:center; }
  .tla { color:var(--halcyon-muted, var(--secondary-text-color)); font-size:.75em; }
  .tax { display:grid; grid-template-columns:repeat(4, 1fr); } .tax span { text-align:left; }
  .tls { flex:1; min-height:0; display:flex; flex-direction:column; gap:6px; }
  .tlr { flex:1 1 0; min-height:16px; max-height:30px; } .tlr small { color:var(--halcyon-muted, var(--secondary-text-color)); } .tlr.today small { color:var(--primary-text-color); font-weight:700; }
  .tlt { position:relative; height:100%; min-height:16px; border-radius:8px; overflow:hidden; background:linear-gradient(90deg, transparent calc(25% - 1px), rgba(127,127,127,.28) 25%, transparent calc(25% + 1px), transparent calc(50% - 1px), rgba(127,127,127,.28) 50%, transparent calc(50% + 1px), transparent calc(75% - 1px), rgba(127,127,127,.28) 75%, transparent calc(75% + 1px)), var(--halcyon-surface-2, rgba(127,127,127,.14)); }
  .tlt .sg { position:absolute; top:3px; bottom:3px; border-radius:6px; min-width:4px; background:var(--tc, var(--halcyon-accent, var(--primary-color))); }
  .tlt .sg.live { background:repeating-linear-gradient(135deg, var(--tc, var(--halcyon-accent, var(--primary-color))) 0 5px, color-mix(in srgb, var(--tc, var(--halcyon-accent, var(--primary-color))) 60%, var(--halcyon-surface-2, rgba(127,127,127,.2))) 5px 10px); }
  .tlt u { position:absolute; top:0; bottom:0; width:2px; margin-left:-1px; background:var(--primary-text-color); text-decoration:none; opacity:.85; }
  .dc { flex:1; min-height:60px; display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:clamp(3px, 1.6cqw, 10px); }
  .dd { display:grid; grid-template-rows:1fr auto; gap:8px; justify-items:center; min-height:0; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .dd.today { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .dd small { font-size:13px; white-space:nowrap; }
  .db { position:relative; width:100%; max-width:34px; min-height:0; border-radius:calc(10px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 9%, transparent); overflow:hidden; }
  .db i { position:absolute; inset:auto 0 0; border-radius:inherit; background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 45%, var(--halcyon-surface-2, rgba(127,127,127,.2))); }
  .db i.hit { background:var(--halcyon-accent, var(--primary-color)); }
  .db i.bc { background:color-mix(in srgb, var(--bc) 55%, var(--halcyon-surface-2, rgba(127,127,127,.2))); } .db i.bc.hit { background:var(--bc); }
  .db i.bf { background:var(--bc); } .db i.bf.now { background:color-mix(in srgb, var(--bc) 80%, var(--halcyon-surface-2, rgba(127,127,127,.2))); }
  .db i.bc.live { background:repeating-linear-gradient(135deg, var(--bc) 0 5px, color-mix(in srgb, var(--bc) 60%, var(--halcyon-surface-2, rgba(127,127,127,.2))) 5px 10px); }
  .db i.live { background:repeating-linear-gradient(135deg, var(--halcyon-accent, var(--primary-color)) 0 5px, color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 60%, var(--halcyon-surface-2, rgba(127,127,127,.2))) 5px 10px); }
  .gl .db::after { content:""; position:absolute; inset:auto 0 var(--gl); height:2px; background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 45%, transparent); }
  .dst { display:grid; grid-template-columns:repeat(auto-fit, minmax(0, 1fr)); gap:10px; flex:none; } .dst div { display:grid; gap:2px; min-width:0; }
  .dst b { font-size:calc(20px * var(--k)); line-height:1.2; font-weight:calc(var(--halcyon-number-weight, 640) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); white-space:nowrap; } .dst .muted { font-size:13px; }
  .db i.now { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 70%, var(--halcyon-surface-2, rgba(127,127,127,.2))); }
  /* field: a box to type a number or words into */
  .k-field { align-items:stretch; }
  .fd { display:flex; flex-direction:column; justify-content:center; gap:4px; width:100%; min-width:0; }
  .fl { font-size:calc(13px * var(--k)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .fb { display:flex; align-items:center; gap:6px; min-height:40px; flex:1; max-height:56px; padding:0 6px 0 12px; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); box-shadow:inset 0 0 0 1px var(--halcyon-line, rgba(127,127,127,.25)); }
  .fb:focus-within { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color)); }
  .fi { flex:1; min-width:0; width:100%; height:100%; border:0; outline:0; background:none; color:inherit; font:inherit; font-size:calc(17px * var(--k)); font-variant-numeric:tabular-nums; padding:0; -moz-appearance:textfield; }
  .fi::-webkit-inner-spin-button, .fi::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; } .fi::placeholder { color:var(--halcyon-muted, var(--secondary-text-color)); opacity:1; } .fi:disabled { cursor:default; }
  .fb small { flex:none; font-size:calc(13px * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .fs { flex:none; display:grid; place-items:center; width:32px; height:32px; border:0; border-radius:50%; cursor:pointer; background:var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); --mdc-icon-size:18px; }
  .fs:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; } .fs:disabled { opacity:.5; cursor:default; }
  /* list: rows of words, with a value on the right */
  .k-list { align-items:stretch; }
  .ls { list-style:none; margin:0; padding:0; width:100%; height:100%; overflow:auto; scrollbar-width:thin; font-size:calc(15px * var(--k)); }
  .ls li { display:flex; align-items:center; gap:10px; min-height:calc(36px * var(--k)); padding:4px 0; border-bottom:1px solid var(--halcyon-line, rgba(127,127,127,.2)); --mdc-icon-size:1.2em; }
  .ls li:last-child, .ls.nodiv li { border-bottom:0; } .ls li ha-icon { flex:none; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .ls .lt { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .ls .lv { flex:none; font-variant-numeric:tabular-nums; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .ls.none1 { display:grid; place-items:center; text-align:center; font-size:calc(14px * var(--k)); }
  /* a button's own background */
  .pc[style*="--pbg:"] .bt:not(.on) { background:var(--pbg); color:var(--pink, inherit); } .pc[style*="--pink:"] .bt:not(.on) .bubble { color:inherit; }
  /* text_size: a size in pixels that stays the same however big the piece is */
  .pc[style*="--fs:"] :is(.tx, .rd .v, .ck .v, .bt b, .sn, .sv, .gl, .fi, .ls, .rv, .stx b) { font-size:var(--fs) !important; }
  .pc[style*="--fs:"] :is(.l, .bt small, .fl, .fb small) { font-size:calc(var(--fs) * .8) !important; }
  .k-text[style*="--fs:"] .tx { overflow:hidden; text-overflow:ellipsis; }
  @media (prefers-reduced-motion: reduce) { .rg .ar { transition:none; } }
  /* in a row of cards (the Page card's cards): as tall as the tallest one beside it */
  :host([in-row]) ha-card { height:100%; } :host([in-row]) .cv { min-height:100%; box-sizing:border-box; align-content:start; }
  /* a light chip: solid and light on any picture, in every theme */
  .pc.lite { --halcyon-muted:rgb(16 19 28 / .78); --secondary-text-color:rgb(16 19 28 / .78); }
  .pc.lite :is(.rd, .ck, .tx), .pc.lite .bt:not(.on, .main) { background:rgb(255 255 255 / .92); color:#10131c; text-shadow:none; box-shadow:0 1px 6px rgb(11 19 37 / .14); } .pc.lite .bt:not(.on, .main) .bubble { color:inherit; }
  .pc.lite :is(.rd, .ck, .tx) { padding:.55em 1em; } .pc.lite .tx { white-space:nowrap; text-overflow:ellipsis; }
  .pc.lite .rd .v small { font-size:.8em; } .pc.lite .rd .v .ri { margin-right:.35em; }
  /* a button as a full pill: in the main colour, or quiet, with what it says in the middle */
  .bt.b-pill, .bt.b-soft_pill { justify-content:center; gap:8px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); } .bt:is(.b-pill, .b-soft_pill) .bubble { width:auto; height:auto; background:none; color:inherit; } .bt:is(.b-pill, .b-soft_pill) .bn { align-items:center; }
  .pc .bt.b-pill.main { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); text-shadow:none; }
  /* a solid slider: the fill in the main colour, an icon at the start and the value at the end */
  .sl.solid { --sf:var(--halcyon-on, var(--primary-color)); --sk:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; } .pc[style*="border-radius:"] .sl.solid { border-radius:inherit; }
  :is(.cv.hasbg .pc, .pc.onpic):not([style*="--halcyon-on:"]) .sl.solid { --sf:#fff; --sk:#10131c; }
  .sl.solid input { border-radius:inherit; background:linear-gradient(90deg, var(--sf) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); } .sl.solid.up input { background:linear-gradient(0deg, var(--sf) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); }
  .sl.solid input::-webkit-slider-thumb { background:none; box-shadow:none; } .sl.solid input::-moz-range-thumb { background:none; box-shadow:none; }
  .sl.solid:has(input:focus-visible) { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  .so { position:absolute; inset:0; display:flex; align-items:center; gap:8px; padding:0 16px; pointer-events:none; --mdc-icon-size:min(22px, 50cqh); font-size:var(--fs, calc(min(15px, 40cqh) * var(--k))); font-variant-numeric:tabular-nums; } .so b { margin-left:auto; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .so.in { color:var(--sk); text-shadow:none; clip-path:inset(0 calc(100% - var(--p, 0%)) 0 0); } .so ha-state-icon { color:inherit; }
  .sl.up .so { flex-direction:column-reverse; padding:14px 0; } .sl.up .so b { margin:auto 0 0; order:1; } .sl.up .so.in { clip-path:inset(calc(100% - var(--p, 0%)) 0 0 0); }
  /* a switch: a track and a knob */
  .k-switch::before { content:""; position:absolute; inset:-4px 0; } .tw { display:flex; align-items:center; gap:12px; width:100%; height:100%; min-width:0; } .k-switch:not(.tile, .chip) { padding-inline:2px; }
  .twn { flex:1; display:flex; flex-direction:column; min-width:0; } .twn b { font-size:var(--fs, calc(min(15px, 42cqh) * var(--k))); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .twn :is(b, small) { line-height:1.2; } .twn small { font-size:max(11px, calc(min(13px, 30cqh) * var(--k))); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .twi { flex:none; display:grid; --mdc-icon-size:min(22px, 60cqh); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .tk { --th:min(28px, 90cqh); flex:none; position:relative; width:calc(var(--th) * 1.72); height:var(--th); margin-left:auto; box-sizing:border-box; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 14%, transparent); box-shadow:inset 0 0 0 1.5px color-mix(in srgb, currentColor 58%, transparent); transition:background .2s, box-shadow .2s; }
  .tk i { position:absolute; top:4px; left:4px; width:calc(var(--th) - 8px); height:calc(var(--th) - 8px); border-radius:var(--halcyon-circle, 50%); background:color-mix(in srgb, currentColor 72%, transparent); transition:translate .2s, background .2s; }
  .tk.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); } .tk.on i { translate:calc(var(--th) * .72) 0; background:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  :is(.cv.hasbg .pc, .pc.onpic):not([style*="--halcyon-on:"]) .tk.on { background:#fff; } :is(.cv.hasbg .pc, .pc.onpic):not([style*="--halcyon-on:"]) .tk.on i { background:#10131c; }
  /* a picture's shapes: a circle, or cut out with a soft shadow. Shade makes one side dark, for text on it */
  .k-picture.circle { justify-content:center; background:none; } .k-picture.circle img, .k-picture.circle .pic { flex:none; width:min(100cqw, 100cqh); height:min(100cqw, 100cqh); margin:auto; border-radius:50%; }
  .k-picture.cutout { overflow:visible; border-radius:0; } .k-picture.cutout:not([style*="filter:"]) { filter:drop-shadow(0 14px 12px color-mix(in srgb, var(--halcyon-lo, #000) 70%, transparent)); } .k-picture.cutout img { border-radius:0; } .k-picture.cutout .pic { background:none; }
  .k-picture img, .cbg img { transition:filter .3s; } .shd { position:absolute; inset:0; border-radius:inherit; pointer-events:none; } .k-picture.circle .shd { inset:auto; width:min(100cqw, 100cqh); height:min(100cqw, 100cqh); border-radius:50%; }
  /* a player: its artwork in a circle, with a ring for how far it is */
  .k-player { justify-content:center; } .ply { display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; height:100%; min-width:0; }
  .pa { --d:max(48px, min(100cqw, 100cqh - var(--ft, 0px))); position:relative; flex:none; display:grid; place-items:center; width:var(--d); height:var(--d); padding:0; border:0; border-radius:50%; background:none; color:inherit; } button.pa { cursor:pointer; }
  .pa img, .pno { width:86%; height:86%; border-radius:50%; object-fit:cover; } .pno { display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:calc(var(--d) * .3); }
  .pa svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .pa circle { fill:none; stroke-width:1.6; } .pa .tr { stroke:color-mix(in srgb, currentColor 18%, transparent); } .pa .ar { stroke:var(--halcyon-accent, var(--primary-color)); stroke-width:2.4; stroke-linecap:round; transition:stroke-dashoffset .9s linear; }
  :is(.cv.hasbg .pc, .pc.onpic):not([style*="--halcyon-on:"]) .pa .ar { stroke:#fff; }
  .pti { flex:none; display:flex; justify-content:space-between; width:min(100%, var(--d, 220px)); max-width:220px; height:22px; align-items:end; font-size:13px; line-height:18px; font-variant-numeric:tabular-nums; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pw { flex:none; display:flex; flex-direction:column; justify-content:end; height:44px; max-width:100%; text-align:center; } .pw > * { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .pw b { font-size:var(--fs, calc(15px * var(--k))); line-height:20px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .pw span { font-size:13px; line-height:18px; }
  .pc3 { flex:none; display:flex; align-items:end; gap:14px; height:56px; } .pbt { display:grid; place-items:center; width:46px; height:46px; padding:0; border:0; border-radius:var(--halcyon-circle, 50%); background:none; color:inherit; cursor:pointer; --mdc-icon-size:26px; } .pbt:hover:not(:disabled, .main) { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .pbt.main { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .pbt:disabled { cursor:default; opacity:.45; }
  :is(.pa, .pbt, .dva):focus-visible, .dvs select:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  /* a switcher: arrows and a drop-down to pick a device */
  .dv { display:flex; align-items:center; justify-content:space-between; gap:6px; width:100%; min-width:0; } .dv.noa { justify-content:var(--al, flex-start); }
  .dva { flex:none; display:grid; place-items:center; width:44px; height:44px; margin:-4px 0; padding:0; border:0; border-radius:var(--halcyon-circle, 50%); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:inherit; cursor:pointer; --mdc-icon-size:22px; } .dva:disabled { cursor:default; opacity:.5; }
  .dvs { position:relative; min-width:0; display:inline-flex; align-items:center; } .dvs select { -webkit-appearance:none; appearance:none; min-width:0; max-width:100%; height:44px; margin:-4px 0; padding:0 30px 0 10px; border:0; border-radius:calc(14px * var(--halcyon-round, 1)); background:none; color:inherit; font:inherit; font-size:var(--fs, calc(17px * var(--k))); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); text-overflow:ellipsis; cursor:pointer; field-sizing:content; opacity:1; }
  .dvs ha-icon { position:absolute; right:6px; pointer-events:none; --mdc-icon-size:20px; opacity:.8; } .dvs select option { color:var(--primary-text-color, #1c2430); background:var(--card-background-color, #fff); }
  /* a room as a row of a list */
  .k-room.row { align-items:stretch; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); }
  .rr { display:flex; align-items:center; gap:12px; width:100%; min-width:0; box-sizing:border-box; padding:0 14px 0 min(8px, 10cqh); border-radius:inherit; transition:background .2s; } .rr.lit { background:var(--rf, var(--halcyon-surface-2, rgba(127,127,127,.12))); }
  .rri { flex:none; display:grid; place-items:center; width:min(44px, 78cqh); height:min(44px, 78cqh); border-radius:var(--halcyon-circle, 50%); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:min(20px, 40cqh); } .rr.lit .rri { background:color-mix(in srgb, currentColor 10%, transparent); }
  .rrn { flex:1; display:flex; flex-direction:column; min-width:0; } .rrn > * { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .rrn b { font-size:var(--fs, calc(min(15px, 28cqh) * var(--k))); line-height:1.3; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .rrn small { font-size:calc(min(13px, 24cqh) * var(--k)); line-height:1.35; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .rr .rrc { flex:none; --mdc-icon-size:20px; color:var(--halcyon-muted, var(--secondary-text-color)); } .rr .rmv { flex:none; --mdc-icon-size:18px; color:var(--mvc, var(--halcyon-accent, var(--primary-color))); } .rr.bad small { color:var(--halcyon-red, var(--error-color, #db4437)); }
  /* Tactile's own "on" is a raised tile, too close to what is around it for a fill or a small switch: those take the accent */
  @container style(--halcyon-style: tactile) { .sl.solid { --sf:var(--halcyon-accent, var(--primary-color)); --sk:#10131c; } .tk.on { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .tk.on i { background:#10131c; } }
  @media (prefers-reduced-motion: reduce) { .pa .ar, .tk, .tk i, .rr, .k-picture img, .cbg img { transition:none; } }
`;

// What its editor (halcyon-editor.js) uses of this file
Object.assign(window.__halcyonShared, { cvHolds, cvLayer, cvOn, cvRoom, cvPhone, CV_MIX, CV_TAP, CV_PARTS, cvPopTitle, cvFromEntity, cvDayNum, cvChoiceList, cvSeries, cvDevs });
export default CanvasCard;
