// The Adaptive card: everything for one device, worked out from what it has. Most pop-ups are one too.
// halcyon-cards.js reads this file once a page is up, or sooner when one is needed (cardFile there, and its last lines). What is asked of a
// card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, num, hourOf, fmt, hm, cssUrl, ids, item, say, has, word2, WX_ICON, countAll, statesOf, isObj, privacyNeeds, meet, cardList, camUrl,
  camWhy, CamFeed, CAM_CSS, HalcyonCard, WelcomeCard, moveText, moveButtons, MOVE_BTN_CSS, JOIN_CSS, favIds, FAV_CSS, FavoritesCard, TIP_CSS,
  BENTO_CSS, carbonLimits, carbonLevel, carbonScale, grams, pctOf, carbonOf, EnergyCard, SWITCHABLE, keyMap, pressKey, tvNeeds, CTL_MODE, CTL_FAN,
  CTL_SWING, CTL_PRESET, word, landKey, label, icn, ART, popup, plain, BOOL, OBJ, TXT, ENT, IC, NUM, SEL, LIST, GROUP, ROW, groupOf } = window.__halcyonShared;

// The label under an hour's bar: the hour alone, "6" or "6 PM". Where the clock is half an hour off (see hourOf) a bar starts
// at half past, and its label says so: "6:30"
const hourLab = (d, lang, h) => d.toLocaleTimeString(lang, { ...hm(h), hour: "numeric", ...(d.getMinutes() ? {} : { minute: undefined }) });

// Home Assistant's own icon for an entity with none set: by its kind of reading, then by its domain
const DC_ICON = { temperature: "mdi:thermometer", humidity: "mdi:water-percent", power: "mdi:flash", energy: "mdi:lightning-bolt", carbon_dioxide: "mdi:molecule-co2",
  pm25: "mdi:blur", pm10: "mdi:blur", battery: "mdi:battery", illuminance: "mdi:brightness-5", pressure: "mdi:gauge", voltage: "mdi:sine-wave", current: "mdi:current-ac",
  gas: "mdi:meter-gas", water: "mdi:water", motion: "mdi:motion-sensor", occupancy: "mdi:home-account", door: "mdi:door", window: "mdi:window-closed-variant",
  moisture: "mdi:water-alert", smoke: "mdi:smoke-detector", connectivity: "mdi:lan-connect", timestamp: "mdi:clock-outline", monetary: "mdi:cash", speed: "mdi:speedometer" };
const DOM_ICON = { light: ["mdi:lightbulb-outline", "mdi:lightbulb-on"], switch: ["mdi:toggle-switch-off-outline", "mdi:toggle-switch"], input_boolean: ["mdi:toggle-switch-off-outline", "mdi:toggle-switch"],
  sensor: "mdi:eye", binary_sensor: ["mdi:checkbox-blank-circle-outline", "mdi:checkbox-marked-circle"], camera: "mdi:cctv", number: "mdi:ray-vertex", input_number: "mdi:ray-vertex",
  select: "mdi:format-list-bulleted", input_select: "mdi:format-list-bulleted", update: "mdi:package-up", weather: "mdi:weather-partly-cloudy", alarm_control_panel: "mdi:shield-home",
  lawn_mower: "mdi:robot-mower", cover: "mdi:window-shutter", sun: "mdi:white-balance-sunny", button: "mdi:gesture-tap-button", input_button: "mdi:gesture-tap-button", scene: "mdi:palette",
  script: "mdi:script-text", automation: "mdi:robot", person: "mdi:account", device_tracker: "mdi:map-marker", event: "mdi:bell-ring", valve: "mdi:valve", siren: "mdi:alarm-light",
  remote: "mdi:remote", text: "mdi:form-textbox", input_text: "mdi:form-textbox", date: "mdi:calendar", datetime: "mdi:calendar-clock", time: "mdi:clock-outline", image: "mdi:image",
  calendar: "mdi:calendar", todo: "mdi:clipboard-list", counter: "mdi:counter", timer: "mdi:timer-outline", zone: "mdi:map-marker-radius", lock: "mdi:lock", fan: "mdi:fan",
  vacuum: "mdi:robot-vacuum", media_player: "mdi:cast", climate: "mdi:thermostat", water_heater: "mdi:water-boiler", humidifier: "mdi:air-humidifier", conversation: "mdi:forum" };
const domIcon = (s, on) => { const dc = DC_ICON[s?.attributes?.device_class], d = DOM_ICON[String(s?.entity_id || "").split(".")[0]];
  return dc || (Array.isArray(d) ? d[on ? 1 : 0] : d) || "mdi:devices"; };

const partNames = (l) => (Array.isArray(l) ? l : []).map((x) => (isObj(x) ? x.part : x)).filter((x) => typeof x === "string" && x);

// The key names for a remote (or LG's media player), with your own names on top; with only a media player, the
// keys it can do itself (volume, mute, play and pause)
// brand colours for app tiles, [light, dark], by the app's icon
const TV_BRAND = { "mdi:cast-variant": ["#8ab4ff", "#3a55d8"], "mdi:youtube": ["#ff6b5f", "#c4162a"], "mdi:movie-open-play": ["#b892ff", "#6a4cf0"], "mdi:netflix": ["#ff4a52", "#8e0710"],
  "mdi:spotify": ["#4be08a", "#128c45"], "mdi:cast": ["#7cc8ff", "#4a6cf7"], "mdi:home-outline": ["#3fd1c5", "#1b7f9e"], "mdi:plex": ["#ffc94d", "#c7840f"], "mdi:apple": ["#9aa3b5", "#3b4252"] };
const TV_YT = `<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.6" fill="#ff0000"/><path d="M11.3 5.6v8.8l7.6-4.4z" fill="#fff"/></svg>`;
const tvClock = (x) => { x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), mm = Math.floor((x % 3600) / 60), ss = String(x % 60).padStart(2, "0"); return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`; };

// arrows or touchpad on a TV remote: one choice per device (browser), shared by every TV pop-up
const tvPad = (v) => { try { if (v) localStorage.setItem("halcyon-tv-pad", v); return localStorage.getItem("halcyon-tv-pad") || "keys"; } catch { return v || "keys"; } };

const CTL_SUCTION = { quiet: [() => say("choice.quiet"), "mdi:fan-speed-1"], silent: [() => say("choice.silent"), "mdi:fan-speed-1"], standard: [() => say("choice.standard"), "mdi:fan-speed-2"], normal: [() => say("choice.normal"), "mdi:fan-speed-2"], balanced: [() => say("choice.balanced"), "mdi:fan-speed-2"], strong: [() => say("choice.strong"), "mdi:fan-speed-3"], max: [() => say("choice.max"), "mdi:fan-speed-3"], max_plus: [() => say("choice.max_plus"), "mdi:weather-windy"], turbo: [() => say("choice.turbo"), "mdi:weather-windy"] };
const CTL_COLORS = { red: "temp", orange: "power", green: "air", blue: "sky", violet: "time", teal: "net", pink: "rain", purple: "wind", grey: "idle", gray: "idle" };
const CTL_SECTIONS = { climate: ["head", "hint", "target", "tiles", "modes", "fan", "swing", "presets", "options"], water_heater: ["head", "hint", "target", "tiles", "modes", "options"],
  humidifier: ["head", "hint", "target", "tiles", "modes", "options"], fan: ["head", "hint", "tiles", "presets", "speed", "options"],
  vacuum: ["head", "hint", "actions", "tiles", "suction", "options"], media_player: ["head", "now", "apps", "remote", "speakers"], remote: ["head", "now", "apps", "remote", "speakers"],
  temperature: ["head", "scale", "hint", "tiles", "chart", "control"], energy: ["head", "use", "hint", "usage", "tiles", "control"], carbon: ["head", "use", "hint", "usage", "tiles"],
  cover: ["head", "hint", "actions", "tiles", "options"], valve: ["head", "hint", "actions", "tiles", "options"], lock: ["head", "hint", "actions", "tiles", "options"], device: ["head", "hint", "tiles", "options"] };
// the ad blocking parts of the Adaptive card (the entity is the Pi-hole switch), as the Blocks list names them
const PI_LABEL = { pi_head: "Pi-hole: status and today's numbers", pi_hint: "Pi-hole: note when it is paused", pi_tiles: "Pi-hole: numbers", pi_chart: "Pi-hole: queries by hour",
  pi_lists: "Pi-hole: top lists (blocked most, asked most)", pi_devices: "Pi-hole: busiest devices", pi_answers: "Pi-hole: where answers came from", pi_types: "Pi-hole: kinds of lookups" };

// ---- The Adaptive card: what each of a device's entities is for, worked out from what Home Assistant says about it.
// Every entity gets a place (see ADAPT_PLACES); entities: [{ entity, place, name, icon, role, ... }] changes any of them.
const PIN_SHOWS = ["both", "value", "name", "icon"]; // what a pin on the picture says
const ADAPT_PLACES = ["main", "tile", "row", "alert", "status", "more", "hidden"];
const ADAPT_PLACE_NAMES = { main: "Main control", tile: "Tile", row: "Row", alert: "Alert", status: "Status", more: "More", hidden: "Hidden", profile: "Built-in picture", off: "Not shown",
  pin: "On your picture", kind: "In the device's controls", none: "Not shown" };
// Where each card put each entity when it last drew, by its settings: the editor's "What it shows" reads it, so it says
// where an entity really is (a tile with no room left is under More), not only where it was meant to go
const LANDED = new Map();

// the device's main entity, when none is given: the first kind of these it has
const ADAPT_MAIN = ["climate", "water_heater", "humidifier", "fan", "vacuum", "media_player", "cover", "lock", "valve", "light", "switch"];
const ADAPT_ALERT = ["problem", "safety", "smoke", "gas", "carbon_monoxide", "moisture", "tamper", "battery", "heat", "cold"];
const ADAPT_ROW = ["switch", "select", "input_select", "number", "input_number", "button", "input_button", "input_boolean", "scene", "script", "light", "siren"];
// a ventilation unit with heat recovery (MVHR): its four airs, by the words integrations use for them (English, Dutch, German, French, Swedish, Finnish).
// Exhaust and outdoor come first, so "exhaust air" is never taken for the extract.
const VENT_AIRS = [
  ["exhaust", /exhaust|fortluft|uitblaas|uitworp|rejet|avluft|jäteilma|jateilma/],
  ["outdoor", /outdoor|outside|au(ß|ss)enluft|buitenlucht|buiten|ext[ée]rieur|uteluft|ulkoilma|fresh.?air|intake/],
  ["supply", /supply|zuluft|toevoer|inblaas|soufflage|insufflation|tilluft|tuloilma/],
  ["extract", /extract|abluft|afvoer|afzuig|retour|return.?air|reprise|fr[åa]nluft|poistoilma|indoor/],
];
const ADAPT_ROLES = ["supply", "extract", "exhaust", "outdoor", "filter", "bypass", "boost"];
const PROFILES = { ventilation: { name: "Ventilation (MVHR)", icon: "mdi:hvac" } };
const adaptPlan = (h, c) => {
  const reg = h?.entities || {}, st = h?.states || {}, own = new Map();
  (Array.isArray(c?.entities) ? c.entities : []).forEach((x, i) => { const o = typeof x === "string" ? { entity: x } : x; if (o?.entity && !own.has(o.entity)) own.set(o.entity, { o, i }); });
  const ownMain = [...own.values()].find((x) => x.o.place === "main")?.o.entity;
  const devId = c?.device || reg[ownMain || c?.entity]?.device_id, dev = h?.devices?.[devId];
  const onDev = devId ? Object.values(reg).filter((e) => e.device_id === devId).map((e) => e.entity_id) : [];
  const all = [...new Set([...onDev, ...own.keys()])].filter((id) => st[id]);
  const listed = (id) => own.has(id), auto = c?.auto !== false;
  // (without a device, a switch or a light you list is a setting, not the thing itself)
  let main = ownMain || c?.entity || ADAPT_MAIN.filter((d) => devId || !["switch", "light"].includes(d)).map((d) => all.find((id) => id.startsWith(d + ".") && (auto || listed(id)) && !reg[id]?.hidden && !reg[id]?.entity_category && !own.get(id)?.o.place)).find(Boolean) || null;
  if (main && !st[main] && !c?.entity) main = null;
  const devName = dev ? dev.name_by_user || dev.name || "" : "";
  // a name without the device's in front ("ComfoAir Q Supply air" on the ComfoAir Q is "Supply air")
  const nameOf = (id) => { const o = own.get(id)?.o; if (o?.name) return o.name; if (reg[id]?.name) return reg[id].name;
    const f = st[id]?.attributes.friendly_name || id;
    if (devName && f.toLowerCase().startsWith(devName.toLowerCase() + " ")) { const t = f.slice(devName.length + 1).trim(); if (t) return t[0].toUpperCase() + t.slice(1); }
    return f; };
  const placeOf = (id) => { const d = id.split(".")[0], r = reg[id] || {}, a = st[id]?.attributes || {};
    if (r.hidden) return "hidden";
    if (r.entity_category === "diagnostic") return "more";
    if (d === "binary_sensor") return ADAPT_ALERT.includes(a.device_class) ? "alert" : "status";
    if (d === "sensor") return r.entity_category === "config" || a.device_class === "timestamp" ? "more" : "tile";
    if (ADAPT_ROW.includes(d)) return "row";
    return "more"; };
  const list = all.filter((id) => id !== main).map((id) => {
    const o = own.get(id)?.o || { entity: id }, a = placeOf(id), mine = ADAPT_PLACES.includes(o.place) && o.place !== "main" ? o.place : null;
    // with auto: false only what you list shows (in the place it would get, unless you give one)
    return { id, o, auto: a, listed: listed(id), place: mine || (auto || listed(id) ? a : "hidden"), name: nameOf(id), rank: own.has(id) ? own.get(id).i : Infinity };
  });
  // a profile: the kind of device, from the shape of its entities, with a role for some of them
  const roles = {};
  for (const x of list) if (ADAPT_ROLES.includes(x.o.role) && !roles[x.o.role]) roles[x.o.role] = x.id;
  const want = c?.profile && c.profile !== "auto" ? String(c.profile) : null, found = {};
  let profile = null;
  if (want !== "none") {
    for (const x of list) {
      if (x.place === "hidden" || !x.id.startsWith("sensor.") || st[x.id].attributes.device_class !== "temperature" || Object.values(roles).includes(x.id)) continue;
      const t = `${x.name} ${x.id.split(".")[1]}`.toLowerCase(), r = VENT_AIRS.find(([, re]) => re.test(t));
      if (r && !found[r[0]]) found[r[0]] = x.id;
    }
    const n = Object.keys(found).length;
    if (want === "ventilation" || (!want && (["supply", "extract", "exhaust", "outdoor"].some((k) => roles[k]) || n >= 3 || (found.supply && found.extract)))) {
      profile = "ventilation";
      for (const [k, id] of Object.entries(found)) if (!roles[k]) roles[k] = id;
      for (const x of list) { const t = `${x.name} ${x.id.split(".")[1]}`.toLowerCase(), used = Object.values(roles).includes(x.id);
        if (!roles.filter && !used && /filter/.test(t) && /^(sensor|binary_sensor)\./.test(x.id)) roles.filter = x.id;
        if (!roles.bypass && !used && /bypass/.test(t)) roles.bypass = x.id;
        if (!roles.boost && !used && /boost/.test(t) && /^(switch|button|input_boolean|select)\./.test(x.id)) roles.boost = x.id; }
      // the four airs are drawn in the picture, unless you placed them yourself
      for (const k of ["supply", "extract", "exhaust", "outdoor"]) { const x = list.find((y) => y.id === roles[k]); if (x && !ADAPT_PLACES.includes(x.o.place) && x.place !== "hidden") x.place = "profile"; }
    }
  }
  return { main, device: devId, dev, devName, list, profile, roles };
};

// the day's numbers from Pi-hole (halcyon/pihole_stats), shared by every card on the page and asked for once a minute
const PI = { data: null, at: 0, busy: false, tried: 0, err: null, cards: cardList() };
const piStats = (card) => {
  PI.cards.add(card);
  if (!PI.busy && Date.now() - PI.at > 60e3 && Date.now() - PI.tried > 30e3) {
    PI.busy = true; PI.tried = Date.now();
    card._h.callWS({ type: "halcyon/pihole_stats" }).then((r) => { PI.data = r; PI.at = Date.now(); PI.err = null; }, (e) => { PI.err = e?.code === "unknown_command" ? say("adaptive.pihole_restart") : e?.message || say("adaptive.pihole_no_answer"); })
      .finally(() => { PI.busy = false; for (const c of PI.cards) if (c.isConnected) c._redraw(); });
  }
  return PI.data;
};
const short = (x) => (!Number.isFinite(x) ? "–" : x >= 1e6 ? fmt(x / 1e6, 1) + "M" : x >= 1e4 ? Math.round(x / 1e3) + "k" : x >= 1e3 ? fmt(x / 1e3, 1) + "k" : String(Math.round(x)));
const PI_COLS = ["var(--halcyon-chart-blue, #8e9dff)", "var(--halcyon-chart-green, #7ee2a8)", "var(--halcyon-chart-orange, #ffb36b)", "var(--halcyon-chart-cyan, #6fd3ff)", "var(--halcyon-chart-red, #ff7a90)", "var(--halcyon-chart-purple, #c79bff)", "var(--halcyon-chart-yellow, #f5d76e)", "var(--halcyon-chart-teal, #5ec4b6)"];

// a smooth line through points (monotone, so it never goes past them), as an SVG path
const curveOf = (Q) => { const k = Q.length, dx = [], m = [], t = [];
  for (let i = 0; i < k - 1; i++) { dx[i] = Q[i + 1][0] - Q[i][0]; m[i] = (Q[i + 1][1] - Q[i][1]) / dx[i]; }
  t[0] = m[0]; t[k - 1] = m[k - 2]; for (let i = 1; i < k - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < k - 1; i++) { if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; } const a = t[i] / m[i], c = t[i + 1] / m[i], q = a * a + c * c; if (q > 9) { const f = 3 / Math.sqrt(q); t[i] = f * a * m[i]; t[i + 1] = f * c * m[i]; } }
  const r = (x) => Math.round(x * 10) / 10; let d = `M${r(Q[0][0])},${r(Q[0][1])}`;
  for (let i = 0; i < k - 1; i++) { const h = dx[i] / 3; d += `C${r(Q[i][0] + h)},${r(Q[i][1] + t[i] * h)} ${r(Q[i + 1][0] - h)},${r(Q[i + 1][1] - t[i + 1] * h)} ${r(Q[i + 1][0])},${r(Q[i + 1][1])}`; }
  return d; };
// A tariff from the energy card's settings: { day_price, night_price, night_from, night_to, cheap_sunday }, each a number, a time or an entity
const tariffOf = (st, T = {}, price) => {
  T = T || {}; const v = (x) => (typeof x === "number" || /^\s*-?[\d.]+\s*$/.test(x ?? "") ? +x : num(st(x)?.state)), hhmm = (x, d) => String(st(x)?.state || x || d).slice(0, 5), mins = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
  const pDay = v(T.day_price ?? price), pNight = v(T.night_price), nS = hhmm(T.night_from, "23:00"), nE = hhmm(T.night_to, "07:00");
  const sunday = T.cheap_sunday ? st(T.cheap_sunday)?.state === "on" : false, two = Number.isFinite(pNight);
  const cheapAt = (d) => two && ((sunday && d.getDay() === 0) || (() => { const m = d.getHours() * 60 + d.getMinutes(), a = mins(nS), b = mins(nE); return a > b ? m >= a || m < b : m >= a && m < b; })());
  return { pDay, pNight, nS, nE, sunday, two, priced: Number.isFinite(pDay), cheapAt, price: (d) => (cheapAt(d) ? pNight : pDay) };
};
// An icon for a device from its name, for panels about a device that only has a meter
const DEVICE_ICONS = [[/air.?condition|\bac\b|climate/, "mdi:air-conditioner"], [/purifier/, "mdi:air-purifier"], [/\btv\b|television/, "mdi:television"], [/vacuum|robot|deebot|roomba/, "mdi:robot-vacuum"],
  [/server|mini.?pc|\bnas\b|computer/, "mdi:server"], [/extender|repeater|access.?point/, "mdi:access-point-network"], [/router|modem/, "mdi:router-wireless"], [/fridge|freezer/, "mdi:fridge-outline"],
  [/wash/, "mdi:washing-machine"], [/dryer/, "mdi:tumble-dryer"], [/dishwash/, "mdi:dishwasher"], [/oven|stove|cooker/, "mdi:stove"], [/boiler|water.?heat/, "mdi:water-boiler"], [/heat.?pump|heater/, "mdi:heat-pump-outline"],
  [/charger|\bev\b|car/, "mdi:ev-station"], [/light|lamp/, "mdi:lightbulb-outline"]];
const deviceIcon = (text) => (DEVICE_ICONS.find(([re]) => re.test(String(text).toLowerCase().replace(/_/g, " "))) || [, "mdi:lightning-bolt"])[1];
// An icon that fits a switch's name, for the many devices whose switches come without one. The first match wins,
// so the longer phrases come first (power limit before power, child lock before lock).
const OPTION_ICONS = [
  [/power.?limit|power.?sav|energy.?sav/, "mdi:speedometer-slow"], [/child.?lock|physical.?control|key.?lock|button.?lock/, "mdi:lock-outline"],
  [/self.?clean|auto.?clean|clean/, "mdi:spray-bottle"], [/mildew|mould|mold|anti.?fung/, "mdi:water-off-outline"], [/aux|extra.?heat|electric.?heat|ptc/, "mdi:heating-coil"],
  [/comfort.*wind|wind|breeze|air.?flow/, "mdi:weather-windy-variant"], [/eco/, "mdi:leaf"], [/sleep|night.?mode/, "mdi:power-sleep"], [/health|steril|uv\b|plasma/, "mdi:shield-check-outline"],
  [/anion|ioni|negative.?ion|\bion\b/, "mdi:creation-outline"], [/beep|buzzer|alarm|sound|tone|chime/, "mdi:volume-high"], [/mute|quiet|silent/, "mdi:volume-off"],
  [/screen|display|panel.?light/, "mdi:monitor"], [/status.?light|indicator|\bled\b/, "mdi:led-outline"], [/flood.?light|spot.?light/, "mdi:light-flood-down"], [/time.?stamp|watermark|osd/, "mdi:clock-outline"],
  [/motion/, "mdi:motion-sensor"], [/record/, "mdi:record-rec"], [/night|infrared|\bir\b/, "mdi:weather-night"], [/turbo|boost|strong/, "mdi:rocket-launch-outline"],
  [/swing|oscillat/, "mdi:arrow-oscillating"], [/fresh.?air|filter/, "mdi:air-filter"], [/dry|dehumid/, "mdi:water-percent"], [/humidif/, "mdi:air-humidifier"],
  [/heat/, "mdi:fire"], [/cool|frost/, "mdi:snowflake"], [/light|lamp/, "mdi:lightbulb-outline"], [/lock/, "mdi:lock-outline"], [/wi.?fi|wireless/, "mdi:wifi"],
  [/notif|push|alert/, "mdi:bell-outline"], [/auto/, "mdi:autorenew"], [/power|\bon.?off\b/, "mdi:power"],
];
// the words are tried in turn (the name you gave, Home Assistant's name, the entity id), so a name beats a word in the id
const optionIcon = (...words) => { for (const w of words) { const t = String(w || "").toLowerCase().replace(/[_.]/g, " "); const hit = t && OPTION_ICONS.find(([re]) => re.test(t)); if (hit) return hit[1]; } };

// ---------- Power right now: solar, battery, grid and home in one block of the Adaptive card (flow: true, or its own sensors).
// The live power sensors come from Home Assistant's Energy settings, asked for once for every card and again after ten minutes.
// There the grid is positive while it is bought and a battery while it is in use; a sensor of your own can be turned (grid_invert, battery_invert).
const FLOW = { got: null, at: 0, wait: null, n: 0, cards: new Set() };
const flowAsk = (card) => {
  if (!card.isConnected || !card._h?.callWS) return;
  FLOW.cards.add(card);
  if (FLOW.by !== card._h.callWS) { FLOW.by = card._h.callWS; FLOW.at = 0; } // another connection is asked anew
  if (FLOW.wait || (FLOW.got && Date.now() - FLOW.at < 600000)) return;
  FLOW.wait = card._h.callWS({ type: "energy/get_prefs" }).catch(() => null).then((p) => { // a home without Energy settings answers with an error
    const src = Array.isArray(p?.energy_sources) ? p.energy_sources.filter(plain) : [], of = (t, k = "stat_rate") => src.filter((x) => x.type === t).map((x) => x[k]).filter((x) => typeof x === "string" && x);
    const got = { solar: of("solar"), grid: of("grid"), battery: of("battery"), home: of("home"), battery_level: of("battery", "stat_soc") };
    const changed = JSON.stringify(got) !== JSON.stringify(FLOW.got);
    FLOW.got = got; FLOW.at = Date.now(); FLOW.wait = null;
    if (changed) { FLOW.n++; for (const c of [...FLOW.cards]) { if (c.isConnected) c._redraw(); else FLOW.cards.delete(c); } }
  });
};
const FLOW_KEYS = ["solar", "grid", "battery", "home", "battery_level"];
// a power reading in watts, whatever unit its sensor has
const wattsOf = (st) => { const n = num(st?.state); return Number.isFinite(n) ? n * ({ mW: 0.001, kW: 1000, MW: 1e6, GW: 1e9 }[st.attributes.unit_of_measurement] || 1) : null; };
class AdaptiveCard extends HalcyonCard {
  // the Picture group: the image, its description, and a fold-out for each reading pinned on it, with sliders beside the preview
  static _pics(c, h) {
    const pins = (Array.isArray(c?.pins) ? c.pins : []).map(item);
    const SHOW = [["value", "The reading"], ["name", "The name"], ["both", "Name and reading"], ["icon", "Only the icon"]].map(([value, label]) => ({ value, label }));
    return { type: "expandable", name: "", title: "Picture", icon: "mdi:image-outline", count: (c?.picture ? 1 : 0) + pins.length, schema: [
      { name: "picture", selector: { media: { accept: ["image/*"], image_upload: true, hide_content_type: true } } },
      { name: "picture_alt", selector: { text: {} } },
      { type: "grid", name: "", schema: [
        { name: "picture_style", label: "Style", helper: "How the picture sits on the card.", selector: { select: { mode: "dropdown", options: [["inline", "Normal"], ["banner", "Banner across the top"], ["background", "Behind everything"], ["framed", "Framed, with a shadow"], ["arch", "Arch"], ["round", "Round"]].map(([value, label]) => ({ value, label })) } } },
        { name: "picture_focus", label: "Keep in view", helper: "What stays visible when the picture is cropped.", selector: { select: { mode: "dropdown", options: PIC_FOCUS.map((value) => ({ value, label: word(value.replace("-", " ")) })) } } },
      ] },
      { type: "grid", name: "", schema: [
        { name: "picture_dim", label: "Darken", helper: "Helps text on top read well.", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
        { name: "picture_fade", label: "Fade into the card", selector: { select: { mode: "dropdown", options: [["auto", "The style's choice"], ["none", "No fade"], ["bottom", "The bottom edge"], ["top", "The top edge"]].map(([value, label]) => ({ value, label })) } } },
      ] },
      { name: "picture_height", label: "Height", helper: "In pixels. Empty: the picture's own shape (480 behind everything).", selector: { number: { min: 0, max: 1200, step: 10, mode: "box", unit_of_measurement: "px" } } },
      ...pins.map((x, i) => ({ type: "expandable", name: "", icon: "mdi:map-marker-outline",
        title: `${x.name || h?.entities?.[x.entity]?.name || h?.states?.[x.entity]?.attributes.friendly_name || x.entity || "Reading"} · ${Math.round(num(x.x, 50))}% across, ${Math.round(num(x.y, 50))}% down`, schema: [
        { name: `pn_${i}_x`, label: "Across", helper: "From the left edge", selector: PIN_PCT }, { name: `pn_${i}_y`, label: "Down", helper: "From the top", selector: PIN_PCT },
        { name: `pn_${i}_entity`, label: "Device or reading", helper: "Clear it to take this reading off the picture.", selector: { entity: {} } },
        { type: "grid", name: "", schema: [{ name: `pn_${i}_name`, label: "Name", selector: { text: {} } }, { name: `pn_${i}_show`, label: "Shows", selector: { select: { mode: "dropdown", options: SHOW } } }] },
        { name: `pn_${i}_icon`, label: "Icon", selector: { icon: {} } },
      ] })),
      { name: "pn_add", label: "Add a reading", helper: c?.picture ? "It starts in the middle; move it with Across and Down." : "Add a picture first.", selector: { entity: {} } },
    ] };
  }
  static options = ["speakers", "camera", "keyboard", "touchpad", "icon", "status", "card", "rooms", "rooms_title", "humidity", "humidity_off", "climate", "climate_name", "climate_short", "comfort", "scale", "power", "home", "tariff", "price", "chart_color", "control", "control_path", "control_name", "control_icon", "carbon", "locale", "apps", "apps_style", "app_icons", "now", "now_seek", "now_apps", "lookup", "artwork", "close", "commands", "media", "rows_title", "groups", "groups_title", "ok", "buttons", "buttons_title", "bars", "bars_title", "alerts", "links", "links_title", "updates", "updates_title", "lists", "bars_sort", "entities", "status_title", "picture_alt", "pins", "head_action", "head_action_on", "head_icon", "head_icon_on", "head_name", "head_states", "head_actions", "auto", "parts", "picks", "picks_title", "picks_run", "water", "mop", "room", "duration", "suction_names"]; // options it reads that its editor doesn't show
  static getConfigForm(c, h) {
    // the Pi-hole blocks are offered in the Blocks list when the device is a Pi-hole, or the card already uses them
    let piOn = !!c?.pihole || partNames(c?.sections).some((x) => /^pi_/.test(x));
    if (!piOn && h?.states && c) { try { piOn = h.entities?.[adaptPlan(h, c).main]?.platform === "pi_hole"; } catch {} }
    const PI_PARTS = piOn ? Object.keys(PI_LABEL) : [];
    return { schema: [
      { type: "grid", name: "", schema: [{ name: "device", selector: { device: {} } },
        { name: "entity", selector: { entity: { domain: ["climate", "water_heater", "humidifier", "fan", "media_player", "remote", "vacuum", "cover", "valve", "lock", "switch", "input_boolean", "light", "select", "number", "sensor", "binary_sensor", "update", "camera", "input_datetime"] } } }] },
      { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "area", selector: { text: {} } }] },
      { name: "profile", default: "auto", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: "Find it by itself" }, { value: "none", label: "None" },
        ...Object.entries(PROFILES).map(([value, p]) => ({ value, label: p.name }))] } } },
      ...AdaptiveCard._shows(c, h, OWN_TILES),
      AdaptiveCard._pics(c, h),
      { type: "expandable", name: "", title: "Top button", icon: "mdi:gesture-tap", schema: [
        { name: "head_action", label: "Tap", helper: "Empty: the device's own (power, or none for a vacuum).", selector: { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url", "none"] } } },
        { name: "head_action_on", label: "Tap while it's on", helper: "Such as pause while it cleans. Empty: the same as Tap.", selector: { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url", "none"] } } },
        { type: "grid", name: "", schema: [{ name: "head_icon", label: "Icon", selector: { icon: {} } }, { name: "head_icon_on", label: "Icon while on", selector: { icon: {} } }] },
        { name: "head_states", label: "Per state", helper: "Its own action, icon and name in a state, such as paused: resume. In YAML.", selector: { object: {} } },
        { name: "head_actions", label: "By condition", helper: "A list. The first one whose entity is in its state is used, ahead of the others here, such as power on while a switch is off. In YAML.", selector: { object: {} } },
        { name: "head_name", label: "Name", helper: "Read out by screen readers. Empty: Start, or Pause while on.", selector: { text: {} } },
      ] },
      { type: "expandable", name: "", title: "Blocks", icon: "mdi:view-agenda-outline", schema: [
        { name: "sections", selector: { select: { multiple: true, reorder: true, options: ["head", "hint", "alert", "status", "profile", "picture", "target", "tiles", "modes", "fan", "swing", "presets", "speed", "suction", "actions", "options", "now", "apps", "remote", "speakers", "buttons", "bars", "flow", "links", "updates", "lists", "favorites", "rooms", "picks", "water", "parts", "camera", "scale", "chart", "control", "use", "usage", "more", ...PI_PARTS]
          .map((v) => ({ value: v, label: { ...PI_LABEL, status: "Status chips", profile: "Built-in picture", picture: "Your picture", speakers: "Speakers to group", options: "Rows", more: "More (the rest, folded)", alert: "Alerts" }[v] || word(v) })) } } },
        { name: "actions_inline", label: "Up, stop and down in the head", helper: "Covers and valves: the buttons sit on the right of the name, in place of the Move row. With only the head, the card is one row.", selector: { boolean: {} } },
      ] },
      { type: "expandable", name: "", title: "Your own blocks", icon: "mdi:view-grid-plus-outline", schema: [
        ROW("buttons", "Buttons", BLOCK.buttons, "Any action, with a name and an icon."), ROW("buttons_title", "Buttons heading", TXT, "Empty: Actions."),
        ROW("bars", "Bars", BLOCK.bars, "Readings drawn as bars, from lowest to highest (0 and 100 when left empty)."),
        { type: "grid", name: "", schema: [ROW("bars_title", "Bars heading", TXT), ROW("bars_sort", "Bars order", SEL(["asc", "Lowest first"], ["desc", "Highest first"])), ROW("bars_style", "Bars look", SEL(["slim", "Slim"]))] },
        ROW("alerts", "Alerts", BLOCK.alerts, "A line under the head while it holds. {name} and {value} are filled in."),
        groupOf("ok", "When no alert holds", BLOCK.ok),
        ROW("links", "Links", BLOCK.links, "A row each that opens a page, a web address or the device's details."), ROW("links_title", "Links heading", TXT, "Empty: Apps."),
        ROW("lists", "Ranked lists", BLOCK.lists), ROW("groups", "Boxes", BLOCK.groups, "A box each, such as a machine with its load."), ROW("groups_title", "Boxes heading", TXT),
        { type: "grid", name: "", schema: [ROW("updates", "Updates waiting", BOOL), ROW("updates_title", "Updates heading", TXT)] },
        { type: "grid", name: "", schema: [ROW("flow", "Power right now", BOOL, "Solar, battery, grid and home, from the sensors in Home Assistant's Energy settings."), ROW("flow_title", "Power heading", TXT)] },
      ] },
      { type: "expandable", name: "", title: "Linked devices", icon: "mdi:link-variant", schema: [
        { type: "grid", name: "", schema: [{ name: "weather", selector: { entity: { domain: "weather" } } }, { name: "remote", selector: { entity: { domain: "remote" } } }] },
        { type: "grid", name: "", schema: [ROW("camera", "Camera", ENT("camera")), ROW("icon", "Icon", IC)] },
      ] },
    ], computeLabel: (s) => ({ device: "Device", entity: "Main control", picture: "Picture", name: "Name", area: "Line above the name", sections: "Blocks, in order", profile: "Kind of device",
      auto: "Show the rest too", ae_add: "Add more", place: "Show as", role: "What it is", icon: "Icon",
      tiles: "Tiles", rows: "Extra buttons", weather: "Weather", remote: "Remote", picture_alt: "Description", picture_style: "Style", picture_focus: "Keep in view", picture_dim: "Darken", picture_fade: "Fade into the card", picture_height: "Height" })[/^ae_\d+_/.test(s.name) ? s.name.replace(/^ae_\d+_/, "") : s.name],
    computeHelper: (s) => ({ device: "The device this card is about. You can also pick just one switch or reading below.", entity: "Empty: picked for you from the device.", area: "Empty: the room.", sections: "Empty: the usual ones for this kind of device.",
      profile: "A kind it knows gets a picture of its own, such as the air flow of a ventilation unit.", auto: "Off: only what you set to show.",
      ae_add: "Switches and readings from other devices, or for a card without a device.", picture: "Upload one, or pick it from your media.", tiles: "Empty: picked from the device. Set: only these, in this order.",
      picture_alt: "Read out by screen readers. Empty: the picture is only decoration.",
      rows: "Dropdowns get a row each; switches and scenes share one.", weather: "For the Outside tile.", remote: "For a TV. Empty: the one on the same device." })[s.name] };
  }
  // the editor's "What it shows": a group for the main entity and one for each other entity, with where it shows and its name, icon and role
  // the editor asks which field holds an entity clicked in the preview that the config doesn't name: its row under What it shows
  static editField(c, h, id) {
    if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return null;
    const rows = AdaptiveCard._rows(adaptPlan(h, c), c, h), i = rows.findIndex((x) => x.id === id);
    return i < 0 ? null : rows[i].main ? `ae_main_${i}` : `ae_${i}_place`;
  }
  static _rows(P, c, h) {
    const own = new Map((Array.isArray(c?.entities) ? c.entities : []).map((x) => (typeof x === "string" ? { entity: x } : x)).filter((o) => o?.entity).map((o) => [o.entity, o]));
    const mo = own.get(P.main) || { entity: P.main }, ms = h?.states[P.main];
    return [...(P.main ? [{ id: P.main, main: true, o: mo, name: mo.name || h?.entities?.[P.main]?.name || ms?.attributes.friendly_name || P.main }] : []), ...P.list];
  }
  static _shows(c, h, ownTiles) {
    if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return ownTiles;
    const P = adaptPlan(h, c), rows = AdaptiveCard._rows(P, c, h), auto = c.auto !== false, L = LANDED.get(landKey(c))?.map || {};
    const ICON = { main: "mdi:star-outline", pin: "mdi:map-marker-outline", tile: "mdi:view-grid-outline", row: "mdi:gesture-tap-button", alert: "mdi:alert-circle-outline",
      status: "mdi:information-outline", kind: "mdi:tune-vertical", more: "mdi:dots-horizontal", hidden: "mdi:eye-off-outline", none: "mdi:eye-off-outline", profile: "mdi:hvac" };
    const GROUP = { main: "Main control", pin: "On your picture", profile: "Built-in picture", tile: "Tiles", row: "Rows", alert: "Alerts", status: "Status chips",
      kind: "In the device's controls", more: "Under More", hidden: "Hidden", none: "Not shown" };
    const ROLE = { supply: "Supply air", extract: "Extract air", exhaust: "Exhaust air", outdoor: "Outdoor air", filter: "Filter", bypass: "Bypass", boost: "Boost" };
    const meant = (x) => (x.main ? "main" : x.place), at = (x) => (x.main ? "main" : L[x.id] || meant(x));
    // why an entity isn't where it was meant to go
    const why = (x) => { const m = meant(x), a = at(x); if (m === a || a === "hidden" || m === "hidden") return "";
      const want = (c.sections || []).length ? partNames(c.sections) : null, blk = { tile: "tiles", row: "options", alert: "alert", status: "status", profile: "profile" }[m];
      if (a === "pin") return "Pinned on your picture, so it isn't repeated.";
      if (want && blk && !want.includes(blk)) return `Blocks leaves out ${GROUP[m]}, so it's ${a === "more" ? "under More" : "not shown"}.`;
      if (m === "tile" && a === "more") return "No room for another tile, so it's under More.";
      if (m === "tile" && a === "kind") return "Shown by the device's own controls.";
      return a === "more" ? "This kind of device has no place for it, so it's under More." : ""; };
    const self = (x) => ADAPT_PLACE_NAMES[!ADAPT_PLACES.includes(x.o.place) && x.place === "profile" ? "profile" : x.auto] || ADAPT_PLACE_NAMES[x.place];
    const opts = (x) => [...(auto ? [{ value: "auto", label: `Automatic: ${self(x)}` }] : [{ value: "off", label: "Not shown" }, { value: "auto", label: `Shown: ${self(x)}` }]), ...ADAPT_PLACES.map((p) => ({ value: p, label: ADAPT_PLACE_NAMES[p] }))];
    const order = ["main", "pin", "profile", "tile", "row", "alert", "status", "kind", "more", "hidden", "none"];
    const groups = order.map((g) => [g, rows.map((x, i) => [x, i]).filter(([x]) => at(x) === g)]).filter(([, l]) => l.length);
    const own = (Array.isArray(c.entities) ? c.entities : []).length;
    return [{ type: "expandable", name: "", title: "What it shows", icon: "mdi:format-list-checks", count: own, schema: [
      { name: "auto", default: true, selector: { boolean: {} } },
      ...groups.map(([g, l]) => ({ type: "expandable", name: "", title: `${GROUP[g]} (${l.length})`, icon: ICON[g], expanded: !["more", "hidden", "none"].includes(g), schema: l.map(([x, i]) => x.main
        ? { type: "constant", name: `ae_main_${i}`, label: x.name, value: "Pick another under Main entity" }
        : { name: `ae_${i}_place`, label: x.name, ...(why(x) ? { helper: why(x) } : {}), selector: { select: { mode: "dropdown", options: opts(x) } } }) })),
      { type: "expandable", name: "", title: P.profile ? "Names, icons and what each one is" : "Names and icons", icon: "mdi:form-textbox", schema: rows.map((x, i) => ({ type: "grid", name: "", schema: [
        { name: `ae_${i}_name`, label: x.name, selector: { text: {} } }, { name: `ae_${i}_icon`, label: "Icon", selector: { icon: {} } },
        ...(P.profile && !x.main ? [{ name: `ae_${i}_role`, label: "What it is", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Found by itself" }, ...ADAPT_ROLES.map((r) => ({ value: r, label: ROLE[r] }))] } } }] : [])] })) },
      { name: "ae_add", selector: { entity: { multiple: true } } },
      ...(ownTiles || []),
    ] }];
  }
  static editorNeeds(c, h) {
    const out = [...privacyNeeds(c)], P = adaptPlan(h, c), main = P.main, dom = String(main || "").split(".")[0];
    if (c.pihole || (Array.isArray(c.sections) && partNames(c.sections).some((x) => /^pi_/.test(x)))) { const pi = Object.values(h.entities || {}).some((e) => e.platform === "pi_hole");
      out.push({ ok: pi, name: "Pi-hole", text: pi ? "Read from the Pi-hole integration." : "The counters and the pause buttons need the Pi-hole integration.", ...(pi ? {} : { add: "pi_hole" }) }); }
    if (dom !== "media_player" && dom !== "remote") return out;
    const card = Object.create(AdaptiveCard.prototype); card._h = h; card._c = { ...c, entity: main }; card._kin = () => P.list.filter((x) => x.place !== "hidden").map((x) => x.id);
    const rId = card._remote(), mId = card._media(), plat = h.entities?.[main]?.platform;
    // a speaker is no TV: it needs no remote
    if (!rId && h.states[mId]?.attributes.device_class !== "tv" && !["androidtv", "androidtv_remote", "webostv", "braviatv", "samsungtv", "roku", "apple_tv", "philips_js"].includes(plat)) return out;
    return [...out, ...tvNeeds(h, { rId, mId, commands: c.commands, now: c.now, typing: c.keyboard !== false, kb: card._kbRemote(rId, mId) })];
  }
  static editorKeys = ["entities", "pins"]; // kept by "What it shows" and "Picture", not as YAML under More settings
  // More settings: only what this kind of device reads (anything already set shows too)
  static optionsFor(c, h) {
    const P = h?.states && c ? adaptPlan(h, c) : null, st = P?.main ? h.states[P.main] : null, d = st ? st.entity_id.split(".")[0] : P ? "device" : "";
    const kind = d === "sensor" && c.carbon ? "carbon" : d === "sensor" && st.attributes.device_class === "temperature" ? "temperature" : d === "sensor" && st.attributes.device_class === "energy" ? "energy" : d === "remote" ? "media_player" : d;
    const BY = { vacuum: ["rooms", "rooms_title"], climate: ["humidity"],
      media_player: ["speakers", "card", "apps", "apps_style", "app_icons", "now", "now_seek", "now_apps", "lookup", "artwork", "commands", "media"],
      temperature: ["humidity", "humidity_off", "climate", "climate_name", "climate_short", "comfort", "scale", "locale"],
      energy: ["card", "power", "home", "tariff", "price", "chart_color", "control", "control_path", "control_name", "control_icon", "locale", "scale"],
      carbon: ["card", "carbon", "home", "locale"] };
    const any = new Set(Object.values(BY).flat()), mine = new Set(BY[kind] || []);
    return AdaptiveCard.options.filter((k) => !any.has(k) || mine.has(k));
  }
  static editorData(c, h) {
    // a picture given as a link shows in the media field as one
    const pic = typeof c?.picture === "string" && c.picture ? { picture: { media_content_id: c.picture, media_content_type: "image/*" } } : {};
    (Array.isArray(c?.pins) ? c.pins : []).map(item).forEach((x, i) => Object.assign(pic, { [`pn_${i}_entity`]: x.entity || "", [`pn_${i}_x`]: num(x.x, 50), [`pn_${i}_y`]: num(x.y, 50),
      [`pn_${i}_name`]: x.name || "", [`pn_${i}_icon`]: x.icon || "", [`pn_${i}_show`]: x.show || (x.name ? "both" : "value") }));
    pic.pn_add = "";
    Object.assign(pic, { picture_style: PIC_STYLES.includes(c?.picture_style) ? c.picture_style : "inline", picture_focus: PIC_FOCUS.includes(c?.picture_focus) ? c.picture_focus : "center",
      picture_dim: num(c?.picture_dim, 0), picture_fade: PIC_FADE.includes(c?.picture_fade) ? c.picture_fade : "auto" });
    if (num(c?.picture_height, 0) > 0) pic.picture_height = num(c.picture_height, 0);
    if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return pic;
    const P = adaptPlan(h, c), out = { ...pic }, reg = h.entities || {};
    AdaptiveCard._rows(P, c, h).forEach((x, i) => {
      if (!x.main) out[`ae_${i}_place`] = ADAPT_PLACES.includes(x.o.place) && x.o.place !== "main" ? x.o.place : c.auto === false && !x.listed ? "off" : "auto";
      out[`ae_${i}_name`] = x.o.name || ""; out[`ae_${i}_icon`] = x.o.icon || ""; if (P.profile && !x.main) out[`ae_${i}_role`] = x.o.role || "";
    });
    out.ae_add = (Array.isArray(c.entities) ? c.entities : []).map((x) => (typeof x === "string" ? x : x?.entity)).filter((id) => id && !(P.device && reg[id]?.device_id === P.device));
    return out;
  }
  // what "What it shows" set, back into entities: [...] (only what differs from the automatic choice)
  static editorSave(config, old, h) {
    // a link stays a link when the media field gives it back unchanged
    if (plain(config.picture) && typeof old.picture === "string" && config.picture.media_content_id === old.picture) config.picture = old.picture;
    // the picture's look: what is still the usual choice isn't saved
    for (const [k, v] of [["picture_style", "inline"], ["picture_focus", "center"], ["picture_fade", "auto"]]) if (config[k] === v || config[k] === "") delete config[k];
    for (const k of ["picture_dim", "picture_height"]) if (k in config && !(num(config[k], 0) > 0)) delete config[k];
    // the pins: each one's fields, keeping what they don't show (attribute, unit, precision); a cleared entity takes it off
    const pk = Object.keys(config).filter((k) => /^pn_/.test(k));
    if (pk.length) {
      const pins = (Array.isArray(old.pins) ? old.pins : []).map((x, i) => {
        const o = { ...item(x) }, g = (k) => config[`pn_${i}_${k}`];
        if (!(`pn_${i}_entity` in config)) return o;
        o.entity = g("entity"); o.x = Math.round(num(g("x"), 50)); o.y = Math.round(num(g("y"), 50));
        for (const k of ["name", "icon"]) { if (g(k)) o[k] = g(k); else delete o[k]; }
        const show = g("show"); if (show && show !== (o.name ? "both" : "value")) o.show = show; else delete o.show;
        return o; }).filter((o) => o.entity);
      if (config.pn_add) pins.push({ entity: config.pn_add, x: 50, y: 50 });
      for (const k of pk) delete config[k];
      if (pins.length) config.pins = pins; else delete config.pins;
    }
    const keys = Object.keys(config).filter((k) => /^ae_/.test(k)); if (!keys.length) return;
    const P = adaptPlan(h, old), reg = h?.entities || {}, own = new Map();
    for (const x of Array.isArray(old.entities) ? old.entities : []) { const o = typeof x === "string" ? { entity: x } : { ...x }; if (o?.entity && !own.has(o.entity)) own.set(o.entity, o); }
    const onDev = (id) => !!P.device && reg[id]?.device_id === P.device, add = Array.isArray(config.ae_add) ? config.ae_add : [];
    AdaptiveCard._rows(P, old, h).forEach((x, i) => {
      const g = (k) => config[`ae_${i}_${k}`], p = g("place"), o = { ...(own.get(x.id) || { entity: x.id }) };
      if (!x.main) { if (p === "off") { own.delete(x.id); return; } if (p && p !== "auto") o.place = p; else delete o.place; }
      for (const k of ["name", "icon", "role"]) { const v = g(k); if (v) o[k] = v; else delete o[k]; }
      if (Object.keys(o).length > 1 || (old.auto === false && !x.main && p === "auto") || (!onDev(x.id) && add.includes(x.id))) own.set(x.id, o); else own.delete(x.id);
    });
    for (const id of [...own.keys()]) if (!onDev(id) && !add.includes(id) && own.get(id).place !== "main") own.delete(id);
    for (const id of add) if (!own.has(id)) own.set(id, { entity: id });
    for (const k of keys) delete config[k];
    const out = [...own.values()].map((o) => (Object.keys(o).length === 1 ? o.entity : o));
    if (out.length) config.entities = out; else delete config.entities;
  }
  setConfig(config) { this._cfg = config; this._plan = null; super.setConfig(config); }
  // Drag and drop in the editor's preview: each block that shows, by its place in the order (_html puts a comment before each)
  _dragParts() {
    const out = new Map(), ctl = this._order && this.shadowRoot.querySelector("ha-card > .ctl"); if (!ctl) return out;
    let at = null;
    for (const n of ctl.childNodes) {
      if (n.nodeType === 8) { const m = /^hx:(\d+)$/.exec(n.data); if (m) at = +m[1]; }
      else if (n.nodeType === 1 && at != null && !(ctl.classList.contains("pbg") && n.matches(".pic")) && n.getClientRects().length) out.set(at, [...(out.get(at) || []), n]);
    }
    return out;
  }
  // a block dropped on another takes its place; the editor saves the whole order, also when the card had the usual one
  _dragPart(from, to) {
    const order = [...this._order]; order.splice(to, 0, ...order.splice(from, 1));
    window.dispatchEvent(new CustomEvent("halcyon-edit-move", { detail: { type: this._cfg.type, key: "sections", order, card: landKey(this._cfg) } }));
  }
  // what each entity is for (see adaptPlan), worked out again when the entity list or the settings change; the main entity becomes this._c.entity
  _adapt() {
    const h = this._h, cfg = this._cfg || this._c; if (!h?.states || !cfg) return this._plan || null;
    const reg = h.entities, n = countAll(h), P = this._plan;
    if (P && P.reg === reg && P.cfg === cfg && P.n === n) return P;
    this._plan = { ...adaptPlan(h, cfg), reg, cfg, n };
    if ((this._plan.main || undefined) !== this._c.entity) this._c = { ...this._c, entity: this._plan.main || undefined };
    return this._plan;
  }
  _pinned() { return new Set(this._c.picture ? (this._c.pins || []).map((x) => item(x).entity) : []); }
  _placed(p) { const pin = this._pinned(); return (this._plan?.list || []).filter((x) => x.place === p && this._s(x.id) && (p === "alert" || !pin.has(x.id) || x.o.place)).sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1)); }
  // the name at the top: yours, the device's when you picked a device, else the entity's
  _title() { return this._c.name || (this._cfg?.device && this._plan?.devName) || (this._c.entity ? this._name(this._c.entity) : this._plan?.devName) || ""; }
  _dom() { return String(this._c.entity || "").split(".")[0]; }
  // the other entities of the same device (and the ones you listed), all but the hidden ones
  _kin() { const P = this._adapt(); return P ? P.list.filter((x) => x.place !== "hidden").map((x) => x.id) : []; }
  _kinBy(test) { return this._kin().filter((id) => { const s = this._s(id); return s && s.state !== "unavailable" && test(s, id); }); }
  // the TV's other half: on the same device, or else with the same name (remote.living_room_tv and media_player.living_room_tv)
  _twin(dom) { const obj = this._c.entity.split(".")[1]; return this._kin().find((id) => id.startsWith(dom + ".")) || (this._s(`${dom}.${obj}`) ? `${dom}.${obj}` : undefined); }
  _remote() { return this._c.remote || (this._dom() === "remote" ? this._c.entity : this._dom() === "media_player" ? this._twin("remote") : undefined); }
  _media() { return this._dom() === "media_player" ? this._c.entity : this._c.media || (this._dom() === "remote" ? this._twin("media_player") : undefined); }
  _weather() { return this._c.weather || this._pick(["weather"])[0]; }
  _players() { return [this._s(this._media())].filter(Boolean); }
  // camera: the live picture (Home Assistant's motion JPEG feed, which works anywhere, the pop-up too), kept from one redraw to the next
  // the keyboard's text and focus stay through a redraw (the card redraws every 5 s)
  _kbKeep() {
    const r = this.shadowRoot, i = r?.querySelector("input.tvk-in"); if (!i) return null;
    return { focus: this._kbFocus || r.activeElement === i, a: i.selectionStart, b: i.selectionEnd };
  }
  _kbBack(k) {
    const i = this.shadowRoot?.querySelector("input.tvk-in"); this._kbFocus = false; if (!i) return;
    i.value = this._kbText || "";
    if (k?.focus) { i.focus({ preventScroll: true }); const n = i.value.length; try { i.setSelectionRange(k.a ?? n, k.b ?? n); } catch {} }
  }
  _kbRemote(rId, mId) {
    const c = this._c.keyboard; if (c === false) return null;
    if (typeof c === "string") return this._s(c) ? c : null;
    const E = this._h?.entities || {}, D = this._h?.devices || {}, plat = (id) => E[id]?.platform;
    if (rId && plat(rId) === "androidtv_remote") return rId;
    const area = (id) => E[id]?.area_id || D[E[id]?.device_id]?.area_id, ar = area(mId) || area(rId); if (!ar) return null;
    const l = Object.keys(E).filter((id) => id.startsWith("remote.") && plat(id) === "androidtv_remote" && area(id) === ar && this._s(id) && this._s(id).state !== "unavailable");
    return l.length === 1 ? l[0] : null;
  }
  _kbSend() {
    const kb = this._kbRemote(this._remote(), this._media()), i = this.shadowRoot.querySelector("input.tvk-in"), t = (i?.value ?? this._kbText ?? "").trim();
    if (!kb || !t) return;
    this._fire("haptic", "light"); this._call("remote.send_command", { entity_id: kb, command: `text:${t}` });
    this._kbText = ""; if (i) { i.value = ""; i.focus({ preventScroll: true }); }
  }
  // the touchpad. A swipe moves one step per stretch of about a seventh of the pad, along the axis it started on (so a
  // slightly slanted swipe doesn't turn), and turns only when the finger clearly goes the other way. Holding still near an
  // edge after a swipe keeps moving that way. A short tap is OK. Keys go out one at a time, in order, so none is lost or
  // overtakes another on a slow TV. The moves are followed on the window, so a redraw in the middle of a swipe doesn't drop it
  _tpKey(k) {
    const q = this._tpQ || (this._tpQ = []);
    if (q.length >= 8) return; // a TV that stopped answering doesn't build up a backlog
    q.push(k); this._tpFlash(k);
    if (this._tpBusy) return;
    const next = () => {
      const x = q.shift(); if (!x) { this._tpBusy = false; return; }
      this._tpBusy = true;
      const t = Date.now(), done = () => setTimeout(next, Math.max(0, 70 - (Date.now() - t)));
      Promise.resolve(pressKey(this, this._remote(), this._media(), x, this._c.commands)).then(done, done);
    };
    next();
  }
  _tpFlash(k) {
    const pad = this.shadowRoot?.querySelector(".tpad"); if (!pad) return;
    const el = k === "ok" ? pad : pad.querySelector(`.tpa[data-d="${k}"]`); if (!el) return;
    el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
    clearTimeout(el._hitT); el._hitT = setTimeout(() => el.classList.remove("hit"), 220);
  }
  _tpDown(ev) {
    const pad = ev.composedPath().find((n) => n.classList?.contains("tpad"));
    if (!pad || pad.classList.contains("off") || ev.button > 0 || this._tp) return;
    ev.preventDefault();
    const box = pad.getBoundingClientRect(), STEP = Math.max(34, Math.min(56, box.width / 7));
    const tp = this._tp = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX, oy: ev.clientY, cx: ev.clientX, cy: ev.clientY, t: Date.now(), moved: false, axis: null, last: null, still: Date.now(), rep: null };
    const dirOf = (axis, v) => (axis === "x" ? (v > 0 ? "right" : "left") : v > 0 ? "down" : "up");
    const stopRep = () => { clearInterval(tp.rep); tp.rep = null; clearTimeout(tp.holdT); };
    // after a swipe, a finger held still in the outer part of the pad in that direction repeats it
    const armHold = () => {
      clearTimeout(tp.holdT); if (!tp.last || tp.rep) return;
      tp.holdT = setTimeout(() => {
        const b = pad.isConnected ? pad.getBoundingClientRect() : this.shadowRoot.querySelector(".tpad")?.getBoundingClientRect(); if (!b) return;
        const fx = (tp.cx - b.left) / b.width, fy = (tp.cy - b.top) / b.height, edge = 0.24;
        const near = { left: fx < edge, right: fx > 1 - edge, up: fy < edge, down: fy > 1 - edge }[tp.last];
        if (near) { this._tpKey(tp.last); tp.rep = setInterval(() => this._tpKey(tp.last), 180); }
      }, 420);
    };
    const move = (e) => {
      if (e.pointerId !== tp.id) return;
      const mx = e.clientX - tp.cx, my = e.clientY - tp.cy; tp.cx = e.clientX; tp.cy = e.clientY;
      if (Math.abs(mx) + Math.abs(my) > 3) { stopRep(); armHold(); }
      if (Math.hypot(e.clientX - tp.x0, e.clientY - tp.y0) > 10) tp.moved = true;
      let dx = e.clientX - tp.ox, dy = e.clientY - tp.oy;
      // the axis: picked once the swipe clearly leans one way, kept until the other way wins by a wide margin
      if (!tp.axis) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if (Math.max(ax, ay) >= STEP * 0.6 && (Math.max(ax, ay) >= Math.min(ax, ay) * 1.35 || Math.max(ax, ay) >= STEP * 1.6)) tp.axis = ax >= ay ? "x" : "y";
      } else {
        const along = tp.axis === "x" ? dx : dy, across = tp.axis === "x" ? dy : dx;
        if (Math.abs(across) >= STEP * 1.1 && Math.abs(across) >= Math.abs(along) * 1.8) { tp.axis = tp.axis === "x" ? "y" : "x"; if (tp.axis === "x") tp.oy = e.clientY; else tp.ox = e.clientX; }
      }
      if (!tp.axis) return;
      dx = e.clientX - tp.ox; dy = e.clientY - tp.oy;
      const v = tp.axis === "x" ? dx : dy;
      if (Math.abs(v) >= STEP) {
        const n = Math.min(3, Math.floor(Math.abs(v) / STEP)), d = dirOf(tp.axis, v);
        for (let k = 0; k < n; k++) this._tpKey(d);
        tp.last = d;
        // keep the rest of the stretch, so a long swipe gives the same count however fast it is; the other axis starts over
        if (tp.axis === "x") { tp.ox += Math.sign(v) * n * STEP; tp.oy = e.clientY; } else { tp.oy += Math.sign(v) * n * STEP; tp.ox = e.clientX; }
        armHold();
      }
      this._tpDot(e);
    };
    const up = (e) => {
      if (e.pointerId !== tp.id) return;
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.removeEventListener(n, f);
      stopRep();
      if (e.type === "pointerup" && !tp.moved && !tp.last && Date.now() - tp.t < 450) this._tpKey("ok");
      this._tp = null; this._tpDot(null);
    };
    for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.addEventListener(n, f);
    this._tpDot(ev);
  }
  _tpDot(e) {
    const pad = this.shadowRoot?.querySelector(".tpad"); if (!pad) return;
    pad.classList.toggle("down", !!e); if (!e) return;
    const b = pad.getBoundingClientRect(), dot = pad.querySelector(".tpd");
    if (dot) dot.style.transform = `translate(${Math.max(0, Math.min(b.width, e.clientX - b.left))}px, ${Math.max(0, Math.min(b.height, e.clientY - b.top))}px)`;
  }
  _paint() {
    if (!this._tvOn && this.shadowRoot) {
      this._tvOn = true;
      this.shadowRoot.addEventListener("pointerdown", (ev) => this._tpDown(ev));
      this.shadowRoot.addEventListener("input", (ev) => { if (ev.target.classList?.contains("tvk-in")) this._kbText = ev.target.value; });
      this.shadowRoot.addEventListener("keydown", (ev) => {
        if (ev.target.classList?.contains("tvk-in") && ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); this._kbSend(); return; }
        // the touchpad, focused: the arrow keys, Enter or space for OK, Backspace for back
        if (ev.target.classList?.contains("tpad") && !ev.target.classList.contains("off")) {
          const k = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok", " ": "ok", Backspace: "back" }[ev.key];
          if (k) { ev.preventDefault(); this._tpKey(k); }
        }
      });
    }
    const kk = this._kbKeep();
    this._adapt();
    super._paint();
    this._kbBack(kk);
    if (this._tp) this.shadowRoot.querySelector(".tpad")?.classList.add("down");
    this._cam();
  }
  // the camera block's picture: an MJPEG stream in one img that moves into each new drawing
  _cam() {
    if (!this._h || !this.isConnected) return;
    const slot = this._c?.camera && this.shadowRoot.querySelector(".pcam");
    if (!slot) { if (this._live) this._feed.reset(); return; }
    if (!this._feed) {
      this._live = document.createElement("img"); this._live.alt = ""; this._live.camera = true;
      this._feed = new CamFeed({ start: (n, url) => this._camPlay(n, url), change: () => this._camState(), away: () => document.hidden || this._far,
        drop: () => { this._live.onload = this._live.onerror = null; this._live.removeAttribute("src"); this._live.remove(); } }); // closes the stream
      this._feed.open();
    }
    this._feed.follow(this._s(this._c.camera), this._c.camera);
    if (this._feed.url !== null && this._live.parentNode !== slot) slot.prepend(this._live);
    this._camState();
  }
  _camPlay(n, url) {
    const f = this._feed, im = this._live; if (!url) { f.fail("down", n); return; }
    const src = camUrl(url.replace("/api/camera_proxy/", "/api/camera_proxy_stream/"));
    im.onload = () => f.ok(n); im.onerror = () => camWhy(src).then((why) => f.fail(why, n)); im.src = src;
    f.watch(n, () => im.naturalWidth > 0, () => false, "down"); // (not every browser says that a stream has loaded)
  }
  _camState() {
    const slot = this._feed && this.shadowRoot.querySelector(".pcam"); if (!slot) return;
    const bad = this._feed.draw(slot, this._s(this._c.camera), { tap: true }) === "error";
    slot.dataset.act = bad ? "camretry" : "more"; slot.setAttribute("aria-label", say(bad ? "camera.failed" : "camera.name"));
  }

  _artwork(id) { return id && id === this._media() ? this._c.artwork : undefined; }
  _deps() { return [this._c.entity, this._weather(), this._remote(), this._media(), this._text(this._c.artwork), ...(this._c.speakers === false ? [] : this._mates(this._media(), this._c.speakers)), this._c.now, this._c.now_seek, ...this._kin(), ...ids(this._c.tiles), ...ids(this._c.rows), ...ids(Array.isArray(this._c.head_actions) ? this._c.head_actions : []),
    this._c.water, this._c.mop, this._c.area, this._c.duration, this._c.room, this._c.picks_run, ...ids(this._c.parts), ...ids(this._c.picks), this._c.humidity, this._c.camera, this._c.climate, this._c.power, this._c.control, ...Object.values(this._c.tariff || {}).filter((x) => typeof x === "string" && x.includes(".")),
      ...(this._c.rooms || []).map((x) => (typeof x === "string" ? x : x?.script || x?.entity)),
      ...[this._c.buttons, this._c.rooms, this._c.picks].flatMap((l) => (l || []).map((x) => x?.done?.entity || x?.done)),
    ...ids(this._c.bars), ...ids(this._c.alerts), ...ids(this._c.links), this._c.watch, ...Object.values(this._c.pihole || {}), ...(this._c.updates ? this._updates().map((x) => x.entity_id) : []), ...Object.values(this._flowIds() || {}).flat()]; }
  _extra() { return `${this._c.flow ? FLOW.n : ""}|${this._want?.v ?? ""}|${Math.floor(Date.now() / (this._want || this._s(this._media())?.state === "playing" ? 5000 : 60000))}|${this._c.updates ? this._updates().length : ""}|${this._lists ? this._lists.at : ""}|${PI.at}|${PI.err ? 1 : 0}`; }
  // a playing title's bar and times move each second in place; the card itself redraws every 5 s while something plays or
  // a tap waits for its answer, and once a minute otherwise (its times are in minutes), plus whenever one of its devices changes
  connectedCallback() { clearInterval(this._t); this._t = setInterval(() => {
    const pg = this.shadowRoot?.querySelector(".tvh-prog[data-run]"); if (!pg) return;
    const d = pg.dataset, p = Math.min(+d.dur, +d.p0 + (Date.now() - +d.t0) / 1000), clk = (x) => tvClock(x);
    pg.firstElementChild.style.width = `${((p / +d.dur) * 100).toFixed(2)}%`;
    const t = pg.nextElementSibling; if (t) { t.firstElementChild.textContent = clk(p); t.lastElementChild.textContent = `-${clk(+d.dur - p)}`; }
  }, 1000); this._feed?.open(); this._cam(); if (this._c?.flow) flowAsk(this); } // (a card that got its states before it was placed asks here)
  disconnectedCallback() { this._untext(); clearInterval(this._t); this._feed?.close(); }
  _unit() { return this._h.config?.unit_system?.temperature || "°"; }
  _target() {
    const s = this._s(this._c.entity), a = s?.attributes || {}, d = this._dom();
    const v = d === "humidifier" ? num(a.humidity) : num(a.temperature);
    return this._want && Date.now() < this._want.until ? this._want.v : v;
  }
  _act(act, el) {
    if (act === "camretry") { this._feed?.again(); return; }
    const id = this._c.entity, d = this._dom(), s = this._s(id), a = s?.attributes || {};
    const go = (svc, data) => { this._fire("haptic", "light"); return this._call(svc, { entity_id: el.dataset.e || id, ...data }); };
    if (act === "nvjump") {
      const n = this._nowItem(), sec = +el.dataset.sec || 0; if (!n) return;
      if (this._nowSeek() && n.dur) { const to = Math.max(0, Math.min(n.dur - 1, this._nowPos(n) + sec)); this._nvTo = { title: n.title, pos: to, t: Date.now() };
        this._fire("haptic", "light"); clearTimeout(this._nvT); this._nvT = setTimeout(() => this._nowCall("seek", n.pkg, to * 1000), 450); this._redraw(); return; }
      return pressKey(this, this._remote(), this._media(), sec < 0 ? "rewind" : "fast_forward", this._c.commands);
    }
    if (act === "seek") {
      const m = this._s(this._media()), ma = m?.attributes || {}, sec = +el.dataset.sec || 0;
      const p = num(ma.media_position, 0) + (m?.state === "playing" && ma.media_position_updated_at ? (Date.now() - new Date(ma.media_position_updated_at)) / 1000 : 0);
      return go("media_player.media_seek", { entity_id: this._media(), seek_position: Math.max(0, Math.round(p + sec)) });
    }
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
    else if (act === "tvpad") { tvPad(el.dataset.m); this._fire("haptic", "light"); this._redraw(); }
    else if (act === "tvkb") { this._kbOpen = !this._kbOpen; this._kbFocus = this._kbOpen; this._redraw(); }
    else if (act === "tvksend") this._kbSend();
    else if (act === "tvkset") { this._nav("/_my_redirect/config_flow_start?domain=androidtv_remote"); this._fire("halcyon-close"); }
    else if (act === "tvkdel" || act === "tvkenter") { const kb = this._kbRemote(this._remote(), this._media()); if (!kb) return;
      this._fire("haptic", "light"); this._call("remote.send_command", { entity_id: kb, command: act === "tvkdel" ? "DEL" : "ENTER" }); }
    else if (act === "app") {
      const r = this._remote(), m = this._media(), app = el.dataset.app;
      if (r) this._call("remote.turn_on", { entity_id: r, activity: app }); else if (m) this._call("media_player.select_source", { entity_id: m, source: app });
    }
    else if (act === "close") this._fire("halcyon-close");
    // another device's pop-up in place of this one (a room's heating from its temperature)
    // a part's counter back to 100%, after asking
    else if (act === "partreset") { if (window.confirm(say("adaptive.part_reset_ask", { name: String(el.dataset.name).toLowerCase() }))) this._call("button.press", { entity_id: el.dataset.e }); }
    else if (act === "edrange") { this._edRange = el.dataset.r; this._redraw(); }
    else if (act === "fold") { this._fold = !this._fold; this._redraw(); }
    // the head's own action (head_action_on while the device is on), or a button's tap_action
    else if (act === "hact") { const k = el.dataset.k;
      if (k === "head" && el.dataset.i) this._hassAction(this._c.head_actions?.[+el.dataset.i]); // the one it was drawn with
      else if (k === "head") { const st = el.dataset.st, own = st && st !== "on" && plain(this._c.head_states) ? this._c.head_states[st] : null;
        this._hassAction(own || (st === "on" && plain(this._c.head_action_on) ? this._c.head_action_on : this._c.head_action)); }
      else this._hassAction(this._c.buttons?.[+k.slice(1)]?.tap_action); }
    else if (act === "fav") { const f = this._favs().find((x) => x.i === +el.dataset.i); if (f) this._play(f, this._favOn(f)); }
    // a page, from a pop-up: the pop-up closes first
    else if (act === "go") { const host = this.getRootNode()?.host; if (host?.localName === "halcyon-popup") host.shadowRoot.querySelector("dialog")?.close(); this._nav(el.dataset.path); }
    else if (act === "swap") { const host = this.getRootNode()?.host; if (host?.localName === "halcyon-popup") host.shadowRoot.querySelector("dialog")?.close(); popup(el.dataset.e, undefined, true); }
  }
  _svc(svc, data = {}, e) { return `data-act="svc" data-svc="${esc(svc)}" data-data="${esc(JSON.stringify(data))}"${e ? ` data-e="${esc(e)}"` : ""}`; }
  _areaName() {
    const h = this._h, reg = h.entities?.[this._c.entity], dev = h.devices?.[reg?.device_id || this._plan?.device];
    const ar = reg?.area_id || dev?.area_id; return this._c.area ?? (ar ? h.areas?.[ar]?.name : "") ?? "";
  }
  _isOnState(s) { return !!s && !["off", "unavailable", "unknown", "standby", "docked", "idle"].includes(s.state); }

  // head_actions: the place in the list of the first one that holds, or -1. One without state or not_state always holds
  _headPick() {
    const l = this._c.head_actions, holds = (x, c) => meet({ entity: x.entity, ...c }, { h: this._h, own: this._c.entity });
    return Array.isArray(l) ? l.findIndex((x) => plain(x) && x.action && (x.state == null || holds(x, { state: x.state })) && (x.not_state == null || holds(x, { state_not: x.not_state }))) : -1;
  }

  // ---- blocks
  _head(icon, on, sub, power, pill, extra = "") {
    // icon and status: your own, for any kind of device (status can be a template)
    if (this._c.icon) icon = this._c.icon; if (this._c.status != null) sub = this._text(this._c.status);
    // head_action: what the round button does (a Home Assistant tap action); head_action_on: what it does while the device is on,
    // such as start a favourite area, then pause. head_icon and head_icon_on: its icons
    // head_states: { paused: { action, perform_action, icon, name }, ... }: its own action, icon and name in that state, ahead of the other two
    // head_actions: [{ entity, state, not_state, action, perform_action, icon, name }, ...]: the first one that holds, ahead of all of these
    const at = this._headPick(), hst = plain(this._c.head_states) ? this._c.head_states[String(this._s(this._c.entity)?.state)] : null, own = at >= 0 ? this._c.head_actions[at] : plain(hst) && hst.action ? hst : null;
    const ha = own || (on && plain(this._c.head_action_on) ? this._c.head_action_on : this._c.head_action);
    if (plain(ha) && ha.action && ha.action !== "none") { const lit = on;
      const ic = own?.icon || (on && this._c.head_icon_on) || this._c.head_icon || (on && plain(this._c.head_action_on) ? "mdi:pause" : "mdi:power");
      const nm = own?.name || this._c.head_name || (on && plain(this._c.head_action_on) ? say("pause") : say("adaptive.start"));
      power = ""; pill = "";
      return `<header class="hd"><span class="ap ${lit ? "on" : ""}"><ha-icon icon="${esc(icon)}"></ha-icon></span>
      <div class="tt">${this._areaName() ? `<small>${esc(this._areaName())}</small>` : ""}<b class="disp">${esc(this._title())}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
      ${extra}<button class="pw ${on ? "on" : ""}" data-act="hact" data-k="head"${at >= 0 ? ` data-i="${at}"` : ""} data-st="${esc(own ? String(this._s(this._c.entity)?.state) : on ? "on" : "")}" aria-label="${esc(nm)}" title="${esc(nm)}"><ha-icon icon="${esc(ic)}"></ha-icon></button>
      ${this._c.close ? `<button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</header>`;
    }
    return `<header class="hd"><span class="ap ${on ? "on" : ""}"><ha-icon icon="${esc(icon)}"></ha-icon></span>
      <div class="tt">${this._areaName() ? `<small>${esc(this._areaName())}</small>` : ""}<b class="disp">${esc(this._title())}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
      ${power ? `<button class="pw ${on ? "on" : ""}" ${power} aria-label="${say("power")}" title="${say("power")}"><ha-icon icon="mdi:power"></ha-icon></button>` : ""}
      ${pill ? `<button class="pill ${on ? "on" : ""}" ${pill}>${on ? say("on") : say("off")}</button>` : ""}${extra}
      ${this._c.close ? `<button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</header>`;
  }
  _hint(t) { return t ? `<div class="tip" style="--c:${esc(t[3])}"><span><ha-icon icon="${esc(t[2])}"></ha-icon></span><div><b>${esc(t[0])}</b>${t[1] ? `<small>${esc(t[1])}</small>` : ""}</div></div>` : ""; }
  _tiles(list) {
    const items = list.filter(Boolean).slice(0, 6);
    for (const t of items) if (t.e) { this._seen?.add(t.e); this._tileIds?.add(t.e); }
    return items.length ? `<div class="bento">${items.map((t) => `<button class="wb ${t.cls}" ${t.e ? `data-act="more" data-e="${esc(t.e)}"` : "tabindex=\"-1\""} ${t.style ? `style="${esc(t.style)}"` : ""}><small>${esc(t.label)}</small>
      <b${((v, n) => /\s/.test(v) && v.length > 8 && !Number.isFinite(parseFloat(v)) ? ' class="lng wrap"' : n > 7 || v.length > 5 ? ' class="lng"' : "")(String(t.value ?? ""), String(t.value ?? "").length + (t.unit ? String(t.unit).length : 0))}>${t.value == null || t.value === "" ? "–" : esc(String(t.value))}${t.unit && t.value != null && t.value !== "" ? `<i>${esc(t.unit)}</i>` : ""}</b>
      <div class="art">${t.art || ""}</div><span>${t.foot ? esc(t.foot) : "&nbsp;"}</span></button>`).join("")}</div>` : "";
  }
  // even: equal columns instead of pills as wide as their words
  _chips(title, items, even) {
    return items.length ? `<div class="sec">${title === "" ? "" : `<small>${esc(title)}</small>`}<div class="chips${even ? " even" : ""}">${items.map((x) =>
      `<button class="${x.on ? "cur" : ""}" ${x.attrs} ${x.disabled ? "disabled" : ""}${x.done ? ` aria-label="${esc(say("button.done", { name: x.label }))}"` : ""}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.label)}${x.done ? '<ha-icon class="did" icon="mdi:check-circle"></ha-icon>' : ""}</button>`).join("")}</div></div>` : "";
  }
  // done: { entity, state } on a button, a room or a pick puts a check on it while that entity is in that state (on, unless you say)
  _isDone(x) { const d = plain(x?.done) ? x.done : { entity: x?.done }, s = this._s(d.entity); return !!s && [].concat(d.state ?? "on").map(String).includes(s.state); }
  // a tile for any sensor, styled by what it measures
  _sensorTile(x) {
    const it = item(x), s = this._s(it.entity); if (!s) return null;
    const a = s.attributes, dc = a.device_class, v = num(s.state), u = a.unit_of_measurement || "", id = it.entity;
    const isNum = Number.isFinite(v), val = isNum ? (Math.abs(v) < 10 && !Number.isInteger(v) ? fmt(v, 1) : fmt(v, 0)) : this._state(s);
    let cls = "time", art = ART.icon(a.icon || "mdi:information-outline"), foot = "";
    if (dc === "temperature") { cls = "temp"; art = ART.thermo(v, this._unit() === "°F" ? 50 : 10, this._unit() === "°F" ? 86 : 30); }
    else if (dc === "humidity" || dc === "moisture") { cls = "hum"; art = ART.ring(v); foot = !isNum ? "" : v < 35 ? say("air.dry") : v <= 60 ? say("air.comfortable") : say("air.humid"); }
    else if (["pm25", "pm10", "pm1", "aqi", "volatile_organic_compounds", "carbon_dioxide"].includes(dc)) { const lim = { pm25: 75, pm10: 100, pm1: 50, aqi: 200, carbon_dioxide: 2000, volatile_organic_compounds: 1000 }[dc] || 100;
      cls = isNum && v > lim / 2 ? "warn" : "air"; art = ART.ring(isNum ? 100 - Math.min(100, (v / lim) * 100) : NaN); foot = !isNum ? "" : v <= lim / 4 ? say("adaptive.good") : v <= lim / 2 ? say("adaptive.fair") : say("adaptive.poor"); }
    else if (dc === "battery" || /filter|brush|life|remaining/.test(id) && u === "%") { cls = isNum && v < 15 ? "warn" : "air"; art = ART.battery(v); }
    else if (dc === "power" || dc === "energy" || dc === "current") { cls = isNum && v > 0 ? "power" : "idle"; art = ART.icon("mdi:lightning-bolt"); foot = isNum && v > 0 ? say("energy.using_now") : say("adaptive.not_using_power"); }
    else if (dc === "illuminance") { cls = "sun"; art = ART.icon("mdi:white-balance-sunny"); }
    else if (dc === "duration" || dc === "area") { cls = "time"; art = ART.icon(dc === "area" ? "mdi:floor-plan" : "mdi:timer-outline"); }
    // what it measures, in Home Assistant's own words: it has them in every language it speaks ("Temperatur"). English when it has none
    const kind = dc ? this._h.localize?.(`component.${id.split(".")[0]}.entity_component.${dc}.name`) || word(dc) : "";
    const name = it.name || (this._h.entities?.[id]?.name) || kind || this._name(id);
    // states, format, scale, precision, unit or attribute: the value as the other cards show it (see _value)
    // percent_with: another sensor of the same kind; the tile shows this one's share of both (used next to free space)
    // percent_of: the whole it is part of (cached lookups of all lookups)
    const other = it.percent_with ? num(this._s(it.percent_with)?.state) : NaN, whole = it.percent_of ? num(this._s(it.percent_of)?.state) : NaN;
    const share = Number.isFinite(whole) && isNum && whole > 0 ? (v / whole) * 100 : Number.isFinite(other) && isNum && v + other > 0 ? (v / (v + other)) * 100 : NaN;
    // value: words or a template for the big text; level: a number or template for the art (bars 1 to 5, a ring 0 to 100)
    const own = it.value != null ? { v: this._text(it.value), u: it.unit || "" } : Number.isFinite(share) ? { v: fmt(share, 0), u: "%" } : ["states", "format", "scale", "precision", "unit", "attribute"].some((k) => it[k] != null) ? this._value(s, it) : null;
    // foot: text, where {value} is the reading of foot_entity, or the sum of a list of them (formatted with foot_format)
    const fl = [].concat(it.foot_entity || []).map((e) => this._s(e)).filter(Boolean);
    const fs = fl.length > 1 ? { ...fl[0], state: String(fl.reduce((t, x) => t + num(x.state, 0), 0)) } : fl[0], fv = fs ? this._value(fs, it.foot_format || {}) : null;
    const ft = it.foot != null ? String(this._text(it.foot)).replace(/\{value\}/g, fv ? fv.v + fv.u : "–") : foot;
    // warn: a template (or true) that makes the tile the warning colour while it holds
    const warn = it.warn != null && /^(true|1|on|yes)$/i.test(String(typeof it.warn === "string" ? this._text(it.warn) : it.warn).trim());
    return { e: id, cls: warn ? "warn" : CTL_COLORS[it.color] || (it.color ? "own" : cls), style: it.color && !CTL_COLORS[it.color] ? `--c:${it.color}` : "", label: name,
      value: own ? own.v : val, unit: own ? own.u : isNum ? (u === "%" ? "%" : u ? " " + u : "") : "",
      art: it.art ? (ART[it.art]?.(it.level != null ? num(this._text(it.level)) : Number.isFinite(share) ? share : v) ?? ART.icon(it.icon || "mdi:information-outline")) : it.icon ? ART.icon(it.icon) : art, foot: ft };
  }
  // a tile can also count: { count: { domain: update, state: on }, name, icon, zero: "All up to date", foot: "Ready to install" }
  _countTile(x) {
    const c = x.count, n = statesOf(this._h, c.domain || "update").filter((s) => (c.state == null || s.state === String(c.state))).length;
    return { cls: CTL_COLORS[n ? x.color || "orange" : x.zero_color || "teal"] || "time", label: x.name || word(c.domain || "update"), value: n, unit: "",
      art: ART.icon(n ? x.icon || "mdi:arrow-up-circle-outline" : x.zero_icon || "mdi:check-decagram-outline"), foot: n ? x.foot || "" : x.zero || "" };
  }
  _userTiles() { return this._c.tiles?.length ? this._c.tiles.map((x) => (x?.count ? this._countTile(x) : this._sensorTile(x))) : null; }
  // buttons_title: "" for no heading, as links_title
  // buttons: [{ name, icon, tap_action, when, when_entity }] or the older [{ name, icon, action: "pi_hole.disable", data: { duration: "00:05:00" }, entity, lit: { entity, state } }]
  // tap_action: Home Assistant's own (perform-action, toggle, more-info, navigate, url), as in its cards; an action with no target works on the card's entity
  // when: a state or a list of them (of when_entity, else the button's entity, else the card's): the button shows only then, such as Pause only while cleaning
  _buttonsBlock() {
    const l = (this._c.buttons || []).map((b, i) => ({ b, i })).filter(({ b }) => (plain(b?.tap_action) || /^[a-z_]+\.[a-z0-9_]+$/.test(b?.action || "")) && this._when(b));
    return this._chips(this._c.buttons_title ?? say("adaptive.actions"), l.map(({ b, i }) => { const lit = b.lit ? this._s(b.lit.entity || b.entity || this._c.entity)?.state === String(b.lit.state ?? "on") : false;
      const what = b.tap_action?.perform_action || b.tap_action?.service || b.action || "";
      return { label: b.name || word(what.split(".")[1] || b.tap_action?.action || ""), icon: b.icon, on: lit, done: this._isDone(b),
        attrs: plain(b.tap_action) ? `data-act="hact" data-k="b${i}"` : this._svc(b.action, b.data || {}, b.entity || this._c.entity) }; }));
  }
  // bars: [{ entity, name, min, max, warn_below, warn_above, format, unit }]: each reading as a bar from min to max (0 to 100 when not given)
  _barsBlock() {
    const l = (this._c.bars || []).map(item).filter((x) => this._s(x.entity)); if (!l.length) return "";
    for (const x of l) this._seen?.add(x.entity);
    // bars_sort: asc (lowest first, such as the weakest Wi-Fi) or desc
    if (/^(asc|desc)$/.test(this._c.bars_sort || "")) l.sort((p, q) => (num(this._s(p.entity).state, 0) - num(this._s(q.entity).state, 0)) * (this._c.bars_sort === "asc" ? 1 : -1));
    // bars_style: slim for short rows without a background; steps: [[from, colour], ...] colours a bar by its reading (highest from first)
    return `<div class="sec"><small>${esc(this._text(this._c.bars_title) || say("adaptive.readings"))}</small><div class="rbars ${this._c.bars_style === "slim" ? "slim" : ""}">${l.map((x) => {
      const st = this._s(x.entity), n = num(st.state), lo = num(x.min, 0), hi = num(x.max, 100), r = this._value(st, x);
      const pct = Number.isFinite(n) && hi !== lo ? Math.max(0, Math.min(100, ((n - lo) / (hi - lo)) * 100)) : 0;
      const warn = (x.warn_below != null && n < num(x.warn_below)) || (x.warn_above != null && n > num(x.warn_above));
      return `<button class="rb ${warn ? "warn" : ""}" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span>
        <span class="br"><em style="width:${Number.isFinite(n) ? Math.max(2, pct).toFixed(1) : 0}%${((c) => c ? `;background:${esc(c)}` : "")((Array.isArray(x.steps) && Number.isFinite(n) ? ([...x.steps].sort((p, q) => q[0] - p[0]).find((st2) => n >= st2[0]) || x.steps.reduce((p, q) => (q[0] < p[0] ? q : p)))[1] : null) || (!warn && x.color))}"></em></span><b>${esc(r.v + r.u)}</b></button>`; }).join("")}</div></div>`;
  }
  // alerts: [{ entity, state | above | below, title, text, icon, color }]: a line for each that holds now; {name} and {value} are filled in
  // ok: { title, text, icon, color } shows when none of the alerts holds; {alerts} in it is how many alerts there are
  _alertBlock() {
    const out = this._alerts();
    if (out || !this._c.ok) return out;
    const o = this._c.ok;
    return this._hint([this._text(o.title) || say("adaptive.all_good"), this._text(o.text || ""), o.icon || "mdi:check-circle-outline", o.color || "var(--halcyon-chart-green, #7ee2a8)"]);
  }
  // an alert with entities: [...] instead of entity checks each and shows one line for all that hold: {names} is their
  // names joined with "and", {value} the reading of the first, {count} how many
  _alerts() {
    return (this._c.alerts || []).map((a) => {
      if (Array.isArray(a?.entities)) {
        const hit = a.entities.map(item).map((x) => ({ x, st: this._s(x.entity) })).filter(({ st }) => st && (a.state == null || [].concat(a.state).map(String).includes(st.state))
          && (a.above == null || num(st.state) > num(a.above)) && (a.below == null || num(st.state) < num(a.below)));
        if (a.sort === "asc" || a.sort === "desc") hit.sort((p, q) => (num(p.st.state, 0) - num(q.st.state, 0)) * (a.sort === "asc" ? 1 : -1));
        if (!hit.length) return "";
        const names = hit.map(({ x }) => this._name(x.entity, x.name)), lower = a.lower ? names.map((n) => n.toLowerCase()) : names;
        const joined = lower.length > 1 ? say("adaptive.list_and", { list: lower.slice(0, -1).join(", "), last: lower.at(-1) }) : lower[0], r = this._value(hit[0].st, a);
        const fill = (t) => String(t || "").replace(/\{names\}/g, joined).replace(/\{value\}/g, r.v + r.u).replace(/\{count\}/g, hit.length);
        return this._hint([fill(a.title || "{names}"), fill(a.text), a.icon || "mdi:alert-circle-outline", a.color || "var(--halcyon-chart-orange, #ffb36b)"]);
      }
      const st = this._s(a?.entity); if (!st || (a.state == null && a.above == null && a.below == null)) return "";
      const n = num(st.state), hit = (a.state == null || [].concat(a.state).map(String).includes(st.state)) && (a.above == null || n > num(a.above)) && (a.below == null || n < num(a.below));
      if (!hit) return "";
      const r = this._value(st, a), fill = (t) => String(t || "").replace(/\{name\}/g, this._name(a.entity, a.name)).replace(/\{value\}/g, r.v + r.u);
      return this._hint([fill(a.title || "{name} is {value}"), fill(a.text), a.icon || "mdi:alert-circle-outline", a.color || "var(--halcyon-chart-orange, #ffb36b)"]);
    }).join("");
  }
  // links: [{ name, icon, entity, url, path, ok: { entity, state } }]: a row each that opens the page (url or path) or the entity,
  // with the entity's value (formatted like bars) under the name and a dot that is green while ok holds
  _linksBlock() {
    const l = (this._c.links || []).filter((x) => x && (x.name || x.entity)); if (!l.length) return "";
    // status: words or a template in place of the value; a device that is off gets a quiet icon; links_title: "" for no heading
    const lt = this._c.links_title ?? say("adaptive.apps");
    return `<div class="sec">${lt ? `<small>${esc(lt)}</small>` : ""}<div class="lks">${l.map((x) => {
      const st = this._s(x.entity), d = (x.entity || "").split(".")[0], dev = ["climate", "fan", "media_player", "vacuum", "light", "switch", "humidifier", "cover"].includes(d);
      const sp = d === "climate" && st && !["off", "unavailable"].includes(st.state) && Number.isFinite(num(st.attributes.temperature)) ? ((t) => ` · ${fmt(t, Number.isInteger(t) ? 0 : 1)}°`)(num(st.attributes.temperature)) : "";
      const r = x.status != null ? { v: this._text(x.status), u: "" } : st ? ((q) => ({ v: q.v + q.u + sp, u: "" }))(this._value(st, x)) : null, ok = x.ok ? this._s(x.ok.entity)?.state === String(x.ok.state ?? "on") : null;
      const url = /^https?:\/\//.test(x.url || "") ? x.url : "", tap = url ? `data-act="url" data-url="${esc(url)}"` : x.path ? `data-act="nav" data-path="${esc(x.path)}"` : st ? `data-act="more" data-e="${esc(x.entity)}"` : "";
      return `<button class="lk" ${tap}><span class="ic${dev && st && !this._isOn(st) ? " off" : ""}"><ha-icon icon="${esc(x.icon || (st ? st.attributes.icon : "") || "mdi:application-outline")}"></ha-icon></span>
        <span class="tx"><b>${esc(x.name || this._name(x.entity))}</b><small class="muted">${esc([r ? r.v + r.u : "", x.foot, ok == null ? "" : ok ? "healthy" : say("adaptive.check_it")].filter(Boolean).join(" · "))}</small></span>
        ${ok == null ? "" : `<i class="dot ${ok ? "ok" : "bad"}"></i>`}<ha-icon class="chev" icon="${url ? "mdi:open-in-new" : "mdi:chevron-right"}"></ha-icon></button>`; }).join("")}</div></div>`;
  }
  // flow: true takes the sensors from Home Assistant's Energy settings; flow: { solar, grid, battery, battery_level, home } names
  // your own (one or a list each, added up), and what you leave out still comes from the Energy settings unless it is false
  _flowIds() {
    const c = this._c.flow; if (!c) return null;
    const own = plain(c) ? c : {}, got = FLOW.got || {};
    return Object.fromEntries(FLOW_KEYS.map((k) => [k, own[k] === false ? [] : ids([].concat(own[k] || [])).length ? ids([].concat(own[k])) : got[k] || []]));
  }
  _flowBlock() {
    const I = this._flowIds(); if (!I) return "";
    flowAsk(this);
    const own = plain(this._c.flow) ? this._c.flow : {};
    for (const l of Object.values(I)) for (const id of l) this._seen?.add(id);
    // what each side does now, in watts: null when none of its sensors answers
    const sum = (l, turn) => { const v = l.map((id) => wattsOf(this._s(id))).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) * (turn ? -1 : 1) : null; };
    const quiet = (w) => (w != null && Math.abs(w) < 5 ? 0 : w); // a meter's noise around nothing is nothing
    const sun = quiet(sum(I.solar)), grid = quiet(sum(I.grid, own.grid_invert)), bat = quiet(sum(I.battery, own.battery_invert)), meter = quiet(sum(I.home));
    const title = `<small>${esc(this._text(this._c.flow_title) || say("adaptive.flow"))}</small>`;
    if (sun == null && grid == null && bat == null && meter == null) return FLOW.got || Object.values(I).some((l) => l.length) ? `<div class="sec pf">${title}<p class="muted pfn">${say("adaptive.flow_none")}</p></div>` : "";
    const S = Math.max(0, sun || 0), gin = Math.max(0, grid || 0), gout = Math.max(0, -(grid || 0)), bout = Math.max(0, bat || 0), bin = Math.max(0, -(bat || 0));
    const home = meter != null ? Math.max(0, meter) : grid != null || sun != null ? Math.max(0, S + gin + bout - gout - bin) : null;
    const watt = (w) => (w >= 1000 ? `${fmt(w / 1000, w >= 10000 ? 1 : 2)} kW` : `${fmt(w, 0)} W`);
    const lv = I.battery_level.map((id) => num(this._s(id)?.state)).filter(Number.isFinite), level = lv.length ? Math.round(lv.reduce((a, b) => a + b, 0) / lv.length) : null;
    const tile = (k, icon, w, label, id) => (w == null ? "" : `<${id ? `button data-act="more" data-e="${esc(id)}"` : "div"} class="pft ${k}"><span class="ic"><ha-icon icon="${icon}"></ha-icon></span><span class="tx"><b>${watt(Math.abs(w))}</b><small class="muted">${esc(label)}</small></span></${id ? "button" : "div"}>`);
    const tiles = [tile("s", "mdi:solar-power-variant-outline", sun == null ? null : S, say("adaptive.flow_solar"), I.solar[0]),
      tile("b", level == null ? "mdi:battery-outline" : `mdi:battery${level >= 95 ? "" : `-${Math.max(10, Math.round(level / 10) * 10)}`}`, bat, ((name) => (bat < 0 ? say("adaptive.flow_charging", { name }) : bat > 0 ? say("adaptive.flow_in_use", { name }) : name))(level == null ? say("adaptive.flow_battery") : say("adaptive.flow_battery_level", { pct: level })), I.battery[0]),
      tile("g", "mdi:transmission-tower", grid, grid > 0 ? say("adaptive.flow_from_grid") : grid < 0 ? say("adaptive.flow_to_grid") : say("adaptive.flow_grid"), I.grid[0]),
      tile("h", "mdi:home-lightning-bolt-outline", home, say("adaptive.flow_home"), I.home[0])].join("");
    // where the home's power comes from now: the sun first, then the battery, the grid for the rest
    let bar = "";
    if (home > 0 && (sun != null || bat != null)) {
      const fromSun = Math.min(home, Math.max(0, S - gout - bin)), fromBat = Math.min(bout, home - fromSun), fromGrid = Math.max(0, home - fromSun - fromBat);
      const parts = [["s", say("adaptive.flow_solar"), fromSun], ["b", say("adaptive.flow_battery"), fromBat], ["g", say("adaptive.flow_grid"), fromGrid]].filter((x) => x[2] > 0);
      // whole percents that add up to 100: the largest part takes what rounding leaves
      const pct = parts.map((x) => Math.round((x[2] / home) * 100)), big = pct.indexOf(Math.max(...pct)); pct[big] += 100 - pct.reduce((a, b) => a + b, 0);
      const names = parts.map((x, i) => say("adaptive.flow_share", { name: x[1], pct: pct[i] }));
      bar = `<div class="pfb" role="img" aria-label="${esc(say("adaptive.flow_bar", { list: names.join(", ") }))}">${parts.map((x) => `<i class="${x[0]}" style="flex:${x[2].toFixed(1)} 0 0"></i>`).join("")}</div>
        <div class="pfl" aria-hidden="true">${parts.map((x, i) => `<span><i class="${x[0]}"></i>${esc(names[i])}</span>`).join("")}</div>`;
    }
    return `<div class="sec pf">${title}<div class="pfg">${tiles}</div>${bar}</div>`;
  }
  // updates: true lists every update waiting (or a list of update entities to watch), each opening its details
  _updates() {
    const pool = Array.isArray(this._c.updates) ? ids(this._c.updates).map((id) => this._s(id)).filter(Boolean) : statesOf(this._h, "update");
    return pool.filter((x) => x.state === "on" && !x.attributes.skipped_version);
  }
  _updatesBlock() {
    if (!this._c.updates) return "";
    const l = this._updates();
    return `<div class="sec"><small>${esc(this._c.updates_title || say("adaptive.updates"))}</small><div class="lks">${l.length ? l.map((x) => `<button class="lk" data-act="more" data-e="${esc(x.entity_id)}">
        <span class="ic up"><ha-icon icon="mdi:arrow-up-circle-outline"></ha-icon></span><span class="tx"><b>${esc(x.attributes.title || x.attributes.friendly_name || x.entity_id)}</b>
        <small class="muted">${esc([x.attributes.installed_version, x.attributes.latest_version].filter(Boolean).join(" → "))}</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`).join("")
      : `<div class="lk none"><span class="ic ok"><ha-icon icon="mdi:check-circle-outline"></ha-icon></span><span class="tx"><b>${say("adaptive.all_up_to_date")}</b></span></div>`}</div></div>`;
  }
  // lists: [{ title, source: pihole, list: blocked | domains | clients, count }] or [{ title, entity, attribute, count }]:
  // ranked rows with a bar. An attribute can be a list of { name, count } or an object of name: count.
  _listsBlock() {
    const L = (this._c.lists || []).filter(Boolean); if (!L.length) return "";
    if (L.some((x) => x.source === "pihole") && !this._listBusy && (!this._lists || Date.now() - this._lists.at > 60e3) && (!this._listTry || Date.now() - this._listTry > 60e3)) {
      this._listBusy = true; this._listTry = Date.now();
      this._h.callWS({ type: "halcyon/pihole_top", count: Math.max(...L.map((x) => num(x.count, 10))) })
        .then((r) => { this._lists = { ...r, at: Date.now() }; this._listErr = null; }, (e) => { this._listErr = e?.message || say("adaptive.pihole_no_answer"); })
        .finally(() => { this._listBusy = false; this._redraw(); });
    }
    return L.map((x) => {
      let rows = [];
      if (x.source === "pihole") rows = this._lists?.[x.list || "blocked"] || [];
      else { const a = this._s(x.entity)?.attributes?.[x.attribute];
        rows = Array.isArray(a) ? a.map((r) => (typeof r === "object" ? { name: r.name ?? r.domain ?? r.title ?? "", count: num(r.count ?? r.value, NaN) } : { name: String(r), count: NaN }))
          : a && typeof a === "object" ? Object.entries(a).map(([name, count]) => ({ name, count: num(count, NaN) })) : []; }
      rows = rows.filter((r) => r.name).slice(0, num(x.count, 10));
      const top = Math.max(1, ...rows.map((r) => (Number.isFinite(r.count) ? r.count : 0)));
      const lang = this._h.locale?.language || navigator.language;
      const body = rows.length ? `<ol class="rk">${rows.map((r) => `<li><span>${esc(r.name)}</span>${Number.isFinite(r.count) ? `<span class="br"><em style="width:${Math.max(2, (r.count / top) * 100).toFixed(1)}%"></em></span><b>${esc(r.count.toLocaleString(lang))}</b>` : ""}</li>`).join("")}</ol>`
        : `<div class="muted rk-none">${esc(x.source === "pihole" ? (this._listErr || (this._lists ? say("adaptive.nothing_yet") : say("loading_now"))) : say("adaptive.nothing_to_show"))}</div>`;
      return `<div class="sec"><small>${esc(x.title || (x.source === "pihole" ? { blocked: say("adaptive.blocked_most"), domains: say("adaptive.asked_for_most"), clients: say("adaptive.busiest_devices") }[x.list || "blocked"] : this._name(x.entity)))}</small>${body}</div>`;
    }).join("");
  }
  // pi_*: the ad blocking page, from Pi-hole's own numbers (the entity is the Pi-hole switch). Until they arrive, or when
  // Pi-hole doesn't answer, the head, hint and tiles use the Pi-hole sensors named in pihole: { queries, ads, percent, cached, domains }
  _piBlock(k, s) {
    const A = piStats(this), P = this._c.pihole || {}, on = s.state === "on", sv = (e) => num(this._s(P[e])?.state, NaN);
    const Q = A?.summary?.queries || {}, G = A?.summary?.gravity || {}, CL = A?.summary?.clients || {};
    const total = Q.total ?? sv("queries"), blocked = Q.blocked ?? sv("ads"), pct = Number.isFinite(Q.percent_blocked) ? Q.percent_blocked : sv("percent");
    const cached = Q.cached ?? sv("cached"), cachePct = total > 0 ? (cached / total) * 100 : NaN;
    const wait = (t) => `<div class="pi-none">${esc(A ? t : PI.err || say("loading_now"))}</div>`;
    const pc = (f) => (f > 0 && f < 0.005 ? "<1%" : Math.round(f * 100) + "%");
    if (k === "head") return this._head(this._c.icon || "mdi:shield-check-outline", on, on ? say("adaptive.blocking_on") : say("adaptive.ads_paused"), "", this._svc(on ? "switch.turn_off" : "switch.turn_on"));
    if (k === "hint") { const one = pct > 0 ? Math.round(100 / pct) : null;
      return this._hint(!on ? [say("adaptive.ad_blocking_is_paused"), say("adaptive.ads_paused_text"), "mdi:shield-off-outline", "var(--halcyon-chart-orange, #ffb36b)"]
        : PI.err && !A ? [say("adaptive.detailed_numbers_unavailable"), say("adaptive.pihole_basic"), "mdi:alert-outline", "var(--halcyon-chart-orange, #ffb36b)"]
        : [say("adaptive.ads_stopped_today", { n: short(blocked) }), one ? say("adaptive.one_in", { n: one }) : say("adaptive.watching"), "mdi:shield-check", "var(--halcyon-chart-green, #7ee2a8)"]); }
    if (k === "tiles") { const ago = (t) => { const h = (Date.now() / 1000 - t) / 3600; return h < 1 ? say("adaptive.under_an_hour_ago") : h < 48 ? say("ago.h", { n: Math.round(h) }) : say("ago.days", { n: Math.round(h / 24) }); };
      return this._tiles([
        { cls: "sky", e: P.queries, label: say("adaptive.requests"), value: short(total), art: ART.bars(Math.min(5, Math.ceil((Q.frequency || 0) * 2))), foot: Number.isFinite(Q.frequency) ? say("adaptive.a_minute_now", { n: fmt(Q.frequency * 60, 0) }) : say("adaptive.last_24_hours") },
        { cls: "rain", e: P.percent, label: say("adaptive.blocked"), value: Number.isFinite(pct) ? Math.round(pct) : null, unit: "%", art: ART.ring(pct), foot: say("adaptive.n_requests", { n: short(blocked) }) },
        { cls: "net", e: P.cached, label: say("adaptive.from_cache"), value: Number.isFinite(cachePct) ? Math.round(cachePct) : null, unit: "%", art: ART.ring(cachePct), foot: say("adaptive.answered_instantly") },
        { cls: "wind", e: P.domains, label: say("adaptive.blocklist"), value: short(G.domains_being_blocked ?? sv("domains")), art: ART.icon("mdi:format-list-bulleted"), foot: G.last_update ? say("adaptive.updated", { ago: ago(G.last_update) }) : say("adaptive.domains") }]); }
    if (k === "chart") {
      const hours = new Map(), now = new Date(); now.setMinutes(0, 0, 0);
      for (const b of A?.history?.history || []) { const d = new Date(b.timestamp * 1000); d.setMinutes(0, 0, 0); const x = hours.get(d.getTime()) || { t: d.getTime(), total: 0, blocked: 0 }; x.total += b.total || 0; x.blocked += b.blocked || 0; hours.set(x.t, x); }
      const bars = []; for (let i = 23; i >= 0; i--) { const t = now.getTime() - i * 36e5; bars.push(hours.get(t) || { t, total: 0, blocked: 0 }); }
      const top = Math.max(...bars.map((b) => b.total), 1), hh = (t) => String(new Date(t).getHours()).padStart(2, "0") + ":00", peak = bars.reduce((a, b) => (b.total > a.total ? b : a), bars[0]);
      return `<div class="pc"><div class="pc-sum"><div class="pc-big"><b class="disp">${short(total)}</b><span>${say("adaptive.requests_small")}</span></div>
        <div class="pc-meta"><span>${say("adaptive.day_blocked", { n: `<b>${short(blocked)}</b>` })}</span>${peak.total ? `<em>${say("adaptive.busiest", { time: hh(peak.t) })}</em>` : ""}</div></div>
        <div class="pc-chart"><div class="pc-grid"><span>${short(top)}</span><span>${short(top / 2)}</span><span>0</span></div>
        <div class="pc-bars">${bars.map((b, i) => `<div class="pcb ${i === 23 ? "now" : ""}" title="${say("adaptive.hour_requests", { time: hh(b.t), n: short(b.total), blocked: short(b.blocked) })}"><i style="height:${Math.max(1.5, (b.total / top) * 100).toFixed(1)}%;--bl:${b.total ? ((b.blocked / b.total) * 100).toFixed(1) : 0}%"></i></div>`).join("")}</div>
        <div class="pc-x">${bars.map((b) => `<span>${new Date(b.t).getHours() % 6 === 0 ? hh(b.t) : ""}</span>`).join("")}</div></div>
        <div class="pc-legend"><span><i class="d"></i>${say("adaptive.allowed")}</span><span><i class="b"></i>${say("adaptive.blocked")}</span></div></div>`; }
    if (k === "lists") { const list = (L, col, empty) => { L = L || []; const m = Math.max(...L.map((d) => d.count), 1);
        return L.length ? L.map((d, i) => `<div class="pr"><i>${i + 1}</i><span title="${esc(d.domain)}">${esc(d.domain)}</span><span class="br"><em style="width:${Math.max(2, (d.count / m) * 100).toFixed(1)}%;background:${col}"></em></span><b>${short(d.count)}</b></div>`).join("") : wait(empty); };
      return `<div class="ptwo"><section><h3 class="sh">${say("adaptive.most_blocked")}</h3><div class="pl">${list(A?.blocked?.domains, "var(--halcyon-chart-red, #ff7a90)", say("adaptive.nothing_blocked_yet"))}</div></section>
        <section><h3 class="sh">${say("adaptive.most_visited")}</h3><div class="pl">${list(A?.allowed?.domains, "var(--halcyon-accent, var(--primary-color))", say("adaptive.no_requests_yet"))}</div></section></div>`; }
    if (k === "devices") { const bl = new Map((A?.clients_blocked?.clients || []).map((c) => [c.ip, c.count])), self = (ip) => ["::", "::1", "127.0.0.1"].includes(ip);
      const nice = (c) => { if (self(c.ip)) return "Pi-hole itself"; const n = (c.name || "").replace(/\.(tailscale|lan|local|home)$/i, "").replace(/-/g, " "); return n && n !== c.ip ? n.charAt(0).toUpperCase() + n.slice(1) : c.ip; };
      const L = A?.clients?.clients || [], m = Math.max(...L.map((c) => c.count), 1);
      return `<h3 class="sh pi-t"><span>${say("devices")}</span><span class="pi-w">${say("adaptive.n_active", { n: num(CL.active, "–") })}</span></h3><div class="pl">${L.length ? L.slice(0, num(this._c.devices_count, 10)).map((c, i) => { const b = bl.get(c.ip) || 0, col = PI_COLS[i % PI_COLS.length];
        return `<div class="pd"><i class="dot" style="background:${col}"></i><span class="n"><b title="${esc(c.name || c.ip)}">${esc(nice(c))}</b><small>${((p) => (self(c.ip) ? say("adaptive.pct_blocked_own", { p }) : say("adaptive.pct_blocked", { p })))(Math.round((b / Math.max(c.count, 1)) * 100))}</small></span>
          <span class="br"><em style="width:${Math.max(2, (c.count / m) * 100).toFixed(1)}%;background:${col}"></em></span><b>${short(c.count)}</b></div>`; }).join("") : wait(say("adaptive.no_devices_yet"))}</div>`; }
    if (k === "answers") { const U = (A?.upstreams?.upstreams || []).filter((u) => u.count > 0), tot = U.reduce((a, u) => a + u.count, 0) || 1; if (!U.length) return "";
      const col = (u, i) => ({ blocklist: "var(--halcyon-chart-red, #ff7a90)", cache: "var(--halcyon-chart-green, #7ee2a8)" })[u.ip] || ["var(--halcyon-chart-blue, #8e9dff)", "var(--halcyon-chart-cyan, #6fd3ff)", "var(--halcyon-chart-purple, #c79bff)", "var(--halcyon-chart-yellow, #f5d76e)"][i % 4];
      const nm = (u) => (u.ip === "blocklist" ? say("adaptive.blocked") : u.ip === "cache" ? say("adaptive.from_cache") : say("adaptive.asked", { name: u.name && u.name !== u.ip ? u.name : u.ip }));
      return `<h3 class="sh">${say("adaptive.how_requests_were_answered")}</h3><div class="pstack">${U.map((u, i) => `<i style="flex:${num(u.count, 0)};background:${col(u, i)}"></i>`).join("")}</div>
        <div class="pl">${U.map((u, i) => `<div class="pk"><i style="background:${col(u, i)}"></i><span>${esc(nm(u))}</span><b>${pc(u.count / tot)}</b></div>`).join("")}</div>`; }
    if (k === "types") { const T = Object.entries(A?.types?.types || Q.types || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 6), tot = T.reduce((a, [, n]) => a + n, 0) || 1; if (!T.length) return "";
      return `<h3 class="sh">${say("adaptive.what_was_asked")}</h3><div class="pl">${T.map(([t, n]) => `<div class="pk"><span>${esc(word2("dns", t))}</span><b>${pc(n / tot)}</b></div>`).join("")}</div>`; }
    return "";
  }
  // watch: a sensor whose attributes list devices ({ name, ip, learned, last_lookup, known: [sites] }) and alerts
  // ({ device, base, ack }), such as one that warns when a device reaches a site it never did before
  _watchBlock() {
    const st = this._s(this._c.watch), W = st?.attributes || {}, D = W.devices || []; if (!D.length) return "";
    const al = (W.alerts || []).filter((a) => !a.ack), ago = (t) => { const m = Math.max(0, (Date.now() - t) / 60000); return m < 1 ? say("ago.now") : m < 90 ? say("ago.min", { n: Math.round(m) }) : m < 2880 ? say("ago.h", { n: Math.round(m / 60) }) : say("ago.days", { n: Math.round(m / 1440) }); };
    return `<h3 class="sh pi-t"><span>${esc(this._c.watch_title || say("adaptive.device_watch"))}</span><span class="pi-w ${al.length ? "bad" : ""}">${al.length ? say("adaptive.n_new", { n: al.length }) : say("adaptive.all_normal")}</span></h3>
      <div class="pl">${D.map((d) => `<div class="pw-d"><div class="pw-h"><b>${esc(d.name)}</b><small>${esc(d.ip || say("adaptive.no_address_yet"))} · ${!d.learned ? say("adaptive.learning") : d.last_lookup ? say("adaptive.last_lookup", { ago: ago(d.last_lookup * 1000) }) : say("adaptive.no_lookups_yet")}</small></div>
        <div class="pw-k">${(d.known || []).length ? d.known.map((x) => `<i class="${al.some((a) => a.device === d.name && a.base === x) ? "new" : ""}">${esc(x)}</i>`).join("") : `<span>${say("adaptive.nothing_seen_yet")}</span>`}</div></div>`).join("")}
      ${this._c.watch_note ? `<span class="pi-note">${esc(this._text(this._c.watch_note))}${W.last_check ? ` ${say("adaptive.last_check", { ago: ago(Date.parse(W.last_check)) })}` : ""}</span>` : ""}</div>`;
  }
  // groups: [{ name, icon, entity (on/off: the dot), text, text_entity, text_format, off_text, bars: [...] }]: a box each, like a machine
  // with its load; text is a line under the name with {value} from text_entity (formatted with text_format).
  // The dot: green while on, grey while simply off (a closed valve, a switched-off washer), red only while it's down:
  // unavailable, unknown, or a connectivity sensor that's off. off_text is the line while off or down.
  // color_on, color_off and color_down change the dot's colour in that state and tint the icon with it, such as a window
  // contact that is green while closed (off) and orange while open (on).
  _groupsBlock() {
    const G = (this._c.groups || []).filter(Boolean); if (!G.length) return "";
    return `${this._c.groups_title ? `<h3 class="sh">${esc(this._c.groups_title)}</h3>` : ""}<div class="grps">${G.map((g) => {
      const st = this._s(g.entity), ts = g.text_entity && this._s(g.text_entity), tv = ts ? this._value(ts, g.text_format || {}) : null;
      const down = !!st && (["unavailable", "unknown"].includes(st.state) || (st.entity_id.startsWith("binary_sensor.") && st.attributes.device_class === "connectivity" && st.state === "off"));
      const on = !st || (!down && this._isOnState(st) && !["closed", "paused", "not_home"].includes(st.state));
      const text = g.text != null ? String(this._text(g.text)).replace(/\{value\}/g, tv ? tv.v + tv.u : "–") : st ? this._state(st) : "";
      const bars = (g.bars || []).map(item).filter((x) => this._s(x.entity)).map((x) => {
        const s = this._s(x.entity), n = num(s.state), lo = num(x.min, 0), hi = num(x.max, 100), r = this._value(s, x);
        const pct = Number.isFinite(n) && hi !== lo ? Math.max(0, Math.min(100, ((n - lo) / (hi - lo)) * 100)) : 0;
        const warn = (x.warn_below != null && n < num(x.warn_below)) || (x.warn_above != null && n > num(x.warn_above));
        return `<button class="rb ${warn ? "warn" : ""}" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span>
          <span class="br"><em style="width:${Number.isFinite(n) ? Math.max(2, pct).toFixed(1) : 0}%${x.color && !warn ? `;background:${esc(x.color)}` : ""}"></em></span><b>${esc(r.v + r.u)}</b></button>`; }).join("");
      const gc = down ? g.color_down : on ? g.color_on : g.color_off, cs = gc ? ` style="--gc:${esc(gc)}"` : "", cc = gc ? " c" : "";
      const line = on ? text : down ? (g.off_text || say("adaptive.not_responding")) : g.off_text != null ? String(this._text(g.off_text)) : this._state(st);
      return `<div class="grp ${down ? "down" : on ? "" : "off"}"><button class="gh" ${st ? `data-act="more" data-e="${esc(g.entity)}"` : ""}><span class="ic${cc}"${cs}><ha-icon icon="${esc(g.icon || "mdi:server")}"></ha-icon></span>
        <span class="tx"><b>${esc(g.name || (st ? this._name(g.entity) : ""))}</b><small class="muted">${esc(line)}</small></span>${st ? `<i class="dot ${down ? "bad" : on ? "ok" : "idle"}${cc}"${cs}></i>` : ""}</button>
        ${bars ? `<div class="rbars slim">${bars}</div>` : ""}</div>`; }).join("")}</div>`;
  }
  // rows from your own list, or from the device: each dropdown its own row, switches together under Options
  // rows: [entity or { entity, name, icon, options: { option: { name, icon } }, unit }]: dropdowns get a row each, a number gets
  // a row with - and +, switches, lights, buttons and scenes next to each other share one row (rows_title, Options when not given);
  // the rows keep the order they are listed in
  _optionRows() {
    // the icon: yours, then the one set in Home Assistant, then one that fits the name, and only then a plain switch
    const fit = (x, s) => x.icon || this._h.entities?.[x.entity]?.icon || s.attributes.icon || optionIcon(x.name, this._h.entities?.[x.entity]?.name, s.attributes.friendly_name, x.entity.split(".")[1]);
    const list = this._c.rows?.length ? this._c.rows.map(item).filter((x) => x.entity)
      : this._placed("row").map((x) => ({ ...x.o, entity: x.id, name: x.o.name || x.name }));
    const isSel = (x) => /^(select|input_select)\./.test(x.entity), isNum = (x) => /^(number|input_number)\./.test(x.entity);
    const nm = (x) => x.name || this._h.entities?.[x.entity]?.name || this._name(x.entity);
    const out = []; let sw = [];
    // a lock is lit while locked and has no toggle, so a tap locks or unlocks it; a valve is lit while open; a light keeps its bulb
    const flush = () => { if (sw.length) out.push(this._chips(this._c.rows_title ?? say("adaptive.options"), sw.map((x) => { const id = x.entity, s = this._s(id), d = id.split(".")[0];
        const on = d === "lock" ? s?.state === "locked" : d === "valve" ? s?.state === "open" : s?.state === "on";
        if (s) this._seen?.add(id);
        const own = /button$/.test(d) ? "mdi:gesture-tap-button" : d === "lock" ? (on ? "mdi:lock" : "mdi:lock-open-variant-outline") : Array.isArray(DOM_ICON[d]) || d === "fan" || d === "valve" || d === "siren" ? domIcon(s, on) : on ? "mdi:toggle-switch" : "mdi:toggle-switch-off-outline";
        return s && { label: nm(x), icon: fit(x, s) || own, on,
          attrs: /button$/.test(d) ? this._svc(`${d}.press`, {}, id) : /^(scene|script)$/.test(d) ? this._svc(`${d}.turn_on`, {}, id) : d === "lock" ? this._svc(on ? "lock.unlock" : "lock.lock", {}, id) : this._svc(`${d}.toggle`, {}, id) }; }).filter(Boolean))); sw = []; };
    for (const x of list) {
      const id = x.entity, s = this._s(id); if (!s) continue;
      if (!isSel(x) && !isNum(x)) { sw.push(x); continue; }
      flush();
      if (isSel(x)) { const o = s.attributes.options || [];
        if (o.length && o.length <= 10) this._seen?.add(id);
        if (o.length && o.length <= 10) out.push(this._chips(nm(x), o.map((v) => { const m = x.options?.[v] || {}; return { label: m.name || word(v), icon: m.icon, on: s.state === v, attrs: this._svc(`${id.split(".")[0]}.select_option`, { option: v }, id) }; }))); }
      else if (isNum(x)) {
        const a = s.attributes, v = num(s.state), st = num(a.step, 1), lo = num(a.min, -Infinity), hi = num(a.max, Infinity), d = id.split(".")[0];
        this._seen?.add(id);
        const to = (n) => this._svc(`${d}.set_value`, { value: Math.min(hi, Math.max(lo, Math.round(n / st) * st)) }, id);
        out.push(`<div class="sec"><small>${esc(nm(x))}</small><div class="stp"><button class="tk" ${to(v - st)} aria-label="${say("adaptive.less")}" ${v <= lo ? "disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button>
          <b>${Number.isFinite(v) ? esc(fmt(v, st < 1 ? 1 : 0)) : "–"}<small>${esc(x.unit ?? a.unit_of_measurement ?? "")}</small></b><button class="tk" ${to(v + st)} aria-label="${say("more")}" ${v >= hi ? "disabled" : ""}><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`);
      }
    }
    flush();
    return out.join("");
  }
  _sensorOf(dc) { return this._kinBy((s, id) => id.startsWith("sensor.") && s.attributes.device_class === dc)[0]; }

  // in the "Add card" list: what this card is, not one device's card (it showed the first thermostat, and read as an air conditioner card)
  _intro() {
    const kinds = [["mdi:thermostat", say("adaptive.heating")], ["mdi:lightbulb-on-outline", say("adaptive.lights")], ["mdi:television", say("adaptive.tv")], ["mdi:robot-vacuum", say("adaptive.vacuum")], ["mdi:fan", say("adaptive.fan")], ["mdi:lock-outline", say("lock")]];
    return `<div class="intro"><div class="intro-h"><span class="intro-ic"><ha-icon icon="mdi:auto-fix"></ha-icon></span><span><small>${say("adaptive.empty_title")}</small><b>${say("adaptive.empty_name")}</b></span></div>
      <p>${say("adaptive.empty_text")}</p>
      <div class="intro-k">${kinds.map(([i, l]) => `<span><ha-icon icon="${i}"></ha-icon>${l}</span>`).join("")}</div></div>`;
  }
  _html() {
    if (this._picker) return this._intro();
    const P = this._adapt(), s = this._s(this._c.entity), d = this._dom();
    this._seen = new Set(this._c.entity ? [this._c.entity] : []); this._land = new Map(); this._tileIds = new Set(); this._order = null;
    // a device with nothing to control (a weather station, a meter): its readings and settings, under the device's name
    const bare = !s && !!P && !P.main && P.list.some((x) => x.place !== "hidden");
    if (!s && !bare) return `<div class="ctl"><div class="muted">${this._c.entity ? say("not_available", { name: esc(this._c.entity) }) : say("adaptive.nothing_to_show_yet")}</div></div>`;
    // sections given (a block can be { part, visibility }, and is left out while its conditions fail), or the usual ones
    const given = !!(this._given?.sections ?? this._c.sections)?.length;
    let want = given ? partNames(this._c.sections) : CTL_SECTIONS[bare ? "device" : d === "sensor" && this._c.carbon ? "carbon" : d === "sensor" && this._isTemp(s) ? "temperature" : d === "sensor" && s.attributes.device_class === "energy" ? "energy" : d] || ["head", "tiles", "options"];
    // when the order isn't given: alerts, states and the device's picture under the head, your own buttons and bars, then More at the end
    if (!given) want = [...want.slice(0, 1), "alert", "status", "profile", ...(this._c.picture ? ["picture"] : []), ...want.slice(1),
      ...(this._c.buttons?.length ? ["buttons"] : []), ...(this._c.flow ? ["flow"] : []), ...(this._c.bars?.length ? ["bars"] : []), ...(this._c.lists?.length ? ["lists"] : []),
      ...(this._c.links?.length ? ["links"] : []), ...(this._c.updates ? ["updates"] : []), "more"];
    // favourites go under what plays, or first among your own blocks on a device without a player
    if (!given && this._c.favorites?.length) { const i = want.indexOf("now"); want.splice(i < 0 ? want.length - 1 : i + 1, 0, "favorites"); }
    // title: the name as a heading, with an On / Off pill that switches it
    const title = () => { const sw = !!s && (SWITCHABLE.includes(d) || d === "switch"), on = this._isOnState(s);
      return `<div class="ttl"><b class="disp">${esc(this._title())}</b>${sw ? `<button class="pill ${on ? "on" : ""}" ${this._svc(`homeassistant.${on ? "turn_off" : "turn_on"}`)}>${on ? say("on") : say("off")}</button>` : ""}</div>`; };
    const pi = (k) => () => this._piBlock(k, s);
    const own = { pi_head: pi("head"), pi_hint: pi("hint"), pi_tiles: pi("tiles"), pi_chart: pi("chart"), pi_lists: pi("lists"), pi_devices: pi("devices"), pi_answers: pi("answers"), pi_types: pi("types"),
      watch: () => this._watchBlock(), flow: () => this._flowBlock(), title, camera: () => (this._s(this._c.camera) ? `<button class="pcam" data-act="more" data-e="${esc(this._c.camera)}" aria-label="${esc(say("camera.name"))}"></button>` : ""), groups: () => this._groupsBlock(), alert: () => this._autoAlerts() + this._alertBlock(), status: () => this._statusBlock(), profile: () => this._profileBlock(), picture: () => this._pictureBlock(), buttons: () => this._buttonsBlock(), bars: () => this._barsBlock(), links: () => this._linksBlock(), updates: () => this._updatesBlock(), lists: () => this._listsBlock(), favorites: () => this._favBlock() };
    const seen0 = new Set(this._seen);
    const parts = bare ? this._deviceBlocks() : this[`_${d === "remote" ? "media_player" : d}Blocks`]?.(s) || this._genericBlocks(s);
    // the kind's own blocks are all drawn up front: a tile only counts as shown when Tiles is one of the blocks
    for (const id of [...this._seen]) if (!seen0.has(id)) {
      if (!this._tileIds.has(id)) this._land.set(id, "kind"); else if (want.includes("tiles")) this._land.set(id, "tile"); else this._seen.delete(id); }
    const PLACE_OF = { options: "row", alert: "alert", status: "status", profile: "profile", picture: "pin" };
    const block = (k, f) => { const b = new Set(this._seen), out = f(); for (const id of this._seen) if (!b.has(id) && !this._land.has(id)) this._land.set(id, PLACE_OF[k] || "kind"); return out; };
    // More lists what no other block showed, so it is drawn last wherever it stands
    // the order as the config has it, for a drag in the editor: with each block's own conditions, and only while none is left out
    const all = this._given?.sections ?? this._c.sections;
    this._order = !given ? want : Array.isArray(all) && all.length === want.length ? all : null;
    const html = want.map((k, i) => `<!--hx:${i}-->` + (/^#\s*/.test(k) ? `<h3 class="sh">${esc(k.replace(/^#\s*/, ""))}</h3>` : k === "more" ? "\u0000more\u0000" : k === "options" ? block(k, () => this._optionRows()) : own[k] ? block(k, own[k]) : parts[k] ?? "")).join("");
    const bg = this._picLook().style === "background" && this._c.picture && want.includes("picture");
    const out = `<div class="ctl${bg ? " pbg" : ""}"${bg ? ` style="--ph:${this._picLook().height || 480}px"` : ""}>${html.replace("\u0000more\u0000", () => this._moreBlock()).replace(/\u0000more\u0000/g, "")}</div>`;
    this._landed(P);
    return out;
  }
  // favorites: as on the Favourites card, each on this player unless it names its own (target)
  _favOn(f) { return favIds(f.target).length ? favIds(f.target) : favIds(this._media()); }
  _favBlock() {
    const F = this._favs().filter((f) => this._favOn(f).length); if (!F.length) return "";
    return `<div class="sec" style="--fs:88px"><small>${esc(this._text(this._c.favorites_title) || say("fav.title"))}</small>${this._favTiles(F, (f) => this._favOn(f))}</div>`;
  }
  // what the editor's "What it shows" lists as where each entity is
  _landed(P) {
    if (!P || !this._cfg) return;
    const m = {}; for (const x of P.list) m[x.id] = x.place === "hidden" ? "hidden" : this._land.get(x.id) || "none";
    if (P.main) m[P.main] = "main";
    const key = landKey(this._cfg), sig = JSON.stringify(m); if (LANDED.get(key)?.sig === sig) return;
    LANDED.delete(key); LANDED.set(key, { sig, map: m }); if (LANDED.size > 40) LANDED.delete(LANDED.keys().next().value);
    window.dispatchEvent(new CustomEvent("halcyon-landed", { detail: key }));
  }
  _isTemp(s) { return s?.attributes.device_class === "temperature"; }
  // a device's energy from the recorder: each hour for 30 days, each day for 61, the running hour in 5-minute steps, the highest draw in 24 hours
  // and (home:) the whole home's use today; asked again after a minute
  _energyData() {
    const id = this._c.entity, D = this._ed;
    if (this._edBusy || !this._h?.callWS || (D && D.id === id && Date.now() - D.at < 60e3)) return D?.id === id ? D : null;
    this._edBusy = true;
    const now = new Date(), hour = new Date(hourOf(now));
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const fromH = new Date(today); fromH.setDate(fromH.getDate() - 30);
    const fromD = new Date(today); fromD.setDate(fromD.getDate() - 61);
    const ask = (ids, start, period, types, units) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: now.toISOString(), statistic_ids: ids, period, types, ...(units ? { units } : {}) });
    const pw = this._s(this._c.power) ? this._c.power : null, home = [].concat(this._c.home || []).filter(Boolean);
    Promise.all([ask([id], fromH, "hour", ["change"], { energy: "kWh" }), ask([id], fromD, "day", ["change"], { energy: "kWh" }), ask([id], hour, "5minute", ["change"], { energy: "kWh" }),
      pw ? ask([pw], new Date(now.getTime() - 24 * 36e5), "hour", ["max"]) : {}, home.length ? Promise.all([ask(home, today, "hour", ["change"], { energy: "kWh" }), ask(home, hour, "5minute", ["change"], { energy: "kWh" })]) : null])
      .then(([h, d, m5, p, hm5]) => {
        const map = (rows) => new Map((rows || []).map((r) => [new Date(r.start).getTime(), Math.max(0, r.change || 0)]));
        const hours = map(h?.[id]); for (const k of [...hours.keys()]) if (k >= hour.getTime()) hours.delete(k);
        const sum = (rows) => (rows || []).reduce((a, r) => a + Math.max(0, r.change || 0), 0);
        const homeToday = hm5 ? home.reduce((a, x) => a + sum((hm5[0]?.[x] || []).filter((r) => new Date(r.start) < hour)) + sum(hm5[1]?.[x]), 0) : NaN;
        this._ed = { id, at: Date.now(), hours, days: map(d?.[id]), cur: sum(m5?.[id]), hour: hour.getTime(), peak: Math.max(0, ...((p?.[pw] || []).map((r) => r.max).filter(Number.isFinite))), homeToday };
      }).catch(() => { this._ed = { id, at: Date.now(), err: true }; })
      .finally(() => { this._edBusy = false; this._redraw(); });
    return D?.id === id ? D : null;
  }
  // a device's energy: today and its share of the home, what it costs right now, a curve for 24 hours, 7 days or 30 days, and the week, month, typical day and peak.
  // power: its power sensor; home: the home's energy (for the share); tariff and price: as the energy card; chart_color: its colour;
  // control (an entity whose pop-up opens) or control_path (a page), with control_name and control_icon
  _energyBlocks(s) {
    const C = this._c, id = C.entity, lang = this._h.locale?.language, money = EnergyCard.prototype._money.call(this, lang);
    const raw = this._energyData(), D = raw && !raw.err && raw.hours ? raw : null;
    const T = tariffOf((x) => this._s(x), C.tariff, C.price), now = new Date(), R = this._edRange || "day", H = 36e5, col = C.chart_color || "var(--halcyon-accent, #8e9dff)";
    const kwh = (x) => (Number.isFinite(x) ? fmt(x, x < 10 ? 2 : 1) : "–"), eur = (x, p) => money(x, p ?? (x > 0 && x < 0.1 ? 3 : 2));
    const wh = (x) => (x < 1 ? `${fmt(x * 1000, x < 0.01 ? 1 : 0)} Wh` : `${fmt(x, 2)} kWh`), watt = (w) => (w >= 1000 ? `${fmt(w / 1000, 2)} kW` : `${fmt(w, w < 10 ? 1 : 0)} W`);
    const hh = (d) => d.toLocaleTimeString(C.locale || lang, C.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h));
    const w = num(this._s(C.power)?.state, NaN), on = w > 3, name = C.name || this._name(id).replace(/ energy$/i, "");
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const hourT = D?.hour ?? hourOf(now), hv = (t) => (t === hourT ? D?.cur || 0 : D?.hours.get(t) || 0);
    const priceAt = (t) => T.price(new Date(t + 18e5)), dayOf = (t) => { const x = new Date(t); x.setHours(0, 0, 0, 0); return x.getTime(); };
    // each day from its hours, so every hour gets its own rate
    const dK = new Map(), dC = new Map(), dN = new Map();
    if (D) for (const [t, v] of [...D.hours, [hourT, D.cur || 0]]) { const k = dayOf(t); dK.set(k, (dK.get(k) || 0) + v); dC.set(k, (dC.get(k) || 0) + v * priceAt(t)); dN.set(k, (dN.get(k) || 0) + 1); }
    const sumDays = (from, to, m) => { let a = 0; for (const [k, v] of m) if (k >= from && k <= to) a += v; return a; };
    const back = (n) => { const x = new Date(today); x.setDate(x.getDate() - n); return x.getTime(); };
    const tK = dK.get(today.getTime()) || 0, tC = dC.get(today.getTime()) || 0;
    const homeK = Number.isFinite(D?.homeToday) ? D.homeToday : (typeof C.home === "string" ? num(this._s(C.home)?.state, NaN) : NaN), share = D && homeK > 0 ? Math.min(100, (tK / homeK) * 100) : NaN;
    let bars = [], prev = NaN, prevLabel = "", n = 1;
    if (R === "day") {
      for (let i = 23; i >= 0; i--) { const t = hourT - i * H, d = new Date(t);
        bars.push({ v: hv(t), c: hv(t) * priceAt(t), lab: d.getHours() % 6 === 0 ? hourLab(d, C.locale || lang, this._h) : "", tip: i === 0 ? say("carbon.so_far", { time: hh(d) }) : hh(d), cheap: T.cheapAt(new Date(t + 18e5)), now: i === 0 }); }
      if (D) { prev = 0; for (let i = 24; i < 48; i++) prev += hv(hourT - i * H); } prevLabel = say("adaptive.the_day_before");
    } else {
      n = R === "week" ? 7 : 30;
      for (let i = n - 1; i >= 0; i--) { const t = back(i), d = new Date(t);
        bars.push({ v: dK.get(t) || 0, c: dC.get(t) || 0, lab: R === "week" ? d.toLocaleDateString(C.locale || lang, { weekday: "short" }) : i % 7 === 0 ? d.toLocaleDateString(C.locale || lang, { day: "numeric", month: "short" }) : "",
          tip: i === 0 ? say("adaptive.today_so_far") : d.toLocaleDateString(C.locale || lang, { weekday: "short", day: "numeric", month: "short" }), cheap: T.sunday && d.getDay() === 0, now: i === 0 }); }
      if (D) prev = R === "week" ? sumDays(back(13), back(7), dK) : sumDays(back(59), back(30), D.days);
      prevLabel = R === "week" ? say("adaptive.the_week_before") : say("adaptive.the_month_before");
    }
    const tot = bars.reduce((a, b) => a + b.v, 0), cost = bars.reduce((a, b) => a + b.c, 0);
    const delta = D && prev > 0.01 ? Math.round(((tot - prev) / prev) * 100) : null, max = Math.max(...bars.map((b) => b.v), 0.0005), unitWh = max < 1;
    const ax = (x) => (unitWh ? fmt(x * 1000, max * 1000 < 10 ? 1 : 0) : fmt(x, max < 10 ? 1 : 0));
    const mon = new Date(today); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const first = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
    const wkK = sumDays(mon.getTime(), today.getTime(), dK), wkC = sumDays(mon.getTime(), today.getTime(), dC), moK = sumDays(first, today.getTime(), dK), moC = sumDays(first, today.getTime(), dC);
    const full = [...dK.keys()].filter((k) => k < today.getTime() && (dN.get(k) || 0) >= 20);
    const avgK = full.length ? full.reduce((a, k) => a + dK.get(k), 0) / full.length : NaN, avgC = full.length ? full.reduce((a, k) => a + dC.get(k), 0) / full.length : NaN;
    const peak = Math.max(D?.peak || 0, Number.isFinite(w) ? w : 0);
    const tiles = this._userTiles() || [
      { cls: "time", label: say("energy.this_week"), value: D ? kwh(wkK) : null, unit: "kWh", art: ART.icon("mdi:calendar-week"), foot: D && T.priced ? eur(wkC) : "" },
      { cls: "sky", label: say("energy.this_month"), value: D ? kwh(moK) : null, unit: "kWh", art: ART.icon("mdi:calendar-month"), foot: D && T.priced ? eur(moC) : "" },
      { cls: "air", label: say("adaptive.typical_day"), value: Number.isFinite(avgK) ? kwh(avgK) : null, unit: "kWh", art: ART.icon("mdi:chart-bell-curve-cumulative"),
        foot: Number.isFinite(avgC) && T.priced ? `${eur(avgC)} · ${say("adaptive.a_month", { cost: eur(avgC * 30, avgC * 30 < 10 ? 2 : 0) })}` : D && !Number.isFinite(avgK) ? say("adaptive.needs_a_full_day") : "" },
      C.power ? { e: C.power, cls: "power", label: say("adaptive.peak_24h"), value: peak > 0 ? (peak >= 1000 ? fmt(peak / 1000, 2) : Math.round(peak)) : null, unit: peak >= 1000 ? "kW" : "W", art: ART.ring(Math.min(100, (peak / 2000) * 100)), foot: say("adaptive.highest_draw") } : null,
    ];
    // what matters now: the cost of running it, what it uses waiting, or when it last ran
    const pNow = T.price(now), cheap = T.cheapAt(now);
    let lastUsed = "";
    if (D && !on) { const t = [hourT, ...[...D.hours.keys()].sort((a, b) => b - a)].find((k) => hv(k) > 0.002);
      if (t) { const d = new Date(t + H); lastUsed = t >= today.getTime() ? say("adaptive.today_around", { time: hh(d) }) : t >= today.getTime() - 864e5 ? say("adaptive.yesterday_around", { time: hh(d) }) : d.toLocaleDateString(C.locale || lang, { day: "numeric", month: "short" }); } }
    const year = Number.isFinite(avgC) && T.priced ? ` · ${say("adaptive.a_year_usual", { cost: eur(avgC * 365, avgC * 365 < 10 ? 2 : 0) })}` : "";
    const tip = on && T.priced ? [say("adaptive.an_hour_now", { cost: eur((w / 1000) * pNow) }), `${(!T.two ? say("adaptive.price_at", { price: money(pNow, 4) }) : cheap ? say("adaptive.cheap_rate_at", { price: money(pNow, 4) }) : say("adaptive.day_rate_at", { price: money(pNow, 4), time: T.nS }))}${year}`, "mdi:cash-clock", cheap ? "var(--halcyon-chart-green, #7ee2a8)" : "var(--halcyon-chart-orange, #ffb36b)"]
      : on ? [say("adaptive.using_w_now", { w: watt(w) }), "", "mdi:flash", "var(--halcyon-chart-orange, #ffb36b)"]
      : Number.isFinite(w) && w > 0.2 ? [say("adaptive.standby_w", { w: watt(w) }), T.priced ? say("adaptive.a_year_waiting", { cost: eur((w / 1000) * 24 * 365 * T.pDay, (w / 1000) * 24 * 365 * T.pDay < 10 ? 2 : 0) }) : "", "mdi:power-sleep", "var(--halcyon-chart-blue, #8e9dff)"]
      : [say("adaptive.off_right_now"), lastUsed ? say("adaptive.last_used", { when: lastUsed }) : say("adaptive.not_used_recently"), "mdi:power-off", "var(--halcyon-chart-blue, #8e9dff)"];
    const use = `<div class="edh" style="--c:${esc(col)}"><div class="edh-top"><div class="edh-t"><small>${say("today")}</small><b>${D ? kwh(tK) : "–"}<i>kWh</i></b><span>${D ? (T.priced ? say("adaptive.cost_so_far", { cost: eur(tC) }) : say("adaptive.so_far")) : say("loading_now")}</span></div>
        ${C.power ? `<div class="edh-l ${on ? "on" : ""}"><b><i></i>${Number.isFinite(w) ? watt(w) : "–"}</b><small>${on ? say("adaptive.using_now_small") : Number.isFinite(w) && w > 0.2 ? say("adaptive.standby_now") : say("adaptive.off_now")}</small></div>` : ""}</div>
        ${Number.isFinite(share) ? `<div class="edh-s"><div><i style="width:${Math.max(1.5, share)}%"></i></div><span>${say("adaptive.share_of_home", { p: `<b>${Math.round(share)}%</b>` })}</span></div>` : ""}</div>`;
    // a curve through the middle of each hour or day (monotone, so it never dips below zero), with a column under each for its numbers
    const N = bars.length, X = (i) => ((i + 0.5) / N) * 1000, Y = (v) => 100 - (v / max) * 100;
    const P = [[0, Y(bars[0].v)], ...bars.map((b, i) => [X(i), Y(b.v)]), [1000, Y(bars[N - 1].v)]];
    const line = curveOf(P);
    const gid = `edg${(this._gid ||= Math.random().toString(36).slice(2, 8))}`;
    const plot = D ? `<div class="edc-p"><div class="edc-y"><span>${ax(max)}<small>${unitWh ? " Wh" : " kWh"}</small></span><span>${ax(max / 2)}</span><span>0</span></div>
        <div class="edc-g"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--c);stop-opacity:0"/></linearGradient></defs>
          <path class="a" fill="url(#${gid})" d="${line}L1000,100L0,100Z"/><path class="l" d="${line}"/></svg>
        <div class="edc-c" style="--n:${N}">${bars.map((b) => `<div class="b ${b.now ? "now" : ""}" data-tip="${esc(b.tip)} · ${wh(b.v)}${T.priced ? ` · ${eur(b.c)}` : ""}"><i style="bottom:calc(8px + (100% - 8px) * ${((b.v / max) || 0).toFixed(3)})"></i><u class="${b.cheap ? "cheap" : ""}"></u></div>`).join("")}</div></div></div>
        <div class="edc-x" style="--n:${N}">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div>`
      : `<div class="edc-w">${raw?.err ? say("adaptive.history_error") : say("adaptive.loading_history")}</div>`;
    const usage = `<div class="edc" style="--c:${esc(col)}"><div class="edc-top"><div class="edc-s"><b>${D ? kwh(tot) : "–"}<i>kWh</i>${delta != null ? `<em class="${delta > 0 ? "up" : "down"}">${delta > 0 ? "+" : ""}${delta}%</em>` : ""}</b>
        <span>${D ? [T.priced ? eur(cost) : "", R !== "day" ? say("adaptive.kwh_a_day", { n: kwh(tot / n) }) : "", delta != null ? say("adaptive.vs", { then: prevLabel }) : ""].filter(Boolean).join(" · ") || "&nbsp;" : "&nbsp;"}</span></div>
        <div class="edc-seg">${[["day", say("range.24h")], ["week", say("range.7d")], ["month", say("range.30d")]].map(([k, l]) => `<button class="${R === k ? "on" : ""}" data-act="edrange" data-r="${k}">${l}</button>`).join("")}</div></div>${plot}
        <div class="edc-lg"><span><i style="background:var(--c)"></i>${R === "day" ? say("adaptive.each_hour") : say("adaptive.each_day")}</span>${T.two && (R === "day" || T.sunday) ? `<span><i class="ch"></i>${say("energy.cheap_rate")}</span>` : ""}</div></div>`;
    const ctl = C.control && this._s(C.control) ? `data-act="swap" data-e="${esc(C.control)}"` : C.control_path ? `data-act="go" data-path="${esc(C.control_path)}"` : "";
    const ctlIcon = C.control_icon || this._s(C.control)?.attributes.icon || "mdi:tune-variant";
    return { head: this._head(C.icon || deviceIcon(`${name} ${id}`), on, on ? say("adaptive.using_w_now", { w: watt(w) }) : Number.isFinite(w) && w > 0.2 ? say("adaptive.on_standby") : C.power ? say("off") : "", ""),
      use, hint: this._hint(tip), usage, tiles: this._tiles(tiles),
      control: ctl ? `<div class="acts one"><button class="pri" ${ctl}><ha-icon icon="${esc(ctlIcon)}"></ha-icon>${esc(C.control_name || (C.control ? say("adaptive.name_controls", { name: this._name(C.control) }) : say("open")))}</button></div>` : "" };
  }
  // the grid's carbon and the home's use, each hour for 30 days; asked again after a minute
  _carbonData() {
    const id = this._c.entity, D = this._cd;
    if (this._cdBusy || !this._h?.callWS || (D && D.id === id && Date.now() - D.at < 60e3)) return D?.id === id ? D : null;
    this._cdBusy = true;
    const now = new Date(), hour = hourOf(now), from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 29);
    const home = [].concat(this._c.home || []).filter(Boolean), ask = (list, start, period, types, units) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), end_time: now.toISOString(), statistic_ids: list, period, types, ...(units ? { units } : {}) });
    Promise.all([ask([id], from, "hour", ["mean"]), home.length ? ask(home, from, "hour", ["change"], { energy: "kWh" }) : {}, home.length ? ask(home, hour, "5minute", ["change"], { energy: "kWh" }) : {}])
      .then(([air, use, run]) => {
        const k = carbonScale(this._s(id)), means = new Map((air?.[id] || []).filter((r) => Number.isFinite(r.mean)).map((r) => [new Date(r.start).getTime(), r.mean * k])), kwh = new Map();
        const add = (t, v) => kwh.set(t, (kwh.get(t) || 0) + Math.max(0, v || 0));
        for (const x of home) { for (const r of use?.[x] || []) { const t = new Date(r.start).getTime(); if (t < hour) add(t, r.change); } for (const r of run?.[x] || []) add(hour, r.change); }
        this._cd = { id, at: Date.now(), hour, means, kwh };
      }).catch(() => { this._cd = { id, at: Date.now(), err: true }; })
      .finally(() => { this._cdBusy = false; this._redraw(); });
    return D?.id === id ? D : null;
  }
  // the grid's carbon: now and its low-carbon share, whether that is better than usual, a curve in the colours of the levels, and what the home's use stands for.
  // carbon: { fossil, clean_below, dirty_above }; home: the energy taken from the grid, one meter or a list
  _carbonBlocks(s) {
    const C = this._c, o = plain(C.carbon) ? C.carbon : {}, L = carbonLimits(o), lang = C.locale || this._h.locale?.language, g = num(s.state) * carbonScale(s), V = carbonLevel(g, L), ok = Number.isFinite(g);
    const raw = this._carbonData(), D = raw && !raw.err ? raw : null, R = this._edRange || "day", H = 36e5, now = new Date(), today = new Date(now).setHours(0, 0, 0, 0);
    const hh = (d) => d.toLocaleTimeString(lang, C.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h)), fossil = pctOf(this._s(o.fossil)), low = 100 - fossil;
    const hourT = D?.hour ?? hourOf(now), means = new Map(D?.means || []); if (ok && D) means.set(hourT, g);
    const back = (n) => { const x = new Date(today); x.setDate(x.getDate() - n); return x.getTime(); };
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), between = (a, b) => [...means].filter(([t]) => t >= a && t < b).map(([, v]) => v);
    const first = means.size ? Math.min(...means.keys()) : NaN, used = (a, b) => [...(D?.kwh || [])].filter(([t]) => t >= a && t < b), kg = (a, b) => { const u = used(a, b); return u.length && means.size ? carbonOf(u, means, g) : NaN; };
    // each hour, or each day's average; an hour or day without a reading is left out of the line
    const bars = R === "day" ? Array.from({ length: 24 }, (_, i) => { const t = hourT - (23 - i) * H, d = new Date(t), cur = t === hourT;
        return { v: means.get(t), c: kg(t, t + H), lab: d.getHours() % 6 === 0 ? hourLab(d, lang, this._h) : "", tip: cur ? say("carbon.so_far", { time: hh(d) }) : hh(d), now: cur }; })
      : Array.from({ length: R === "week" ? 7 : 30 }, (_, i, n = R === "week" ? 7 : 30) => { const k = n - 1 - i, t = back(k), e = back(k - 1), d = new Date(t), v = avg(between(t, e));
        return { v: Number.isFinite(v) ? v : undefined, c: t >= new Date(first).setHours(0, 0, 0, 0) ? kg(t, e) : NaN, lab: R === "week" ? d.toLocaleDateString(lang, { weekday: "short" }) : k % 7 === 0 ? d.toLocaleDateString(lang, { day: "numeric", month: "short" }) : "",
          tip: d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" }), now: k === 0 }; });
    const seen = bars.filter((b) => b.v != null), N = bars.length, max = Math.max(10, ...seen.map((b) => b.v)) * 1.1, mean = avg(seen.map((b) => b.v)), total = bars.reduce((a, b) => a + (Number.isFinite(b.c) ? b.c : 0), 0);
    const Y = (v) => 100 - (v / max) * 100, cut = (v) => Math.min(100, Math.max(0, Y(v))).toFixed(1), P = bars.map((b, i) => [((i + 0.5) / N) * 1000, b.v]).filter((p) => p[1] != null).map(([x, v]) => [x, Y(v)]);
    const line = P.length > 1 ? curveOf(P) : "", gid = `cog${(this._gid ||= Math.random().toString(36).slice(2, 8))}`, stop = (at, key) => `<stop offset="${at}%" style="stop-color:${{ clean: "var(--halcyon-chart-green, #7ee2a8)", mixed: "var(--halcyon-chart-orange, #ffb36b)", dirty: "var(--halcyon-chart-red, #ff7a90)" }[key]}"/>`;
    const plot = seen.length ? `<div class="edc-p"><div class="edc-y"><span>${fmt(max, 0)}</span><span>${fmt(max / 2, 0)}</span><span>0</span></div>
        <div class="edc-g"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">${stop(0, "dirty")}${stop(cut(L.dirty), "dirty")}${stop(cut(L.dirty), "mixed")}${stop(cut(L.clean), "mixed")}${stop(cut(L.clean), "clean")}${stop(100, "clean")}</linearGradient></defs>
          ${line ? `<path fill="url(#${gid})" fill-opacity=".2" d="${line}L${P[P.length - 1][0].toFixed(1)},100L${P[0][0].toFixed(1)},100Z"/><path class="l" style="stroke:url(#${gid})" d="${line}"/>` : ""}</svg>
        <div class="edc-c" style="--n:${N}">${bars.map((b) => `<div class="b ${b.now && b.v != null ? "now" : ""}" style="--c:${carbonLevel(b.v, L).col}" data-tip="${esc(b.tip)} · ${b.v == null ? "–" : `${fmt(b.v, 0)} g/kWh${Number.isFinite(b.c) ? ` · ${esc(say("carbon.home_range", { v: grams(b.c) }))}` : ""}`}">${b.v == null ? "" : `<i style="bottom:calc(8px + (100% - 8px) * ${(b.v / max).toFixed(3)})"></i>`}</div>`).join("")}</div></div></div>
        <div class="edc-x" style="--n:${N}">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div>` : `<div class="edc-w">${esc(raw?.err ? say("carbon.history_error") : D ? say("carbon.no_history") : say("loading"))}</div>`;
    const usage = `<div class="edc" style="--c:${V.col}"><div class="edc-top"><div class="edc-s"><b>${Number.isFinite(mean) ? fmt(mean, 0) : "–"}<i>g/kWh</i></b><span>${total > 0 ? esc(say("carbon.home_range", { v: grams(total) })) : "&nbsp;"}</span></div>
        <div class="edc-seg">${[["day", say("range.24h_short")], ["week", say("range.7d_short")], ["month", say("range.30d_short")]].map(([k, l]) => `<button class="${R === k ? "on" : ""}" aria-pressed="${R === k}" data-act="edrange" data-r="${k}">${esc(say(`carbon.${l}`))}</button>`).join("")}</div></div>${plot}
        <div class="edc-lg"><span>${esc(say(R === "day" ? "carbon.each_hour" : "carbon.each_day"))}</span></div></div>`;
    // usual: the average of what is known, up to 30 days, once there is a day of it; the cleanest time once there are three
    const all = [...(D?.means || [])], usual = all.length >= 24 ? avg(all.map(([, v]) => v)) : NaN, r = g / usual, u = { v: fmt(usual, 0) };
    const tip = !ok ? null : !Number.isFinite(usual) ? (D ? [say("carbon.learning"), say("carbon.learning_text"), "mdi:chart-timeline-variant", "var(--halcyon-chart-blue, #8e9dff)"] : null)
      : r < 0.9 ? [say("carbon.cleaner"), say("carbon.cleaner_text", u), "mdi:leaf", "var(--halcyon-chart-green, #7ee2a8)"] : r > 1.1 ? [say("carbon.dirtier"), say("carbon.dirtier_text", u), "mdi:timer-sand", "var(--halcyon-chart-orange, #ffb36b)"] : [say("carbon.usual"), say("carbon.usual_text", u), "mdi:approximately-equal", "var(--halcyon-chart-blue, #8e9dff)"];
    const by = new Map(); if (all.length >= 72) for (const [t, v] of all) { const h = new Date(t).getHours(); by.set(h, [...(by.get(h) || []), v]); }
    const best = [...by].map(([h, v]) => [h, avg(v)]).sort((a, b) => a[1] - b[1])[0], kwhT = used(today, Infinity).reduce((a, [, v]) => a + v, 0);
    const part = (x) => { const [value, unit] = grams(x).split(" "); return Number.isFinite(x) ? { value, unit: ` ${unit}` } : { value: null }; }, since = Number.isFinite(first) && first >= back(28);
    const home = [].concat(C.home || []).filter(Boolean).length;
    const tiles = this._userTiles() || [
      home ? { cls: "air", label: say("carbon.home_today"), ...part(kg(today, Infinity)), art: ART.icon("mdi:home-lightning-bolt-outline"), foot: D ? say("carbon.kwh", { v: fmt(kwhT, kwhT < 10 ? 2 : 1) }) : "" } : null,
      home ? { cls: "sky", label: say("carbon.home_month"), ...part(kg(Number.isFinite(first) ? new Date(first).setHours(0, 0, 0, 0) : today, Infinity)), art: ART.icon("mdi:calendar-month"), foot: since ? say("carbon.since", { date: new Date(first).toLocaleDateString(lang, { day: "numeric", month: "short" }) }) : "CO₂" } : null,
      { cls: "time", label: say("carbon.average"), value: all.length ? fmt(avg(all.map(([, v]) => v)), 0) : null, unit: " g/kWh", art: ART.icon("mdi:chart-bell-curve-cumulative"), foot: since ? say("carbon.since", { date: new Date(first).toLocaleDateString(lang, { day: "numeric", month: "short" }) }) : say("carbon.30d") },
      { cls: "net", label: say("carbon.best"), value: best ? hh(new Date(new Date(now).setHours(best[0], 0, 0, 0))) : null, art: ART.icon("mdi:clock-check-outline"), foot: best ? say("carbon.best_foot", { v: fmt(best[1], 0) }) : say("carbon.best_wait") },
    ];
    const use = `<div class="edh co2h" style="--c:${V.col}"><div class="edh-top"><div class="edh-t"><small>${esc(say("carbon.now"))}</small><b>${ok ? fmt(g, 0) : "–"}<i>g/kWh</i></b><span>${esc(say(`carbon.${V.key}`))}</span></div>
        ${Number.isFinite(low) ? `<div class="edh-l"><b>${low}%</b><small>${esc(say("carbon.low_word"))}</small></div>` : ""}</div>
        ${Number.isFinite(low) ? `<div class="edh-s"><div><i style="width:${low}%"></i></div><span>${esc(say("carbon.split", { low, fossil }))}</span></div>` : ""}</div>`;
    return { head: this._head(C.icon || V.icon, ok, say("carbon.about"), ""), use, hint: this._hint(tip), usage, tiles: this._tiles(tiles) };
  }
  // the last 24 hours of a temperature (hourly mean, low and high from the recorder) and when the climate device ran; asked again after 5 minutes
  _inside() {
    const id = this._c.entity, ac = this._c.climate, I = this._in;
    if (this._inBusy || !this._h?.callWS || (I && I.id === id && Date.now() - I.at < 5 * 60e3)) return I?.id === id ? I : null;
    this._inBusy = true;
    const now = new Date(), from = new Date(hourOf(now.getTime() - 24 * 36e5));
    const mid = new Date(now); mid.setHours(0, 0, 0, 0);
    Promise.all([
      this._h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(Math.min(from, mid)).toISOString(), end_time: now.toISOString(), statistic_ids: [id], period: "hour", types: ["mean", "min", "max"] }),
      ac ? this._h.callWS({ type: "history/history_during_period", start_time: from.toISOString(), end_time: now.toISOString(), entity_ids: [ac], minimal_response: true, no_attributes: true, significant_changes_only: false }) : {},
    ]).then(([st, hist]) => {
      const rows = (st?.[id] || []).map((r) => ({ t: new Date(r.start).getTime(), mean: r.mean, min: r.min, max: r.max }));
      const acs = (hist?.[ac] || []).map((x) => { const t = x.lu ?? x.last_updated ?? x.last_changed; return { t: typeof t === "number" ? t * 1000 : new Date(t).getTime(), s: x.s ?? x.state }; });
      this._in = { id, at: Date.now(), rows, acs, mid: mid.getTime() };
    }).catch(() => { this._in = { id, at: Date.now(), rows: [], acs: [], mid: mid.getTime() }; })
      .finally(() => { this._inBusy = false; this._redraw(); });
    return I?.id === id ? I : null;
  }
  // a temperature sensor, as a room: how warm it is against a comfortable band, what to do about it, the day's range and the last 24 hours.
  // climate: the room's heater or air conditioner (its target, its hours and a button to its pop-up); climate_name, climate_short: words for it;
  // comfort: [low, high]; scale: [lowest, highest] of the bar; humidity: a sensor, with humidity_off (words while it is away)
  _sensorBlocks(s) {
    if (this._c.carbon) return this._carbonBlocks(s);
    if (s.attributes.device_class === "energy") return this._energyBlocks(s);
    if (!this._isTemp(s)) return this._genericBlocks(s);
    const C = this._c, F = /F/.test(this._unit()), k = F ? 1.8 : 1, temp = num(s.state, NaN), now = Date.now();
    const [c0, c1] = Array.isArray(C.comfort) ? C.comfort.map(Number) : F ? [68, 75] : [20, 24];
    const [S0, S1] = Array.isArray(C.scale) ? C.scale.map(Number) : F ? [57, 90] : [14, 32];
    const band = (t) => (t < c0 - 2 * k ? 0 : t < c0 ? 1 : t <= c1 ? 2 : t <= c1 + 2 * k ? 3 : t <= c1 + 4 * k ? 4 : 5);
    const tc = (t) => ["var(--halcyon-chart-cyan, #6fd3ff)", "var(--halcyon-chart-cyan, #8ec9ff)", "var(--halcyon-chart-green, #7ee2a8)", "var(--halcyon-chart-yellow, #f5d76e)", "var(--halcyon-chart-orange, #ffb36b)", "var(--halcyon-chart-red, #ff7a90)"][band(t)];
    const feel = (t) => (Number.isFinite(t) ? [say("adaptive.cold"), say("adaptive.a_bit_cool"), say("air.comfortable"), say("adaptive.a_bit_warm"), say("adaptive.warm"), say("adaptive.hot")][band(t)] : "");
    const ac = this._s(C.climate), acOn = !!ac && !["off", "unavailable", "unknown"].includes(ac.state), want = num(ac?.attributes?.temperature, NaN);
    const acName = C.climate_name || (ac ? this._name(C.climate) : ""), acShort = C.climate_short || acName;
    const doing = ac?.state === "heat" ? "heating" : ac?.state === "cool" ? "cooling" : "on";
    const hum = num(this._s(C.humidity)?.state, NaN), out = num(this._s(this._weather())?.attributes?.temperature, NaN);
    const I = this._inside(), f1 = (x) => fmt(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1), U = F ? "°F" : "°C";
    // today's low and high: the hours since midnight and the reading now
    const today = (I?.rows || []).filter((r) => r.t >= (I?.mid || 0));
    const lows = today.map((r) => r.min).filter(Number.isFinite), highs = today.map((r) => r.max).filter(Number.isFinite);
    if (Number.isFinite(temp)) { lows.push(temp); highs.push(temp); }
    const lo = lows.length ? Math.min(...lows) : NaN, hi = highs.length ? Math.max(...highs) : NaN;
    const pos = (t) => Math.max(0, Math.min(100, ((t - S0) / (S1 - S0)) * 100));
    const scale = `<div class="ins" style="--c:${tc(temp)}"><div class="ins-now"><b>${Number.isFinite(temp) ? fmt(temp, 1) : "–"}<i>${U}</i></b><span>${esc(feel(temp))}</span></div>
      <div class="ins-bar">${Number.isFinite(lo) && Number.isFinite(hi) ? `<i class="rng" style="left:${pos(lo)}%;width:${Math.max(1.5, pos(hi) - pos(lo))}%"></i>` : ""}${Number.isFinite(want) ? `<i class="want" style="left:${pos(want)}%"></i>` : ""}${Number.isFinite(temp) ? `<i class="now" style="left:clamp(9px, ${pos(temp)}%, calc(100% - 9px))"></i>` : ""}</div>
      <div class="ins-ticks"><span>${f1(S0)}°</span><span class="ok">${say("adaptive.comfortable_range", { from: f1(c0), to: f1(c1) })}</span><span>${f1(S1)}°</span></div></div>`;
    const gap = Number.isFinite(want) && Number.isFinite(temp) ? temp - want : NaN, outTxt = Number.isFinite(out) ? say("adaptive.and_outside", { t: fmt(out, 0) }) : "";
    const tip = !Number.isFinite(temp) ? null : acOn && Number.isFinite(gap)
      ? (Math.abs(gap) <= k ? [say("adaptive.right_at", { t: fmt(want, 0) }), say(`adaptive.holding.${doing}`, { name: acShort }), "mdi:check-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"]
        : [say(gap < 0 ? "adaptive.below_your" : "adaptive.above_your", { gap: fmt(Math.abs(gap), 1), t: fmt(want, 0) }), say(`adaptive.is.${doing}`, { name: acShort }) + outTxt, gap < 0 ? "mdi:thermometer-chevron-up" : "mdi:thermometer-chevron-down", "var(--halcyon-chart-blue, #8e9dff)"])
      : temp < c0 - k ? [say("adaptive.cold_inside"), ac ? say("adaptive.turn_on_heat", { name: acShort }) + outTxt : say("adaptive.in_here", { t: fmt(temp, 1) }) + outTxt, "mdi:snowflake-thermometer", "var(--halcyon-chart-cyan, #6fd3ff)"]
      : temp > c1 + 2 * k ? [say("adaptive.warm_inside"), Number.isFinite(out) && out < temp - 3 * k ? say("adaptive.open_window", { t: fmt(out, 0) }) : ac ? say("adaptive.turn_on_cool", { name: acShort }) + outTxt : say("adaptive.in_here", { t: fmt(temp, 1) }) + outTxt, "mdi:sun-thermometer-outline", "var(--halcyon-chart-orange, #ffb36b)"]
      : [say("air.comfortable"), say("adaptive.nothing_needed") + outTxt, "mdi:sofa-outline", "var(--halcyon-chart-green, #7ee2a8)"];
    const tiles = this._userTiles() || [
      C.humidity ? { e: C.humidity, cls: "hum", label: say("humidity"), value: Number.isFinite(hum) ? Math.round(hum) : null, unit: "%", art: ART.ring(hum), foot: !Number.isFinite(hum) ? this._text(C.humidity_off) || "" : hum < 35 ? say("air.dry") : hum > 60 ? say("air.humid") : say("air.comfortable") } : null,
      Number.isFinite(out) || this._weather() ? { e: this._weather(), cls: "sky", label: say("outside"), value: Number.isFinite(out) ? Math.round(out) : null, unit: "°", art: ART.icon("mdi:weather-partly-cloudy"), foot: Number.isFinite(out) && Number.isFinite(temp) ? say(temp >= out ? "adaptive.warmer_inside" : "adaptive.cooler_inside", { t: fmt(Math.abs(temp - out), 0) }) : "" } : null,
      { cls: "temp", label: say("today"), value: Number.isFinite(lo) ? `${Math.round(lo)}–${Math.round(hi)}` : null, unit: "°", art: ART.icon("mdi:arrow-up-down"), foot: say("adaptive.low_and_high") },
      ac ? { e: C.climate, cls: acOn ? "time" : "idle", label: acName, value: acOn ? (doing === "on" ? say("on") : say(`hvac.${doing}`)) : say("off"), unit: "", art: ART.icon(ac.attributes.icon || "mdi:air-conditioner"), foot: Number.isFinite(want) ? say("climate.set_to", { t: fmt(want, 0) }) : "" } : null,
    ];
    // the last 24 hours: a bar for each hour (its mean), coloured like the scale, with the hours the climate device ran underneath
    let chart = "";
    if (I && I.rows.length) {
      const start = new Date(hourOf(now));
      const by = new Map(I.rows.map((r) => [r.t, r])), off = (x) => !x || ["off", "unavailable", "unknown"].includes(x);
      const ran = (t0, t1) => { let st = null; for (const a of I.acs) { if (a.t <= t0) st = a.s; else break; } return !off(st) || I.acs.some((a) => a.t > t0 && a.t < t1 && !off(a.s)); };
      const hrs = []; for (let i = 23; i >= 0; i--) { const t = start.getTime() - i * 36e5, r = by.get(t); hrs.push({ t, v: i === 0 && !r && Number.isFinite(temp) ? temp : r?.mean, ac: !!C.climate && ran(t, t + 36e5) }); }
      const vals = hrs.map((x) => x.v).filter(Number.isFinite), y0 = Math.floor(Math.min(...vals) - 1), y1 = Math.ceil(Math.max(...vals) + 0.5);
      const hh = (t) => new Date(t).toLocaleTimeString(this._c.locale || this._h.locale?.language, this._c.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h));
      // no hour with a reading (the sensor has been away for a day): the words below, not a scale from Infinity° to -Infinity°
      if (vals.length) chart = `<div class="inc"><div class="inc-h"><b>${say("adaptive.last_24_hours")}</b>${C.climate ? `<span><i></i>${say("adaptive.name_on", { name: esc(acShort) })}</span>` : ""}</div>
        <div class="inc-p"><div class="inc-y"><span>${y1}°</span><span>${y0}°</span></div><div class="inc-b">${hrs.map((x, i) => `<div class="b ${i === 23 ? "now" : ""}" data-tip="${esc(hh(x.t))} · ${Number.isFinite(x.v) ? fmt(x.v, 1) + "°" : say("adaptive.no_reading")}${x.ac ? ` · ${say("adaptive.name_on", { name: esc(acShort) })}` : ""}">
          <i style="height:${Number.isFinite(x.v) ? Math.max(3, ((x.v - y0) / Math.max(1, y1 - y0)) * 100) : 0}%;background:${Number.isFinite(x.v) ? tc(x.v) : "transparent"}"></i><u class="${x.ac ? "on" : ""}"></u></div>`).join("")}</div></div>
        <div class="inc-x">${hrs.map((x) => `<span>${new Date(x.t).getHours() % 6 === 0 ? esc(hourLab(new Date(x.t), this._c.locale || this._h.locale?.language, this._h)) : ""}</span>`).join("")}</div></div>`;
    }
    if (!chart) chart = `<div class="inc"><div class="inc-h"><b>${say("adaptive.last_24_hours")}</b></div><div class="inc-w">${!I ? say("loading_now") : I.rows.length ? say("adaptive.no_readings") : say("adaptive.no_history_yet")}</div></div>`;
    const ago = ((m) => (m < 1 ? say("ago.now") : m < 60 ? say("ago.min", { n: m }) : say("ago.h", { n: Math.round(m / 60) })))(Math.round((now - new Date(s.last_updated).getTime()) / 60e3));
    return { head: this._head(s.attributes.icon || "mdi:home-thermometer-outline", true, say("adaptive.updated", { ago }), ""), scale, hint: this._hint(tip), tiles: this._tiles(tiles), chart,
      control: ac ? `<div class="acts one"><button class="pri" data-act="swap" data-e="${esc(C.climate)}"><ha-icon icon="${esc(ac.attributes.icon || "mdi:air-conditioner")}"></ha-icon>${esc(say("adaptive.name_controls", { name: acName }))}</button></div>` : "" };
  }
  _genericBlocks(s) { const on = this._isOnState(s), can = SWITCHABLE.includes(this._dom()); // a sensor gets no power button
    return { head: this._head(this._c.icon || s.attributes.icon || domIcon(s, on), on, this._c.status != null ? this._text(this._c.status) : this._state(s), can ? this._svc(`homeassistant.toggle`) : ""), tiles: this._tiles(this._userTiles() || this._autoTiles()) }; }
  // no main entity: the device's name, its maker and model, and its readings
  _deviceBlocks() { const P = this._plan, dv = P.dev;
    return { head: this._head(PROFILES[P.profile]?.icon || "mdi:devices", false, this._c.status != null ? this._text(this._c.status) : [dv?.manufacturer, dv?.model].filter(Boolean).join(" "), ""),
      tiles: this._tiles(this._userTiles() || this._autoTiles()) }; }
  // covers and valves: open, stop and close; locks: lock and unlock
  // actions_inline: true puts up, stop and down in the head, on the right, in place of the Move row
  _coverBlocks(s) { const d = this._dom(), on = /^open/.test(s.state), a = s.attributes, v = d === "valve" ? "valve" : "cover", icon = a.icon || (d === "valve" ? "mdi:valve" : "mdi:window-shutter");
    if (this._c.actions_inline === true) return { head: this._head(icon, on, moveText(this, s), "", "", `<div class="cbs">${moveButtons(this, s.entity_id)}</div>`), tiles: this._tiles(this._userTiles() || this._autoTiles()), actions: "" };
    return { head: this._head(icon, on, moveText(this, s), ""), tiles: this._tiles(this._userTiles() || this._autoTiles()),
      // (only what it can do: open 1, close 2, stop 8 in its supported features)
      actions: this._chips(d === "valve" ? say("adaptive.valve") : say("adaptive.move"), [["open", say("open"), "mdi:arrow-up", 1], ["stop", say("stop"), "mdi:stop", 8], ["close", say("close"), "mdi:arrow-down", 2]]
        .filter(([, , , bit]) => (num(a.supported_features, 0) ? num(a.supported_features, 0) & bit : bit !== 8))
        .map(([k, label, icon]) => ({ label, icon, attrs: this._svc(`${d}.${k}_${v}`) }))) }; }
  _valveBlocks(s) { return this._coverBlocks(s); }
  _lockBlocks(s) { const locked = s.state === "locked", a = s.attributes;
    return { head: this._head(a.icon || (locked ? "mdi:lock" : "mdi:lock-open-variant"), !locked, this._state(s), ""), tiles: this._tiles(this._userTiles() || this._autoTiles()),
      actions: this._chips(say("lock"), [{ label: say("lock"), icon: "mdi:lock", on: locked, attrs: this._svc("lock.lock") }, { label: say("unlock"), icon: "mdi:lock-open-variant", on: !locked, attrs: this._svc("lock.unlock") }]) }; }
  // tiles for the entities placed as tiles, after the ones a block already shows (used), at most room of them
  _autoTiles(used = [], room = 6) {
    const skip = new Set(used.filter(Boolean)), first = this._plan?.roles?.filter; // a profile's filter comes first: it needs looking after
    return this._placed("tile").filter((x) => !skip.has(x.id)).sort((a, b) => (b.id === first) - (a.id === first)).slice(0, Math.max(0, room)).map((x) => this._sensorTile({ ...x.o, entity: x.id, name: x.o.name || x.name }));
  }
  // states as chips: "Door · Open", "Defrosting · On"; a tap opens the entity
  _statusBlock() {
    const l = this._placed("status"); if (!l.length) return "";
    return this._chips(this._c.status_title || say("adaptive.status"), l.map((x) => { const st = this._s(x.id); this._seen.add(x.id);
      return { label: `${x.name} · ${this._state(st)}`, icon: x.o.icon, on: st.state === "on", attrs: `data-act="more" data-e="${esc(x.id)}"` }; }));
  }
  // a line for each alert entity that holds now: a problem, leak, smoke or tamper sensor that is on, a battery under 15%,
  // or your own rule on it (state, above, below, with title and text)
  _autoAlerts() {
    const ICON = { smoke: "mdi:smoke-detector-alert", gas: "mdi:gas-cylinder", carbon_monoxide: "mdi:molecule-co", moisture: "mdi:water-alert", battery: "mdi:battery-alert",
      tamper: "mdi:shield-alert-outline", safety: "mdi:alert-octagon-outline", heat: "mdi:thermometer-alert", cold: "mdi:snowflake-alert" };
    return this._placed("alert").map((x) => {
      const st = this._s(x.id), o = x.o, n = num(st.state), dc = st.attributes.device_class, own = o.state != null || o.above != null || o.below != null;
      const hit = own ? (o.state == null || [].concat(o.state).map(String).includes(st.state)) && (o.above == null || n > num(o.above)) && (o.below == null || n < num(o.below))
        : x.id.startsWith("binary_sensor.") ? st.state === "on" : dc === "battery" ? n < 15 : false;
      if (!hit) return "";
      this._seen.add(x.id);
      const r = this._value(st, o), fill = (t) => String(t || "").replace(/\{name\}/g, x.name).replace(/\{value\}/g, r.v + r.u);
      return this._hint([o.title ? fill(o.title) : x.name, o.text ? fill(o.text) : `${r.v}${r.u}`, o.icon || ICON[dc] || "mdi:alert-circle-outline",
        o.color || (["smoke", "gas", "carbon_monoxide", "moisture", "heat", "safety"].includes(dc) ? "var(--halcyon-chart-red, #ff7a90)" : "var(--halcyon-chart-orange, #ffb36b)")]);
    }).join("");
  }
  // everything no other block showed (and what you placed in More), folded away under one line
  _moreBlock() {
    const l = (this._plan?.list || []).filter((x) => x.place !== "hidden" && this._s(x.id) && !this._seen.has(x.id))
      .sort((a, b) => (a.place === "more") - (b.place === "more") || (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1));
    for (const x of l) this._land?.set(x.id, "more");
    if (!l.length) return "";
    const open = !!this._fold;
    return `<div class="sec mo"><button class="fold" data-act="fold" aria-expanded="${open}"><span>${say("more")}</span><small>${l.length}</small><ha-icon icon="mdi:chevron-${open ? "up" : "down"}"></ha-icon></button>
      ${open ? `<div class="lks">${l.map((x) => { const st = this._s(x.id), r = this._value(st, x.o), icon = x.o.icon || this._h.entities?.[x.id]?.icon || st.attributes.icon;
        return `<button class="lk" data-act="more" data-e="${esc(x.id)}"><span class="ic off">${icon ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : `<ha-state-icon data-e="${esc(x.id)}"></ha-state-icon>`}</span>
          <span class="tx"><b>${esc(x.name)}</b><small>${esc(r.v + r.u)}</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`; }).join("")}</div>` : ""}</div>`;
  }
  // picture: an image of your own (a link, or what the editor's media field saves), with readings pinned on it.
  // pins: [{ entity, x, y, name, icon, show: value | name | both | icon }]: x and y are % from the left and the top
  _picSrc() {
    const p = this._c.picture, id = typeof p === "string" ? p : p?.media_content_id;
    if (!id) return "";
    if (!/^media-source:\/\//.test(id)) return id;
    // an upload or a file in your media: Home Assistant gives a link for it (signed, so it is asked again before it runs out)
    const R = this._picR;
    if (R?.id === id && (R.url || Date.now() - R.at < 30e3) && !(R.url && Date.now() - R.at > 3e5)) return R.url || "";
    this._picR = { id, at: Date.now(), url: R?.id === id ? R.url : "" };
    this._h.callWS({ type: "media_source/resolve_media", media_content_id: id, expires: 3600 })
      .then((r) => { if (this._picR?.id === id) { this._picR = { id, at: Date.now(), url: r.url }; this._redraw(); } }).catch(() => {});
    return this._picR.url;
  }
  // picture_style is a preset (inline, banner, background, framed, arch, round); picture_focus, picture_dim, picture_fade and picture_height change one thing each, so no CSS is needed
  _picLook() {
    const c = this._c, style = PIC_STYLES.includes(c.picture_style) ? c.picture_style : "inline", f = PIC_FOCUS.includes(c.picture_focus) ? c.picture_focus : "";
    const h = num(c.picture_height, 0), dim = Math.max(0, Math.min(100, num(c.picture_dim, 0)));
    const fade = PIC_FADE.includes(c.picture_fade) && c.picture_fade !== "auto" ? c.picture_fade : style === "background" ? "bottom" : "none";
    const focus = f && f !== "center" ? [f.includes("left") ? "0%" : f.includes("right") ? "100%" : "50%", f.includes("top") ? "0%" : f.includes("bottom") ? "100%" : "50%"].join(" ") : "";
    return { style, focus, dim: Math.round(dim), fade, height: h > 0 ? Math.min(2000, Math.round(h)) : 0, cover: style !== "inline" || !!focus || h > 0 };
  }
  _pictureBlock() {
    const src = this._picSrc(); if (!this._c.picture) return "";
    const pins = (this._c.pins || []).map(item).filter((x) => this._s(x.entity));
    const L = this._picLook(), cls = ["pic", L.style !== "inline" ? `s-${L.style}` : "", L.cover ? "cv" : "", L.dim ? "dim" : "", L.fade !== "none" ? `f${L.fade[0]}` : "", L.height && L.style !== "background" ? "ph" : ""].filter(Boolean).join(" ");
    const vars = [L.focus ? `--pf:${L.focus}` : "", L.dim ? `--pd:${L.dim}` : "", L.height ? `--ph:${L.height}px` : ""].filter(Boolean).join(";");
    return `<div class="${cls}"${vars ? ` style="${vars}"` : ""}>${src ? `<img src="${esc(src)}" alt="${esc(this._c.picture_alt || "")}">` : `<div class="pic-wait"></div>`}${pins.map((x) => {
      // a whole number that comes as 38.0 shows as 38, as on a tile; anything else as Home Assistant formats it
      const st = this._s(x.entity), r0 = this._value(st, x), r = { ...r0, v: x.precision == null ? String(r0.v).replace(/([0-9])[.,]0+$/, "$1") : r0.v }, show = PIN_SHOWS.includes(x.show) ? x.show : x.name ? "both" : "value", nm = x.name || this._plan?.list.find((y) => y.id === x.entity)?.name || this._name(x.entity);
      const icon = x.icon || (show === "icon" ? this._h.entities?.[x.entity]?.icon || st.attributes.icon : "");
      this._seen.add(x.entity);
      // a pin's own anchor moves with it, so one at the edge stays inside the picture
      const px = Math.max(0, Math.min(100, num(x.x, 50))), py = Math.max(0, Math.min(100, num(x.y, 50))), pos = `left:${px}%;top:${py}%;--px:${px};--py:${py}`;
      return `<button class="pin ${show}" style="${pos}" data-act="more" data-e="${esc(x.entity)}" aria-label="${esc(`${nm}: ${r.v}${r.u}`)}">${icon ? `<ha-icon icon="${esc(icon)}"></ha-icon>`
        : show === "icon" ? `<ha-state-icon data-e="${esc(x.entity)}"></ha-state-icon>` : ""}${show === "name" || show === "both" ? `<small>${esc(nm)}</small>` : ""}${show === "value" || show === "both" ? `<b>${esc(r.v)}${r.u ? `<i>${esc(r.u)}</i>` : ""}</b>` : ""}</button>`; }).join("")}</div>`;
  }
  // a device's own picture, from its profile. Ventilation: the four airs around the unit, and how much heat it keeps
  _profileBlock() {
    const P = this._plan; if (P?.profile !== "ventilation") return "";
    const R = P.roles, val = (k) => num(this._s(R[k])?.state), NAMES = { outdoor: say("adaptive.outdoor"), supply: say("adaptive.supply"), extract: say("adaptive.extract"), exhaust: say("adaptive.exhaust") };
    const cell = (k, warm) => { const id = R[k], st = this._s(id); if (!st) return `<div class="vp none ${k}"></div>`;
      this._seen.add(id); const x = P.list.find((y) => y.id === id), r = this._value(st, x?.o || {});
      return `<button class="vp ${k} ${warm ? "warm" : "cold"}" data-act="more" data-e="${esc(id)}"><small>${esc(x?.o.name || NAMES[k])}</small><b>${esc(r.v)}<i>${esc(r.u)}</i></b></button>`; };
    const o = val("outdoor"), su = val("supply"), ex = val("extract"), eh = val("exhaust"), gap = ex - o;
    // heat recovery: how far the supply air was warmed (or the extract air cooled) towards the inside, of all it could be
    const eff = Number.isFinite(gap) && Math.abs(gap) >= 3 ? (Number.isFinite(su) ? (su - o) / gap : Number.isFinite(eh) ? (ex - eh) / gap : NaN) : NaN;
    const bp = this._s(R.bypass), open = !!bp && (/^(on|open|opened|opening|active|true)$/i.test(bp.state) || num(bp.state) > 0);
    const mid = open ? ["mdi:debug-step-over", say("adaptive.bypass"), say("adaptive.bypass_text")] : Number.isFinite(eff) ? ["mdi:sync", `${Math.round(Math.max(0, Math.min(1, eff)) * 100)}%`, say("adaptive.heat_recovered")]
      : ["mdi:sync", "–", Number.isFinite(gap) ? say("adaptive.needs_3") : say("adaptive.heat_recovery")];
    const ar = (dir, k) => `<span class="ar ${k}" aria-hidden="true"><ha-icon icon="mdi:arrow-${dir}"></ha-icon></span>`;
    return `<div class="ventw"><div class="vent" role="group" aria-label="${say("adaptive.air_flow")}">${cell("outdoor")}${ar("right", "a1")}<div class="vu"><ha-icon icon="${mid[0]}"></ha-icon><b>${esc(mid[1])}</b><small>${esc(mid[2])}</small></div>${ar("right", "a2")}${cell("supply", true)}${cell("exhaust")}${ar("left", "a3")}${ar("left", "a4")}${cell("extract", true)}</div></div>`;
  }

  _climateBlocks(s, kind = "climate") {
    const a = s.attributes, on = s.state !== "off" && s.state !== "unavailable", d = this._dom(), U = this._unit();
    const room = num(a.current_temperature, num(this._s(this._sensorOf("temperature"))?.state)), target = this._target();
    const w = this._s(this._weather()), out = num(w?.attributes?.temperature);
    const hum = num(a.current_humidity, num(this._s(this._c.humidity || this._sensorOf("humidity"))?.state));
    const pwId = this._sensorOf("power"), pw = num(this._s(pwId)?.state);
    const mode = d === "water_heater" ? a.operation_mode || s.state : s.state;
    const sub = on ? (Number.isFinite(target) ? say("adaptive.mode_to", { mode: label(CTL_MODE, mode), t: fmt(target, a.target_temp_step >= 1 || Math.abs(target - Math.round(target)) < 0.05 ? 0 : 1) }) : label(CTL_MODE, mode)) : this._state(s);
    const f1 = (x) => fmt(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1);
    let tip = null;
    if (!Number.isFinite(room)) tip = on ? [say("adaptive.running"), sub, "mdi:thermostat", "var(--halcyon-chart-blue, #8e9dff)"] : null;
    else if (on && Number.isFinite(target)) { const gap = target - room;
      tip = Math.abs(gap) < 0.5 ? [say("adaptive.room_at", { t: f1(room) }), say("adaptive.holding_t", { t: f1(target) }), "mdi:check-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"]
        // the mode decides what can happen: a heater with the room already warmer waits, it doesn't cool
        : gap > 0 ? (d === "climate" && /^(cool|dry|fan_only)$/.test(mode) ? [say("adaptive.room_under", { gap: f1(gap), t: f1(target) }), say("adaptive.cooling_waits_warmer"), "mdi:pause-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"]
          : [say("adaptive.heating_to_go", { gap: f1(gap) }), say("adaptive.room_to", { from: f1(room), to: f1(target) }), "mdi:fire", "var(--halcyon-heat, #ff9f7a)"])
        : d !== "climate" || /^(heat|dry|fan_only)$/.test(mode) ? [say("adaptive.room_over", { gap: f1(-gap), t: f1(target) }), (d === "climate" && mode !== "heat" ? say("adaptive.it_waits_cooler") : say("adaptive.heating_waits_cooler")), "mdi:pause-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"]
          : [say("adaptive.cooling_to_go", { gap: f1(-gap) }), say("adaptive.room_to", { from: f1(room), to: f1(target) }), "mdi:snowflake", "var(--halcyon-cool, #6fd3ff)"]; }
    else if (Number.isFinite(target)) { const gap = room - target, o = Number.isFinite(out) ? say("adaptive.and_outside", { t: Math.round(out) }) : "";
      tip = gap < -1 ? [say("adaptive.below_your", { gap: f1(-gap), t: f1(target) }), say("adaptive.inside_reach", { t: f1(room), out: o }), "mdi:snowflake-alert", "var(--halcyon-chart-cyan, #6fd3ff)"]
        : gap > 1 ? [say("adaptive.above_your", { gap: f1(gap), t: f1(target) }), say("adaptive.inside_cool", { t: f1(room), out: o }), "mdi:sun-thermometer-outline", "var(--halcyon-chart-orange, #ffb36b)"]
        : [say("adaptive.right_at", { t: f1(target) }), say("adaptive.inside_no_need", { t: f1(room), out: o }), "mdi:sofa-outline", "var(--halcyon-chart-green, #7ee2a8)"]; }
    const range = !Number.isFinite(target) && Number.isFinite(num(a.target_temp_low)) ? `${f1(num(a.target_temp_low))}–${f1(num(a.target_temp_high))}` : null;
    const power = (on ? (a.hvac_modes || []).includes("off") || d === "water_heater" : true) ? this._svc(on ? `${d}.turn_off` : `${d}.turn_on`) : "";
    return {
      head: this._head(d === "water_heater" ? "mdi:water-boiler" : a.hvac_modes?.includes("cool") ? "mdi:air-conditioner" : "mdi:thermostat", on, sub, power),
      hint: this._hint(tip),
      target: `<div class="big ${on ? "" : "dim"}">${range ? "" : `<button class="tk" data-act="step" data-d="-1" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button>`}
        <div><b>${range || (Number.isFinite(target) ? f1(target) : "–")}<small>${esc(U)}</small></b><span>${on ? say("target") : say("adaptive.your_desired_temperature")}</span></div>
        ${range ? "" : `<button class="tk" data-act="step" data-d="1" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button>`}</div>`,
      tiles: this._tiles(this._userTiles() || [
        Number.isFinite(room) ? { cls: "temp", label: d === "water_heater" ? say("adaptive.water") : say("room"), value: f1(room), unit: "°", art: ART.thermo(room, U === "°F" ? 50 : 10, U === "°F" ? 86 : 30), foot: Number.isFinite(target) ? `${on ? say("target") : say("adaptive.desired")} ${f1(target)}°` : "" } : null,
        Number.isFinite(hum) ? { cls: "hum", label: say("humidity"), value: Math.round(hum), unit: "%", art: ART.ring(hum), foot: hum < 35 ? say("air.dry") : hum <= 60 ? say("air.comfortable") : say("air.humid") }
          : this._c.humidity ? { e: this._c.humidity, cls: "hum", label: say("humidity"), value: null, art: ART.ring(NaN), foot: "" } : null,
        w ? { e: w.entity_id, cls: "sky", label: say("outside"), value: Number.isFinite(out) ? Math.round(out) : null, unit: "°", art: ART.icon(WX_ICON[w.state] || "mdi:weather-partly-cloudy"), foot: has(`wx.${w.state}`) ? say(`wx.${w.state}`) : word(w.state) } : null,
        pwId ? { e: pwId, cls: on && pw > 0 ? "power" : "idle", label: say("power"), value: Number.isFinite(pw) && pw > 0 ? Math.round(pw) : say("off"), unit: Number.isFinite(pw) && pw > 0 ? " W" : "", art: ART.icon("mdi:lightning-bolt"), foot: pw > 0 ? say("energy.using_now") : say("adaptive.not_using_power") }
          : { cls: on ? "time" : "idle", label: say("adaptive.mode"), value: s.state === "unavailable" ? say("offline") : label(CTL_MODE, mode), unit: "", art: ART.icon(icn(CTL_MODE, mode, "mdi:thermostat")), foot: a.hvac_action ? (has(`hvac.${a.hvac_action}`) ? say(`hvac.${a.hvac_action}`) : word(a.hvac_action)) : "" },
      ].filter(Boolean).concat(this._autoTiles([this._sensorOf("temperature"), this._sensorOf("humidity"), this._c.humidity, pwId], 1))),
      modes: d === "water_heater" ? this._chips(say("adaptive.mode"), (a.operation_list || []).map((m) => ({ label: word(m), on: a.operation_mode === m, attrs: this._svc("water_heater.set_operation_mode", { operation_mode: m }) })))
        : this._chips(say("adaptive.mode"), (a.hvac_modes || []).filter((m) => m !== "off").map((m) => ({ label: label(CTL_MODE, m), icon: icn(CTL_MODE, m, "mdi:thermostat"), on: s.state === m, attrs: this._svc("climate.set_hvac_mode", { hvac_mode: m }) }))),
      fan: this._chips(say("adaptive.fan_speed"), [...(a.fan_modes || [])].sort((x, y) => (/^(silent|quiet)$/.test(y) ? 1 : 0) - (/^(silent|quiet)$/.test(x) ? 1 : 0)).map((m) => ({ label: label(CTL_FAN, m), icon: icn(CTL_FAN, m, "mdi:fan"), on: a.fan_mode === m, attrs: this._svc("climate.set_fan_mode", { fan_mode: m }) }))),
      swing: this._chips(say("adaptive.swing"), (a.swing_modes || []).map((m) => ({ label: label(CTL_SWING, m), icon: icn(CTL_SWING, m, "mdi:arrow-oscillating"), on: a.swing_mode === m, attrs: this._svc("climate.set_swing_mode", { swing_mode: m }) }))),
      presets: this._chips(say("adaptive.preset"), (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.preset_mode === m, attrs: this._svc("climate.set_preset_mode", { preset_mode: m }) }))),
    };
  }
  _water_heaterBlocks(s) { return this._climateBlocks(s); }

  _humidifierBlocks(s) {
    const a = s.attributes, on = s.state === "on", now = num(a.current_humidity, num(this._s(this._sensorOf("humidity"))?.state)), target = this._target();
    const dry = a.device_class === "dehumidifier";
    const tip = !Number.isFinite(now) || !Number.isFinite(target) ? null : Math.abs(now - target) < 3 ? [say("adaptive.humidity_right"), say("adaptive.pct_now", { p: Math.round(now) }), "mdi:check-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"]
      : (now > target) === dry ? [on ? say(dry ? "adaptive.drying_to_go" : "adaptive.moist_to_go", { p: Math.abs(Math.round(now - target)) }) : say("adaptive.now_your_target", { p: Math.round(now), t: Math.round(target) }), on ? `${Math.round(now)}% → ${Math.round(target)}%` : say("adaptive.turn_on_reach"), "mdi:water-percent", "var(--halcyon-chart-cyan, #6fb6ff)"]
      : [say("adaptive.no_need"), say("adaptive.now_target", { p: Math.round(now), t: Math.round(target) }), "mdi:sofa-outline", "var(--halcyon-chart-green, #7ee2a8)"];
    return {
      head: this._head(dry ? "mdi:air-humidifier-off" : "mdi:air-humidifier", on, on ? `${a.mode ? label(CTL_PRESET, a.mode) + " · " : ""}${Number.isFinite(target) ? say("adaptive.to_pct", { p: Math.round(target) }) : say("on")}` : this._state(s), this._svc("humidifier.toggle")),
      hint: this._hint(tip),
      target: `<div class="big ${on ? "" : "dim"}"><button class="tk" data-act="step" data-d="-1" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button>
        <div><b>${Number.isFinite(target) ? Math.round(target) : "–"}<small>%</small></b><span>${say("adaptive.target_humidity")}</span></div><button class="tk" data-act="step" data-d="1" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>`,
      tiles: this._tiles(this._userTiles() || [Number.isFinite(now) ? { cls: "hum", label: say("humidity"), value: Math.round(now), unit: "%", art: ART.ring(now), foot: now < 35 ? say("air.dry") : now <= 60 ? say("air.comfortable") : say("air.humid") } : null,
        ...this._autoTiles(this._kinBy((x) => x.attributes.device_class === "humidity"), 3)]),
      modes: this._chips(say("adaptive.mode"), (a.available_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.mode === m, attrs: this._svc("humidifier.set_mode", { mode: m }) }))),
    };
  }

  _fanBlocks(s) {
    const a = s.attributes, on = s.state === "on", f = a.supported_features || 0, pct = num(a.percentage);
    const sensors = this._kinBy((x, id) => id.startsWith("sensor."));
    const aq = sensors.find((id) => ["pm25", "aqi", "pm10"].includes(this._s(id).attributes.device_class));
    const aqv = num(this._s(aq)?.state), bad = Number.isFinite(aqv) && aqv > 35;
    const filt = sensors.find((id) => /filter/.test(id) && this._s(id).attributes.unit_of_measurement === "%"), fv = num(this._s(filt)?.state);
    const tip = Number.isFinite(fv) && fv < 15 ? [say("adaptive.replace_the_filter_soon"), say("adaptive.pct_left", { p: Math.round(fv) }), "mdi:air-filter", "var(--halcyon-chart-orange, #ffb36b)"]
      : aq ? (bad ? [on ? say("adaptive.cleaning_the_air") : say("adaptive.the_air_needs_cleaning"), `${this._h.entities?.[aq]?.name || say("adaptive.air_quality")} ${Math.round(aqv)}`, on ? "mdi:air-purifier" : "mdi:alert-outline", "var(--halcyon-chart-orange, #ffb36b)"]
        : [say("adaptive.the_air_is_clean"), on ? say("adaptive.keeping_it_that_way") : say("adaptive.no_need"), "mdi:leaf", "var(--halcyon-chart-green, #7ee2a8)"]) : null;
    const steps = num(a.percentage_step, 0) >= 10 ? Math.round(100 / a.percentage_step) : 4;
    const manual = (a.preset_modes || []).find((m) => /^manual$/i.test(m)), speedNow = !manual || (on && a.preset_mode === manual);
    return {
      head: this._head(PROFILES[this._plan?.profile]?.icon || (aq ? "mdi:air-purifier" : "mdi:fan"), on, on ? [a.preset_mode && label(CTL_PRESET, a.preset_mode), Number.isFinite(pct) && `${Math.round(pct)}%`].filter(Boolean).join(" · ") || say("on") : this._state(s), this._svc("fan.toggle")),
      hint: this._hint(tip),
      tiles: this._tiles(this._userTiles() || [
        f & 1 ? { cls: on ? "net" : "idle", label: say("speed"), value: on && Number.isFinite(pct) ? Math.round(pct) : say("off"), unit: on && Number.isFinite(pct) ? "%" : "", art: ART.bars(on ? Math.max(1, Math.ceil((pct || 0) / 20)) : 0), foot: a.preset_mode ? label(CTL_PRESET, a.preset_mode) : "" } : null,
        ...this._autoTiles([], 3)]),
      presets: this._chips(say("adaptive.mode"), (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: on && a.preset_mode === m, attrs: this._svc("fan.set_preset_mode", { preset_mode: m }) }))),
      speed: (f & 1 && speedNow ? this._chips(say("speed"), Array.from({ length: Math.min(steps, 6) }, (_, i) => { const p = Math.round(((i + 1) * 100) / Math.min(steps, 6));
          return { label: steps <= 6 ? say("adaptive.level", { n: i + 1 }) : `${p}%`, icon: `mdi:fan-speed-${Math.min(3, i + 1)}`, on: on && Math.abs((pct || 0) - p) < 100 / Math.min(steps, 6) / 2, attrs: this._svc("fan.set_percentage", { percentage: p }) }; })) : "")
        + this._chips(say("adaptive.air_flow"), [f & 2 ? { label: a.oscillating ? say("adaptive.oscillating") : say("adaptive.oscillate"), icon: "mdi:arrow-oscillating", on: !!a.oscillating, attrs: this._svc("fan.oscillate", { oscillating: !a.oscillating }) } : null,
          f & 4 ? { label: a.direction === "reverse" ? say("adaptive.reverse") : say("adaptive.forward"), icon: "mdi:swap-horizontal", on: false, attrs: this._svc("fan.set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }) } : null].filter(Boolean)),
    };
  }

  _vacuumBlocks(s) {
    const a = s.attributes, st = s.state, off = st === "unavailable" || st === "unknown";
    const STATUS = { docked: say("vacuum.docked"), cleaning: say("vacuum.cleaning"), returning: say("adaptive.returning_to_dock"), paused: say("paused"), idle: say("vacuum.idle"), error: say("vacuum.error") };
    const batId = this._sensorOf("battery"), bat = num(a.battery_level, num(this._s(batId)?.state));
    const sub = [off ? say("offline") : STATUS[st] || word(st), Number.isFinite(bat) && `${Math.round(bat)}%`].filter(Boolean).join(" · ");
    // parts: [{ entity, name, reset }] (else the % sensors of the device); water: its mop water select; mop: a sensor that is on while the mop is attached;
    // area, duration: the last clean; room: the room it is in now; picks: [{ entity, name, icon }] helpers to pick rooms, with picks_run to clean them;
    // rooms: [{ script, name, icon }] one tap cleans that room; suction_names: your words for its suction levels, such as { max: "Strong" }
    const C = this._c, own = (C.parts || []).map(item).filter((x) => x.entity);
    // each part's reset button: reset: on the part, or the device's button of the same name with reset_ in it (button.robot_reset_filter_life for sensor.robot_filter_life)
    const resets = this._kinBy((x, id) => id.startsWith("button.") && id.includes("reset")), resetOf = (id) => resets.find((b) => b.slice(7).replace("reset_", "") === id.slice(7));
    const parts = (own.length ? own.map((x) => ({ id: x.entity, name: x.name, reset: x.reset ?? resetOf(x.entity), v: num(this._s(x.entity)?.state, NaN) }))
      : this._kinBy((x, id) => id.startsWith("sensor.") && /brush|filter|mop|sensor_dirt|life/.test(id) && x.attributes.unit_of_measurement === "%").map((id) => ({ id, reset: resetOf(id), v: num(this._s(id).state) }))).filter((p) => Number.isFinite(p.v));
    const pn = (p) => p.name || this._h.entities?.[p.id]?.name || say("adaptive.a_part");
    const worn = parts.filter((p) => p.v < 15).sort((x, y) => x.v - y.v);
    const area = num(this._s(C.area)?.state, NaN), dur = num(this._s(C.duration)?.state, NaN), room = this._s(C.room)?.state;
    const water = this._s(C.water), mop = C.mop ? this._s(C.mop)?.state === "on" : !!water;
    const SN = (f) => C.suction_names?.[f] || label(CTL_SUCTION, f);
    const tip = off ? [say("adaptive.vacuum_is_offline"), say("adaptive.it_left_the_wifi_check"), "mdi:wifi-off", "var(--halcyon-chart-red, #ff7a90)"]
      : st === "error" ? [say("adaptive.vacuum_needs_help"), a.status || say("adaptive.vacuum_check"), "mdi:alert-circle-outline", "var(--halcyon-chart-red, #ff7a90)"]
      : st === "cleaning" ? [room && room !== "None" ? say("adaptive.cleaning_the", { room: room.toLowerCase() }) : say("vacuum.cleaning"), Number.isFinite(area) && area > 0 ? say("adaptive.m2_so_far", { n: Math.round(area) }) : say("adaptive.just_started"), "mdi:robot-vacuum", "var(--halcyon-chart-blue, #8e9dff)"]
      : worn.length ? [(worn[0].v <= 1 ? say("adaptive.needs_attention", { name: pn(worn[0]) }) : say("adaptive.needs_replacing", { name: pn(worn[0]) })), worn.map((p) => `${pn(p)} ${Math.round(p.v)}%`).join(" · "), "mdi:wrench-outline", "var(--halcyon-chart-orange, #ffb36b)"]
      : [say("adaptive.ready_to_clean"), parts.length ? say("adaptive.parts_good") : "", "mdi:check-circle-outline", "var(--halcyon-chart-green, #7ee2a8)"];
    const busy = ["cleaning", "paused", "returning"].includes(st);
    const btn = (icon, text, svc, cls = "", dis = false) => `<button class="${cls}" ${this._svc(svc)} ${dis ? "disabled" : ""}><ha-icon icon="${icon}"></ha-icon>${text}</button>`;
    return {
      head: this._head("mdi:robot-vacuum", st === "cleaning" || st === "returning", sub, ""),
      hint: this._hint(tip),
      actions: `<div class="acts ${busy ? "four" : ""}" ${off ? 'aria-disabled="true"' : ""}>${st === "cleaning" ? btn("mdi:pause", say("pause"), "vacuum.pause", "pri") : btn("mdi:play", st === "paused" ? say("resume") : say("adaptive.clean_all"), "vacuum.start", "pri")}
        ${busy ? btn("mdi:stop", say("stop"), "vacuum.stop") : ""}${btn("mdi:home-import-outline", say("vacuum.dock"), "vacuum.return_to_base", "", st === "docked")}${btn("mdi:map-marker-radius-outline", say("vacuum.find"), "vacuum.locate")}</div>`,
      tiles: this._tiles(this._userTiles() || [
        { e: batId, cls: Number.isFinite(bat) && bat < 20 ? "warn" : "air", label: say("battery"), value: Number.isFinite(bat) ? Math.round(bat) : null, unit: "%", art: ART.battery(bat), foot: st === "docked" ? (bat >= 100 ? say("adaptive.fully_charged") : say("adaptive.charging")) : off ? say("offline") : STATUS[st] || st },
        area > 0 ? { e: C.area, cls: "time", label: st === "cleaning" ? say("adaptive.cleaned") : say("adaptive.last_clean"), value: Math.round(area), unit: " m²", art: ART.icon("mdi:floor-plan"), foot: dur > 0 ? (st === "cleaning" ? say("adaptive.min_so_far", { n: Math.round(dur) }) : say("adaptive.min", { n: Math.round(dur) })) : "" }
          : { cls: "time", label: say("adaptive.suction"), value: a.fan_speed ? SN(a.fan_speed) : null, unit: "", art: ART.bars(Math.max(1, (a.fan_speed_list || []).indexOf(a.fan_speed) + 1) + ((a.fan_speed_list || []).length <= 4 ? 1 : 0)), foot: say("adaptive.for_the_next_clean") },
        water ? { e: C.water, cls: mop ? "hum" : "idle", label: say("adaptive.mop"), value: mop ? say("on") : say("off"), unit: "", art: ART.icon(mop ? "mdi:water" : "mdi:water-off-outline"), foot: mop ? say("adaptive.water_is", { state: water.state }) : say("adaptive.mop_not_attached") } : null,
        { cls: worn.length ? "warn" : "net", label: say("adaptive.parts"), value: parts.length ? Math.round(Math.min(...parts.map((p) => p.v))) : null, unit: "%", art: ART.bars(parts.length ? Math.max(1, Math.ceil(Math.min(...parts.map((p) => p.v)) / 20)) : 0), foot: worn.length ? say("adaptive.need_care", { n: worn.length }) : say("adaptive.lowest_part") }]),
      suction: this._chips(say("adaptive.suction"), (a.fan_speed_list || []).map((f) => ({ label: SN(f), icon: icn(CTL_SUCTION, f, "mdi:fan"), on: a.fan_speed === f, attrs: this._svc("vacuum.set_fan_speed", { fan_speed: f }) }))),
      // rooms: one tap runs that room's script (or any entity that turns on)
      rooms: (() => { const l = (C.rooms || []).map((x) => (typeof x === "string" ? { script: x } : x)).filter((x) => this._s(x.script || x.entity)); return this._chips(C.rooms_title || say("adaptive.clean_one_room"),
        l.map((x) => { const id = x.script || x.entity; return { label: x.name || this._name(id), icon: x.icon, on: this._s(id).state === "on", done: this._isDone(x), attrs: this._svc(`${id.split(".")[0] === "script" ? "script" : "homeassistant"}.turn_on`, {}, id) }; }), true); })(),
      // pick rooms with helpers, then clean them in one run
      picks: (() => { const l = (C.picks || []).map(item).filter((x) => this._s(x.entity)); if (!l.length) return "";
        const on = l.filter((x) => this._s(x.entity).state === "on"), run = C.picks_run;
        return this._chips(C.picks_title || say("adaptive.rooms_pick"), l.map((x) => ({ label: x.name || this._name(x.entity), icon: x.icon, on: this._s(x.entity).state === "on", done: this._isDone(x), attrs: this._svc("input_boolean.toggle", {}, x.entity) })), true)
          + (run ? `<div class="acts one"><button class="pri" ${on.length ? this._svc("script.turn_on", {}, run) : "disabled"}><ha-icon icon="mdi:play"></ha-icon>${on.length ? say("adaptive.clean_rooms", { n: on.length }) : say("adaptive.pick_rooms_to_clean")}</button></div>` : ""); })(),
      water: water ? this._chips(mop ? say("adaptive.mop_water") : say("adaptive.mop_water_off"), (water.attributes.options || []).map((o) => ({ label: word(o), on: water.state === o,
        icon: { low: "mdi:water-outline", medium: "mdi:water", high: "mdi:water-plus", ultrahigh: "mdi:waves" }[o] || "mdi:water", attrs: this._svc("select.select_option", { option: o }, C.water) }))) : "",
      parts: parts.length ? `<div class="sec"><small>${(parts.some((p) => p.reset && this._s(p.reset)) ? say("adaptive.parts_reset") : say("adaptive.parts"))}</small><div class="rbars slim">${parts.map((p) => `<div class="rb ${p.v < 15 ? "warn" : ""}"><span>${esc(pn(p))}</span>
        <span class="br"><em style="width:${Math.max(2, Math.min(100, p.v))}%;background:${p.v < 15 ? "var(--halcyon-chart-orange, #ffb36b)" : p.v < 40 ? "var(--halcyon-chart-yellow, #f5d76e)" : "var(--halcyon-chart-green, #7ee2a8)"}"></em></span><b>${Math.round(p.v)}%</b>${p.reset && this._s(p.reset) ? `<button class="pr" data-act="partreset" data-e="${esc(p.reset)}" data-name="${esc(pn(p))}" aria-label="${say("adaptive.part_reset", { name: esc(pn(p)) })}"><ha-icon icon="mdi:restore"></ha-icon></button>` : ""}</div>`).join("")}</div></div>` : "",
      more: `<button class="more" data-act="more" data-e="${esc(C.entity)}"><ha-icon icon="mdi:tune-variant"></ha-icon>${say("popup.all_settings")}</button>`,
    };
  }

  // apps: [{ id, name, icon, logo, color }] (id: the remote's activity or the player's source; color: one colour or [light, dark]);
  // apps_style: chips for a row of names; now / now_seek / now_apps / lookup: what an app plays, as on the welcome card; artwork: see _playerPic
  _media_playerBlocks() {
    const rId = this._remote(), mId = this._media(), r = this._s(rId), m = this._s(mId), a = m?.attributes || {};
    const on = this._isOnState(m) || r?.state === "on", keys = keyMap(this, rId, mId, this._c.commands);
    const appName = r?.attributes.current_activity || a.app_name || a.source || "";
    const raw = this._c.apps?.length ? this._c.apps : (r?.attributes.activity_list || a.source_list || []).slice(0, 8);
    const APPS = raw.map((x) => (typeof x === "string" ? { id: x, name: x } : { ...x, id: x.id ?? x.name, name: x.name ?? x.id })).filter((x) => x.id != null);
    const appOf = (id, name) => APPS.find((x) => (id != null && x.id === id) || (name && (x.name === name || x.id === name))) || (id != null ? (this._c.now_apps || []).find((x) => x.id === id) : null);
    const cur = (on && appOf(a.app_id, appName)) || {};
    const DEF = ["var(--halcyon-tv-1, var(--halcyon-accent, #8e9dff))", "var(--halcyon-tv-2, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 62%, #2a1fc0))"];
    const col = (x) => (x?.color ? (Array.isArray(x.color) ? x.color : [x.color, x.color]) : TV_BRAND[x?.icon] || DEF);
    const logo = (x, big) => (x?.logo ? `<span class="lg ${big ? "big" : ""} img"><img alt="" src="${esc(x.logo)}"></span>` : x?.icon === "mdi:youtube" ? `<span class="lg ${big ? "big" : ""}">${TV_YT}</span>` : "");
    const k = (key, icon, lbl, cls = "") => keys[key] ? `<button class="tk ${cls}" data-act="key" data-k="${key}" aria-label="${lbl}" title="${lbl}" ${on ? "" : "disabled"}><ha-icon icon="${icon}"></ha-icon></button>` : "";
    const tc = (icon, lbl, attrs, cls = "") => `<button class="tc ${cls}" ${attrs} aria-label="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
    const vol = Number.isFinite(num(a.volume_level)) ? Math.round(num(a.volume_level) * 100) : null, f = a.supported_features || 0;
    const pwr = rId ? this._svc("remote.toggle", {}, rId) : mId ? this._svc("media_player.toggle", {}, mId) : "";
    // what is on: the title an app plays (now), else the player's own
    const n = on && this._c.now ? this._nowItem() : null, playing = on && m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
    const mpos = num(a.media_position, 0) + (m?.state === "playing" && a.media_position_updated_at ? (Date.now() - new Date(a.media_position_updated_at)) / 1000 : 0);
    const it = n ? { app: { ...(appOf(n.pkg) || {}), ...(n.app?.name ? n.app : {}) }, title: n.title, sub: n.sub, paused: n.state !== "playing", pic: "", pos: n.pos, dur: n.dur, now: true }
      : playing ? { app: cur, title: a.media_title, sub: a.media_season && a.media_episode ? `S${a.media_season}:E${a.media_episode}${a.media_series_title ? "" : ""}` : a.media_artist || a.media_series_title || "",
        paused: m.state !== "playing", pic: this._playerPic(m, a.entity_picture) || "", pos: mpos, dur: num(a.media_duration, 0), now: false } : null;
    let now;
    if (!on) now = `<button class="tvh off" ${pwr}><span class="tvh-ic"><ha-icon icon="mdi:power"></ha-icon></span><div class="tvh-t"><small>${say("adaptive.standby")}</small><b>${say("adaptive.the_tv_is_off")}</b><span>${say("adaptive.tap_to_turn_it_on")}</span></div></button>`;
    else if (it) {
      const hc = it.app.icon || it.app.color ? col(it.app) : TV_BRAND["mdi:cast"], seek10 = it.now ? this._nowSeek() && it.dur : f & 2;
      const jump = (sec) => (it.now ? `data-act="nvjump" data-sec="${sec}"` : f & 2 ? `data-act="seek" data-sec="${sec}"` : `data-act="key" data-k="${sec < 0 ? "rewind" : "fast_forward"}"`);
      const pp = it.now || !(f & 1 || f & 16384) ? `data-act="key" data-k="play_pause"` : this._svc("media_player.media_play_pause", {}, mId);
      now = `<div class="tvh now ${it.pic ? "pic" : ""}" style="--c1:${esc(hc[0])};--c2:${esc(hc[1])}">${it.pic ? `<div class="tvh-bg" style="background-image:url('${cssUrl(it.pic)}')"></div>` : ""}
        <div class="tvh-row">${it.pic ? `<img alt="" src="${esc(it.pic)}">` : logo(it.app, true) || `<span class="tvh-ic"><ha-icon icon="${esc(it.app.icon || "mdi:television-play")}"></ha-icon></span>`}
          <div class="tvh-t"><small>${esc(it.app.name || say("playing"))}${it.paused ? ` · ${say("adaptive.paused_small")}` : ""}</small><b class="two">${esc(it.title)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ""}</div></div>
        ${it.dur > 0 ? `<div class="tvh-prog" data-p0="${it.pos.toFixed(1)}" data-t0="${Date.now()}" data-dur="${it.dur}" ${it.paused ? "" : "data-run"}><i style="width:${Math.min(100, (it.pos / it.dur) * 100).toFixed(2)}%"></i></div>
          <div class="tvh-times"><span>${tvClock(it.pos)}</span><span>-${tvClock(it.dur - it.pos)}</span></div>` : ""}
        <div class="tvh-ctl">${!it.now && f & 16 ? tc("mdi:skip-previous", say("previous"), this._svc("media_player.media_previous_track", {}, mId), "sm") : ""}
          ${tc(seek10 ? "mdi:rewind-10" : "mdi:rewind", say("back"), jump(-10))}${tc(it.paused ? "mdi:play" : "mdi:pause", it.paused ? say("play") : say("pause"), pp, "big")}${tc(seek10 ? "mdi:fast-forward-10" : "mdi:fast-forward", say("adaptive.forward"), jump(10))}
          ${!it.now && f & 32 ? tc("mdi:skip-next", say("next"), this._svc("media_player.media_next_track", {}, mId), "sm") : ""}</div></div>`;
    } else {
      const hc = cur.icon || cur.color ? col(cur) : DEF, icon = cur.icon || (this._c.app_icons || {})[appName] || "mdi:television";
      now = `<div class="tvh" style="--c1:${esc(hc[0])};--c2:${esc(hc[1])}">${logo(cur, true) || `<span class="tvh-ic"><ha-icon icon="${esc(icon)}"></ha-icon></span>`}
        <div class="tvh-t"><small>${say("adaptive.now_on_tv")}</small><b>${esc(cur.name || appName || say("adaptive.home_screen"))}</b><span>${vol != null ? say(a.is_volume_muted ? "adaptive.volume_muted" : "adaptive.volume_pct", { p: vol }) : ""}</span></div></div>`;
    }
    const isCur = (x) => on && ((a.app_id != null && x.id === a.app_id) || (appName && (x.name === appName || x.id === appName)));
    const apps = !APPS.length ? "" : this._c.apps_style === "chips"
      ? `<div class="chips apps">${APPS.map((x) => `<button data-act="app" data-app="${esc(x.id)}" class="${isCur(x) ? "cur" : ""}" ${on ? "" : "disabled"}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.name)}</button>`).join("")}</div>`
      : `<div class="tva">${APPS.map((x) => { const cc = col(x); return `<button style="--c1:${esc(cc[0])};--c2:${esc(cc[1])}" class="${isCur(x) ? "cur" : ""}" data-act="app" data-app="${esc(x.id)}" ${on ? "" : "disabled"}>
          ${logo(x) || `<ha-icon icon="${esc(x.icon || "mdi:application-outline")}"></ha-icon>`}<b>${esc(x.name)}</b>${isCur(x) ? `<em>${say("open")}</em>` : ""}</button>`; }).join("")}
          <button class="more" data-act="more" data-e="${esc(mId || rId)}"><ha-icon icon="mdi:dots-horizontal"></ha-icon><b>${say("more")}</b></button></div>`;
    // the remote as arrows or as a touchpad (swipe to move, tap for OK), remembered on this device; a keyboard that types
    // into the TV's search box, with an Android TV Remote (its own or keyboard: remote.x)
    const kb = keys.up ? this._kbRemote(rId, mId) : null, padOk = keys.up && this._c.touchpad !== false, pad = padOk && tvPad() === "touch";
    // an Android or Google TV without the Android TV Remote integration: the keyboard button says what typing needs
    const tvPlat = this._h.entities?.[rId]?.platform || this._h.entities?.[mId]?.platform || "";
    const kbNeed = !kb && keys.up && this._c.keyboard !== false && ["braviatv", "androidtv", "philips_js", "cast"].includes(tvPlat);
    const tvBar = padOk || kb || kbNeed ? `<div class="tvm">${padOk ? `<div class="seg" role="group" aria-label="${say("adaptive.remote_style")}">
        <button class="${pad ? "" : "on"}" data-act="tvpad" data-m="keys" aria-pressed="${!pad}"><ha-icon icon="mdi:gamepad-round-outline"></ha-icon>${say("adaptive.arrows")}</button>
        <button class="${pad ? "on" : ""}" data-act="tvpad" data-m="touch" aria-pressed="${pad}"><ha-icon icon="mdi:gesture-tap"></ha-icon>${say("adaptive.touchpad")}</button></div>` : "<span></span>"}
      ${kb || kbNeed ? `<button class="kbb ${this._kbOpen ? "on" : ""} ${kb ? "" : "need"}" data-act="tvkb" aria-label="${say("adaptive.keyboard")}" aria-pressed="${!!this._kbOpen}" title="${say("adaptive.type_on_the_tv")}" ${on || !kb ? "" : "disabled"}><ha-icon icon="mdi:keyboard-outline"></ha-icon></button>` : ""}</div>` : "";
    const kbRow = kbNeed && this._kbOpen ? `<div class="tvk-need"><ha-icon icon="mdi:information-outline"></ha-icon><div><b>${say("adaptive.tv_typing_step")}</b>
        <span>${say("adaptive.tv_typing_help", { option: `<i>${say("adaptive.enable_ime")}</i>` })}</span>
        ${this._h.user?.is_admin ? `<button data-act="tvkset"><ha-icon icon="mdi:plus"></ha-icon>${say("adaptive.add_android_tv_remote")}</button>` : ""}</div></div>`
      : kb && this._kbOpen && on ? `<div class="tvk"><label><input class="tvk-in" type="text" enterkeyhint="send" placeholder="${say("adaptive.type_here")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${say("adaptive.tv_text")}"></label>
        <button class="tk" data-act="tvkdel" aria-label="${say("adaptive.delete_a_letter")}" title="${say("adaptive.delete_a_letter")}"><ha-icon icon="mdi:backspace-outline"></ha-icon></button>
        <button class="tk" data-act="tvkenter" aria-label="${say("adaptive.enter")}" title="${say("adaptive.enter_search")}"><ha-icon icon="mdi:keyboard-return"></ha-icon></button>
        <button class="tk go" data-act="tvksend" aria-label="${say("adaptive.send")}" title="${say("adaptive.send")}"><ha-icon icon="mdi:send"></ha-icon></button></div>
      <small class="tvk-h">${say("adaptive.tv_typing_hint")}</small>` : "";
    return {
      head: this._head("mdi:television", on, "", pwr),
      now, apps,
      // speakers: the ones to offer, or false for none
      speakers: this._c.speakers === false ? "" : this._joinBlock(mId, this._c.speakers),
      remote: rId || keys.up ? `<div class="tvr ${on ? "" : "off"}">${tvBar}${pad ? `<div class="tpad ${on ? "" : "off"}" role="application" tabindex="${on ? 0 : -1}" aria-label="${say("adaptive.touchpad_help")}"><span class="tph"><ha-icon icon="mdi:gesture-swipe"></ha-icon>${say("adaptive.touchpad_hint")}</span>${[["up", "u"], ["down", "d"], ["left", "l"], ["right", "r"]].map(([d, c]) => `<ha-icon class="tpa ${c}" data-d="${d}" icon="mdi:chevron-${d}"></ha-icon>`).join("")}<i class="tpd"></i></div>`
          : `<div class="dpad">${k("up", "mdi:chevron-up", say("up"), "u")}${k("left", "mdi:chevron-left", say("left"), "l")}
          <button class="ok" data-act="key" data-k="ok" aria-label="${say("ok")}" ${on ? "" : "disabled"}>${say("ok")}</button>${k("right", "mdi:chevron-right", say("right"), "r")}${k("down", "mdi:chevron-down", say("down"), "d")}</div>`}${kbRow}
          <div class="keys">${k("back", "mdi:arrow-u-left-top", say("back"))}${k("home", "mdi:home-outline", say("home_key"))}${k("play_pause", "mdi:play-pause", say("adaptive.play_or_pause"))}${k("mute", a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-high", say("mute"), a.is_volume_muted ? "muted" : "")}</div>
          <div class="vol">${k("vol_down", "mdi:minus", say("volume_down"))}<div class="bar ${vol == null || !on ? "off" : ""}" style="--p:${vol ?? 0}%"><i></i><span><ha-icon icon="${a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-medium"}"></ha-icon>${vol == null || !on ? say("volume") : `${vol}%`}</span></div>${k("vol_up", "mdi:plus", say("volume_up"))}</div></div>` : "",
    };
  }
}
AdaptiveCard.prototype._remoteBlocks = AdaptiveCard.prototype._media_playerBlocks;
for (const k of ["_nowItem", "_nowPos", "_nowSeek", "_nowCall", "_nowLen"]) AdaptiveCard.prototype[k] = WelcomeCard.prototype[k];
for (const k of ["_favs", "_favTiles", "_img", "_on", "_play"]) AdaptiveCard.prototype[k] = FavoritesCard.prototype[k];
AdaptiveCard.options.push("favorites", "favorites_title");
AdaptiveCard.css = `${MOVE_BTN_CSS}
  ${JOIN_CSS}
  ${FAV_CSS}
  .intro { display:flex; flex-direction:column; gap:14px; padding:18px; }
  .intro-h { display:flex; align-items:center; gap:12px; } .intro-h small { display:block; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .intro-h b { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .intro-ic { flex:none; width:46px; height:46px; border-radius:calc(14px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:26px;
    color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color))); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
  .intro p { margin:0; font-size:13.5px; line-height:1.45; color:var(--halcyon-text-2, var(--secondary-text-color)); }
  .intro-k { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
  .intro-k span { display:flex; flex-direction:column; align-items:center; gap:6px; padding:12px 4px; border-radius:calc(14px * var(--halcyon-round, 1)); font-size:12px; --mdc-icon-size:22px;
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  /* a device's energy: today, its share, and a curve of its use */
  .edh { display:flex; flex-direction:column; gap:12px; padding:16px; margin:4px 0 10px; border-radius:calc(22px * var(--halcyon-round, 1)); background:linear-gradient(160deg, color-mix(in srgb, var(--c) 18%, var(--halcyon-surface-2, rgba(127,127,127,.14))), var(--halcyon-surface-2, rgba(127,127,127,.14)) 70%); }
  .edh-top { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
  .edh-t { display:flex; flex-direction:column; gap:2px; } .edh-t small { font-size:13px; color:var(--halcyon-muted); }
  .edh-t b { font-size:44px; font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.05; font-variant-numeric:tabular-nums; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); } .edh-t b i { font-style:normal; font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:4px; opacity:.8; }
  .edh-t span { font-size:13px; color:color-mix(in srgb, var(--c) 70%, currentColor); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .co2h .edh-t span { color:inherit; }
  .edh-l { display:flex; flex-direction:column; align-items:flex-end; padding:8px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:rgba(127,127,127,.12); }
  .edh-l b { display:flex; align-items:center; gap:6px; font-size:18px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .edh-l b i { width:7px; height:7px; border-radius:50%; background:var(--halcyon-muted); } .edh-l.on b i { background:var(--c); }
  .edh-l small { font-size:12px; color:var(--halcyon-muted); }
  .edh-s { display:flex; flex-direction:column; gap:6px; } .edh-s div { height:6px; border-radius:99px; background:rgba(127,127,127,.18); overflow:hidden; } .edh-s div i { display:block; height:100%; border-radius:inherit; background:var(--c); }
  .edh-s span { font-size:12.5px; color:var(--halcyon-muted); } .edh-s span b { color:var(--primary-text-color, inherit); }
  .edc { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:14px 14px 10px; margin:10px 0; display:flex; flex-direction:column; gap:10px; }
  .edc-top { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
  .edc-s b { display:flex; align-items:baseline; gap:6px; font-size:24px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .edc-s b i { font-style:normal; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); opacity:.8; }
  .edc-s em { font-style:normal; font-size:12px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:2px 7px; border-radius:99px; align-self:center; } .edc-s em.up { color:var(--halcyon-chart-orange, #ffb36b); background:color-mix(in srgb, var(--halcyon-chart-orange, #ffb36b) 14%, transparent); } .edc-s em.down { color:var(--halcyon-chart-green, #7ee2a8); background:color-mix(in srgb, var(--halcyon-chart-green, #7ee2a8) 14%, transparent); }
  .edc-s span { display:block; font-size:12.5px; color:var(--halcyon-muted); margin-top:2px; }
  .edc-seg { display:flex; gap:2px; padding:3px; border-radius:calc(12px * var(--halcyon-round, 1)); background:rgba(127,127,127,.12); } .edc-seg button { white-space:nowrap; padding:5px 10px; border-radius:calc(9px * var(--halcyon-round, 1)); font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted); }
  .edc-seg button.on { background:rgba(127,127,127,.22); color:inherit; }
  .edc-p { display:grid; grid-template-columns:34px 1fr; gap:6px; height:140px; }
  .edc-y { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted); text-align:right; padding-bottom:8px; white-space:nowrap; } .edc-y small { font-size:10px; }
  .edc-g { position:relative; background:repeating-linear-gradient(to bottom, rgba(127,127,127,.12) 0 1px, transparent 1px 50%); }
  .edc-g svg { position:absolute; left:0; right:0; top:0; bottom:8px; width:100%; height:calc(100% - 8px); overflow:visible; }
  .edc-g svg .l { fill:none; stroke:var(--c); stroke-width:2.5; vector-effect:non-scaling-stroke; stroke-linejoin:round; }
  .edc-c { position:absolute; inset:0; display:grid; grid-template-columns:repeat(var(--n), minmax(0,1fr)); }
  .edc-c .b { position:relative; height:100%; } .edc-c .b i { position:absolute; left:50%; width:9px; height:9px; margin:0 0 -4.5px -4.5px; border-radius:50%; background:var(--c); border:2px solid #fff; display:none; }
  .edc-c .b.now i, .edc-c .b:hover i { display:block; } .edc-c .b u { position:absolute; left:1px; right:1px; bottom:0; height:3px; border-radius:2px; text-decoration:none; } .edc-c .b u.cheap { background:var(--halcyon-chart-green, #7ee2a8); opacity:.8; }
  .edc-c .b::after { content:attr(data-tip); position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%); white-space:nowrap; padding:5px 9px; border-radius:10px; background:#0f1218; color:#fff; font-size:12px; display:none; pointer-events:none; z-index:2; }
  .edc-c .b:hover::after { display:block; } .edc-c .b:nth-child(-n+5):hover::after { left:0; transform:none; } .edc-c .b:nth-last-child(-n+5):hover::after { left:auto; right:0; transform:none; }
  .edc-x { display:grid; grid-template-columns:repeat(var(--n), minmax(0,1fr)); margin-left:40px; } .edc-x span { display:flex; justify-content:center; font-size:11px; color:var(--halcyon-muted); white-space:nowrap; overflow:visible; }
  .edc-x[style*="30"] span:last-child { justify-content:flex-end; } /* a date under a narrow column stays inside the box */
  .edc-lg { display:flex; gap:14px; font-size:12px; color:var(--halcyon-muted); } .edc-lg span { display:flex; align-items:center; gap:6px; } .edc-lg i { width:12px; height:4px; border-radius:2px; } .edc-lg i.ch { background:var(--halcyon-chart-green, #7ee2a8); }
  .edc-w { height:140px; display:grid; place-items:center; color:var(--halcyon-muted); font-size:13px; }
  /* a room's temperature: the reading on a comfort scale, and the last 24 hours */
  .ins { display:flex; flex-direction:column; gap:14px; padding:16px; margin:4px 0 10px; border-radius:calc(22px * var(--halcyon-round, 1)); background:linear-gradient(160deg, color-mix(in srgb, var(--c) 16%, var(--halcyon-surface-2, rgba(127,127,127,.14))), var(--halcyon-surface-2, rgba(127,127,127,.14)) 70%); }
  .ins-now { display:flex; align-items:baseline; gap:12px; } .ins-now b { font-size:52px; font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.04em; line-height:1; color:var(--c); font-variant-numeric:tabular-nums; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); }
  .ins-now b i { font-style:normal; font-size:20px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:2px; opacity:.8; } .ins-now span { font-size:17px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); }
  .ins-bar { position:relative; height:10px; border-radius:calc(999px * var(--halcyon-round, 1)); background:linear-gradient(90deg, var(--halcyon-chart-cyan, #6fd3ff) 0%, var(--halcyon-chart-cyan, #8ec9ff) 22%, var(--halcyon-chart-green, #7ee2a8) 33%, var(--halcyon-chart-green, #7ee2a8) 56%, var(--halcyon-chart-yellow, #f5d76e) 67%, var(--halcyon-chart-orange, #ffb36b) 78%, var(--halcyon-chart-red, #ff7a90) 100%); }
  .ins-bar::before { content:""; position:absolute; inset:0; border-radius:inherit; background:rgba(13,16,22,.45); }
  .ins-bar .rng { position:absolute; top:0; bottom:0; border-radius:inherit; background:rgba(255,255,255,.35); }
  .ins-bar .now { position:absolute; top:50%; width:18px; height:18px; border-radius:50%; background:var(--c); border:3px solid #fff; transform:translate(-50%,-50%); box-shadow:0 2px 8px rgba(0,0,0,.4); }
  .ins-bar .want { position:absolute; top:-5px; bottom:-5px; width:2px; border-radius:2px; background:#fff; opacity:.75; transform:translateX(-50%); }
  .ins-ticks { display:flex; justify-content:space-between; font-size:11.5px; color:var(--halcyon-muted); margin-top:-6px; } .ins-ticks .ok { color:var(--halcyon-chart-green, #7ee2a8); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .inc { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:14px 14px 10px; margin:10px 0; display:flex; flex-direction:column; gap:10px; }
  .inc-h { display:flex; align-items:center; justify-content:space-between; } .inc-h b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .inc-h span { display:flex; align-items:center; gap:6px; font-size:12px; color:var(--halcyon-muted); } .inc-h i { width:14px; height:4px; border-radius:2px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
  .inc-p { display:grid; grid-template-columns:28px 1fr; gap:6px; height:130px; }
  .inc-y { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted); text-align:right; padding-bottom:8px; }
  .inc-b { display:grid; grid-template-columns:repeat(24, minmax(0,1fr)); gap:3px; align-items:end; background:repeating-linear-gradient(to bottom, rgba(127,127,127,.12) 0 1px, transparent 1px 50%); }
  .inc-b .b { position:relative; height:100%; display:flex; flex-direction:column; justify-content:flex-end; gap:3px; }
  .inc-b .b i { display:block; width:100%; border-radius:calc(5px * var(--halcyon-round, 1)) calc(5px * var(--halcyon-round, 1)) 2px 2px; opacity:.8; }
  .inc-b .b.now i, .inc-b .b:hover i { opacity:1; }
  .inc-b .b u { display:block; height:4px; border-radius:2px; background:rgba(127,127,127,.14); text-decoration:none; } .inc-b .b u.on { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
  .inc-b .b::after { content:attr(data-tip); position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%); white-space:nowrap; padding:5px 9px; border-radius:10px; background:#0f1218; color:#fff; font-size:12px; display:none; pointer-events:none; z-index:2; }
  .inc-b .b:hover::after { display:block; } .inc-b .b:nth-child(-n+5):hover::after { left:0; transform:none; } .inc-b .b:nth-last-child(-n+5):hover::after { left:auto; right:0; transform:none; }
  .inc-x { display:grid; grid-template-columns:repeat(24, minmax(0,1fr)); gap:3px; margin-left:34px; } .inc-x span { font-size:11px; color:var(--halcyon-muted); white-space:nowrap; }
  .inc-w { height:130px; display:grid; place-items:center; color:var(--halcyon-muted); font-size:13px; }
  /* the Adaptive card: your picture with readings pinned on it */
  .pic { position:relative; container-type:inline-size; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
  .pic img { display:block; width:100%; height:auto; } .pic-wait { aspect-ratio:16 / 9; } .pic.hx-nopic { min-height:var(--ph, 160px); }
  .pic img { object-position:var(--pf, 50% 50%); } .pic.cv img { object-fit:cover; } .pic.ph img { height:var(--ph); } .pic.dim img { filter:brightness(calc(1 - var(--pd) / 100)); }
  .pic.fb::after, .pic.ft::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(var(--fd), transparent 35%, var(--halcyon-surface, var(--card-background-color, #000)) 100%); }
  .pic.fb { --fd:180deg; } .pic.ft { --fd:0deg; } .pic .pin { z-index:1; }
  .pic.s-banner { border-radius:0; margin-inline:calc(var(--pp) * -1); } .pic.s-banner:first-child { margin-top:calc(var(--pp) * -1); } .pic.s-banner img { aspect-ratio:21 / 9; }
  .pic.s-framed { box-shadow:0 10px 30px rgba(0,0,0,.22); } .pic.s-framed img { aspect-ratio:16 / 9; }
  .pic.s-arch, .pic.s-round { width:62%; margin-inline:auto; } .pic.s-arch { border-radius:999px 999px calc(8px * var(--halcyon-round, 1)) calc(8px * var(--halcyon-round, 1)); } .pic.s-arch img { aspect-ratio:3 / 4; }
  .pic.s-round { border-radius:50%; } .pic.s-round img { aspect-ratio:1 / 1; }
  .ctl.pbg { position:relative; min-height:var(--ph, 480px); } .ctl.pbg > .pic { position:absolute; inset:0; z-index:0; border-radius:0; background:none; } .ctl.pbg > .pic img { width:100%; height:100%; aspect-ratio:auto; }
  .ctl.pbg > :not(.pic) { position:relative; z-index:1; } .ctl.pbg > .sec { margin-top:auto; }
  .pin { position:absolute; transform:translate(calc(var(--px, 50) * -1%), calc(var(--py, 50) * -1%)); display:inline-flex; align-items:center; gap:.4em; max-width:60%; padding:.3em .7em; border-radius:99px; white-space:nowrap;
    background:rgba(15,18,24,.66); color:#fff; font-size:clamp(10px, 3.4cqi, 13px); line-height:1.2; box-shadow:0 1px 6px rgba(0,0,0,.25); --mdc-icon-size:1.25em; }
  .pin small { font-size:.92em; opacity:.85; overflow:hidden; text-overflow:ellipsis; } .pin b { font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .pin b i { font-style:normal; font-weight:500; opacity:.8; } .pin.icon { padding:.45em; } .pin.icon ha-state-icon, .pin.icon ha-icon { --mdc-icon-size:1.4em; }
  /* the Adaptive card: More folded under one line, and a ventilation unit's air flow */
  .fold { display:flex; align-items:center; gap:8px; width:100%; padding:4px 2px; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted); }
  .fold small { min-width:20px; padding:1px 7px; box-sizing:border-box; border-radius:99px; background:rgba(127,127,127,.16); font-size:11.5px; text-align:center; } .fold ha-icon { margin-left:auto; --mdc-icon-size:18px; }
  .mo .lks { margin-top:8px; } .mo .lk { padding:8px 10px; } .mo .lk .ic { width:32px; height:32px; --mdc-icon-size:18px; }
  .ventw { container-type:inline-size; }
  .vent { display:grid; grid-template-columns:minmax(0,1fr) 16px minmax(84px,.9fr) 16px minmax(0,1fr); grid-template-rows:auto auto; gap:8px 4px; align-items:center; }
  .vent .vp { display:flex; flex-direction:column; gap:2px; min-width:0; padding:10px 12px; text-align:left; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 20%, var(--halcyon-surface-2, rgba(127,127,127,.14))); }
  .vent .vp small { font-size:12px; color:var(--halcyon-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .vent .vp b { font-size:20px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } .vent .vp b i { font-style:normal; font-size:13px; opacity:.8; margin-left:1px; }
  .vent .vp.none { visibility:hidden; } .vent .cold { --c:var(--halcyon-chart-cyan, #6fb6ff); } .vent .warm { --c:var(--halcyon-chart-orange, #ffb36b); }
  .vent .ar { display:grid; place-items:center; color:var(--halcyon-muted); --mdc-icon-size:16px; }
  .vent .vu { grid-column:3; grid-row:1 / 3; align-self:stretch; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; padding:10px; text-align:center;
    border-radius:calc(18px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, var(--halcyon-surface-2, rgba(127,127,127,.14))); }
  .vent .vu ha-icon { --mdc-icon-size:22px; color:var(--halcyon-accent, var(--primary-color)); } .vent .vu b { font-size:22px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .vent .vu small { font-size:11.5px; line-height:1.25; color:var(--halcyon-muted); max-width:96px; }
  .vent .outdoor { grid-area:1 / 1; } .vent .a1 { grid-area:1 / 2; } .vent .a2 { grid-area:1 / 4; } .vent .supply { grid-area:1 / 5; }
  .vent .exhaust { grid-area:2 / 1; } .vent .a3 { grid-area:2 / 2; } .vent .a4 { grid-area:2 / 4; } .vent .extract { grid-area:2 / 5; }
  @container (max-width:400px) { .vent { grid-template-columns:minmax(0,1fr) 12px minmax(64px,.8fr) 12px minmax(0,1fr); gap:6px 2px; } .vent .vp { padding:8px 9px; } .vent .vp b { font-size:17px; }
    .vent .vu { padding:8px 6px; } .vent .vu b { font-size:19px; } .vent .ar { --mdc-icon-size:13px; } }
  .ctl { --pp:calc(clamp(16px, 1.2cqi + 12px, 20px) * var(--halcyon-pad, 1)); box-sizing:border-box; padding:var(--pp); display:flex; flex-direction:column; gap:calc(18px * var(--halcyon-gap, 1)); }
  button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent; }
  button:disabled { opacity:.4; cursor:default; }
  .hd { display:flex; align-items:center; gap:12px; }
  .ap { width:48px; height:48px; flex:none; border-radius:calc(15px * var(--halcyon-round, 1)); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted); --mdc-icon-size:26px; }
  .ap.on { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); color:var(--halcyon-accent, var(--primary-color)); }
  .tt { flex:1; min-width:0; display:flex; flex-direction:column; }
  .tt small, .tt span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .tt b { font-size:21px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pw, .x { width:42px; height:42px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
  .pw.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .x { background:transparent; color:var(--halcyon-muted); }
  .rbars { display:flex; flex-direction:column; gap:8px; }
  .pf { --pf-s:var(--halcyon-yellow, #e0a800); --pf-b:var(--halcyon-green, #22a36b); --pf-g:var(--halcyon-blue, #2f7be0); }
  .pfg { display:grid; grid-template-columns:repeat(auto-fit, minmax(132px, 1fr)); gap:8px; }
  .pft { display:flex; align-items:center; gap:10px; min-width:0; padding:10px 12px; box-sizing:border-box; text-align:left; color:inherit; border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); }
  button.pft { cursor:pointer; } button.pft:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  .pft .ic { flex:none; width:38px; height:38px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); --mdc-icon-size:20px; background:color-mix(in srgb, currentColor 8%, transparent); }
  .pft.s .ic { background:color-mix(in srgb, var(--pf-s) 22%, transparent); } .pft.b .ic { background:color-mix(in srgb, var(--pf-b) 22%, transparent); } .pft.g .ic { background:color-mix(in srgb, var(--pf-g) 22%, transparent); }
  .pft .tx { min-width:0; display:flex; flex-direction:column; } .pft .tx b { font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; }
  .pft .tx small { font-size:12.5px; line-height:1.25; overflow-wrap:anywhere; }
  .pfb { display:flex; gap:3px; height:10px; margin-top:12px; } .pfb i { min-width:4px; border-radius:5px; }
  .pfb .s, .pfl .s { background:var(--pf-s); } .pfb .b, .pfl .b { background:var(--pf-b); } .pfb .g, .pfl .g { background:var(--pf-g); }
  .pfl { display:flex; flex-wrap:wrap; gap:4px 14px; margin:8px 2px 0; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pfl span { display:inline-flex; align-items:center; gap:6px; } .pfl i { width:8px; height:8px; border-radius:50%; }
  .pfn { margin:0 2px; font-size:13px; }
  .lks { display:flex; flex-direction:column; gap:8px; }
  .grps { display:flex; flex-direction:column; gap:12px; }
  .grp { padding:14px; border-radius:calc(18px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); display:flex; flex-direction:column; gap:10px; }
  .grp.down { box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--halcyon-chart-red, #ff7a90) 50%, transparent); }
  .gh { display:flex; align-items:center; gap:12px; width:100%; text-align:left; }
  .gh .ic { flex:none; width:38px; height:38px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 9%, transparent); --mdc-icon-size:20px; }
  .gh .tx { flex:1; min-width:0; display:flex; flex-direction:column; } .gh b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .gh small { font-size:12.5px; }
  .gh .dot { width:8px; height:8px; border-radius:50%; flex:none; } .gh .dot.ok { background:var(--success-color, #3ec46d); box-shadow:0 0 0 3px color-mix(in srgb, var(--success-color, #3ec46d) 25%, transparent); } .gh .dot.bad { background:var(--halcyon-chart-red, #ff7a90); } .gh .dot.idle { background:color-mix(in srgb, currentColor 30%, transparent); }
  .gh .dot.c { background:var(--gc); box-shadow:0 0 0 3px color-mix(in srgb, var(--gc) 25%, transparent); } .gh .ic.c { color:var(--gc); background:color-mix(in srgb, var(--gc) 16%, transparent); }
  .grp .rb { background:none; padding:4px 2px; }
  .lk { display:flex; align-items:center; gap:12px; width:100%; padding:10px 12px; box-sizing:border-box; text-align:left; border-radius:calc(14px * var(--halcyon-round, 1));
    background:color-mix(in srgb, currentColor 5%, transparent); }
  .lk .ic { flex:none; width:38px; height:38px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:20px; }
  .lk .ic.off { background:color-mix(in srgb, currentColor 8%, transparent); color:inherit; }
  .lk .ic.up { background:color-mix(in srgb, var(--halcyon-chart-orange, #ffb36b) 22%, transparent); color:var(--halcyon-chart-orange, #ffb36b); } .lk .ic.ok { background:color-mix(in srgb, var(--success-color, #3ec46d) 20%, transparent); color:var(--success-color, #3ec46d); }
  .lk .tx { flex:1; min-width:0; display:flex; flex-direction:column; } .lk .tx b { font-size:14.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lk .tx small { font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lk .dot { width:8px; height:8px; border-radius:50%; flex:none; } .lk .dot.ok { background:var(--success-color, #3ec46d); } .lk .dot.bad { background:var(--halcyon-chart-orange, #ffb36b); }
  .lk .chev { flex:none; opacity:.5; --mdc-icon-size:18px; } .lk.none { cursor:default; }
  .rk { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:2px; counter-reset:rk; }
  .rk li { counter-increment:rk; display:grid; grid-template-columns:22px minmax(0, 1.4fr) minmax(40px, 1fr) auto; align-items:center; gap:10px; padding:7px 4px; font-size:13.5px; }
  .rk li::before { content:counter(rk); font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; }
  .rk li > span:first-of-type { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .rk b { font-variant-numeric:tabular-nums; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .rk .br { height:5px; border-radius:3px; background:color-mix(in srgb, currentColor 10%, transparent); overflow:hidden; } .rk .br em { display:block; height:100%; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); border-radius:3px; }
  .rk-none { font-size:13.5px; padding:6px 2px; }
  .rb { display:grid; grid-template-columns:minmax(0, 1fr) minmax(60px, 1.2fr) auto; align-items:center; gap:12px; width:100%; padding:10px 14px; box-sizing:border-box; text-align:left;
    border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); font-size:14.5px; }
  @container style(--halcyon-style: glass) or style(--halcyon-style: mono) or style(--halcyon-style: mission) or style(--halcyon-style: tactile) or style(--halcyon-style: dot) or style(--halcyon-style: monochrome) or style(--halcyon-style: minimal) or style(--halcyon-style: condensed) { .rbars.slim .br em { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)) !important; } .rbars.slim .warn .br em { background:var(--halcyon-chart-orange, #ffb36b) !important; } }
  .rbars.slim { gap:8px; } .rbars.slim .rb { grid-template-columns:92px minmax(0, 1fr) 44px; gap:10px; padding:0; background:none; font-size:13.5px; border-radius:0; }
  .rbars.slim .rb > span:first-child { color:var(--halcyon-muted, var(--secondary-text-color)); } .rbars.slim .rb b { text-align:right; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .rbars.slim .rb:has(.pr) { grid-template-columns:92px minmax(0, 1fr) 44px 34px; } .rb .pr { width:34px; height:34px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
  .rb > span:first-child { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .rb b { font-variant-numeric:tabular-nums; white-space:nowrap; }
  .rb .br { height:6px; border-radius:3px; background:color-mix(in srgb, currentColor 10%, transparent); overflow:hidden; }
  .rb .br em { display:block; height:100%; border-radius:3px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .rb.warn .br em { background:var(--halcyon-chart-orange, #ffb36b); } .rb.warn b { color:var(--halcyon-chart-orange, #ffb36b); }
  ${TIP_CSS}
  div.big { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:2px 4px; } /* the big number row only: icons and logos also carry the class big */
  div.big > div { text-align:center; display:flex; flex-direction:column; }
  div.big b { font-size:60px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; } .big b small { font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:0; color:var(--halcyon-muted); margin-left:2px; }
  div.big span { font-size:13.5px; color:var(--halcyon-muted); margin-top:6px; } .big.dim b { color:var(--halcyon-muted); }
  .tk { width:52px; height:52px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; transition:transform .1s; }
  .big .tk { width:58px; height:58px; --mdc-icon-size:26px; } .tk:active, .chips button:active, .acts button:active { transform:scale(.94); }
  ${BENTO_CSS}
  .sec > small { display:block; font-size:12.5px; color:var(--halcyon-muted); margin:0 0 8px 2px; }
  h3.sh { margin:0 2px; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .stp { display:flex; align-items:center; gap:14px; } .stp b { min-width:64px; text-align:center; font-size:20px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .stp b small { font-size:13px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); margin-left:4px; color:var(--halcyon-muted); }
  .chips { display:flex; flex-wrap:wrap; gap:8px; }
  .chips button { display:inline-flex; align-items:center; gap:7px; min-height:42px; padding:0 15px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-size:14.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
  .chips button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  /* a vacuum's rooms: equal columns, with the corners of the buttons under them */
  .chips.even { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(140px, 100%), 1fr)); }
  .chips.even button { justify-content:center; min-width:0; min-height:48px; padding:6px 10px; line-height:1.2; overflow-wrap:break-word; border-radius:calc(16px * var(--halcyon-round, 1)); }
  .chips.even ha-icon { flex:none; }
  .chips .did { flex:none; color:color-mix(in srgb, var(--halcyon-green, var(--success-color, #2e9e5b)) 70%, var(--halcyon-text, var(--primary-text-color))); } .chips .cur .did { color:inherit; }
  .acts { display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px; } .acts.four { grid-template-columns:1.5fr 1fr 1fr 1fr; } .acts[aria-disabled] { opacity:.4; pointer-events:none; }
  .acts button { display:flex; align-items:center; justify-content:center; gap:8px; height:52px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-size:14.5px; --mdc-icon-size:20px; }
  .ttl { display:flex; align-items:center; justify-content:space-between; gap:12px; } .ttl b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .hd .pill { margin-left:auto; align-self:center; } .ttl .pill, .hd .pill { flex:none; height:32px; padding:0 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .ttl .pill.on, .hd .pill.on { background:color-mix(in srgb, var(--halcyon-green, #3ec46d) 16%, transparent); color:var(--halcyon-green, #3ec46d); }
  .acts.one { grid-template-columns:1fr; }
  /* the ad blocking page */
  .pi-t { display:flex; align-items:center; justify-content:space-between; gap:12px; } .pi-w { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-accent, var(--primary-color)); font-variant-numeric:tabular-nums; }
  .pi-w.bad { color:var(--halcyon-red, #ff7a90); } .pi-note { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pi-none { padding:12px 14px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pc { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(22px * var(--halcyon-round, 1)); padding:18px 18px 14px; display:flex; flex-direction:column; gap:14px; }
  .pc-big { display:flex; align-items:baseline; gap:6px; } .pc-big b { font-size:clamp(38px, 10.5cqi, 44px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums; }
  .pc-big span { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pc-meta { display:flex; align-items:center; gap:10px; height:26px; margin-top:8px; overflow:hidden; white-space:nowrap; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pc-meta b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .pc-meta em { font-style:normal; font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); padding:3px 9px; border-radius:999px; background:color-mix(in srgb, var(--halcyon-chart-orange, #ffb36b) 14%, transparent); color:var(--halcyon-chart-orange, #ffb36b); }
  .pc-chart { display:grid; grid-template-columns:36px 1fr; grid-template-rows:180px 26px; column-gap:8px; }
  .pc-grid { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; text-align:right; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
  .pc-bars, .pc-x { grid-column:2; display:grid; grid-template-columns:repeat(24, minmax(0, 1fr)); gap:clamp(2px, .6vw, 6px); align-items:end; }
  .pcb { height:100%; display:flex; align-items:flex-end; } .pcb i { display:block; width:100%; border-radius:6px 6px 2px 2px;
    background:linear-gradient(to top, var(--halcyon-chart-red, #ff7a90) 0 var(--bl), color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent) var(--bl) 100%); }
  .pcb.now i { background:linear-gradient(to top, var(--halcyon-chart-red, #ff7a90) 0 var(--bl), var(--halcyon-accent, var(--primary-color)) var(--bl) 100%); }
  .pc-x { line-height:16px; } .pc-x span { font-size:11.5px; white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pc-legend { display:flex; gap:16px; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .pc-legend span { display:flex; align-items:center; gap:6px; }
  .pc-legend i { width:9px; height:9px; border-radius:3px; } .pc-legend .d { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); } .pc-legend .b { background:var(--halcyon-chart-red, #ff7a90); }
  .ptwo { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap:18px; } .ptwo section { display:flex; flex-direction:column; gap:10px; min-width:0; }
  .pl { display:flex; flex-direction:column; gap:6px; }
  .pr, .pd, .pk { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(14px * var(--halcyon-round, 1)); font-size:13.5px; align-items:center; }
  .pr { display:grid; grid-template-columns:18px minmax(0, 1fr) 60px 44px; gap:10px; padding:9px 12px; } .pr > i { font-style:normal; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
  .pr > span:first-of-type { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pr > b, .pd > b, .pk > b { text-align:right; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .pr .br, .pd .br { height:6px; border-radius:999px; overflow:hidden; background:color-mix(in srgb, currentColor 7%, transparent); } .pr .br em, .pd .br em { display:block; height:100%; border-radius:inherit; }
  .pd { display:grid; grid-template-columns:10px minmax(0, 1.4fr) minmax(30px, 1fr) 44px; gap:10px; padding:calc(10px * var(--halcyon-pad, 1)) calc(14px * var(--halcyon-pad, 1)); border-radius:calc(16px * var(--halcyon-round, 1)); }
  .pd .dot { width:10px; height:10px; border-radius:50%; } .pd .n { display:flex; flex-direction:column; min-width:0; }
  .pd .n b { font-size:14px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .pd .n small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pd > b { font-size:14px; }
  .pstack { display:flex; gap:3px; height:14px; border-radius:999px; overflow:hidden; } .pstack i { min-width:3px; }
  .pk { display:flex; gap:10px; padding:9px 14px; } .pk > i { width:10px; height:10px; border-radius:3px; flex:none; } .pk > span { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pw-d { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(16px * var(--halcyon-round, 1)); padding:12px 14px; display:flex; flex-direction:column; gap:8px; }
  .pw-h { display:flex; flex-direction:column; } .pw-h b { font-size:14.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .pw-h small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pw-k { display:flex; flex-wrap:wrap; gap:6px; } .pw-k span { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .pw-k i { font-style:normal; font-size:12.5px; padding:4px 10px; border-radius:999px; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 12%, transparent); color:var(--halcyon-green, #7ee2a8); }
  .pw-k i.new { background:color-mix(in srgb, var(--halcyon-chart-red, #ff7a90) 16%, transparent); color:var(--halcyon-chart-red, #ff7a90); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  @container (max-width: 420px) { .pr { grid-template-columns:18px minmax(0, 1fr) 44px; } .pr .br { display:none; } .pc-chart { grid-template-rows:150px 26px; } } .acts.one .pri:disabled { opacity:1; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
  .more { display:flex; align-items:center; justify-content:center; gap:8px; height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
  .acts .pri { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .pcam { position:relative; display:block; width:100%; aspect-ratio:16/9; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:#000; cursor:pointer; }
  ${CAM_CSS} .pcam:not([data-s="ok"]) img { opacity:0; }
  .pcam img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
  /* TV: what is on, on the app's colours */
  .tvh { position:relative; box-sizing:border-box; display:flex; align-items:center; gap:14px; width:100%; padding:16px; border-radius:calc(22px * var(--halcyon-round, 1)); overflow:hidden; color:#fff; text-align:left; font:inherit;
    background:var(--hx-g, none), var(--c2, #5b4fe0); box-shadow:inset 0 1px 0 rgba(255,255,255,.22); }
  .tvh::before { content:""; position:absolute; inset:0; background:radial-gradient(110% 80% at 85% 0%, rgba(255,255,255,.26), transparent 60%); pointer-events:none; }
  .tvh > * { position:relative; }
  .tvh.off { cursor:pointer; color:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); box-shadow:none; } .tvh.off::before { display:none; } .tvh.off .tvh-ic { background:color-mix(in srgb, currentColor 10%, transparent); }
  .tvh-ic { flex:none; width:54px; height:54px; border-radius:calc(17px * var(--halcyon-round, 1)); display:grid; place-items:center; background:rgba(255,255,255,.22); --mdc-icon-size:30px; }
  .tvh-t { display:flex; flex-direction:column; min-width:0; }
  .tvh-t small { font-size:12.5px; opacity:.85; } .tvh-t b { font-size:21px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tvh-t span { font-size:13px; opacity:.88; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tvh.now { flex-direction:column; align-items:stretch; gap:12px; }
  .tvh-t b.two { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; font-size:19px; line-height:1.2; }
  .tvh-bg { position:absolute !important; inset:-20px; background-size:cover; background-position:center; filter:blur(22px) saturate(1.3); opacity:.55; }
  .tvh-row { display:flex; align-items:center; gap:14px; min-width:0; }
  .tvh-row img { width:64px; height:64px; border-radius:calc(14px * var(--halcyon-round, 1)); object-fit:cover; flex:none; box-shadow:0 6px 18px rgba(0,0,0,.35); }
  .tvh-prog { height:4px; border-radius:calc(4px * var(--halcyon-round, 1)); background:rgba(255,255,255,.25); overflow:hidden; } .tvh-prog i { display:block; height:100%; background:#fff; border-radius:inherit; }
  .tvh-times { display:flex; justify-content:space-between; font-size:11px; opacity:.85; margin-top:-6px; font-variant-numeric:tabular-nums; }
  .tvh-ctl { display:flex; align-items:center; justify-content:center; gap:14px; margin-top:2px; }
  .tc { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; color:#fff; background:rgba(255,255,255,.16); --mdc-icon-size:24px; }
  .tc:active { transform:scale(.9); background:rgba(255,255,255,.3); }
  .tc.sm { width:38px; height:38px; background:transparent; --mdc-icon-size:22px; }
  .tc.big { width:58px; height:58px; background:#fff; color:#15182a; --mdc-icon-size:32px; box-shadow:var(--halcyon-control-shadow, 0 6px 18px rgba(0,0,0,.28)); display:grid; place-items:center; place-content:center; padding:0; gap:0; } /* (not the .big row above) */
  .lg { display:grid; place-items:center; width:34px; height:34px; border-radius:calc(10px * var(--halcyon-round, 1)); background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.18); flex:none; }
  .lg svg { width:24px; } .lg.img { background:#11131a; overflow:hidden; } .lg.img img { width:100%; height:100%; object-fit:cover; }
  .lg.big { width:54px; height:54px; border-radius:calc(17px * var(--halcyon-round, 1)); } .lg.big svg { width:36px; }
  /* TV: the apps as coloured tiles */
  .tva { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
  .tva button { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:12px; border-radius:calc(18px * var(--halcyon-round, 1)); color:#fff; text-align:left; font:inherit; overflow:hidden;
    background:var(--hx-g, none), var(--c2); box-shadow:inset 0 1px 0 rgba(255,255,255,.22); --mdc-icon-size:24px; }
  .tva button:active { transform:scale(.96); }
  .tva button b { font-size:14px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
  .tva button em { position:absolute; top:10px; right:10px; font-style:normal; font-size:10.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:2px 7px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:rgba(255,255,255,.28); }
  .tva button.cur { box-shadow:inset 0 0 0 2px rgba(255,255,255,.75); }
  .tva .more { height:auto; flex-direction:column; align-items:flex-start; justify-content:flex-start; font-size:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; box-shadow:none; } .tva .more ha-icon { color:var(--halcyon-muted, var(--secondary-text-color)); }
  .more[data-act="more"], .tva .more { display:var(--halcyon-simple, flex); } /* simple mode: no link to settings */
  .tva button:disabled { opacity:.4; pointer-events:none; filter:saturate(.6); }
  .apps button { min-height:40px; } .apps ha-icon { --mdc-icon-size:18px; }
  /* TV: the remote in a panel of its own, the OK key lit */
  .tvr { display:flex; flex-direction:column; align-items:center; gap:16px; padding:18px 16px 16px; border-radius:calc(24px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .tvr.off { opacity:.55; }
  .tk:active { transform:scale(.9); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 22%, transparent); }
  .dpad { --dp:196px; position:relative; width:var(--dp); height:var(--dp); flex:none; border-radius:var(--halcyon-circle, 50%);
    background:radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--halcyon-hi, #fff) 12%, var(--halcyon-surface-2, #262b3a)), color-mix(in srgb, var(--halcyon-surface, #151927) 80%, transparent) 75%);
    box-shadow:inset 0 1px 0 color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent), 0 10px 30px color-mix(in srgb, var(--halcyon-lo, #000) 25%, transparent); }
  .dpad .tk { position:absolute; width:56px; height:56px; background:transparent; color:color-mix(in srgb, currentColor 75%, transparent); --mdc-icon-size:30px; }
  .dpad .u { top:6px; left:calc(50% - 28px); } .dpad .d { bottom:6px; left:calc(50% - 28px); } .dpad .l { left:6px; top:calc(50% - 28px); } .dpad .r { right:6px; top:calc(50% - 28px); }
  .dpad .ok { position:absolute; inset:27.6%; margin:0; padding:0; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-size:15px; letter-spacing:.04em;
    background:var(--hx-g, none), var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff));
    color:var(--halcyon-ok-ink, #0f1222); box-shadow:var(--halcyon-control-shadow, 0 6px 20px color-mix(in srgb, var(--halcyon-accent, #6d6af0) 45%, transparent)); }
  .dpad .ok:active { transform:scale(.94); filter:brightness(1.12); }
  @media (max-width:640px) { .dpad { --dp:210px; } } /* the bottom sheet on a phone: a bigger pad for a thumb */
  /* TV: arrows or touchpad, and the keyboard. Drawn from the theme's own parts: the switch is its tab bar, the pad is the
     D-pad's well, the lit parts take the OK key's colour, and the small buttons are the remote's keys */
  .tvm { width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; }
  .tvm .seg { display:flex; gap:4px; padding:4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1));
    box-shadow:var(--halcyon-well-shadow, none); }
  .tvm .seg button { display:flex; align-items:center; gap:6px; min-height:34px; padding:6px 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
    font-family:var(--halcyon-label-font, inherit); font-size:13.5px; text-transform:var(--halcyon-label-case, none); letter-spacing:var(--halcyon-label-spacing, normal);
    color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:17px; }
  .tvm .seg button.on { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-on, var(--primary-color, #8e9dff))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, var(--halcyon-ink, #fff)));
    box-shadow:var(--halcyon-nav-on-shadow, none); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .tvm .kbb { width:42px; height:42px; flex:none; display:grid; place-items:center; padding:0; border-radius:var(--halcyon-circle, 50%); --mdc-icon-size:21px;
    background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
  .tvm .kbb.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color, #8e9dff)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:var(--halcyon-on-shadow, none); }
  .tpad { position:relative; width:100%; max-width:340px; height:var(--tp-h, 212px); flex:none; overflow:hidden; display:grid; place-items:center; touch-action:none; user-select:none; -webkit-user-select:none;
    border-radius:calc(28px * var(--halcyon-round, 1));
    background:radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--halcyon-hi, #fff) 12%, var(--halcyon-surface-2, #262b3a)), color-mix(in srgb, var(--halcyon-surface, #151927) 80%, transparent) 75%);
    box-shadow:var(--halcyon-well-shadow, inset 0 1px 0 color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent), 0 10px 30px color-mix(in srgb, var(--halcyon-lo, #000) 25%, transparent)); }
  .tpad.off { pointer-events:none; } .tpad:focus { outline:none; } .tpad:focus-visible { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color, #8e9dff)); }
  .tph { display:flex; align-items:center; gap:8px; font-family:var(--halcyon-label-font, inherit); font-size:13px; text-transform:var(--halcyon-label-case, none); letter-spacing:var(--halcyon-label-spacing, normal);
    color:var(--halcyon-muted, var(--secondary-text-color)); pointer-events:none; --mdc-icon-size:20px; transition:opacity .15s; }
  .tpa { position:absolute; --mdc-icon-size:26px; color:color-mix(in srgb, currentColor 28%, transparent); pointer-events:none; transition:color .2s, transform .2s; }
  .tpa.u { top:8px; left:calc(50% - 13px); } .tpa.d { bottom:8px; left:calc(50% - 13px); } .tpa.l { left:10px; top:calc(50% - 13px); } .tpa.r { right:10px; top:calc(50% - 13px); }
  .tpa.hit { color:var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff)); transition:none; }
  .tpa.u.hit { transform:translateY(-3px); } .tpa.d.hit { transform:translateY(3px); } .tpa.l.hit { transform:translateX(-3px); } .tpa.r.hit { transform:translateX(3px); }
  .tpd { position:absolute; left:-30px; top:-30px; width:60px; height:60px; border-radius:var(--halcyon-circle, 50%); pointer-events:none; opacity:0; transition:opacity .15s;
    background:radial-gradient(circle, color-mix(in srgb, var(--halcyon-ok-1, var(--halcyon-accent, #8e9dff)) 60%, transparent), transparent 70%); }
  .tpad.down .tpd { opacity:1; } .tpad.down .tph { opacity:.3; }
  .tpad.hit .tpd { opacity:1; transform-origin:center; background:radial-gradient(circle, var(--halcyon-ok-1, var(--halcyon-accent, #8e9dff)), transparent 72%); }
  @media (max-width:640px) { .tpad { --tp-h:232px; } }
  .tvk { width:100%; display:flex; align-items:center; gap:8px; }
  .tvk label { flex:1; min-width:0; display:flex; }
  .tvk input { flex:1; min-width:0; height:44px; box-sizing:border-box; padding:0 14px; border:0; outline:none; font:inherit; font-size:15px; color:var(--halcyon-text, inherit);
    border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent);
    box-shadow:var(--halcyon-well-shadow, inset 0 0 0 var(--halcyon-line-width, 1px) var(--halcyon-line, color-mix(in srgb, currentColor 10%, transparent))); }
  .tvk input::placeholder { color:var(--halcyon-muted, var(--secondary-text-color)); }
  .tvk input:focus { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color, #8e9dff)); }
  .tvk .tk { width:44px; height:44px; flex:none; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); --mdc-icon-size:21px; }
  .tvk .tk.go { background:var(--hx-g, none), var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff)); color:var(--halcyon-ok-ink, #0f1222); }
  .tvm .kbb.need:not(.on) { color:var(--halcyon-muted, var(--secondary-text-color)); }
  .tvk-need { width:100%; box-sizing:border-box; display:flex; gap:10px; padding:12px 14px; border-radius:calc(16px * var(--halcyon-round, 1)); --mdc-icon-size:20px;
    background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); box-shadow:var(--halcyon-well-shadow, none); }
  .tvk-need > ha-icon { flex:none; color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color, #8e9dff))); }
  .tvk-need div { display:flex; flex-direction:column; align-items:flex-start; gap:6px; font-size:13px; line-height:1.4; }
  .tvk-need span { color:var(--halcyon-text-2, var(--secondary-text-color)); }
  .tvk-need button { display:flex; align-items:center; gap:6px; margin-top:2px; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; --mdc-icon-size:17px;
    font-weight:calc(600 + var(--halcyon-weight-shift, 0)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color, #8e9dff)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .tvk-h { width:100%; margin-top:-8px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .keys { display:flex; justify-content:center; gap:14px; }
  .keys .tk { width:50px; height:50px; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
  .keys .tk.muted { background:color-mix(in srgb, var(--halcyon-chart-red, #ff7a90) 20%, transparent); color:var(--halcyon-chart-red, #ff9aac); }
  .vol { width:100%; display:flex; align-items:center; gap:10px; } .vol .tk { width:44px; height:44px; flex:none; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
  .bar { flex:1; position:relative; height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); overflow:hidden; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
  .bar i { position:absolute; inset:0 auto 0 0; width:var(--p); border-radius:inherit; opacity:.9; background:var(--hx-g, none), var(--halcyon-volume, var(--halcyon-accent, #8e9dff)); }
  .bar span { position:absolute; inset:0; display:flex; align-items:center; gap:6px; padding-left:12px; font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; color:#fff; text-shadow:0 1px 4px rgba(0,0,0,.35); }
  .bar.off i { display:none; } .bar.off span { color:inherit; text-shadow:none; } .muted { color:var(--halcyon-muted); }
  @media (hover:hover) { .chips button:hover, .tk:hover, .acts button:hover, .pw:hover { filter:brightness(1.12); } }
`;

// the Adaptive card's own tiles and buttons, which take over from the ones it picks
const OWN_TILES = [{ type: "expandable", name: "", title: "Your own tiles and buttons", icon: "mdi:view-grid-plus-outline", schema: [
  { name: "tiles", selector: { entity: { multiple: true } } },
  { name: "rows", selector: { entity: { multiple: true, domain: ["select", "input_select", "number", "input_number", "switch", "input_boolean", "light", "fan", "siren", "valve", "lock", "button", "input_button", "scene", "script"] } } }] }];
const PIC_STYLES = ["inline", "banner", "background", "framed", "arch", "round"], PIC_FADE = ["auto", "none", "bottom", "top"];
const PIC_FOCUS = ["top-left", "top", "top-right", "left", "center", "right", "bottom-left", "bottom", "bottom-right"];
const PIN_PCT = { number: { min: 0, max: 100, step: 1, mode: "slider", unit_of_measurement: "%" } };

const BLOCK = {
  buttons: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["tap_action", "What it does", { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url"] } }],
    ["when", "Only while it is", { text: { multiple: true } }, "Such as cleaning, or docked and idle. Empty: always."], ["when_entity", "Check this device", ENT(), "Empty: the card's entity."],
    ["done", "Done mark", { object: { fields: { entity: { label: "Device or reading", selector: ENT() }, state: { label: "While it is", selector: TXT } } } }],
    ["action", "Or an action by name", TXT, "The older way, such as pi_hole.disable, with Data below."], ["entity", "Device or reading", ENT()], ["data", "Data", OBJ], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "action"),
  bars: LIST([["entity", "Reading", ENT(), true], ["name", "Name", TXT], ["min", "Lowest", NUM], ["max", "Highest", NUM], ["warn_below", "Warn below", NUM], ["warn_above", "Warn above", NUM],
    ["color", "Colour", TXT], ["unit", "Unit", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
  alerts: LIST([["entity", "Device or reading", ENT()], ["state", "While it is", TXT], ["above", "When above", NUM], ["below", "When below", NUM], ["title", "Title", TXT], ["text", "Text", TXT],
    ["icon", "Icon", IC], ["color", "Colour", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "title", "entity"),
  links: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["entity", "Device or reading", ENT()], ["path", "Page to open", TXT], ["url", "Web address to open", TXT], ["foot", "Note", TXT], ["status", "Status", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
  lists: LIST([["source", "From", SEL(["sensor", "A sensor's attribute"], ["pihole", "Pi-hole"])], ["entity", "Reading", ENT()], ["attribute", "Which detail of it", TXT],
    ["list", "Pi-hole list", SEL(["blocked", "Blocked most"], ["domains", "Asked for most"], ["clients", "Busiest devices"])], ["count", "Rows", NUM], ["title", "Title", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "title", "entity"),
  groups: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["entity", "Device or reading", ENT()], ["text", "Line under the name", TXT], ["text_entity", "Value for {value}", ENT()],
    ["off_text", "When it is down", TXT], ["bars", "Bars", OBJ], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
  ok: GROUP("mdi:check-circle-outline", [["title", "Title", TXT, "Empty: All good."], ["text", "Text", TXT], ["icon", "Icon", IC], ["color", "Colour", TXT]]),
};
export default AdaptiveCard;
