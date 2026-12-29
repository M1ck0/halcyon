// Every card and every pop-up at once, in homes that try to break them. taps.js runs these as tests:
//   hostile text   a name, an attribute, a state, a server's answer or a setting that carries HTML comes out as text
//   any option     the same for every word in a card's settings, one at a time, and for every option and attribute the scripts read
//                  that these cards and devices don't have. The names come from the scripts, so a new option is tried by itself
//   broken homes   devices that are offline, unknown, bare, odd or gone don't stop a card, and nothing shows "NaN" or "undefined"
//   names          every button and field has a name a screen reader can say, and none sits inside another
//   memory         a card or pop-up that left the page is not kept in memory
// A card is drawn as its editor starts it, with each of its settings in the tap tests' SWEEP, and with those in MORE here.
// When one fails it names the card and its settings, or the pop-up and its device.
import { home } from "./home.js";

const PAY = `pwn"'><b class="pwn">!</b><img src="x" onerror="window.__pwn=(window.__pwn||0)+1">`;
// More ways of using a card than the tap tests' SWEEP has, where another way draws more of the card
const MORE = {
  welcome: [{ weather: "weather.home", message: "{{ states('sensor.temperature') }}", chips: ["sensor.temperature", "light.desk"], people: ["person.ana"] }],
  weather: [{ entity: "weather.home", detail: true }, { entity: "weather.home", color_icons: true }],
  people: [{ entities: ["person.ana"], detail: true }],
  energy: [{ entity: "sensor.temperature" }, { entity: "sensor.temperature", detail: true, devices: ["sensor.temperature"] }],
  agenda: [{ entities: ["calendar.home"] }],
  camera: [{ entity: "camera.ok" }],
  network: [{ download: "sensor.temperature", upload: "sensor.temperature" }, { download: "sensor.temperature", upload: "sensor.temperature", detail: true, latency: "input_select.mode", speedtest_download: "sensor.temperature", data: ["sensor.temperature"] },
    { download: "sensor.temperature", upload: "sensor.temperature", detail: true, style: "cards", latency: "sensor.temperature", online: "binary_sensor.window", speedtest_download: "sensor.temperature", speedtest_ping: "sensor.temperature", test_every: "6 h", data: [{ entity: "sensor.temperature", name: "Today" }], entities: ["sensor.temperature"] }],
  "network-totals": [{ download: "sensor.temperature", upload: "sensor.temperature" }],
  "network-page": [{ download: "sensor.temperature", upload: "sensor.temperature", latency: "input_select.mode", speedtest_download: "sensor.temperature", data: ["sensor.temperature"] }],
  page: [{ title: "Page", card: { type: "custom:halcyon-light-card", entity: "light.desk" }, side: { entity: "light.desk" } }],
  canvas: [{ pieces: [{ type: "text", text: "Hello" }, { type: "state", entity: "input_select.mode" }, { type: "choice", entity: "input_select.mode" }, { type: "field", entity: "input_text.note" }, { type: "list", entity: "sensor.recent", attribute: "items" }, { type: "weather", entity: "weather.home" }, { type: "graph", entity: "sensor.temperature" }, { type: "ring", entity: "sensor.temperature" }, { type: "slider", entity: "light.desk" }, { type: "picture", entity: "media_player.speaker" }, { type: "days", entity: "light.desk" }, { type: "stages", entity: "sensor.temperature" }] },
    { background: "blue", accent: "orange", gradient: { from: "#123", to: "#456" }, glass: true, pieces: [{ type: "picture", image: "/x.png", back: true, tint: "red", blend: "multiply", fade: "bottom" }, { type: "picture", image: "/x.png", mix: "screen", shape: "circle", shade: "bottom", fit: "whole", focus: "top" },
      { type: "text", text: "Hi", color: "red", size: "l", group: "g1" }, { type: "graph", entity: "sensor.temperature", color: "red", style: "bars" }, { type: "bars", entities: [{ entity: "sensor.temperature", color: "red", name: "T" }] }, { type: "shape", shape: "star", color: "red" }, { type: "progress", entity: "sensor.temperature", color: "red" }, { type: "loader" }] }],
  devices: [{}, { style: "large", tabs: true, search: true }],
  "ad-blocking": [{ entity: "switch.kettle", pihole: {}, sections: ["pi_head", "pi_hint", "pi_tiles", "pi_chart", "pi_lists", "pi_devices", "pi_answers", "pi_types"] }],
  adaptive: ["sensor.temperature", "input_select.mode", "input_number.amount", "input_text.note", "alarm_control_panel.home", "binary_sensor.window", "person.ana", "weather.home", "update.app", "lawn_mower.garden", "scene.movie", "script.good_night", "button.restart", "camera.ok", "calendar.home"].map((entity) => ({ entity }))
    .concat([{ device: "d1" }, { entity: "light.desk", sections: ["head", "alert", "tiles", "buttons", "bars", "links", "lists", "groups", "updates"], tiles: ["sensor.temperature", { entity: "input_select.mode" }], bars: ["sensor.temperature"], buttons: [{ entity: "scene.movie" }], links: [{ name: "Site", url: "https://example.com" }], lists: [{ entity: "sensor.recent", attribute: "items" }], alerts: [{ entity: "binary_sensor.window", state: "on", text: "{name} is {value}" }], updates: true },
      { entity: "light.desk", picture: "/x.png", pins: [{ entity: "sensor.temperature", x: 20, y: 20 }, { entity: "light.hall", name: "Hall", icon: "mdi:lamp", show: "both" }] },
      { entity: "light.desk", sections: ["alert", "tiles", "bars", "groups"], alerts: [{ entity: "binary_sensor.window", state: "on", title: "Open", color: "red", icon: "mdi:door" }], tiles: [{ entity: "sensor.temperature", color: "red", art: "ring", foot: "Now" }, { count: { domain: "update", state: "on" }, name: "Updates" }], bars: [{ entity: "sensor.temperature", color: "red", max: 50 }], groups_title: "Rooms", groups: [{ name: "Bath", icon: "mdi:shower", entity: "binary_sensor.window", text: "Open", off_text: "Closed", color_on: "orange", color_off: "green", bars: [{ entity: "sensor.temperature", name: "Warm", color: "red" }] }, { name: "Desk", entity: "light.desk", text: "{value} now", text_entity: "sensor.temperature" }] },
      { entity: "light.desk", sections: ["alert"], alerts: [{ entity: "binary_sensor.window", state: "off", title: "Open" }], ok: { title: "Fine", color: "green", icon: "mdi:check" } },
      { entity: "media_player.lg", apps: [{ id: "a", name: "Films", icon: "mdi:youtube", color: ["#f00", "#0f0"] }, { id: "b", name: "Music", color: "#00f", logo: "/x.png" }] },
      { entity: "media_player.lg", apps_style: "chips", apps: [{ id: "a", name: "Films", icon: "mdi:youtube" }] }]),
};

const now = Date.now(), iso = (ms) => new Date(now + ms).toISOString();
// Who listens to Home Assistant, until they stop. It outlives a home, as the real connection does, so a card that never stops listening is kept by it
const LIVE = new Map(); let listeners = 0;
// What a server would answer, with tail on every text it is free to hold
function answers(hass, tail = "") {
  const many = (n) => (tail ? n + tail : n); // even where a number belongs
  const fc = { daily: [0, 1, 2, 3, 4, 5].map((d) => ({ datetime: iso(d * 864e5), condition: d % 2 ? "rainy" + tail : "sunny", temperature: 20, templow: 10, precipitation: 1, precipitation_probability: 40, wind_speed: 10, humidity: 50 })),
    hourly: [0, 1, 2, 3, 4, 5, 6, 7].map((h) => ({ datetime: iso(h * 36e5), condition: h % 2 ? "cloudy" + tail : "sunny", temperature: 20, precipitation: 0, wind_speed: 5 })) };
  hass.callWS = async (q) => {
    const t = q.type;
    if (t === "history/history_during_period") return Object.fromEntries((q.entity_ids || []).map((id) => [id, [{ s: "off", lu: (now - 7200e3) / 1000, lc: (now - 7200e3) / 1000 }, { s: "on" + tail, lu: (now - 3600e3) / 1000, lc: (now - 3600e3) / 1000 }, { s: hass.states[id]?.state ?? "on", lu: (now - 600e3) / 1000, lc: (now - 600e3) / 1000 }]]));
    if (t === "recorder/statistics_during_period") return Object.fromEntries((q.statistic_ids || []).map((id) => [id, [0, 1, 2, 3].map((i) => ({ start: now - (4 - i) * 36e5, end: now - (3 - i) * 36e5, mean: 10 + i, min: 9, max: 12, change: 1, sum: 10 + i, state: 10 + i }))]));
    if (t === "energy/get_prefs") return { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "sensor.temperature" }], flow_to: [] }], device_consumption: [{ stat_consumption: "sensor.temperature", name: "Oven" + tail }] };
    if (t === "repairs/list_issues") return { issues: [{ domain: "demo", issue_id: "x" + tail, translation_key: "x", severity: "warning" }] };
    if (t === "halcyon/pihole_top") return { blocked: [{ name: "ads.example" + tail, count: 5 }], domains: [{ name: "site.example" + tail, count: 9 }], clients: [{ name: "phone" + tail, count: 3 }] };
    if (t === "halcyon/pihole_stats") return { summary: { queries: { total: 100, blocked: 10, percent_blocked: 10, unique_domains: 5, forwarded: 50, cached: 40, types: { A: 60, ["AAAA" + tail]: 40 }, status: {}, replies: {} }, clients: { active: many(3), total: 5 }, gravity: { domains_being_blocked: 1000, last_update: now / 1000 } },
      history: { history: [0, 1, 2].map((i) => ({ timestamp: now / 1000 - i * 600, total: 10, blocked: 2, cached: 3, forwarded: 5 })) },
      blocked: { domains: [{ domain: "ads.example" + tail, count: 5 }] }, allowed: { domains: [{ domain: "site.example" + tail, count: 9 }] },
      clients: { clients: [{ name: "phone" + tail, ip: "10.0.0.2" + tail, count: 3 }] }, clients_blocked: { clients: [{ name: "tv" + tail, ip: "10.0.0.3", count: 2 }] },
      upstreams: { upstreams: [{ name: "dns.example" + tail, ip: "1.1.1.1" + tail, port: 53, count: many(5), statistics: { response: 0.02, variance: 0 } }] }, types: { types: { A: 60, ["AAAA" + tail]: 40 } } };
    if (t === "halcyon/texts") return { texts: {}, problems: [] };
    if (t === "frontend/get_user_data") return { value: null };
    if (t === "media_source/resolve_media") return { url: "/x.mp3" + tail, mime_type: "audio/mpeg" + tail };
    if (t === "update/release_notes") return "Notes" + tail;
    return [];
  };
  hass.callApi = async (_m, path) => (/^calendars\//.test(path) ? [{ summary: "Dentist" + tail, location: "Town" + tail, description: "Bring card" + tail, start: { dateTime: iso(36e5) }, end: { dateTime: iso(72e5) } }, { summary: "Trip" + tail, start: { date: iso(864e5).slice(0, 10) }, end: { date: iso(1728e5).slice(0, 10) } }] : []);
  hass.connection = { ...hass.connection,
    subscribeMessage: (cb, q) => { const id = ++listeners; LIVE.set(id, cb);
      setTimeout(() => { if (!LIVE.has(id)) return;
        if (q.type === "todo/item/subscribe") cb({ items: (hass.todo.lists[q.entity_id] || []).map((i) => ({ ...i, summary: i.summary + tail, description: "Two" + tail })) });
        else if (q.type === "weather/subscribe_forecast") cb({ type: q.forecast_type, forecast: fc[q.forecast_type] || fc.daily });
        else if (q.type === "render_template") cb({ result: "It is" + tail });
        else if (q.type === "halcyon/health/known") cb({ known: {} });
      }, 0);
      return Promise.resolve(() => { LIVE.delete(id); }); },
    subscribeEvents: (cb) => { const id = ++listeners; LIVE.set(id, cb); return Promise.resolve(() => { LIVE.delete(id); }); },
    sendMessagePromise: () => Promise.resolve({ response: {} }) };
}

// every string in a value, with the hostile text on it
const taint = (v, skip = () => false, key = "") => {
  if (typeof v === "string") return skip(key, v) ? v : v + PAY;
  if (Array.isArray(v)) return v.map((x) => taint(x, skip, key));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, taint(x, skip, k)]));
  return v;
};
const ENUMS = new Set(["device_class", "state_class", "color_mode", "hvac_action", "unit_of_measurement", "temperature_unit", "icon", "entity_picture"]);
const FREE_TEXT = /^(sensor|input_text|input_select|select|person|weather|media_player|vacuum|binary_sensor|climate|alarm_control_panel|lock|cover)\./;
const HOSTILE = {
  "names of devices, people, rooms and floors": (hass) => {
    for (const s of Object.values(hass.states)) s.attributes = { ...s.attributes, friendly_name: s.attributes.friendly_name + PAY };
    hass.user = { ...hass.user, name: "Ana" + PAY };
    for (const list of [hass.areas, hass.floors, hass.devices]) for (const x of Object.values(list)) for (const k of ["name", "manufacturer", "model"]) if (x[k]) x[k] += PAY;
  },
  "every text a device tells, such as a song's title or a mode": (hass) => { for (const s of Object.values(hass.states)) s.attributes = taint(s.attributes, (k) => ENUMS.has(k)); },
  "pictures, icons and units": (hass) => { for (const s of Object.values(hass.states)) s.attributes = { ...s.attributes, entity_picture: "/pic.png" + PAY, icon: "mdi:home" + PAY, unit_of_measurement: (s.attributes.unit_of_measurement || "u") + PAY }; },
  "states that are free text": (hass) => { for (const s of Object.values(hass.states)) if (FREE_TEXT.test(s.entity_id)) s.state += PAY; },
  "what a server answers": () => {},
  "a card's own settings, such as a name": () => {},
};
// what is not a number where one belongs. A device can send any of these: Home Assistant passes on what an integration gives it
const ODD = [null, "abc", -1, 1e12, "", [], {}, true, "12,5"], ODD_STATE = ["", "abc", "-0", "1e99"];
const BROKEN = {
  "a healthy home": () => {},
  "every device is unavailable": (hass) => { for (const s of Object.values(hass.states)) s.state = "unavailable"; },
  "every device is unknown": (hass) => { for (const s of Object.values(hass.states)) s.state = "unknown"; },
  "devices that say nothing about themselves": (hass) => { for (const s of Object.values(hass.states)) s.attributes = {}; },
  "numbers that aren't": (hass) => { let n = 0; for (const s of Object.values(hass.states)) {
    s.attributes = Object.fromEntries(Object.entries(s.attributes).map(([k, v]) => [k, typeof v === "number" ? ODD[n++ % ODD.length] : Array.isArray(v) ? (n++ % 2 ? null : []) : v]));
    if (/^(sensor|number|input_number)\./.test(s.entity_id)) s.state = ODD_STATE[n++ % ODD_STATE.length]; } },
  "the devices are gone": (hass) => { for (const k of Object.keys(hass.states)) delete hass.states[k]; },
  "nothing in the registries": (hass) => { hass.entities = {}; hass.devices = {}; hass.areas = {}; hass.floors = {}; },
  "Home Assistant answers every question with an error": (hass) => {
    hass.callWS = () => Promise.reject({ code: "unknown_error", message: "no" }); hass.callApi = () => Promise.reject(new Error("no"));
    hass.connection = { ...hass.connection, subscribeMessage: () => Promise.reject({ code: "unknown_command" }), subscribeEvents: () => Promise.reject({ code: "unknown_command" }), sendMessagePromise: () => Promise.reject({ code: "unknown_command" }) };
  },
};
// The tests' home with a few more devices, rooms and a device in the registry, and a server that answers. pass names what is wrong with it
function world(pass = "a healthy home") {
  const hass = home();
  const add = (id, state, attributes = {}) => { hass.states[id] = { entity_id: id, state, attributes: { friendly_name: id.split(".")[1], ...attributes }, last_changed: iso(-12e5), last_updated: iso(-12e5), context: {} }; hass.entities[id] = { entity_id: id, platform: "demo" }; };
  add("camera.ok", "idle"); add("calendar.home", "off", { message: "Dentist", start_time: iso(36e5), end_time: iso(72e5), location: "Town" });
  add("sensor.battery", "8", { device_class: "battery", unit_of_measurement: "%" }); add("binary_sensor.smoke", "unavailable", { device_class: "smoke" });
  add("device_tracker.phone", "home", { source_type: "gps", latitude: 1, longitude: 2 });
  hass.areas = { living: { area_id: "living", name: "Living", icon: null, floor_id: "ground", labels: [] } };
  hass.floors = { ground: { floor_id: "ground", name: "Ground", level: 0 } };
  hass.devices = { d1: { id: "d1", name: "Lamp", name_by_user: null, area_id: "living", manufacturer: "Maker", model: "Model", labels: [], config_entries: ["e1"], primary_config_entry: "e1" } };
  for (const id of ["light.desk", "sensor.temperature", "sensor.battery", "binary_sensor.smoke", "lock.front_door", "media_player.speaker", "climate.living_room", "cover.blinds"]) hass.entities[id] = { ...hass.entities[id], device_id: "d1", area_id: "living" };
  for (const id of ["input_number.amount", "input_select.mode", "input_text.note"]) hass.entities[id] = { ...hass.entities[id], device_id: "d1", area_id: "living", entity_category: "config" }; // its settings
  answers(hass, pass === "what a server answers" ? PAY : "");
  (HOSTILE[pass] || BROKEN[pass])(hass);
  return hass;
}

function* walk(root) { for (const el of root.querySelectorAll("*")) { yield el; if (el.shadowRoot) yield* walk(el.shadowRoot); } }
const textOf = (root) => { let t = root.textContent || ""; for (const el of root.querySelectorAll("*")) if (el.shadowRoot) t += textOf(el.shadowRoot); return t; };
const short = (el) => `<${el.localName}${el.className && typeof el.className === "string" ? ` class="${el.className.trim()}"` : ""}>`;
// the hostile text as elements: it was put into the page as HTML
function htmlIn(root) {
  const out = new Set();
  for (const el of walk(root)) if (el.classList?.contains("pwn") || (el.localName === "img" && el.getAttribute("src") === "x")) out.add(`${el.parentElement ? short(el.parentElement) : "the card"} holds the text as HTML`);
  return [...out];
}
// what a card shows when it did sums with something that isn't a number, or printed a value that isn't there
const TELL = /\bNaN\b|\bundefined\b|\bnull\b|\[object |\bInfinity\b|Invalid Date/;
const TELL_IN = ["aria-label", "title", "style", "aria-valuetext", "alt", "src", "href", "d", "points", "width", "height", "x", "y", "cx", "cy", "r", "transform", "viewBox"];
function oddIn(root, out = new Set()) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const p = n.parentElement, m = !(p && /^(style|script)$/.test(p.localName)) && TELL.exec(n.nodeValue);
    if (m) out.add(`"${n.nodeValue.trim().slice(Math.max(0, m.index - 30), m.index + 30)}" in ${p ? short(p) : "the card"}`);
  }
  for (const el of root.querySelectorAll("*")) {
    for (const a of TELL_IN) { const v = el.getAttribute(a), m = v && TELL.exec(v); if (m) out.add(`${a}="${v.slice(Math.max(0, m.index - 40), m.index + 30)}" on ${short(el)}`); }
    if (el.shadowRoot) oddIn(el.shadowRoot, out);
  }
  return [...out];
}
// What a screen reader has to name. A name is its own words, a label, or the words inside that aren't hidden from it
const CONTROL = "button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=switch], [role=slider], [role=tab], [role=checkbox], [role=radio], [role=link], [role=menuitem], [role=option], [role=spinbutton], [role=combobox]";
const said = (el) => [...el.childNodes].map((n) => (n.nodeType === 3 ? n.nodeValue : n.nodeType !== 1 || n.hidden || n.getAttribute("aria-hidden") === "true" || /^(style|script|template)$/.test(n.localName) ? "" : n.getAttribute("aria-label") || n.getAttribute("alt") || said(n) + (n.shadowRoot ? ` ${said(n.shadowRoot)}` : ""))).join(" ").trim();
function nameOf(el) {
  const root = el.getRootNode(), by = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean).map((id) => root.getElementById?.(id)?.textContent || "").join(" ");
  const field = /^(input|select|textarea)$/.test(el.localName) && !/^(button|submit|reset)$/.test(el.type);
  return (el.getAttribute("aria-label") || by || el.getAttribute("title") || (field ? [...(el.labels || [])].map((l) => l.textContent).join(" ") || el.getAttribute("placeholder") : el.value || said(el)) || "").trim();
}
function unnamed(root) {
  const out = new Set();
  for (const el of walk(root)) {
    if (!el.matches(CONTROL) || el.closest("[hidden], [aria-hidden=true]") || !el.checkVisibility({ visibilityProperty: true })) continue;
    if (!nameOf(el)) out.add(`${short(el)} has no name: ${el.outerHTML.replace(/\s+/g, " ").slice(0, 140)}`);
    const outer = el.parentElement?.closest(CONTROL);
    if (outer) out.add(`${short(el)} sits inside ${short(outer)}, which a screen reader reads as one button`);
  }
  return [...out];
}

export function sweeps({ ha, wait, fail, errors, configs }) {
  const SETTLE = 40, OPENERS = "[aria-expanded=false], [data-act=list], [data-act=tab], [data-act=notes], summary";
  const clear = () => document.querySelectorAll("body > :not(home-assistant, script)").forEach((x) => x.remove());
  // Empties the page. A pop-up is closed first, as its own close button ends: that stops its timer and takes back its step in the
  // browser's history, which taking it off the page doesn't
  const tidy = async () => { const open = [...document.querySelectorAll("halcyon-popup")]; for (const p of open) p.shadowRoot?.querySelector("dialog")?.close(); if (open.length) await wait(20); clear(); };
  // [label, tag, settings] for every way a card is drawn here: as its editor starts it, and with what SWEEP and MORE have for it
  let all; const refused = {}, stale = [];
  const tags = () => (window.customCards || []).map((c) => c.type).filter((t) => t.startsWith("halcyon-"));
  const brief = (config) => { const s = JSON.stringify(config); return s.length > 90 ? `${s.slice(0, 90)}…` : s; };
  const cards = () => all ||= tags().flatMap((tag) => {
    const name = tag.replace(/^halcyon-|-card$/g, ""), list = [], seen = new Set();
    const add = (label, config) => { const k = JSON.stringify(config); if (!seen.has(k)) { seen.add(k); list.push([label, tag, config]); } };
    try { const { type: _t, ...stub } = customElements.get(tag).getStubConfig?.(world()) || {}; add(`${tag} as its editor starts it`, stub); } catch { /* it needs a device this home lacks */ }
    for (const config of [...(configs[name] || []), ...(MORE[name] || [])]) add(`${tag} with ${brief(config)}`, config);
    return list.filter(([label, , config]) => { try { document.createElement(tag).setConfig({ type: `custom:${tag}`, ...config }); return true; }
      catch (e) { refused[tag] = e.message || String(e); if (!label.endsWith("starts it")) stale.push(`${label} ("${refused[tag]}")`); return false; } });
  });
  // What went wrong on the page while fn ran, for the card it ran for. A failure that comes later is the test's, without a card's name
  const during = (fn) => { const before = errors.length; try { fn(); } catch (e) { return e.message || String(e); } return errors.slice(before).join("; "); };
  // every card on the page at once, in this home: [{ label, el, threw }]
  const drawCards = (hass, change = (c) => c) => { clear(); ha.hass = hass;
    return cards().map(([label, tag, config]) => { const el = document.createElement(tag); return { label, el, threw: during(() => { el.setConfig({ type: `custom:${tag}`, ...change(config) }); el.hass = hass; document.body.append(el); }) }; }); };
  // a pop-up for every device the healthy home has, all open at once
  let ids;
  const drawPopups = (hass) => { clear(); ha.hass = hass;
    const threw = (ids ||= Object.keys(world().states)).map((id) => [id, during(() => window.Halcyon.popup(id))]).filter(([, t]) => t).map(([id, t]) => ({ label: `the pop-up of ${id}`, threw: t }));
    return [...document.querySelectorAll("halcyon-popup")].filter((el) => el.shadowRoot).map((el) => ({ label: `the pop-up of ${el._id}`, el, popup: true })).concat(threw); };
  // taps that show more of a card: its lists, tabs and notes
  const more = (drawn) => { for (const d of drawn) if (d.el) { const t = during(() => { for (const b of [...(d.el.shadowRoot?.querySelectorAll(OPENERS) || [])].slice(0, 12)) b.click(); }); if (t) d.threw = [d.threw, t].filter(Boolean).join("; "); } };
  // Draws all cards, then all pop-ups, in a home of this kind, and gives what each drew to look, which says what is wrong with it
  async function each(pass, look, change) {
    LIVE.clear(); const found = [];
    for (const draw of [() => drawCards(world(pass), change), () => drawPopups(world(pass))]) {
      const drawn = draw(); await wait(SETTLE); more(drawn); await wait(SETTLE);
      for (const d of drawn) { const root = d.el?.shadowRoot, wrong = [...(d.threw ? [`it failed with "${d.threw}"`] : []), ...(root ? look(root, d) : d.el ? ["it draws nothing"] : [])];
        if (wrong.length) found.push(`${d.label}: ${wrong.slice(0, 3).join("; ")}`); }
      const n = drawn.filter((d) => d.el).length; if (n < 20) found.push(`only ${n} ${drawn[0]?.popup ? "pop-ups" : "cards"} were drawn, so little was checked`);
      await tidy();
    }
    return found;
  }
  const report = (found) => { if (found.length) fail(`${found.slice(0, 8).join("\n  ")}${found.length > 8 ? `\n  and ${found.length - 8} more` : ""}`); };

  const tests = {
    "Every card: each one is drawn by these sweeps": () => {
      const drawn = new Set(cards().map(([, tag]) => tag)), missing = tags().filter((t) => !drawn.has(t));
      if (missing.length) fail(`not drawn: ${missing.map((t) => `${t} (${refused[t] || "it has no settings to start with"})`).join(", ")}. Give each a line in SWEEP in tests/browser/taps.js with settings it takes in the tests' home`);
      if (drawn.size < 20) fail(`only ${drawn.size} cards were found`);
      const named = tags().map((t) => t.replace(/^halcyon-|-card$/g, "")), unknown = Object.keys({ ...configs, ...MORE }).filter((n) => !named.includes(n));
      if (unknown.length) fail(`SWEEP or MORE has settings for a card that isn't there: ${unknown.join(", ")}`);
      if (stale.length) fail(`settings that the card doesn't take any more: ${stale.join(", ")}`);
    },
    "Every card: the sweeps see HTML that was not escaped, and a value that isn't there": async () => {
      const c = document.createElement("div"); c.attachShadow({ mode: "open" }).innerHTML = `<p title="${PAY}">${PAY}</p><b>${1 / "x"}</b><i title="${[][0]}"></i><button><span></span></button><button aria-label="Open">ok<a href="#x">in</a></button>`;
      // an icon is an element with styles of its own inside it: they are no name
      c.shadowRoot.querySelector("button span").attachShadow({ mode: "open" }).innerHTML = "<style>:host { display:inline-flex; }</style>";
      document.body.append(c); await wait(0);
      const seen = [htmlIn(c.shadowRoot).length, oddIn(c.shadowRoot).length, unnamed(c.shadowRoot).length]; c.remove();
      if (seen.join() !== "1,2,2") fail(`saw ${seen.join()} of 1 piece of HTML, 2 odd values and 2 buttons to name`);
    },
    "Every card: a card or pop-up that left the page is not kept in memory": async () => {
      if (typeof window.gc !== "function") fail("the browser was started without --js-flags=--expose-gc, so it can't be asked to clean up");
      LIVE.clear();
      // in a function of its own, so that nothing here still holds a card when the browser cleans up
      const leave = async (draw) => { const drawn = draw(world()); await wait(SETTLE); more(drawn); await wait(SETTLE);
        const refs = drawn.filter((d) => d.el).map((d) => [d.label, new WeakRef(d.el)]);
        // a pop-up is closed as a person closes it, also one that a tap on a card opened: at home nothing else takes it off the page
        for (const p of document.querySelectorAll("halcyon-popup")) p.shadowRoot?.querySelector("[data-act=close]")?.click();
        for (let i = 0; i < 50 && document.querySelector("halcyon-popup"); i++) await wait(20);
        await tidy(); return refs; };
      const refs = [...await leave(drawCards), ...await leave(drawCards), ...await leave(drawPopups)];
      // a new home and one card of another kind, so that the last home and the last card drawn are not what holds them
      const last = document.createElement("halcyon-sensor-card"); last.setConfig({ type: "custom:halcyon-sensor-card", entity: "sensor.temperature" }); last.hass = ha.hass = world(); document.body.append(last);
      // the control: what is kept on purpose is seen as kept, and what is let go as gone
      const kept = [document.createElement("div")], keptRef = new WeakRef(kept[0]), goneRef = new WeakRef(document.createElement("div"));
      let left = refs;
      // The clean-up runs in a task of its own, where the browser reads no addresses off its stack. Asked for straight from here it
      // does, and with hundreds of cards one leftover address kept a card, a different one each time, in a run out of four
      for (let i = 0; i < 40 && left.length; i++) { await wait(40); await window.gc({ type: "major", execution: "async" }); left = left.filter(([, r]) => r.deref()); }
      if (!keptRef.deref() || goneRef.deref()) fail("the browser's clean-up can't be read: an element that was kept reads as gone, or one that was let go as kept");
      const held = [...new Set(left.map(([label]) => label))];
      await tidy(); kept.length = 0;
      if (held.length) fail(`still in memory after they left the page: ${held.slice(0, 10).join(", ")}${held.length > 10 ? ` and ${held.length - 10} more` : ""}`);
    },
    "Every card: each button and field has a name for screen readers, and none sits inside another": async () => report(await each("a healthy home", (root) => unnamed(root))),
  };
  const CONFIG_TEXT = /name|title|label|text|message|heading|foot|zero|hint|sub|prefix|suffix|description|content|placeholder|unit|note/i;
  const settings = (c) => taint(c, (k, v) => !CONFIG_TEXT.test(k) || /^[a-z_]+\.[a-z0-9_]+$/.test(v) || /\{\{/.test(v));
  for (const pass of Object.keys(HOSTILE)) tests[`Every card, hostile text: ${pass}`] = async () => {
    window.__pwn = 0; let shown = 0;
    const found = await each(pass, (root) => { if (textOf(root).includes('class="pwn"')) shown++; return htmlIn(root); }, pass.startsWith("a card's own settings") ? settings : undefined);
    if (window.__pwn) found.push(`a script that came with the text ran ${window.__pwn} times`);
    report(found);
    if (!shown) fail("the hostile text reached no card, so nothing was checked");
  };
  // Draws many cards one after the other, each with one thing changed, and names what came out as HTML. pairs: [what, tag, settings, home]
  async function eachOf(pairs) {
    LIVE.clear(); clear(); window.__pwn = 0; const found = new Set(), here = []; let drawn = 0;
    const look = async () => { await wait(0); for (const [what, el] of here) { for (const x of el.shadowRoot ? htmlIn(el.shadowRoot) : []) found.add(`${what}: ${x}`); el.remove(); } here.length = 0; };
    for (const [what, tag, config, hass] of pairs) {
      const el = document.createElement(tag); ha.hass = hass;
      // a setting it can't work with may be refused; Home Assistant then says so in the card's place
      try { el.setConfig({ type: `custom:${tag}`, ...config }); el.hass = hass; document.body.append(el); drawn++; } catch { continue; }
      if (here.push([what, el]) >= 100) await look();
    }
    await look(); await wait(SETTLE); await tidy(); errors.length = 0; // (a word where a number belongs may stop a card: "broken homes" is about that)
    if (window.__pwn && !found.size) found.add(`a script that came with the text ran ${window.__pwn} times`);
    return { found: [...found], drawn };
  }
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  function* words(v, at = []) { if (typeof v === "string") yield at; else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) yield* words(x, [...at, Array.isArray(v) ? +k : k]); }
  const put = (v, [k, ...rest], to) => { const o = Array.isArray(v) ? [...v] : { ...v }; o[k] = rest.length ? put(o[k], rest, to) : to(o[k]); return o; };
  // these options with the hostile text, on the card and on each item in it, where it doesn't have them. An item that is only an entity can carry them too
  const give = (v, names) => Array.isArray(v) ? v.map((x) => give(typeof x === "string" && /^[a-z_]+\.\w+$/.test(x) ? { entity: x } : x, names))
    : isObj(v) ? { ...Object.fromEntries(names.map((n) => [n, `red${PAY}`])), ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, give(x, names)])) } : v;
  // every name the scripts read from something, in groups: twice, each time with other neighbours, as one option can hide what another does
  let groups; const NOT = new Set(["type", "entity", "entities", "length", "hass", "constructor", "prototype"]);
  const optionGroups = async () => { if (groups) return groups;
    const files = ["cards", "light", "dial", "shapes", ...window.Halcyon._cardFiles.keys()].map((n) => (/^(cards|light|dial|shapes)$/.test(n) ? n : `card-${n}`)), all = new Set();
    for (const f of files) { const r = await fetch(`/halcyon_static/halcyon-${f}.js`); if (r.ok) for (const [, n] of (await r.text()).matchAll(/[\w)\]]\??\.([a-z][a-z0-9_]*)\b(?!\()/g)) if (!NOT.has(n)) all.add(n); }
    const list = [...all].sort(); if (list.length < 400 || !["color", "show", "mix", "icon", "precipitation_unit"].every((n) => all.has(n))) fail(`only ${list.length} names were found in the scripts`);
    return groups = [29, 37].flatMap((n) => Array.from({ length: n }, (_, i) => list.filter((_x, k) => k % n === i))); };
  // which of a group's names it was, for the report
  const blame = async (found, make) => { const out = []; for (const [what, tag, config, hass, names] of found.slice(0, 6)) for (const n of names) if ((await eachOf([[what, tag, ...make(config, hass, [n])]])).found.length) out.push(`${what}: ${n} came out as HTML`); return out.length ? out : found.map(([what, , , , names]) => `${what}: one of ${names.join(", ")} came out as HTML`); };
  const grouped = async (make) => { const hass = world(), bad = []; let drawn = 0;
    for (const names of await optionGroups()) { const got = await eachOf(cards().map(([label, tag, config], i) => [`${i}`, tag, ...make(config, hass, names)])); drawn += got.drawn;
      for (const i of new Set(got.found.map((x) => parseInt(x, 10)))) if (cards()[i]) { const [label, tag, config] = cards()[i]; bad.push([label, tag, config, hass, names]); } }
    if (drawn < 2000) fail(`only ${drawn} cards were drawn, so little was checked`);
    if (bad.length) report([...new Set(await blame(bad, make))]); };
  tests["Every card, any option: each word in its settings, one at a time"] = async () => {
    const hass = world(), pairs = cards().flatMap(([, tag, config]) => [...words(config)].flatMap((at) => [(v) => v + PAY, () => `red${PAY}`].map((to) => [`${tag}, ${at.filter((k) => typeof k === "string").join(".")}`, tag, put(config, at, to), hass])));
    const { found, drawn } = await eachOf(pairs); if (drawn < 500) fail(`only ${drawn} cards were drawn, so little was checked`); report(found);
  };
  tests["Every card, any option: the options it doesn't have"] = () => grouped((config, hass, names) => [give(config, names), hass]);
  tests["Every card, any option: attributes that its devices don't have"] = () => grouped((config, hass, names) => [config, { ...hass, states: Object.fromEntries(Object.entries(hass.states).map(([id, s]) => [id, { ...s, attributes: { ...Object.fromEntries(names.map((n) => [n, `red${PAY}`])), ...s.attributes } }])) }]);
  for (const pass of Object.keys(BROKEN)) tests[`Every card, broken homes: ${pass}`] = async () => report(await each(pass, (root, d) => {
    const card = root.querySelector(d.popup ? "dialog" : "ha-card");
    return [...(!card || (!card.children.length && !card.textContent.trim()) ? ["it draws nothing"] : []), ...oddIn(root)];
  }));
  return tests;
}
