// Tests what the setup wizard makes of a home: which devices it finds, where they go, what the one-tap modes switch and the
// dashboard it builds, whose cards must all accept their configuration. Run from the repository root: node tests/test_wizard.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CARDS, loadCards } from "./cards_node.mjs";

const reg = loadCards(), dir = path.dirname(CARDS);
const copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-")), "build.mjs"); // Node reads a .js file as an old-style script
fs.copyFileSync(path.join(dir, "halcyon-wizard-build.js"), copy);
const W = await import(pathToFileURL(copy).href);
const ALL = JSON.parse(fs.readFileSync(path.join(dir, "languages", "en.json"), "utf8"));

// A made-up home: [entity id, state, attributes, { area, device, platform, ... }]
const home = (rows, areas = { living_room: "Living room", kitchen: "Kitchen", bedroom: "Bedroom" }) => {
  const h = { states: {}, entities: {}, devices: {}, areas: Object.fromEntries(Object.entries(areas).map(([k, name]) => [k, { area_id: k, name, labels: [] }])) };
  for (const [id, state, attributes = {}, r = {}] of rows) {
    h.states[id] = { entity_id: id, state, attributes: { friendly_name: id.split(".")[1].replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), ...attributes } };
    if (r.none) continue; // from YAML, without a place in Home Assistant's list
    if (r.device) h.devices[r.device] ||= { id: r.device, area_id: r.room || null, labels: [] };
    h.entities[id] = { entity_id: id, area_id: r.area || null, device_id: r.device || null, platform: r.platform || "test", labels: r.labels || [], hidden: r.hidden, entity_category: r.category };
  }
  return h;
};
const DIM = { supported_color_modes: ["brightness"], brightness: 128 }, TV = { device_class: "tv", supported_features: 384 };
const FULL = [
  ["light.living_room", "on", DIM, { area: "living_room" }], ["light.kitchen", "off", { supported_color_modes: ["onoff"] }, { area: "kitchen" }], ["light.bedroom", "off", DIM, { area: "bedroom" }],
  ["switch.fridge", "on", {}, { area: "kitchen" }], ["climate.living_room", "heat", { current_temperature: 21, temperature: 22, supported_features: 385, hvac_modes: ["heat", "off"] }, { area: "living_room" }],
  ["media_player.tv", "off", TV, { area: "living_room", device: "tv" }], ["remote.tv", "off", {}, { device: "tv" }], ["media_player.speaker", "idle", { supported_features: 0 }, { area: "kitchen" }],
  ["vacuum.robot", "docked", { supported_features: 8192 }, { device: "robot" }], ["sensor.robot_battery", "80", { device_class: "battery", unit_of_measurement: "%" }, { device: "robot" }], ["switch.robot_child_lock", "off", {}, { device: "robot" }],
  ["camera.door", "idle", {}, { device: "cam" }], ["camera.door_low", "idle", {}, { device: "cam" }], ["light.door_status", "on", {}, { device: "cam" }],
  ["lock.front_door", "locked", {}, {}], ["binary_sensor.window", "off", { device_class: "window" }, { area: "bedroom" }], ["cover.blind", "open", { current_position: 40 }, { area: "bedroom" }], ["cover.garage", "closed", { device_class: "garage" }, {}],
  ["fan.purifier", "on", {}, { area: "bedroom", device: "air" }], ["sensor.purifier_pm25", "4", { device_class: "pm25", unit_of_measurement: "µg/m³" }, { device: "air" }],
  ["sensor.living_room_temperature", "21.4", { device_class: "temperature", unit_of_measurement: "°C" }, { area: "living_room" }], ["sensor.outside_temperature", "4", { device_class: "temperature", unit_of_measurement: "°C" }, {}], ["sensor.living_room_humidity", "45", { device_class: "humidity", unit_of_measurement: "%" }, { area: "living_room" }],
  ["sensor.home_energy", "1200", { device_class: "energy", unit_of_measurement: "kWh", state_class: "total_increasing" }, {}], ["sensor.fridge_energy", "40", { device_class: "energy", unit_of_measurement: "kWh" }, {}], ["sensor.home_power", "300", { device_class: "power", unit_of_measurement: "W" }, {}],
  ["weather.home", "sunny", { temperature: 4 }, {}], ["person.sam", "home", { device_trackers: ["device_tracker.phone"] }, { none: true }], ["person.kim", "unknown", { device_trackers: [] }, { none: true }], ["calendar.family", "off", {}, {}],
  ["light.hidden", "on", {}, { hidden: true }], ["light.labelled", "on", {}, { labels: ["halcyon_hide"] }], ["switch.led", "on", {}, { category: "config" }],
];
const cards = (x) => (Array.isArray(x) ? x.flatMap(cards) : x && typeof x === "object" ? [...(typeof x.type === "string" && x.type.startsWith("custom:") ? [x] : []), ...Object.values(x).flatMap(cards)] : []);
// every card is one of Halcyon's and takes its configuration, and every entity in it is in the home
const sound = (h, d) => {
  assert.ok(d.views.length); assert.deepEqual(d.halcyon.phone_nav, d.views.slice(0, 5).map((v) => v.path));
  for (const v of d.views) { assert.equal(v.type, "sections"); assert.ok(v.sections.length, v.path); for (const s of v.sections) assert.ok(s.cards.length && s.column_span <= 3, `${v.path}: an empty section`); }
  for (const c of cards(d)) { const el = reg.get(c.type.slice(7)); assert.ok(el, `${c.type} is not a card`); const { grid_options, visibility, ...cfg } = c; new el().setConfig(cfg); }
  const text = JSON.stringify(d); assert.ok(!/undefined|null|NaN|wizard\./.test(text), text.match(/.{40}(undefined|null|NaN|wizard\.).{20}/)?.[0]);
  for (const [, id] of text.matchAll(/"((?:light|switch|climate|media_player|vacuum|camera|lock|cover|fan|sensor|binary_sensor|weather|person|calendar|remote)\.\w+)"/g)) assert.ok(h.states[id], `${id} is not in the home`);
};
const find = (d, type, page = "home") => cards(d.views.find((v) => v.path === page)).filter((c) => c.type === `custom:halcyon-${type}-card`);
const MADE = { url: "halcyon-home", helper: "input_select.house_mode", modes: Object.fromEntries(W.MODES.map(([m]) => [m, `script.halcyon_mode_${m}`])) };

const tests = {
  "a full home: every page, sound cards"() {
    const h = home(FULL), d = W.build(h, {}, MADE); sound(h, d);
    assert.deepEqual(d.views.map((v) => v.path), ["home", "rooms", "cameras", "vacuum", "media", "energy"]);
    for (const t of ["welcome", "devices", "energy", "camera", "weather", "climate", "security", "people", "agenda"]) assert.equal(find(d, t).length, 1, t);
    assert.equal(find(d, "modes").length, 2); // the big one, and the slim one on phones
    assert.equal(find(d, "devices")[0].entities.length, 6); assert.equal(find(d, "room", "rooms").length, 3);
  },
  "every layout: sound cards, whole rows, the same pages"() {
    const h = home(FULL); assert.deepEqual(W.layoutsFor(h, {}), W.LAYOUTS.map(([l]) => l));
    for (const [layout] of W.LAYOUTS) { const d = W.build(h, { layout }, MADE); sound(h, d); assert.deepEqual(d.views.map((v) => v.path), ["home", "rooms", "cameras", "vacuum", "media", "energy"], layout); assert.equal(find(d, "welcome").length, 1, layout); assert.ok(find(d, "modes").length, layout); }
    assert.equal(find(W.build(h, { layout: "rooms" }, MADE), "room").length, 3); assert.equal(find(W.build(h, { layout: "rooms" }, MADE), "room", "rooms").length, 0); assert.equal(find(W.build(h, { layout: "wall" }, MADE), "welcome")[0].clock, true); assert.equal(find(W.build(h, { layout: "cameras" }, MADE), "camera")[0].live, true);
    assert.deepEqual(W.build(h, { layout: "gone" }, MADE), W.build(h, {}, MADE)); // an unknown one is the first
  },
  "every layout: what matters now, once on a wide screen and once on a phone"() {
    const h = home(FULL), seen = (c, phone) => { const q = c.visibility?.[0]?.media_query; return !q || q.includes("max-width") === phone; };
    for (const [layout] of W.LAYOUTS) for (const phone of [false, true]) {
      const secs = W.build(h, { layout }, MADE).views[0].sections.filter((s) => seen(s, phone)), row = secs.flatMap((s) => s.cards).filter((c) => seen(c, phone)), list = row.flatMap((c) => (c.cards && c.type.includes("-page-") ? c.cards : [c])), now = list.filter((c) => c.type.includes("right-now")), at = list.indexOf(now[0]);
      assert.equal(now.length, 1, layout); assert.equal(at, phone || layout === "wall" ? 1 : 0, layout); // under the greeting on a phone, and under the clock on a wall tablet
      assert.equal(secs[0].column_span, !phone && layout !== "wall" ? 3 : secs[0].column_span, layout);
      assert.equal(now[0].show.includes("vacuum"), !phone, layout); assert.equal(now[0].show.includes("media"), !phone && layout === "wall", layout); // the Welcome card beside it shows those
      for (const k of ["safety", "climate", "doors", "locks", "appliances", "lights"]) assert.ok(now[0].show.includes(k), k); assert.ok(!now[0].show.includes("timers"));
      // and right beside it, once, whether everything still works: never two lines under each other, and no smoke sensor in both
      const well = list.filter((c) => c.type.includes("health")); assert.equal(well.length, 1, layout); assert.equal(list.indexOf(well[0]), at + 1, layout); assert.equal(well[0].safety, false, layout);
      if (phone || layout === "wall") { assert.equal(now[0].grid_options.columns + well[0].grid_options.columns, 12, layout); assert.ok(now[0].max <= 3); } else { assert.equal(row[0].widths, "2, 1", layout); assert.equal(row[0].cards.length, 2, layout); }
    }
  },
  "whether everything still works: each switch on its own, and what the person left off"() {
    const h = home(FULL), all = (d, t) => cards(d).filter((c) => c.type.includes(t));
    for (const [layout] of W.LAYOUTS) for (const now of [true, false]) for (const health of [true, false]) {
      const d = W.build(h, { layout, now, health }, MADE); sound(h, d); assert.equal(all(d, "right-now").length, now ? 2 : 0, layout); assert.equal(all(d, "health").length, health ? 2 : 0, layout);
      for (const c of all(d, "health")) { assert.equal(c.safety, now ? false : undefined, layout); if (!now) assert.equal(c.grid_options.columns, "full", layout); } // alone it counts everything, over the whole width
      if (!health) for (const c of all(d, "right-now")) { assert.equal(c.grid_options.columns, "full", layout); assert.equal(c.max, undefined, layout); }
      // the greeting on a phone tells about batteries only when the Health card doesn't
      assert.equal(find(d, "welcome")[0].phone_now.alerts.some((x) => x.entity === "sensor.robot_battery"), !health, layout);
      assert.ok(!all(d, "today").length);
    }
    for (const c of all(W.hideThing(W.build(h, { hide: ["light.kitchen"] }, MADE), "light.shed"), "health")) assert.ok(c.hide.includes("light.kitchen") && c.hide.includes("light.shed"));
    assert.equal(W.hasHealth(h), true); assert.equal(W.hasHealth(home([["light.a", "on"], ["sensor.t", "4"]])), false); assert.equal(W.hasHealth(home([["lock.a", "locked"]])), true);
    const phone = home([["sensor.p", "9", { device_class: "battery" }, { device: "p", platform: "mobile_app" }]]); assert.equal(W.hasHealth(phone), false);
  },
  "what matters now: can be left out, and leaves out what the person left off"() {
    const h = home(FULL), all = (d) => cards(d).filter((c) => c.type.includes("right-now"));
    for (const [layout] of W.LAYOUTS) { const d = W.build(h, { layout, now: false }, MADE); sound(h, d); assert.equal(all(d).length, 0, layout); }
    for (const c of all(W.build(h, { hide: ["light.kitchen"], have: { vacuum: false } }, MADE))) assert.ok(c.hide.includes("light.kitchen") && c.hide.includes("vacuum.robot"));
    for (const c of all(W.hideThing(W.build(h, {}, MADE), "light.shed"))) assert.ok(c.hide.includes("light.shed"));
    assert.equal(W.hasNow(h, {}), true); assert.equal(W.hasNow(home([["sensor.t", "4"], ["media_player.tv", "on", TV], ["cover.blind", "open"]]), {}), false); assert.equal(W.hasNow(home([["light.a", "on"]]), { hide: ["light.a"] }), false); // a line that could never say anything
    assert.equal(W.hasNow(home([["binary_sensor.leak", "off", { device_class: "moisture" }]]), {}), true);
  },
  "a layout is only offered when it has something to show"() {
    assert.deepEqual(W.layoutsFor(home([], {}), {}), ["classic"]);
    const h = home([["light.lamp", "on"]], {}); assert.deepEqual(W.layoutsFor(h, {}), ["classic", "simple", "wall"]); assert.deepEqual(W.build(h, { layout: "cameras" }, MADE), W.build(h, {}, MADE));
  },
  "an empty home still gives a dashboard"() {
    const h = home([], {}), d = W.build(h, {}, {}); sound(h, d); assert.deepEqual(d.views.map((v) => v.path), ["home"]); assert.match(JSON.stringify(d), /\/halcyon-setup/);
    const only = home([["light.lamp", "on", {}, { none: true }]], {}); sound(only, W.build(only, {}, {}));
  },
  "each kind of device alone"() {
    for (const row of FULL.filter(([, , , r]) => !r?.hidden && !r?.labels && !r?.category)) { const h = home([row]); for (const layout of W.layoutsFor(h, {})) { sound(h, W.build(h, { layout }, MADE)); sound(h, W.build(h, { layout, modes: { off: true } }, MADE)); } }
  },
  "devices: no settings, no second stream, nothing hidden"() {
    const ids = W.things(home(FULL)).map((t) => t.id);
    for (const id of ["switch.robot_child_lock", "light.door_status", "camera.door_low", "light.hidden", "light.labelled", "switch.led"]) assert.ok(!ids.includes(id), id);
    for (const id of ["switch.fridge", "camera.door", "vacuum.robot"]) assert.ok(ids.includes(id), id);
  },
  "the best fit for each place"() {
    const P = W.picks(home(FULL)); assert.equal(P.inside, "sensor.living_room_temperature"); assert.equal(P.energy, "sensor.home_energy"); assert.equal(P.power, "sensor.home_power"); assert.equal(P.players[0], "media_player.tv"); assert.equal(P.remote, "remote.tv");
    assert.equal(W.picks(home([["sensor.fridge_energy", "4", { device_class: "energy" }]])).energy, undefined); // one plug's meter isn't the home's
    assert.equal(W.picks(home(FULL), { prefs: { energy_sources: [{ type: "grid", stat_energy_from: "sensor.fridge_energy" }] } }).energy, "sensor.fridge_energy");
  },
  "what the person picked wins, and none means none"() {
    const h = home(FULL), d = W.build(h, { pick: { climate: "", inside: "sensor.outside_temperature" }, tiles: ["light.bedroom", "switch.fridge", "light.gone"], names: { "light.bedroom": "Night lamp" }, hide: ["vacuum.robot"], price: 0.2, title: "Ours" }, MADE); sound(h, d);
    assert.equal(find(d, "climate").length, 0); assert.equal(d.title, "Ours"); assert.deepEqual(find(d, "devices")[0].entities.map((e) => e.name), ["Night lamp", "Fridge"]);
    assert.ok(!d.views.some((v) => v.path === "vacuum")); assert.deepEqual(find(d, "devices", "rooms")[0].hide, ["vacuum.robot"]); assert.equal(find(d, "energy")[0].price, 0.2);
    assert.ok(!JSON.stringify(W.build(h, { pages: { media: false } }, MADE).views.map((v) => v.path)).includes("media"));
  },
  "a kind that is unticked stays off the dashboard"() {
    const h = home(FULL), d = W.build(h, { have: { vacuum: false, energy: false, weather: false, lights: true } }, MADE); sound(h, d);
    assert.deepEqual(d.views.map((v) => v.path), ["home", "rooms", "cameras", "media"]); assert.equal(find(d, "weather").length, 0); assert.ok(find(d, "devices", "rooms")[0].hide.includes("vacuum.robot"));
  },
  "rooms guessed from names"() {
    const h = home([], { a: "Living room", b: "Living room 2", c: "Küche" });
    assert.equal(W.guessRoom(h, "Living Room Lights"), "a"); assert.equal(W.guessRoom(h, "Living room 2 fan"), "b"); assert.equal(W.guessRoom(h, "KUCHE lamp"), "c"); assert.equal(W.guessRoom(h, "Livingroomish"), null);
  },
  "modes: never a plug, only what a device can do"() {
    const h = home(FULL), steps = (m, a = {}) => W.modeSteps(h, a, m, "input_select.house_mode");
    for (const [m] of W.MODES) { assert.equal(steps(m)[0].action, "input_select.select_option"); assert.ok(!JSON.stringify(steps(m)).includes("switch.")); }
    const movie = steps("movie"); assert.deepEqual(movie[1].data, { brightness_pct: 20 }); assert.deepEqual(movie[1].target.entity_id, ["light.living_room"]);
    assert.deepEqual(steps("good_night").find((s) => s.action === "media_player.turn_off").target.entity_id, ["media_player.tv"]); // the speaker can't be turned off
    assert.ok(!JSON.stringify(steps("away")).includes("climate.")); // heating only when the person asks
    assert.ok(steps("away", { modes: { acts: { away: { climate: "off" } } } }).some((s) => s.action === "climate.turn_off"));
    assert.equal(W.modeText(h, {}, "good_night"), "Lights off, TV off"); assert.deepEqual(W.modesOn(home([]), {}), []);
  },
  "a mode helper of their own is used as it is"() {
    const h = home([...FULL, ["input_select.home_mode", "Home", { options: ["Home", "Away"] }], ["script.home", "off"], ["script.away", "off"]]), d = W.build(h, {}, {});
    assert.equal(find(d, "modes")[0].entity, "input_select.home_mode"); assert.deepEqual(find(d, "modes")[0].entities.map((e) => e.entity), ["script.home", "script.away"]);
  },
  "the mark sees a change and not the order of keys"() {
    assert.equal(W.markOf({ a: 1, b: [1, { c: 2, d: 3 }] }), W.markOf({ b: [1, { d: 3, c: 2 }], a: 1 })); assert.notEqual(W.markOf({ a: 1 }), W.markOf({ a: 2 })); assert.notEqual(W.markOf([1, 2]), W.markOf([2, 1]));
  },
  "words: English, and a person's own on top"() {
    for (const [k, v] of Object.entries(W.EN)) assert.equal(ALL[k], v);
    W.setWords({ "wizard.next": "Suivant", "wizard.step_of": "{n} sur {all}" }, "fr"); assert.equal(W.say("wizard.next"), "Suivant"); assert.equal(W.say("wizard.step_of", { n: 1, all: 6 }), "1 sur 6"); assert.equal(W.say("wizard.back"), "Back");
    W.setWords({}, "fr"); assert.equal(W.say("wizard.next"), "Next");
  },
  "shorter names: only where the name needs it"() {
    const h = home([["light.a", "on", { friendly_name: "Hue Color + White A19 4F2C" }, { area: "kitchen" }], ["light.b", "on", { friendly_name: "Philips Hue bulb 1" }, { area: "kitchen" }], ["light.c", "on", { friendly_name: "Desk lamp" }], ["switch.d", "on", { friendly_name: "shelly_plug_a8032abe54dc" }],
      ["light.e", "on", { friendly_name: "Night lamp Night lamp" }], ["light.f", "on", { friendly_name: "Hallway LED strip" }], ["cover.g", "open", { friendly_name: "Facade" }], ["light.k", "on", { friendly_name: "Kitchen light" }, { area: "kitchen" }], ["light.m", "on", { friendly_name: "Decade cafe lamp" }]]);
    const got = Object.fromEntries(W.tidyNames(h, {}).map((x) => [x.id, x.to]));
    assert.deepEqual(got, { "light.a": "Kitchen light 2", "light.b": "Bulb 1", "light.e": "Night lamp", "light.f": "Hallway strip", "switch.d": "Plug" });
    const one = W.tidyNames(h, { names: { "light.a": "Kitchen light 2", "light.e": "Bedside" } }); assert.ok(one.find((x) => x.id === "light.a").on); assert.ok(!one.some((x) => x.id === "light.e")); // their own name stays
    assert.equal(new Set(W.tidyNames(h, {}).map((x) => x.to)).size, 5);
  },
  "look for me: what is connected already counts, also after it was unticked"() {
    const h = home(FULL), here = W.kindsHere(h); assert.ok(here.includes("lights") && here.includes("cameras")); assert.deepEqual(here, W.KINDS.filter((k) => W.counts(h)[k.id]).map((k) => k.id)); assert.deepEqual(W.kindsHere(home([])), []);
  },
  "found on the network: the kinds of device"() {
    assert.deepEqual(W.kindsOf(["hue", "sonos", "homekit_controller", "tplink"]), ["lights", "media"]); assert.deepEqual(W.kindsOf([]), []);
  },
  "a new device goes on the dashboard, and nothing else changes"() {
    const h = home(FULL), known = W.knownNow(h), d = W.build(h, {}, MADE); assert.equal(d.halcyon.setup, true); assert.deepEqual(W.newThings(h, {}, known), []);
    const more = home([...FULL, ["light.sofa", "on", DIM, { area: "living_room", device: "sofa" }], ["switch.sofa_night", "off", {}, { device: "sofa" }], ["camera.yard", "idle", {}, { device: "yard" }], ["cover.kitchen", "open", { current_position: 1 }, { area: "kitchen" }], ["light.shed", "on", DIM, {}]]);
    assert.deepEqual(W.newThings(more, {}, known).map((x) => x.id).sort(), ["camera.yard", "cover.kitchen", "light.shed", "light.sofa"]); assert.ok(!W.newThings(more, { hide: ["light.shed"], have: { cameras: false } }, known).some((x) => ["light.shed", "camera.yard"].includes(x.id)));
    const a = W.addThing(more, d, "light.sofa"); sound(more, a.config); assert.equal(a.where, "room"); assert.equal(a.room, "Living room"); assert.ok(JSON.stringify(find(a.config, "room", "rooms")[0]).includes("light.sofa")); assert.equal(JSON.stringify(a.config).length - JSON.stringify(d).length, ',"light.sofa"'.length);
    assert.deepEqual(W.addThing(more, a.config, "light.sofa").config, a.config); // twice is once
    const b = W.addThing(more, d, "camera.yard"); sound(more, b.config); assert.equal(b.page, "cameras"); assert.equal(find(b.config, "camera", "cameras").length, find(d, "camera", "cameras").length + 1);
    const c = W.addThing(more, d, "cover.kitchen"); sound(more, c.config); assert.ok(find(c.config, "room", "rooms").some((x) => x.shutters?.includes("cover.kitchen")));
    const e = W.addThing(more, d, "light.shed"); assert.equal(e.where, ""); assert.deepEqual(e.config, d); assert.ok(find(W.hideThing(d, "light.shed"), "devices", "rooms")[0].hide.includes("light.shed"));
  },
  "every brand has what to have ready"() {
    for (const k of W.KINDS) { assert.ok(W.EN[`wizard.kind.${k.id}`]); for (const b of k.brands) { assert.ok(W.EN[`wizard.need.${b.need}`], `${b.n}: ${b.need}`); assert.ok(W.EN[`wizard.help.${b.need}`] || ["local", "usb_none"].includes(b.need), b.need); } }
  },
};
let bad = 0;
for (const [name, run] of Object.entries(tests)) { try { run(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.message}`); } }
fs.rmSync(path.dirname(copy), { recursive: true, force: true });
process.exit(bad ? 1 : 0);
