// Print an automation: one page with its flow chart, its steps in plain words and its YAML, with the path a run took drawn on it.
// halcyon-theme-menu.js puts the printer button on Home Assistant's automation editor and on its traces, and loads this file when
// someone presses it. Printing itself, and saving as a PDF, is the browser's own.
// The first half has no page and no Home Assistant calls in it, so tests/test_print.mjs can run it in Node.

// ---------- The words. One "key": "text", per line, the same rules as the EN table in halcyon-cards.js. People can change or
// translate them in the same file of their own (docs/reference/languages.md). After a change run
// python3 tests/check_languages.py --write
export const EN = {
    "print.title": "Print this automation",
    "print.go": "Print or save as PDF",
    "print.close": "Close",
    "print.show": "On the page",
    "print.flow": "Flow chart",
    "print.steps": "Steps",
    "print.yaml": "YAML",
    "print.run": "Path of a run",
    "print.run_none": "No run",
    "print.loading": "Loading the automation",
    "print.failed": "The automation could not be read: {error}",
    "print.empty": "Save the automation first, then print it.",
    "print.in_app": "The Home Assistant app can't print. Open Home Assistant in a browser and print from there.",
    "print.nothing": "Everything is turned off. Pick what to put on the page.",
    "print.changed": "The automation was changed after this run, so its path isn't drawn.",
    "print.no_runs": "Home Assistant has no saved run of this automation, so no path is drawn.",
    "print.run_failed": "This run could not be read, so its path isn't drawn.",
    "print.printed": "Printed {when}",
    "print.unnamed": "Automation without a name",
    "print.head.mode": "Mode",
    "print.head.area": "Area",
    "print.head.state": "State",
    "print.head.on": "On",
    "print.head.off": "Off",
    "print.head.blueprint": "Blueprint",
    "print.ran.at": "Run of {when}",
    "print.ran.took": "took {time}",
    "print.ran.by": "Started by: {trigger}",
    "print.ran.hand": "Started by hand, or by another automation or script",
    "print.end.finished": "Finished",
    "print.end.failed_conditions": "Stopped: a condition was not met",
    "print.end.failed_single": "Did not start: it was already running",
    "print.end.failed_max_runs": "Did not start: too many runs at once",
    "print.end.aborted": "Stopped on the way",
    "print.end.error": "Stopped by an error",
    "print.end.cancelled": "Cancelled",
    "print.end.disallowed_recursion_detected": "Stopped: it would have started itself again",
    "print.end.running": "Still running",
    "print.key.ran": "The path this run took",
    "print.key.not": "Not part of this run",
    "print.part.when": "When",
    "print.part.if": "And if",
    "print.part.then": "Then do",
    "print.mark.ran": "Ran",
    "print.mark.times": "Ran {n} times",
    "print.mark.fired": "Started this run",
    "print.mark.met": "Met",
    "print.mark.not_met": "Not met",
    "print.mark.error": "Error",
    "print.mark.off": "Turned off",
    "print.mark.taken": "Taken",
    "print.stops": "Not met: stops here",
    "print.end": "End",
    "print.list.or": "{a} or {b}",
    "print.list.and": "{a} and {b}",
    "print.for": "{what} for {time}",
    "print.template": "A template",
    "print.trigger.none": "Nothing starts it by itself",
    "print.trigger.state": "{name} changes",
    "print.trigger.state_to": "{name} changes to {to}",
    "print.trigger.state_from": "{name} is no longer {from}",
    "print.trigger.state_from_to": "{name} changes from {from} to {to}",
    "print.trigger.above": "{name} goes above {above}",
    "print.trigger.below": "{name} goes below {below}",
    "print.trigger.between": "{name} comes between {above} and {below}",
    "print.trigger.sunrise": "Sunrise",
    "print.trigger.sunset": "Sunset",
    "print.trigger.before": "{time} before {what}",
    "print.trigger.after": "{time} after {what}",
    "print.trigger.time": "At {time}",
    "print.trigger.time_pattern": "At times like {time}",
    "print.trigger.start": "Home Assistant starts",
    "print.trigger.shutdown": "Home Assistant stops",
    "print.trigger.event": "Event {name}",
    "print.trigger.mqtt": "MQTT message on {name}",
    "print.trigger.template": "A template becomes true",
    "print.trigger.enter": "{name} enters {zone}",
    "print.trigger.leave": "{name} leaves {zone}",
    "print.trigger.tag": "A tag is scanned",
    "print.trigger.webhook": "A webhook is called",
    "print.trigger.calendar_start": "An event on {name} starts",
    "print.trigger.calendar_end": "An event on {name} ends",
    "print.trigger.conversation": "Someone says: {text}",
    "print.trigger.notification": "A notification changes",
    "print.trigger.other": "Trigger: {name}",
    "print.condition.state": "{name} is {state}",
    "print.condition.above": "{name} is above {above}",
    "print.condition.below": "{name} is below {below}",
    "print.condition.between": "{name} is between {above} and {below}",
    "print.condition.after": "After {after}",
    "print.condition.before": "Before {before}",
    "print.condition.after_before": "After {after} and before {before}",
    "print.condition.days": "On {days}",
    "print.condition.template": "A template is true",
    "print.condition.trigger": "Started by {name}",
    "print.condition.zone": "{name} is in {zone}",
    "print.condition.and": "All of these",
    "print.condition.or": "Any of these",
    "print.condition.not": "None of these",
    "print.condition.other": "Condition: {name}",
    "print.action.none": "Nothing to do",
    "print.action.delay": "Wait {time}",
    "print.action.wait_template": "Wait until a template is true",
    "print.action.wait_for_trigger": "Wait for a trigger",
    "print.action.event": "Send event {name}",
    "print.action.choose": "Choose",
    "print.action.if": "If",
    "print.action.repeat_count": "Repeat {n} times",
    "print.action.repeat_while": "Repeat while",
    "print.action.repeat_until": "Repeat until",
    "print.action.repeat_for_each": "Repeat for each of a list",
    "print.action.sequence": "One after another",
    "print.action.parallel": "At the same time",
    "print.action.variables": "Set {names}",
    "print.action.stop": "Stop",
    "print.action.stop_why": "Stop: {text}",
    "print.action.reply": "Answer: {text}",
    "print.action.device": "Device action",
    "print.action.other": "Action",
    "print.branch.option": "Option {n}",
    "print.branch.default": "Otherwise",
    "print.branch.then": "Then",
    "print.branch.else": "Otherwise",
    "print.branch.on_complete": "Once it happens",
    "print.branch.on_timeout": "If it takes too long",
    "print.branch.parallel": "Branch {n}",
    "print.branch.empty": "Go on",
    "print.branch.no_steps": "No steps",
    "print.time.d": "{n} d",
    "print.time.h": "{n} h",
    "print.time.m": "{n} min",
    "print.time.s": "{n} s",
    "print.time.none": "no time",
    "print.row.entity_id": "Entity",
    "print.row.device_id": "Device",
    "print.row.area_id": "Area",
    "print.row.floor_id": "Floor",
    "print.row.label_id": "Label",
    "print.row.id": "Trigger ID",
    "print.row.action": "Action",
    "print.row.note": "Note",
    "print.row.for": "For",
    "print.row.value_template": "Template",
    "print.row.wait_template": "Template",
    "print.row.what": "What"
};
let WORDS = {}, TONGUE = "en";
export const setWords = (words, lang) => { WORDS = words || {}; TONGUE = lang || "en"; };
export const say = (key, v) => String(WORDS[key] ?? EN[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);

// ---------- Small helpers
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const isTpl = (x) => typeof x === "string" && /\{[{%#]/.test(x);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pretty = (s) => { const t = String(s).replace(/[_.]+/g, " ").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
const join = (a, how) => a.reduce((x, y, i) => (i === 0 ? y : i === a.length - 1 ? say(`print.list.${how}`, { a: x, b: y }) : `${x}, ${y}`), "");

// ---------- YAML, as Home Assistant reads it (YAML 1.1: a bare yes, on or 12:30 would be read as something else, so those get quotes)
const plain = (s) => s !== "" && !/^[\s]|[\s]$|^[-?:](\s|$)|^[,[\]{}#&*!|>'"%@`=]|^(<<|---|\.\.\.)|:(\s|$)|\s#/.test(s) && !/^(y|n|yes|no|on|off|true|false|null|~)$/i.test(s)
  && !/^[-+]?\.?\d[\d_.,:eExXa-fA-FoO+-]*$/.test(s) && !/^\d{4}-\d\d?-\d\d?/.test(s) && !/^[-+]?\.(inf|nan)$/i.test(s);
const ODD = /[\x00-\x08\x0b-\x1f\x7f-\x9f\u2028\u2029\ufeff\ud800-\udfff]/u; // (with u, a surrogate counts only when it has lost its other half)
const quoted = (s) => (ODD.test(s) || /[\n\t]/.test(s) ? JSON.stringify(s).replace(/[\x7f-\x9f\u2028\u2029\ufeff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`) : s.includes("'") && !/["\\]/.test(s) ? `"${s}"` : `'${s.replace(/'/g, "''")}'`);
const scalar = (v) => (v == null ? (v === null ? "null" : "''") : typeof v === "number" ? String(v).replace(/^(-?\d+)e/, "$1.0e") : typeof v === "boolean" ? String(v) : plain(String(v)) && !/[\n\t]/.test(v) && !ODD.test(v) ? String(v) : quoted(String(v)));
const block = (s) => typeof s === "string" && s.includes("\n") && !ODD.test(s) && /\S/.test(s);
// the lines of a value: [how deep, text]. A key's line is [deep, text, key] for the colours
const lines = (v, deep = 0) => {
  const put = (head, x, key) => {
    if (block(x)) {
      const end = /\n*$/.exec(x)[0].length, body = x.slice(0, x.length - end).split("\n");
      const mark = `|${/^\n*[ \t]/.test(x) ? "2" : ""}${end === 0 ? "-" : end === 1 ? "" : "+"}`;
      return [[deep, `${head} ${mark}`, key], ...[...body, ...Array(Math.max(0, end - 1)).fill("")].map((t) => [deep + 1, t, 0, true])];
    }
    if (Array.isArray(x) ? x.length : isObj(x) && Object.keys(x).length) return null;
    return [[deep, `${head} ${Array.isArray(x) ? "[]" : isObj(x) ? "{}" : scalar(x)}`, key]];
  };
  if (Array.isArray(v)) return v.flatMap((x) => {
    const one = put("-", x, 0); if (one) return one;
    const [first, ...rest] = lines(x, deep + 1); // "- " is as wide as one step in, so the first line moves up beside the dash
    return [[deep, `- ${first[1]}`, first[2] ? first[2] + 2 : 0], ...rest];
  });
  return Object.entries(v).filter(([, x]) => x !== undefined).flatMap(([k, x]) => {
    const key = scalar(k), one = put(`${key}:`, x, key.length + 1); if (one) return one;
    return [[deep, `${key}:`, key.length + 1], ...lines(x, deep + 1)];
  });
};
const linesOf = (v) => (isObj(v) || Array.isArray(v) ? (Object.keys(v).length ? lines(v) : [[0, Array.isArray(v) ? "[]" : "{}"]]) : block(v) ? lines([v]) : [[0, scalar(v)]]);
export const yaml = (v) => linesOf(v).map(([d, t]) => (t === "" ? "" : "  ".repeat(d) + t)).join("\n") + "\n";
// the same as HTML: each line on its own, so a long one goes on under its own start and never under its key
const yamlHtml = (v) => linesOf(v).map(([d, t, k, text]) => {
  const dash = /^(- )+/.exec(t)?.[0] || "", key = k ? t.slice(dash.length, k) : "", rest = k ? t.slice(k) : t.slice(text ? 0 : dash.length);
  return `<div class="yl" style="--d:${d}">${text ? "" : `<i>${dash}</i>`}${key ? `<b>${esc(key)}</b>` : ""}${esc(rest) || "&nbsp;"}</div>`;
}).join("");

// ---------- One shape for every way an automation can be written (trigger or triggers, platform or trigger, service or action)
const OLD = { trigger: "triggers", condition: "conditions", action: "actions" };
export const normal = (config) => {
  const c = { ...config };
  for (const [was, is] of Object.entries(OLD)) if (was in c) { if (!(is in c)) c[is] = c[was]; delete c[was]; }
  for (const k of Object.values(OLD)) c[k] = list(c[k]);
  c.triggers = flat(c.triggers);
  return c;
};
// a list of triggers inside the list counts as if its triggers were written one by one, as Home Assistant counts them
const flat = (a) => list(a).flatMap((t) => (isObj(t) && "triggers" in t && !("trigger" in t) && !("platform" in t) ? flat(t.triggers) : t == null ? [] : [t]));
const expand = (c) => {
  if (typeof c === "string") return { condition: "template", value_template: c };
  if (Array.isArray(c?.condition)) { const { condition, ...rest } = c; return { ...rest, condition: "and", conditions: condition }; }
  for (const k of ["and", "or", "not"]) if (isObj(c) && k in c) { const { [k]: conditions, ...rest } = c; return { ...rest, condition: k, conditions }; }
  return c || {};
};
// Are these two the same automation, step for step? Names, notes and what is only written differently don't count
// (Home Assistant's editor rewrites a few things as it opens an automation, such as a template on its own as a condition)
const LISTS = ["sequence", "then", "else", "default", "conditions", "choose", "parallel", "if", "while", "until", "wait_for_trigger", "on_complete", "on_timeout"];
const bare = (x) => {
  if (Array.isArray(x)) return x.length === 1 && !isObj(x[0]) ? bare(x[0]) : x.map(bare);
  if (!isObj(x)) return x == null ? null : String(x);
  if (Array.isArray(x.condition) || (!("condition" in x) && ["and", "or", "not"].some((k) => k in x))) x = expand(x);
  const out = {};
  for (let [k, v] of Object.entries(x)) {
    if (["alias", "description", "note", "metadata"].includes(k) || v === undefined || (isObj(v) && !Object.keys(v).length)) continue;
    if (k === "platform") k = "trigger"; if (k === "service") k = "action";
    out[k] = LISTS.includes(k) ? list(v).map((y) => bare(typeof y === "string" ? expand(y) : y)) : bare(v);
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
};
export const sameSteps = (a, b) => { const f = (c) => { const n = normal(c); return JSON.stringify([n.triggers, n.conditions, n.actions].map((a) => a.map((y) => bare(typeof y === "string" ? expand(y) : y)))); }; return f(a) === f(b); };

// ---------- Durations: 90, "00:01:30" and { minutes: 1, seconds: 30 } are all "1 min 30 s"
export const span = (x) => {
  if (x == null || x === "") return "";
  if (typeof x === "string" && !/^\s*[-+]?(\d+(\.\d+)?|\d+:\d+(:\d+(\.\d+)?)?)\s*$/.test(x)) return isTpl(x) ? say("print.template") : x;
  let s;
  if (isObj(x)) {
    if (Object.values(x).some((v) => v != null && !Number.isFinite(Number(v)))) return say("print.template");
    s = (+x.days || 0) * 86400 + (+x.hours || 0) * 3600 + (+x.minutes || 0) * 60 + (+x.seconds || 0) + (+x.milliseconds || 0) / 1000;
  } else {
    const t = String(x).trim(), p = t.replace(/^[-+]/, "").split(":").map(Number);
    s = p.length === 1 ? p[0] : p[0] * 3600 + p[1] * 60 + (p[2] || 0);
  }
  s = Math.round(Math.abs(s) * 1000) / 1000;
  const parts = [["d", Math.floor(s / 86400)], ["h", Math.floor(s / 3600) % 24], ["m", Math.floor(s / 60) % 60], ["s", Math.round((s % 60) * 1000) / 1000]];
  return parts.filter(([, n]) => n).map(([k, n]) => say(`print.time.${k}`, { n })).join(" ") || say("print.time.none");
};
const minus = (x) => (isObj(x) ? Object.values(x).some((v) => Number(v) < 0) : /^\s*-/.test(String(x)));

// ---------- What a step says. Each gives { title, icon, rows }: the rows hold everything the title leaves out, so nothing is lost on paper
const ICON = { light: "lightbulb", switch: "toggle-switch", fan: "fan", cover: "window-shutter", climate: "thermostat", media_player: "speaker", lock: "lock", scene: "palette", script: "script-text", notify: "message", persistent_notification: "bell", input_boolean: "toggle-switch-outline",
  input_number: "ray-vertex", input_select: "format-list-bulleted", input_text: "form-textbox", input_datetime: "calendar-clock", automation: "robot", homeassistant: "home-assistant", vacuum: "robot-vacuum", camera: "video", alarm_control_panel: "shield-home", timer: "timer", counter: "counter",
  binary_sensor: "radiobox-blank", sensor: "eye", person: "account", device_tracker: "account", weather: "weather-partly-cloudy", tts: "speaker-message", button: "gesture-tap-button", select: "format-list-bulleted", number: "ray-vertex", siren: "bullhorn", valve: "pipe-valve", water_heater: "water-boiler", humidifier: "air-humidifier" };
const KIND = { state: "state-machine", numeric_state: "numeric", sun: "weather-sunny", time: "clock-outline", time_pattern: "timer-cog-outline", homeassistant: "home-assistant", event: "gesture-double-tap", mqtt: "swap-horizontal", template: "code-braces", zone: "map-marker-radius", geo_location: "map-marker", tag: "nfc-variant",
  webhook: "webhook", calendar: "calendar", conversation: "microphone-message", persistent_notification: "message-alert", device: "devices", trigger: "identifier", and: "ampersand", or: "gate-or", not: "not-equal-variant",
  delay: "timer-outline", wait_template: "code-braces", wait_for_trigger: "traffic-light", choose: "arrow-decision", if: "call-split", repeat: "refresh", sequence: "format-list-numbered", parallel: "shuffle-disabled", variables: "application-variable-outline", stop: "hand-back-right", reply: "bullhorn", action: "room-service", other: "code-brackets" };
const icon = (k) => `mdi:${KIND[k] || ICON[k] || KIND.other}`;
const FIELDS = { entity_id: "states", device_id: "devices", area_id: "areas", floor_id: "floors", label_id: "labels" };

// h: Home Assistant (states, areas, localize and so on). reg: entity registry IDs, which device steps use in place of an entity ID
export const teller = (h = {}, reg = {}) => {
  const L = (key, v) => { try { return h.localize?.(key, v) || ""; } catch { return ""; } };
  const real = (id) => reg[id] || id;
  const name = (id) => { id = real(id); return h.states?.[id]?.attributes?.friendly_name || h.entities?.[id]?.name || String(id); };
  const names = (ids, how = "or") => join(list(ids).map(name), how);
  const place = (k, id) => {
    if (isTpl(id)) return say("print.template");
    const x = h[FIELDS[k]]?.[id];
    return k === "entity_id" ? name(id) : k === "device_id" ? x?.name_by_user || x?.name || String(id) : x?.name || String(id);
  };
  const target = (t) => (isObj(t) ? Object.keys(FIELDS).flatMap((k) => list(t[k]).map((id) => place(k, id))) : t ? [say("print.template")] : []);
  const word = (id, st, attr) => {
    if (st === null) return "null";
    const s = h.states?.[real(list(id)[0])];
    try { return String((s && (attr ? h.formatEntityAttributeValue?.(s, attr, st) : h.formatEntityState?.(s, String(st)))) || st); } catch { return String(st); }
  };
  const words = (id, st, attr, how = "or") => join(list(st).map((x) => word(id, x, attr)), how);
  const of = (c) => (c.attribute ? `${names(c.entity_id)}: ${pretty(c.attribute)}` : names(c.entity_id));
  const limit = (x) => (typeof x === "string" && /^[a-z_]+\.\w+$/.test(x) ? name(x) : x);
  const clock = (t) => (typeof t === "string" ? (/^[a-z_]+\.\w+$/.test(t) ? name(t) : t.replace(/^(\d?\d:\d\d):00$/, "$1")) : isObj(t) ? name(t.entity_id) + (t.offset ? ` (${minus(t.offset) ? "-" : "+"}${span(t.offset)})` : "") : String(t));
  const day = (d) => { const i = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(d); try { return i < 0 ? String(d) : new Intl.DateTimeFormat(h.locale?.language || "en", { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))); } catch { return String(d); } };
  const long = (t, time) => (time == null || time === "" ? t : say("print.for", { what: t, time: span(time) }));
  // the rows: every setting the title doesn't fully say. Entities are always there with their ID, since that is what one looks up later
  const rows = (c, skip = []) => Object.entries(c).flatMap(([k, v]) => {
    if (["alias", "enabled", "metadata", ...skip].includes(k) || v == null || (isObj(v) && !Object.keys(v).length)) return [];
    if ((k === "target" || k === "data" || k === "options") && isObj(v)) return rows(v, k === "target" ? [] : ["metadata"]);
    const label = EN[`print.row.${k}`] ? say(`print.row.${k}`) : pretty(k);
    if (FIELDS[k]) return [[label, list(v).map((id) => { const n = place(k, id), i = real(id); return n === String(i) ? n : k === "entity_id" ? `${n} (${i})` : isTpl(id) ? id : n; }).join("\n")]];
    if (["for", "delay", "timeout", "offset"].includes(k) && !isTpl(v) && span(v) !== say("print.template")) return [[label, span(v)]];
    if (isObj(v) || (Array.isArray(v) && v.some((x) => x && typeof x === "object"))) return [[label, yaml(v).trimEnd(), true]];
    return [[label, Array.isArray(v) ? v.join(", ") : String(v).trimEnd(), isTpl(v)]];
  });
  const made = (c, title, ic, skip) => { const t = c.alias ? String(c.alias) : title; return { title: t, icon: ic, rows: [...(c.alias && title && title !== c.alias ? [[say("print.row.what"), title]] : []), ...rows(c, skip)] }; };
  const device = (c, what) => {
    const n = c.entity_id ? name(c.entity_id) : place("device_id", c.device_id);
    return L(`component.${c.domain}.device_automation.${what}_type.${c.type}`, { entity_name: n, subtype: c.subtype ? L(`component.${c.domain}.device_automation.${what}_subtype.${c.subtype}`) || c.subtype : "" }) || [n, pretty(c.type || "")].filter(Boolean).join(": ");
  };
  // the ones made for one kind of device, such as light.turned_on: Home Assistant has a name for each
  const made_for = (c, type, group) => {
    const [d, o = "_"] = type.split("."), t = target(c.target);
    return (L(`component.${d}.${group}.${o}.name`) || pretty(type)) + (t.length ? `: ${t.join(", ")}` : "");
  };

  const trigger = (t) => {
    if (!isObj(t)) return { title: say("print.trigger.other", { name: String(t) }), icon: icon("other"), rows: [] };
    const c = { ...t }, type = String(c.trigger ?? c.platform ?? ""), T = (k, v) => say(`print.trigger.${k}`, v);
    delete c.trigger; delete c.platform;
    let title, skip = [];
    if (type === "state") {
      const from = c.from != null && words(c.entity_id, c.from, c.attribute), to = c.to != null && words(c.entity_id, c.to, c.attribute);
      title = long(T(from && to ? "state_from_to" : to ? "state_to" : from ? "state_from" : "state", { name: of(c), from, to }), c.for);
      skip = ["from", "to"].filter((k) => c[k] != null);
    } else if (type === "numeric_state") {
      const v = { name: of(c), above: limit(c.above), below: limit(c.below) };
      title = long(c.above != null && c.below != null ? T("between", v) : c.above != null ? T("above", v) : c.below != null ? T("below", v) : T("state", v), c.for);
    } else if (type === "sun") { title = T(c.event === "sunrise" ? "sunrise" : "sunset"); skip = ["event"]; if (c.offset && !isTpl(c.offset)) { title = T(minus(c.offset) ? "before" : "after", { time: span(c.offset), what: title.toLowerCase() }); skip.push("offset"); }
    } else if (type === "time") { title = T("time", { time: join(list(c.at).map(clock), "or") }) + (c.weekday ? `, ${list(c.weekday).map(day).join(", ")}` : ""); skip = list(c.at).every((x) => typeof x === "string" && !x.includes(".")) ? ["at", "weekday"] : ["weekday"];
    } else if (type === "time_pattern") { title = T("time_pattern", { time: [c.hours ?? "*", c.minutes ?? (c.hours != null ? 0 : "*"), c.seconds ?? 0].join(":") });
    } else if (type === "homeassistant") { title = T(c.event === "shutdown" ? "shutdown" : "start"); skip = ["event"];
    } else if (type === "event") { title = T("event", { name: join(list(c.event_type).map(String), "or") }); skip = ["event_type"];
    } else if (type === "mqtt") { title = T("mqtt", { name: c.topic }); skip = ["topic"];
    } else if (type === "template") title = long(T("template"), c.for);
    else if (type === "zone") { title = T(c.event === "leave" ? "leave" : "enter", { name: names(c.entity_id), zone: name(c.zone) }); skip = ["event"];
    } else if (type === "geo_location") { title = T(c.event === "leave" ? "leave" : "enter", { name: c.source, zone: name(c.zone) }); skip = ["event"];
    } else if (type === "tag") title = T("tag");
    else if (type === "webhook") title = T("webhook");
    else if (type === "calendar") { title = T(c.event === "end" ? "calendar_end" : "calendar_start", { name: names(c.entity_id) }); skip = ["event"];
    } else if (type === "conversation") { title = T("conversation", { text: list(c.command).join(" / ") }); skip = ["command"];
    } else if (type === "persistent_notification") title = T("notification");
    else if (type === "device") title = long(device(c, "trigger"), c.for);
    else title = type.includes(".") || c.target || c.options ? made_for(c, type, "triggers") : T("other", { name: pretty(type) });
    return made(c, title, icon(KIND[type] ? type : type.split(".")[0]), skip);
  };

  const condition = (raw) => {
    const x = expand(raw), c = { ...x }, type = String(c.condition ?? ""), T = (k, v) => say(`print.condition.${k}`, v);
    delete c.condition;
    let title, skip = [];
    if (["and", "or", "not"].includes(type)) { title = T(type); skip = ["conditions"];
    } else if (type === "state") { title = long(T("state", { name: c.attribute ? of(c) : names(c.entity_id, c.match === "any" ? "or" : "and"), state: words(c.entity_id, c.state, c.attribute) }), c.for); skip = ["state"];
    } else if (type === "numeric_state") { const v = { name: of(c), above: limit(c.above), below: limit(c.below) }; title = T(c.above != null && c.below != null ? "between" : c.above != null ? "above" : "below", v);
    } else if (type === "time" || type === "sun") {
      const w = (t) => (type === "sun" ? say(`print.trigger.${t}`).toLowerCase() : clock(t)), at = (k) => (c[k] == null ? "" : c[`${k}_offset`] ? say(`print.trigger.${minus(c[`${k}_offset`]) ? "before" : "after"}`, { time: span(c[`${k}_offset`]), what: w(c[k]) }) : w(c[k]));
      const v = { after: at("after"), before: at("before"), days: list(c.weekday).map(day).join(", ") };
      title = [v.after && v.before ? T("after_before", v) : v.after ? T("after", v) : v.before ? T("before", v) : "", v.days && (v.after || v.before ? v.days : T("days", v))].filter(Boolean).join(", ") || pretty(type);
      skip = ["weekday"];
    } else if (type === "template") title = T("template");
    else if (type === "trigger") { title = T("trigger", { name: join(list(c.id).map(String), "or") }); skip = ["id"];
    } else if (type === "zone") title = T("zone", { name: names(c.entity_id, "and"), zone: join(list(c.zone).map(name), "or") });
    else if (type === "device") title = long(device(c, "condition"), c.for);
    else title = type.includes(".") || c.target || c.options ? made_for(c, type, "conditions") : T("other", { name: pretty(type) });
    return made(c, title, icon(KIND[type] ? type : type.split(".")[0]), skip);
  };

  const action = (a, type) => {
    const c = { ...a }, T = (k, v) => say(`print.action.${k}`, v);
    if (type === "action") {
      const id = c.action ?? c.service ?? c.service_template ?? (c.scene ? "scene.turn_on" : ""), old = c.service != null && c.action == null;
      if (c.scene) c.entity_id = c.scene;
      const [d, s = ""] = String(id).split("."), t = target(isObj(c.target) || typeof c.target === "string" ? c.target : { entity_id: c.entity_id ?? c.data?.entity_id });
      const what = isTpl(id) ? say("print.template") : L(`component.${d}.services.${s}.name`) || h.services?.[d]?.[s]?.name || pretty(s || d);
      const m = made(c, what + (t.length ? `: ${t.length > 3 ? `${t.slice(0, 2).join(", ")} +${t.length - 2}` : t.join(", ")}` : ""), icon(d in ICON ? d : "action"), ["action", "service", "service_template", "scene"]);
      const at = m.rows[0]?.[0] === say("print.row.what") ? 1 : 0;
      m.rows.splice(at, 0, [say("print.row.action"), String(id), isTpl(id) || undefined]);
      return old ? { ...m, old } : m;
    }
    if (type === "delay") return made(c, T("delay", { time: span(c.delay) }), icon(type), isTpl(c.delay) || span(c.delay) === say("print.template") ? [] : ["delay"]);
    if (type === "wait_template" || type === "wait_for_trigger") return made(c, T(type), icon(type), ["wait_for_trigger", "on_complete", "on_timeout"]);
    if (type === "event") return made(c, T("event", { name: c.event }), icon(type), ["event"]);
    if (type === "device") return made(c, device(c, "action") || T("device"), icon(type));
    if (type === "choose") return made(c, T(type), icon(type), ["choose", "default"]);
    if (type === "if") return made(c, T(type), icon(type), ["if", "then", "else"]);
    if (type === "repeat") {
      const r = c.repeat || {}, k = ["count", "while", "until", "for_each"].find((x) => x in r) || "count";
      const m = made({ ...c, ...(k === "for_each" ? { for_each: r.for_each } : isTpl(r.count) ? { count: r.count } : {}) }, k === "count" && isTpl(r.count) ? T("repeat_count", { n: "…" }) : T(`repeat_${k}`, { n: r.count }), icon(type), ["repeat"]);
      return m;
    }
    if (type === "sequence" || type === "parallel") return made(c, T(type), icon(type), [type]);
    if (type === "variables") return made(c, T("variables", { names: join(Object.keys(c.variables || {}), "and") }), icon(type));
    if (type === "stop") return made(c, c.stop ? T("stop_why", { text: c.stop }) : T("stop"), icon(type), ["stop"]);
    if (type === "reply") return made(c, T("reply", { text: isTpl(c.set_conversation_response) ? say("print.template") : c.set_conversation_response }), icon(type), isTpl(c.set_conversation_response) ? [] : ["set_conversation_response"]);
    return made(c, T("other"), icon("other"));
  };
  return { trigger, condition, action, name };
};

// Which kind of step this is, in the order Home Assistant decides it
export const kindOf = (a) => {
  if (typeof a === "string") return "condition";
  const has = (k) => isObj(a) && k in a;
  if (has("delay")) return "delay"; if (has("wait_template")) return "wait_template";
  if (["condition", "and", "or", "not"].some(has)) return "condition";
  if (has("event")) return "event";
  if (has("device_id") && !has("trigger")) return "device";
  for (const k of ["repeat", "choose", "if", "wait_for_trigger", "variables", "stop", "sequence", "parallel"]) if (has(k)) return k;
  if (has("set_conversation_response")) return "reply";
  return ["action", "service", "service_template", "scene"].some(has) ? "action" : "other";
};

// ---------- The automation as a tree, with what a run did to each step. Paths are the ones Home Assistant gives the steps in a trace
// A step: { path, no, kind, title, icon, rows, off, ran, passed, failed, error, times, at, conds, branches }
// passed: the run got through here, so the line is drawn; a step that is turned off is passed but didn't run
export const tree = (config, tell, trace) => {
  const c = normal(config), log = trace?.trace || null, start = trace ? Date.parse(trace.timestamp?.start) : 0;
  const under = (p) => !!log && Object.keys(log).some((k) => k.startsWith(p));
  const base = (path, no, kind, raw, said, off) => {
    const hits = log?.[path], isOff = off || (isObj(raw) && raw.enabled === false), last = hits?.at(-1), t = hits ? Date.parse(hits[0].timestamp) : NaN;
    const error = hits?.find((x) => x.error)?.error;
    return { path, no, kind, ...said, off: isOff, passed: !!hits, ran: !!hits && !isOff, failed: false, met: false, error, times: hits?.length || 0, at: hits && Number.isFinite(t - start) ? Math.max(0, (t - start) / 1000) : null, last, go: isObj(raw) && !!raw.continue_on_error, conds: [], branches: [] };
  };
  const cond = (raw, path, no, off) => {
    const x = expand(raw), n = base(path, no, "condition", x, tell.condition(raw), off), hits = log?.[path] || [];
    n.failed = !n.off && hits.some((h) => h.result?.result === false) ; n.met = !n.off && hits.at(-1)?.result?.result === true;
    if (hits.length && hits.at(-1).result?.result === true) n.failed = false; // (in a loop it can fail once and pass later: the last time counts)
    if (["and", "or", "not"].includes(x.condition)) { n.group = x.condition; n.conds = conds(x.conditions, `${path}/conditions`, "", n.off); }
    return n;
  };
  const conds = (raw, path, no, off) => list(raw).map((x, i) => cond(x, `${path}/${i}`, no ? `${no}${i + 1}` : "", off));
  const branch = (label, path, prefix, raw, no, off, hit, more = {}) => {
    const nodes = acts(raw, prefix, no, off), ran = !off && !!(hit || under(`${prefix}/`));
    return { label, path, nodes, ran, done: ran && through(nodes), conds: [], ...more };
  };
  // did the run come out at the end of these steps?
  const through = (nodes) => {
    const n = nodes.at(-1); if (!n) return true;
    if (!n.passed) return false; if (n.off) return true;
    if (n.failed || (n.error && !n.go) || n.kind === "stop") return false;
    const w = n.last?.result;
    if (n.kind === "delay" && w && w.done === false) return false;
    if (/^wait_/.test(n.kind) && w?.timeout && n.halt) return false;
    const taken = n.branches.filter((b) => b.ran);
    if (taken.length && (n.kind === "parallel" ? !taken.every((b) => b.done) : !taken.some((b) => b.done))) return false;
    return !(trace && trace.last_step === n.path && trace.script_execution !== "finished" && trace.script_execution !== null) && !(trace?.state === "running" && trace.last_step === n.path);
  };
  const acts = (raw, prefix, no, off) => list(raw).filter((x) => x != null).map((a, i) => act(a, `${prefix}/${i}`, no ? `${no}.${i + 1}` : `${i + 1}`, off));
  const act = (a, path, no, off) => {
    const kind = kindOf(a);
    if (kind === "condition") { const n = cond(a, path, no, off); n.step = true; return n; }
    const n = base(path, no, kind, a, tell.action(isObj(a) ? a : {}, kind), off), hits = log?.[path] || [], o = n.off;
    if (kind === "choose") {
      const pick = hits.map((x) => x.result?.choice ?? (x.error ? null : "default"));
      n.branches = list(a.choose).map((x, i) => {
        const p = `${path}/choose/${i}`, cs = conds(x?.conditions ?? x?.condition, `${p}/conditions`, "", o || x?.enabled === false);
        return branch(x?.alias || say("print.branch.option", { n: i + 1 }), p, `${p}/sequence`, x?.sequence, `${no}.${i + 1}`, o, pick.includes(i), { conds: cs, no: `${no}.${i + 1}`, option: true, said: x?.alias || "" });
      });
      n.branches.push(branch(say("print.branch.default"), `${path}/default`, `${path}/default`, a.default, `${no}.${n.branches.length + 1}`, o, pick.includes("default")));
    } else if (kind === "if") {
      n.conds = conds(a.if, `${path}/if/condition`, "", o);
      for (const [i, k] of ["then", "else"].entries()) n.branches.push(branch(say(`print.branch.${k}`), `${path}/${k}`, `${path}/${k}`, a[k], `${no}.${i + 1}`, o, hits.some((x) => x.result?.choice === k || (k === "else" && !x.result && !x.error))));
    } else if (kind === "repeat") {
      const r = a.repeat || {}, k = ["while", "until"].find((x) => x in r);
      if (k) n.conds = conds(r[k], `${path}/repeat/${k}`, "", o);
      const b = branch(n.title, `${path}/repeat`, `${path}/repeat/sequence`, r.sequence, no, o);
      const again = log?.[`${path}/repeat/sequence/0`];
      n.loops = again?.at(-1)?.changed_variables?.repeat?.index ?? again?.length ?? 0;
      n.branches = [b]; n.frame = true;
    } else if (kind === "sequence") { n.branches = [branch(n.title, `${path}/sequence`, `${path}/sequence`, a.sequence, no, o, n.ran)]; n.frame = true;
    } else if (kind === "parallel") {
      n.branches = list(a.parallel).map((x, i) => branch((isObj(x) && "sequence" in x && x.alias) || say("print.branch.parallel", { n: i + 1 }), `${path}/parallel/${i}`, `${path}/parallel/${i}/sequence`, isObj(x) && "sequence" in x ? x.sequence : x, `${no}.${i + 1}`, o || x?.enabled === false));
    } else if (/^wait_/.test(kind)) {
      n.halt = a.continue_on_timeout === false;
      if (kind === "wait_for_trigger") n.waits = flat(a.wait_for_trigger).map((t) => tell.trigger(t));
      if (list(a.on_complete).length || list(a.on_timeout).length) {
        const w = n.last?.result, took = (kind === "wait_for_trigger" ? w?.wait?.trigger : w?.wait?.completed) ? "on_complete" : w?.timeout || w?.wait?.remaining === 0 ? "on_timeout" : "";
        n.branches = ["on_complete", "on_timeout"].map((k, i) => branch(say(`print.branch.${k}`), `${path}/${k}`, `${path}/${k}`, a[k], `${no}.${i + 1}`, o, !o && took === k));
      }
    }
    return n;
  };
  const triggers = c.triggers.map((t, i) => { const n = base(`trigger/${i}`, `T${i + 1}`, "trigger", t, tell.trigger(t)); if (trace?.not_triggered) n.ran = n.passed = false; return n; });
  const conditions = conds(c.conditions, "condition", "C"), actions = acts(c.actions, "action", "");
  for (const n of conditions) n.step = true;
  return { triggers, conditions, actions, traced: !!log, done: !!log && (actions.length ? through(actions) : through(conditions)) };
};

// ---------- The flow chart as HTML. The boxes are ordinary blocks, so a long chart goes over to the next sheet between two of them;
// the lines that fork and join are drawn by wire() once the browser has placed the boxes
const mark = (n) => (n.off ? ["off", say("print.mark.off")] : n.error ? ["bad", say("print.mark.error")] : n.kind === "condition" && (n.failed || n.met) ? (n.failed ? ["bad", say("print.mark.not_met")] : ["ok", say("print.mark.met")]) : n.kind === "trigger" && n.ran ? ["ok", say("print.mark.fired")]
  : n.ran ? ["ok", n.times > 1 && !n.loops ? say("print.mark.times", { n: n.times }) : n.loops > 1 ? say("print.mark.times", { n: n.loops }) : say("print.mark.ran")] : null);
const cls = (n) => `${n.ran ? " ran" : ""}${n.off ? " off" : ""}${n.failed || (n.error && n.ran) ? " bad" : ""}`;
const line = (on, more = "") => `<div class="ln${on ? " on" : ""}${more}"></div>`;
const chip = (m) => (m ? `<span class="chip ${m[0]}">${esc(m[1])}</span>` : "");
const plainConds = (cs) => cs.map((c) => { const s = c.group ? `${c.title}: ${plainConds(c.conds)}` : c.title; return s; }).join("; ");
const box = (n, sub = "") => { const m = mark(n), show = m && m[0] !== "ok" ? chip(m) : n.loops > 1 || n.times > 1 ? chip(m) : "";
  return `<div class="box k-${n.kind}${cls(n)}"><ha-icon icon="${esc(n.icon)}"></ha-icon><div><small>${esc(n.no)}</small><b>${esc(n.title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}${show}</div></div>`; };
const seq = (nodes, first = true) => nodes.map((n, i) => (i || first ? line(n.passed) : "") + node(n)).join("");
const node = (n) => {
  const sub = n.conds.length ? plainConds(n.conds) : n.waits ? n.waits.map((w) => w.title).join("; ") : "";
  if (n.kind === "condition") return `<div class="st">${box(n, sub)}${n.step && !n.off ? `<div class="no${n.failed ? " on" : ""}">${esc(say("print.stops"))}</div>` : ""}</div>`;
  if (!n.branches.length) return `<div class="st">${box(n, sub)}</div>`;
  if (n.frame) return `<div class="frame${cls(n)}">${box(n, sub)}${n.branches[0].nodes.length ? seq(n.branches[0].nodes) : `${line(n.passed)}<div class="opt">${esc(say("print.branch.no_steps"))}</div>`}</div>`;
  return `<div class="st">${box(n, sub)}</div>${fork(n.branches)}`;
};
const fork = (branches) => `<div class="fork"><svg class="wire top" aria-hidden="true"></svg><div class="cols">${branches.map((b) => `<div class="col${b.ran ? " ran" : ""}${b.done ? " done" : ""}"><div class="opt${b.ran ? " on" : ""}"><b>${esc(b.label)}</b>${b.conds.length ? `<span>${esc(plainConds(b.conds))}</span>` : b.nodes.length ? "" : `<span>${esc(say("print.branch.empty"))}</span>`}</div>${seq(b.nodes)}${line(b.done, " grow")}</div>`).join("")}</div><svg class="wire bot" aria-hidden="true"></svg></div>`;
export const flowHtml = (t) => {
  const many = t.triggers.length > 3, any = t.triggers.some((n) => n.passed), next = t.conditions[0] || t.actions[0], hand = t.traced && !any && (next ? next.passed : t.done); // (run by hand: no trigger, but a path)
  const top = !t.triggers.length ? `<div class="opt">${esc(say("print.trigger.none"))}</div>` : t.triggers.length === 1 ? `<div class="st">${box(t.triggers[0])}</div>`
    : many ? `<div class="pile">${t.triggers.map((n) => box(n)).join("")}</div>` : `<div class="fork start"><div class="cols">${t.triggers.map((n) => `<div class="col${n.passed ? " ran done" : ""}">${box(n)}${line(n.passed, " grow")}</div>`).join("")}</div><svg class="wire bot" aria-hidden="true"></svg></div>`;
  const steps = [...t.conditions, ...t.actions];
  return `<div class="flow${t.traced ? " traced" : ""}"><div class="part">${esc(say("print.part.when"))}</div>${top}${seq(steps)}${steps.length ? "" : `${line(any || hand)}<div class="opt">${esc(say("print.action.none"))}</div>`}${line(t.done)}<div class="end${t.done ? " on" : ""}">${esc(say("print.end"))}</div></div>`;
};

// ---------- The steps, each with everything that is set on it
const rowsHtml = (rows) => (rows.length ? `<dl>${rows.map(([k, v, code]) => `<div><dt>${esc(k)}</dt><dd${code ? ' class="code"' : ""}>${esc(v)}</dd></div>`).join("")}</dl>` : "");
const when = (n) => (n.at == null || n.at < 0.005 || !n.ran ? "" : `<time>+${n.at < 10 ? n.at.toFixed(2) : n.at.toFixed(1)} s</time>`);
// an error is written at the step it happened in, not again at each one around it
const within = (n) => [...n.conds, ...n.branches.flatMap((b) => [...b.conds, ...b.nodes])].some((x) => x.error || within(x));
const step = (n) => {
  const inner = [n.conds.length ? `<div class="sub">${n.conds.map(step).join("")}</div>` : "",
    n.waits ? `<div class="sub">${n.waits.map((w) => `<div class="step"><div class="hd"><ha-icon icon="${esc(w.icon)}"></ha-icon><b>${esc(w.title)}</b></div>${rowsHtml(w.rows)}</div>`).join("")}</div>` : "",
    n.frame ? `<div class="sub">${n.branches[0].nodes.length ? n.branches[0].nodes.map(step).join("") : `<p>${esc(say("print.branch.no_steps"))}</p>`}</div>`
      : n.branches.filter((b) => b.option || b.nodes.length).map((b) => `<div class="sub br${b.ran ? " ran" : ""}"><h4>${b.no ? `<small>${esc(b.no)}</small>` : ""}${esc(b.label)}${b.ran ? chip(["ok", say("print.mark.taken")]) : ""}</h4>${b.conds.map(step).join("")}${b.nodes.length ? b.nodes.map(step).join("") : `<p>${esc(say("print.branch.no_steps"))}</p>`}</div>`).join("")].join("");
  return `<div class="step${cls(n)}"><div class="hd"><ha-icon icon="${esc(n.icon)}"></ha-icon>${n.no ? `<small>${esc(n.no)}</small>` : ""}<b>${esc(n.title)}</b>${when(n)}${chip(mark(n))}</div>${n.error && !within(n) ? `<p class="err">${esc(n.error)}</p>` : ""}${rowsHtml(n.rows)}${inner}</div>`;
};
export const stepsHtml = (t) => [["when", t.triggers, "print.trigger.none"], ["if", t.conditions, ""], ["then", t.actions, "print.action.none"]].filter(([, a, none]) => a.length || none)
  .map(([k, a, none]) => `<h3>${esc(say(`print.part.${k}`))}</h3>${a.length ? a.map(step).join("") : `<p>${esc(say(none))}</p>`}`).join("");

// ---------- The page. It is paper: always dark ink on white, whatever the theme, so its colours are fixed. The bar above it follows the theme
const CSS = `
:host { position:fixed; inset:0; z-index:1000; display:flex; flex-direction:column; background:var(--primary-background-color, #e8eaef); color:var(--halcyon-text, var(--primary-text-color, #1b1f27)); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); font-size:15px; line-height:1.4; }
* { box-sizing:border-box; }
.bar { flex:none; display:flex; flex-wrap:wrap; align-items:center; gap:8px 18px; padding:calc(10px + env(safe-area-inset-top)) 16px 10px; background:var(--halcyon-surface, var(--card-background-color, #fff)); border-bottom:var(--halcyon-line-width, 1px) solid var(--halcyon-line, var(--divider-color, #ccc)); }
.bar h1 { flex:1 1 180px; margin:0; font-size:18px; font-weight:600; }
.bar fieldset { display:flex; flex-wrap:wrap; gap:4px 14px; margin:0; padding:0; border:0; } .bar legend { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
.bar label { display:inline-flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } .bar input { width:20px; height:20px; margin:0; accent-color:var(--halcyon-accent, var(--primary-color)); }
.bar select, .bar button { min-height:44px; font:inherit; color:inherit; border:1px solid var(--halcyon-line, var(--divider-color, #ccc)); background:var(--halcyon-surface-2, var(--secondary-background-color, #f2f3f6)); cursor:pointer; }
.bar select { max-width:240px; padding:0 10px; border-radius:calc(12px * var(--halcyon-round, 1)); } .bar select option { color:#111; background:#fff; }
.bar button { padding:0 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-weight:600; }
.bar .go { border-color:transparent; background:var(--halcyon-on, var(--halcyon-accent, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); } .bar button:disabled { opacity:.5; cursor:default; }
.bar :focus-visible { outline:2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset:2px; }
.bar p { flex-basis:100%; margin:0; font-size:14px; }
.desk { flex:1; min-height:0; overflow:auto; padding:20px 12px 40px; }
.sheet { --ink:#171a21; --mut:#565d6b; --rule:#c9ced8; --soft:#f3f5f8; --go:#1c5fd4; --gos:#e6eefc; --bad:#b3261e; --bads:#fceceb;
  width:calc(186mm + 48px); margin:0 auto; padding:28px 24px; background:#fff; color:var(--ink); color-scheme:light; box-shadow:0 2px 16px rgba(0,0,0,.18); font-family:Figtree, Roboto, "Helvetica Neue", Arial, sans-serif; font-size:12px; line-height:1.4; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.sheet h2 { margin:0; font-size:22px; line-height:1.25; } .sheet > header p { margin:4px 0 0; font-size:13px; white-space:pre-line; }
.facts { display:flex; flex-wrap:wrap; gap:2px 18px; margin-top:8px; color:var(--mut); overflow-wrap:anywhere; } .facts b { color:var(--ink); font-weight:600; }
.run { margin-top:12px; padding:8px 12px; border:1px solid var(--go); border-left-width:4px; border-radius:6px; break-inside:avoid; } .run.bad { border-color:var(--bad); } .run b { font-weight:600; } .run div { display:flex; flex-wrap:wrap; gap:2px 16px; } .run.plain { border-color:var(--rule); }
.key { margin-top:4px; color:var(--mut); } .key span { display:inline-flex; align-items:center; gap:6px; } .key i { width:22px; border-top:2px dashed #9aa1ae; } .key i.on { border-top:4px solid var(--go); }
.sheet section { margin-top:20px; } .sheet section > h2 { font-size:16px; padding-bottom:4px; border-bottom:1px solid var(--rule); break-after:avoid; }
ha-icon { flex:none; --mdc-icon-size:18px; width:18px; height:18px; display:inline-flex; color:var(--mut); }
.chip { display:inline-block; padding:0 7px; border-radius:9px; font-size:10.5px; line-height:17px; font-weight:600; white-space:nowrap; border:1px solid currentColor; } .chip.ok { color:var(--go); background:var(--gos); } .chip.bad { color:var(--bad); background:var(--bads); } .chip.off { color:var(--mut); background:#fff; }
/* the flow chart */
.fit { margin-top:14px; } .flow { width:max-content; min-width:100%; display:flex; flex-direction:column; align-items:center; font-size:11.5px; line-height:1.3; }
.part { font-weight:700; margin-bottom:6px; }
.st, .box, .opt, .no, .end { break-inside:avoid; } .st { position:relative; display:flex; align-items:center; justify-content:center; }
.box { display:flex; gap:8px; width:204px; padding:7px 10px 8px 8px; border:1.5px solid #9aa1ae; border-radius:9px; background:#fff; text-align:left; } .box > div { min-width:0; flex:1; overflow-wrap:anywhere; }
.box small, .step small, h4 small { color:var(--mut); font-size:10.5px; font-weight:600; margin-right:5px; } .box b { font-weight:600; } .box span:not(.chip) { display:block; margin-top:2px; color:var(--mut); font-size:10.5px; } .box .chip { margin-top:4px; display:table; }
.k-condition { border-radius:18px; } .k-choose, .k-if, .k-repeat, .k-parallel, .k-sequence { background:var(--soft); }
.traced .box:not(.ran), .traced .opt:not(.on) { border-style:dashed; } .traced .box:not(.ran) b { font-weight:500; color:#454b57; }
.box.ran { border:2.5px solid var(--go); background:var(--gos); } .box.ran ha-icon { color:var(--go); } .box.bad { border-color:var(--bad); background:var(--bads); } .box.bad ha-icon { color:var(--bad); }
.box.off { border-style:dotted; } .box.off b { text-decoration:line-through; }
.no { position:absolute; left:calc(100% + 8px); width:74px; font-size:10px; color:var(--mut); } .no.on { color:var(--bad); font-weight:700; } .no::before { content:""; display:block; width:16px; border-top:1.5px dashed #9aa1ae; margin-bottom:2px; } .no.on::before { border-top:3px solid var(--bad); }
.ln { position:relative; width:0; height:18px; border-left:1.5px solid #9aa1ae; } .ln:not(.grow)::after { content:""; position:absolute; left:-4.75px; bottom:0; border:4px solid transparent; border-top:6px solid #9aa1ae; border-bottom:0; }
.ln.on { border-left:3.5px solid var(--go); } .ln.on:not(.grow)::after { left:-6.75px; border-width:5px; border-top:7px solid var(--go); border-bottom:0; } .traced .ln:not(.on) { border-left-style:dashed; }
.ln.grow { flex:1 0 12px; height:auto; }
.fork { display:flex; flex-direction:column; align-items:stretch; } .cols { display:flex; gap:14px; align-items:stretch; } .col { display:flex; flex-direction:column; align-items:center; } .start > .cols > .col > .box { width:186px; }
.wire { display:block; width:100%; height:22px; overflow:visible; break-inside:avoid; } .wire path { fill:none; stroke:#9aa1ae; stroke-width:1.5; } .traced .wire path { stroke-dasharray:4 3; } .wire path.on { stroke:var(--go); stroke-width:3.5; stroke-dasharray:none; }
.opt { max-width:204px; padding:4px 11px; border:1.5px solid #9aa1ae; border-radius:14px; text-align:center; overflow-wrap:anywhere; } .opt b { font-weight:600; } .opt span { display:block; color:var(--mut); font-size:10.5px; } .opt.on { border:2.5px solid var(--go); }
.frame { display:flex; flex-direction:column; align-items:center; padding:10px 12px 14px; border:1.5px dashed #9aa1ae; border-radius:14px; } .frame.ran { border:2px solid var(--go); }
.pile { display:grid; grid-template-columns:repeat(2, auto); gap:6px; padding:8px; border:1.5px solid var(--rule); border-radius:12px; }
.end { padding:3px 16px; border:1.5px solid #9aa1ae; border-radius:14px; font-weight:600; } .end.on { border:2.5px solid var(--go); }
/* a fork that is too wide for the sheet: its branches one under the other, beside a rail */
.fork.tall > .cols { flex-direction:column; gap:12px; margin-top:12px; } .fork.tall > .cols > .col { align-items:flex-start; padding-left:14px; border-left:3px solid var(--rule); } .fork.tall > .cols > .col.ran { border-left:5px solid var(--go); } .fork.tall > .wire { display:none; }
.fork.tall > .cols > .col > .opt { max-width:none; text-align:left; } .fork.tall > .cols > .col > .ln { margin-left:24px; } .fork.tall > .cols > .col > .grow { display:none; }
/* the steps */
.sheet h3 { margin:14px 0 6px; font-size:13px; break-after:avoid; } .step { margin-top:6px; padding:7px 10px; border:1px solid var(--rule); border-radius:8px; background:#fff; } .step:not(:has(.sub)) { break-inside:avoid; }
.hd { display:flex; align-items:center; flex-wrap:wrap; gap:3px 7px; break-inside:avoid; break-after:avoid; } .hd b { flex:1 1 200px; min-width:0; font-size:12.5px; font-weight:600; overflow-wrap:anywhere; } .hd small { margin:0; } .hd time { color:var(--mut); font-variant-numeric:tabular-nums; }
.step.ran { border-left:4px solid var(--go); } .step.bad { border-left:4px solid var(--bad); } .step.off > .hd b { text-decoration:line-through; } .sheet .err { margin:4px 0 0 25px; color:var(--bad); white-space:pre-line; overflow-wrap:anywhere; }
dl { margin:5px 0 0 25px; } dl div { display:flex; gap:10px; margin-top:2px; } dt { flex:none; width:108px; color:var(--mut); overflow-wrap:anywhere; } dd { flex:1; min-width:0; margin:0; white-space:pre-line; overflow-wrap:anywhere; } dd.code { white-space:pre-wrap; font:11px/1.45 ui-monospace, Menlo, Consolas, "Roboto Mono", monospace; }
.sub { margin:7px 0 2px 25px; } .sub.br { padding-left:10px; border-left:2px solid var(--rule); } .sub.br.ran { border-left:4px solid var(--go); } h4 { display:flex; align-items:center; gap:7px; margin:0; font-size:12px; break-after:avoid; } h4 small { margin:0; } .sub p, section > p { margin:5px 0; color:var(--mut); }
/* the YAML */
.yaml { margin-top:10px; font:11px/1.55 ui-monospace, Menlo, Consolas, "Roboto Mono", monospace; } .yl { padding-left:calc(var(--d) * 2ch + 4ch); text-indent:-4ch; white-space:pre-wrap; overflow-wrap:anywhere; break-inside:avoid; } .yl:nth-child(-n+8) { break-after:avoid; } .yl:nth-last-child(-n+4) { break-before:avoid; } .yl b { color:#1b4e9b; font-weight:600; } .yl i { font-style:normal; color:var(--mut); }
@media print {
  :host { position:static; display:block; background:none; } .bar { display:none; } .desk { overflow:visible; padding:0; }
  .sheet { width:186mm; max-width:100%; margin:0; padding:0; box-shadow:none; zoom:1 !important; }
}`;
// On paper there is only this page: everything else of Home Assistant steps aside, and the document may be longer than the window
const PAGE = `@page { margin:12mm; } @media print { html, body { height:auto !important; min-height:0 !important; overflow:visible !important; background:#fff !important; } body > :not(halcyon-print) { display:none !important; } }`;

const KEEP = "halcyon-print";
const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { return {}; } };
const keep = (v) => { try { localStorage.setItem(KEEP, JSON.stringify(v)); } catch { /* blocked or full */ } };
const Base = globalThis.HTMLElement || class {}; // (Node has none, and the tests only need the first half)

class HalcyonPrint extends Base {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._show = { flow: true, steps: true, yaml: true, ...kept() }; }

  // from: Home Assistant's editor or traces page, the one the button is on
  async start(from) {
    const h = this._h = document.querySelector("home-assistant")?.hass || from.hass;
    this._back = document.activeElement; this._root = document.querySelector("home-assistant");
    this.setAttribute("role", "dialog"); this.setAttribute("aria-modal", "true");
    try { const r = await h.callWS({ type: "halcyon/texts", language: h.locale?.language || h.language || "en" }); setWords(r.texts, h.locale?.language); } catch { /* English */ }
    this.setAttribute("aria-label", say("print.title"));
    const page = this._page = document.createElement("style"); page.textContent = PAGE; document.head.append(page);
    this._keys = (e) => { if (e.key === "Escape") { e.stopPropagation(); this.close(); } };
    this._gone = () => this.close();
    addEventListener("keydown", this._keys, true); addEventListener("popstate", this._gone); addEventListener("location-changed", this._gone);
    this._fits = () => this._fit(); addEventListener("resize", this._fits);
    document.body.append(this); if (this._root) this._root.inert = true;
    this._draw(); this.shadowRoot.querySelector(".x").focus();
    try { await this._load(from, h); } catch (e) { this._error = say("print.failed", { error: e?.message || e?.error || String(e) }); }
    if (this.isConnected) this._draw();
  }

  async _load(from, h) {
    const traced = from.localName === "ha-automation-trace", id = String(from.automationId || from.config?.id || from._trace?.item_id || "");
    const state = this._state = Object.values(h.states).find((s) => s.entity_id.startsWith("automation.") && String(s.attributes.id) === id);
    // what is on the screen: in the editor that is with the changes that aren't saved yet, on the traces page the automation as it was at that run
    let written = traced ? from._trace?.config : from.config;
    if (traced && written && !written.use_blueprint && from._trace.blueprint_inputs?.use_blueprint) written = { ...from._trace.blueprint_inputs, alias: written.alias, description: written.description };
    if (!written && state) written = (await h.callWS({ type: "automation/config", entity_id: state.entity_id })).config;
    if (!written) throw new Error(say("print.empty"));
    this._written = written; this._config = written;
    // a blueprint's own steps, with what was filled in
    const bp = written.use_blueprint;
    if (bp?.path) {
      if (traced) this._config = from._trace.config;
      else this._config = { ...written, ...(await h.callWS({ type: "blueprint/substitute", domain: "automation", path: bp.path, input: bp.input || {} })).substituted_config };
    }
    const all = JSON.stringify(this._config), reg = {};
    const names = ["services", "triggers", "conditions", "device_automation"].map((k) => h.loadBackendTranslation?.(k)?.catch?.(() => null));
    // device steps name an entity by its registry ID, which only the registry knows
    if (/"device_id"/.test(all)) try { for (const e of await h.callWS({ type: "config/entity_registry/list" })) reg[e.id] = e.entity_id; } catch { /* the IDs stay */ }
    await Promise.all(names);
    this._h = document.querySelector("home-assistant")?.hass || h; // with the names in it
    this._tell = teller(this._h, reg);
    this._id = id; this._runs = [];
    if (id) try { this._runs = (await h.callWS({ type: "trace/list", domain: "automation", item_id: id })).filter((r) => !r.not_triggered).sort((a, b) => (a.timestamp.start < b.timestamp.start ? 1 : -1)); } catch { /* no traces: an older run, or not allowed */ }
    const want = traced ? from._trace?.run_id : this._runs[0]?.run_id;
    if (traced && want && !this._runs.some((r) => r.run_id === want)) this._runs.unshift(from._trace);
    this._run = want || ""; if (traced && from._trace) this._trace = from._trace; else await this._read();
    this._ready = true;
  }

  async _read() {
    this._trace = null; this._runBad = false; const run = this._run;
    if (!run) return;
    try { const t = await this._h.callWS({ type: "trace/get", domain: "automation", item_id: this._id, run_id: run }); if (run === this._run) this._trace = t; } catch { this._runBad = true; }
  }

  close() {
    removeEventListener("keydown", this._keys, true); removeEventListener("popstate", this._gone); removeEventListener("location-changed", this._gone); removeEventListener("resize", this._fits);
    if (this._root) this._root.inert = false;
    this._page?.remove(); this.remove(); this._back?.focus?.();
  }

  _time(t, long) { try { return new Intl.DateTimeFormat(this._h.locale?.language || "en", { dateStyle: long ? "long" : "medium", timeStyle: long ? "short" : "medium", timeZone: this._h.locale?.time_zone === "server" ? this._h.config?.time_zone : undefined, hour12: { 12: true, 24: false }[this._h.locale?.time_format] }).format(new Date(t)); } catch { return String(t); } }

  _sheet() {
    const h = this._h, w = this._written, s = this._state, show = this._show, t0 = this._trace, same = !!t0 && sameSteps(t0.config, this._config);
    const t = tree(this._config, this._tell, same ? t0 : null), ent = h.entities?.[s?.entity_id], area = h.areas?.[ent?.area_id || h.devices?.[ent?.device_id]?.area_id]?.name;
    const facts = [s && [say("print.row.entity_id"), s.entity_id], s && [say("print.head.state"), say(s.state === "off" ? "print.head.off" : "print.head.on")], [say("print.head.mode"), `${this._config.mode || "single"}${this._config.max ? ` (${this._config.max})` : ""}`], area && [say("print.head.area"), area], w.use_blueprint && [say("print.head.blueprint"), w.use_blueprint.path]].filter(Boolean);
    let run = "";
    if (t0 && same) {
      const a = Date.parse(t0.timestamp.start), b = Date.parse(t0.timestamp.finish), end = t0.state === "running" ? "running" : t0.script_execution || "running", bad = /^(failed|error|disallowed|aborted)/.test(end);
      run = `<div class="run${bad ? " bad" : ""}"><div><b>${esc(say("print.ran.at", { when: this._time(a) }))}</b><span>${esc(EN[`print.end.${end}`] ? say(`print.end.${end}`) : pretty(end))}</span>${b >= a ? `<span>${esc(say("print.ran.took", { time: say("print.time.s", { n: ((b - a) / 1000).toFixed(b - a < 10000 ? 2 : 0) }) }))}</span>` : ""}</div><div>${esc(t0.trigger ? say("print.ran.by", { trigger: t.triggers.find((n) => n.ran)?.title || t0.trigger }) : say("print.ran.hand"))}</div>${t0.error ? `<div>${esc(t0.error)}</div>` : ""}${show.flow ? `<div class="key"><span><i class="on"></i>${esc(say("print.key.ran"))}</span><span><i></i>${esc(say("print.key.not"))}</span></div>` : ""}</div>`;
    } else if (t0 || this._runBad || (!this._runs.length && this._id)) run = `<div class="run plain">${esc(say(t0 ? "print.changed" : this._runBad ? "print.run_failed" : "print.no_runs"))}</div>`;
    const { id, ...code } = w; // (Home Assistant's own number for it, which its YAML editor leaves out too)
    const parts = [show.flow && `<section><h2>${esc(say("print.flow"))}</h2><div class="fit">${flowHtml(t)}</div></section>`, show.steps && `<section><h2>${esc(say("print.steps"))}</h2>${stepsHtml(t)}</section>`, show.yaml && `<section><h2>${esc(say("print.yaml"))}</h2><div class="yaml">${yamlHtml(code)}</div></section>`].filter(Boolean);
    return `<header><h2>${esc(w.alias || say("print.unnamed"))}</h2>${w.description ? `<p>${esc(w.description)}</p>` : ""}<div class="facts">${facts.map(([k, v]) => `<span>${esc(k)}: <b>${esc(v)}</b></span>`).join("")}<span>${esc(say("print.printed", { when: this._time(Date.now(), true) }))}</span></div>${run}</header>${parts.join("") || `<section><p>${esc(say("print.nothing"))}</p></section>`}`;
  }

  _draw() {
    const r = this.shadowRoot, was = r.activeElement?.dataset?.k, scroll = r.querySelector(".desk")?.scrollTop || 0, ready = this._ready && !this._error, app = !!(window.externalApp || window.externalAppV2 || window.webkit?.messageHandlers?.getExternalAuth);
    r.innerHTML = `<style>${CSS}</style><div class="bar"><h1>${esc(say("print.title"))}</h1>
      ${ready ? `<fieldset><legend>${esc(say("print.show"))}</legend>${["flow", "steps", "yaml"].map((k) => `<label><input type="checkbox" data-k="${k}" ${this._show[k] ? "checked" : ""}>${esc(say(`print.${k}`))}</label>`).join("")}</fieldset>
      ${this._runs.length ? `<label>${esc(say("print.run"))}<select data-k="run"><option value="">${esc(say("print.run_none"))}</option>${this._runs.map((x) => `<option value="${esc(x.run_id)}" ${x.run_id === this._run ? "selected" : ""}>${esc(this._time(x.timestamp.start))}</option>`).join("")}</select></label>` : ""}` : ""}
      ${app ? "" : `<button class="go" data-k="go" ${ready ? "" : "disabled"}>${esc(say("print.go"))}</button>`}<button class="x" data-k="x">${esc(say("print.close"))}</button>${app ? `<p>${esc(say("print.in_app"))}</p>` : ""}</div>
      <div class="desk">${ready ? `<article class="sheet">${this._sheet()}</article>` : `<p role="status">${esc(this._error || say("print.loading"))}</p>`}</div>`;
    r.querySelector(".x").onclick = () => this.close();
    const go = r.querySelector(".go"); if (go) go.onclick = () => this.print();
    for (const x of r.querySelectorAll("input")) x.onchange = () => { this._show = { ...this._show, [x.dataset.k]: x.checked }; keep(this._show); this._draw(); };
    const sel = r.querySelector("select"); if (sel) sel.onchange = async () => { this._run = sel.value; await this._read(); this._draw(); };
    if (was) r.querySelector(`[data-k="${was}"]`)?.focus();
    this._lay(); this._fit(); r.querySelector(".desk").scrollTop = scroll;
  }

  // Make the chart fit the sheet, then draw its forks. The innermost forks are the first to put their branches one under the other
  _lay() {
    const fit = this.shadowRoot.querySelector(".fit"), flow = fit?.querySelector(".flow"); if (!flow) return;
    const forks = [...flow.querySelectorAll(".fork:not(.start)")].map((f) => { let d = 0; for (let p = f.parentElement; p; p = p.parentElement) if (p.classList.contains("fork")) d++; return [d, f]; }).sort((a, b) => b[0] - a[0]);
    // the note beside a condition sticks out of the chart's own width
    const width = () => { const a = flow.getBoundingClientRect(), k = a.width / flow.offsetWidth || 1; let l = 0, r = flow.offsetWidth; for (const x of flow.querySelectorAll(".no")) { const b = x.getBoundingClientRect(); l = Math.min(l, (b.left - a.left) / k); r = Math.max(r, (b.right - a.left) / k); } return r - l; };
    const room = fit.clientWidth;
    for (const [, f] of forks) { if (room / width() >= 0.68) break; f.classList.add("tall"); }
    for (const f of flow.querySelectorAll(".fork:not(.tall)")) {
      const cols = [...f.querySelector(":scope > .cols").children], w = f.offsetWidth, mid = w / 2, at = cols.map((c) => c.offsetLeft - f.offsetLeft + c.offsetWidth / 2);
      for (const svg of f.querySelectorAll(":scope > .wire")) {
        const top = svg.classList.contains("top"), H = 22, y = 11;
        svg.setAttribute("viewBox", `0 0 ${w} ${H}`);
        const path = (x) => { const r = Math.min(8, Math.abs(x - mid) / 2), s = Math.sign(x - mid), [a, b] = top ? [mid, x] : [x, mid], d = top ? s : -s; return r < 4 ? `M${a} 0L${b} ${H}` : `M${a} 0V${y - r}Q${a} ${y} ${a + d * r} ${y}H${b - d * r}Q${b} ${y} ${b} ${y + r}V${H}`; };
        svg.innerHTML = [false, true].flatMap((on) => cols.map((c, i) => (c.classList.contains(top ? "ran" : "done") === on ? `<path class="${on ? "on" : ""}" d="${path(at[i])}"/>` : ""))).join("");
      }
    }
    const k = Math.min(1, room / width());
    if (k < 1) flow.style.zoom = k;
  }

  // On a small screen the whole sheet is shown smaller; on paper it has its own size (zoom:1 in the print rules)
  _fit() { const d = this.shadowRoot.querySelector(".desk"), s = d?.querySelector(".sheet"); if (!s) return; s.style.zoom = ""; const k = Math.min(1, (d.clientWidth - 24) / s.offsetWidth); if (k < 1) s.style.zoom = k; }

  print() { const was = document.title; document.title = this._written.alias || was; try { window.print(); } finally { document.title = was; } } // the title is the name a PDF gets
}
if (globalThis.customElements && !customElements.get("halcyon-print")) customElements.define("halcyon-print", HalcyonPrint);

export const open = (from) => { document.querySelector("halcyon-print")?.close(); const p = document.createElement("halcyon-print"); return p.start(from); };
