// Draws real cards in a made-up home, taps them, and checks which service each tap calls.
// Run by tests/test_cards.mjs, which prints what this page sends back.
import { home, SERVICES } from "./home.js";

const ha = document.createElement("home-assistant");
document.body.append(ha);
const errors = [];
addEventListener("error", (e) => errors.push(e.message || "a script failed"));
addEventListener("unhandledrejection", (e) => errors.push(e.reason?.message || String(e.reason)));
await import("/halcyon_static/halcyon-cards.js");

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const show = (v) => JSON.stringify(v);
const same = (a, b) => show(a) === show(b);
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const fail = (text) => { throw new Error(text); };

// A new home and a new card. A card keeps a device under a spinner after a tap and ignores more taps until its state
// changes, also in the next card, so every device changes state once in between.
function card(name, config, change = {}) {
  document.querySelectorAll("body > :not(home-assistant, script)").forEach((x) => x.remove());
  const hass = ha.hass = home();
  for (const [id, state] of Object.entries(change)) hass.states[id] = { ...hass.states[id], state };
  const el = document.createElement(`halcyon-${name}-card`);
  el.setConfig({ type: `custom:halcyon-${name}-card`, ...config });
  el.hass = { ...hass, states: Object.fromEntries(Object.entries(hass.states).map(([id, s]) => [id, { ...s, state: "changed" }])) };
  el.hass = hass;
  document.body.append(el);
  return el;
}
const find = (el, selector) => el.shadowRoot.querySelector(selector) || fail(`nothing to tap at ${selector}`);
const tap = (el, selector) => find(el, selector).click();
// exactly these calls, in this order: [["lock.unlock", { entity_id: ... }]]
function called(...want) {
  const got = ha.hass.calls.map((c) => [c.service, sorted(c.data)]), exp = want.map(([s, d]) => [s, sorted(d)]);
  if (!same(got, exp)) fail(`called ${show(got)}, expected ${show(exp)}`);
}
const popup = async (id) => {
  card("light", { entity: "light.hall" }).remove(); // a new home, with nothing waiting
  window.Halcyon.popup(id);
  await wait(20);
  return document.querySelector("halcyon-popup") || fail("no pop-up opened");
};

const tests = {};
const test = (name, run) => { if (tests[name]) fail(`two tests called ${name}`); tests[name] = run; };
const on = (e, more) => ({ entity_id: e, ...more });

// ---------- Locks: lock or unlock by state. There is no lock.toggle.
for (const [id, service] of [["lock.front_door", "lock.unlock"], ["lock.back_door", "lock.lock"]]) {
  const was = service === "lock.unlock" ? "a locked" : "an unlocked";
  test(`Devices card: ${was} lock calls ${service}`, () => { tap(card("devices", { entities: [id] }), `[data-act=toggle][data-e="${id}"]`); called([service, on(id)]); });
  test(`Room card: ${was} lock calls ${service}`, () => { tap(card("room", { name: "Hall", entities: [id] }), `[data-act=toggle][data-e="${id}"]`); called([service, on(id)]); });
  test(`Security card: its button on ${was} lock calls ${service}`, () => { tap(card("security", { entities: [id], action: id }), ".wide"); called([service, on(id)]); });
  test(`Adaptive card: ${was} lock calls ${service}`, () => { tap(card("adaptive", { entity: id }), `[data-svc="${service}"]`); called([service, on(id)]); });
  test(`Pop-up: ${was} lock calls ${service}`, async () => { const p = await popup(id); const b = p.shadowRoot.querySelector(`[data-svc="${service}"]`) || p.shadowRoot.querySelector("halcyon-control-card, halcyon-adaptive-card")?.shadowRoot.querySelector(`[data-svc="${service}"]`); (b || fail("no button")).click(); called([service, on(id)]); });
}

// ---------- One switch on a Devices card, for every kind of device
for (const [id, service, more] of [
  ["light.desk", "light.toggle"], ["switch.kettle", "switch.toggle"], ["input_boolean.guests", "input_boolean.toggle"], ["fan.bedroom", "fan.toggle"],
  ["humidifier.bedroom", "humidifier.toggle"], ["cover.blinds", "cover.toggle"], ["valve.garden", "valve.toggle"], ["media_player.speaker", "media_player.toggle"],
  ["scene.movie", "scene.turn_on"], ["script.good_night", "script.turn_on"], ["button.restart", "button.press"],
  ["climate.living_room", "climate.turn_off"], ["climate.bedroom", "climate.turn_on"], ["climate.office", "climate.set_hvac_mode", { hvac_mode: "heat_cool" }],
  ["vacuum.robot", "vacuum.start"], ["vacuum.upstairs", "vacuum.return_to_base"],
]) test(`Devices card: ${id} calls ${service}`, () => { tap(card("devices", { entities: [id] }), `[data-act=toggle][data-e="${id}"]`); called([service, on(id, more)]); });

// ---------- TV remotes: every integration has its own names for the keys
const KEYS = ["up", "down", "left", "right", "ok", "back", "home", "vol_up", "vol_down", "mute"];
for (const [name, id, codes] of [
  ["Android TV Remote", "remote.tv", "DPAD_UP DPAD_DOWN DPAD_LEFT DPAD_RIGHT DPAD_CENTER BACK HOME VOLUME_UP VOLUME_DOWN VOLUME_MUTE"],
  ["ADB", "remote.tv_adb", "UP DOWN LEFT RIGHT CENTER BACK HOME VOLUME_UP VOLUME_DOWN MUTE"],
  ["Roku", "remote.roku", "up down left right select back home volume_up volume_down volume_mute"],
]) KEYS.forEach((key, i) => test(`Remote card, ${name}: ${key} sends ${codes.split(" ")[i]}`, () => {
  tap(card("remote", { entity: id }), `[data-k=${key}]`);
  called(["remote.send_command", on(id, { command: codes.split(" ")[i] })]);
}));
test("Remote card, LG: OK goes through webostv.button", () => { tap(card("remote", { entity: "media_player.lg" }), "[data-k=ok]"); called(["webostv.button", on("media_player.lg", { button: "ENTER" })]); });
test("Remote card: your own command wins", () => { tap(card("remote", { entity: "remote.tv", commands: { ok: "ENTER" } }), "[data-k=ok]"); called(["remote.send_command", on("remote.tv", { command: "ENTER" })]); });
test("Remote card: the player takes the volume when it can", () => { tap(card("remote", { entity: "remote.tv", media: "media_player.speaker" }), "[data-k=vol_up]"); called(["media_player.volume_up", on("media_player.speaker")]); });
test("Remote card: mute asks for the other state", () => { tap(card("remote", { entity: "remote.tv", media: "media_player.speaker" }), "[data-k=mute]"); called(["media_player.volume_mute", on("media_player.speaker", { is_volume_muted: true })]); });
test("Remote card: an app starts as an activity", () => { tap(card("remote", { entity: "remote.tv" }), '[data-app="Music"]'); called(["remote.turn_on", on("remote.tv", { activity: "Music" })]); });

// ---------- The other cards
test("Climate card: plus raises by one step", () => { tap(card("climate", { entity: "climate.living_room" }), "[data-act=up]"); called(["climate.set_temperature", on("climate.living_room", { temperature: 21.5 })]); });
test("Climate card: minus lowers by one step", () => { tap(card("climate", { entity: "climate.living_room", dial: "ticks" }), "[data-act=down]"); called(["climate.set_temperature", on("climate.living_room", { temperature: 20.5 })]); });
test("Climate card: a mode", () => { tap(card("climate", { entity: "climate.living_room" }), "[data-mode=cool]"); called(["climate.set_hvac_mode", on("climate.living_room", { hvac_mode: "cool" })]); });
test("Adaptive card: two quick taps on plus make one call", async () => {
  const el = card("adaptive", { entity: "climate.living_room" });
  tap(el, '[data-act=step][data-d="1"]'); tap(el, '[data-act=step][data-d="1"]');
  await wait(700);
  called(["climate.set_temperature", on("climate.living_room", { temperature: 22 })]);
});
test("Light card: the bulb", () => { tap(card("light", { entity: "light.desk" }), "[data-act=toggle]"); called(["light.toggle", on("light.desk")]); });
test("Light card: a colour", () => { tap(card("light", { entity: "light.desk" }), "[data-act=color]"); called(["light.turn_on", on("light.desk", { rgb_color: [255, 180, 107] })]); });
const slide = (el, part) => {
  const bar = find(el, ".slider"), r = bar.getBoundingClientRect();
  bar.setPointerCapture = () => {}; // a made-up pointer can't be captured
  for (const type of ["pointerdown", "pointermove", "pointerup"]) bar.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: r.left + r.width * part, clientY: r.top + 5, bubbles: true, composed: true }));
};
test("Light card: the slider calls once, when you let go", () => { slide(card("light", { entity: "light.desk" }), 0.75); called(["light.turn_on", on("light.desk", { brightness_pct: 75 })]); });
test("Light card: the slider at zero turns it off", () => { slide(card("light", { entity: "light.desk" }), 0); called(["light.turn_off", on("light.desk")]); });
test("Media card: play or pause", () => { tap(card("media", { entity: "media_player.speaker" }), '[data-svc="media_player.media_play_pause"]'); called(["media_player.media_play_pause", on("media_player.speaker")]); });
test("Media card: the volume", () => {
  const vol = find(card("media", { entity: "media_player.speaker" }), "input.vol");
  vol.value = 25; vol.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  called(["media_player.volume_set", on("media_player.speaker", { volume_level: 0.25 })]);
});
test("Modes card: a scene", () => { tap(card("modes", { entities: ["scene.movie"] }), "[data-act=toggle]"); called(["scene.turn_on", on("scene.movie")]); });
test("Modes card: a dropdown's option", () => { tap(card("modes", { entity: "input_select.mode" }), '[data-o="Night"]'); called(["input_select.select_option", on("input_select.mode", { option: "Night" })]); });
test("Security card: arm away", () => { tap(card("security", { alarm: "alarm_control_panel.home" }), "[data-svc=alarm_arm_away]"); called(["alarm_control_panel.alarm_arm_away", on("alarm_control_panel.home")]); });
test("Vacuum card: clean", () => { tap(card("vacuum", { entity: "vacuum.robot" }), '[data-svc="vacuum.start"]'); called(["vacuum.start", on("vacuum.robot")]); });
test("Vacuum card: pause while it cleans", () => { tap(card("vacuum", { entity: "vacuum.upstairs" }), '[data-svc="vacuum.pause"]'); called(["vacuum.pause", on("vacuum.upstairs")]); });
test("Favourites card: a favourite plays on its own speaker", () => {
  tap(card("favorites", { favorites: [{ name: "Jazz", media_content_id: "http://example.com/jazz.mp3", media_content_type: "music", target: "media_player.speaker" }] }), "[data-act=fav]");
  called(["media_player.play_media", on("media_player.speaker", { media_content_id: "http://example.com/jazz.mp3", media_content_type: "music" })]);
});

// ---------- The pop-up
test("Pop-up: the buttons of a cover", async () => { const p = await popup("cover.blinds"), c = p.shadowRoot.querySelector("halcyon-control-card, halcyon-adaptive-card") || p; tap(c, '[data-svc="cover.close_cover"]'); called(["cover.close_cover", on("cover.blinds")]); });
test("Pop-up: Install makes a backup first", async () => { tap(await popup("update.app"), "[data-act=install]"); called(["update.install", on("update.app", { backup: true })]); });
test("Pop-up: Install without a backup", async () => { const p = await popup("update.app"); tap(p, "[data-act=backup]"); tap(p, "[data-act=install]"); called(["update.install", on("update.app", { backup: false })]); });
test("Pop-up: Skip an update", async () => { tap(await popup("update.app"), '[data-svc="update.skip"]'); called(["update.skip", on("update.app")]); });
test("Pop-up: show a skipped update again", async () => { tap(await popup("update.skipped"), '[data-svc="update.clear_skipped"]'); called(["update.clear_skipped", on("update.skipped")]); });

// ---------- One tap, one action
test("A second tap while the device is still changing does nothing", () => { const el = card("devices", { entities: ["light.desk"] }); tap(el, "[data-act=toggle]"); tap(el, "[data-act=toggle]"); called(["light.toggle", on("light.desk")]); });
const inside = async (type, entities) => {
  const page = card("page", { title: "Page", entity: "light.desk", more: [{ type: `custom:halcyon-${type}-card`, entities }] });
  for (let i = 0; i < 50; i++) { const el = page.shadowRoot.querySelector(`halcyon-${type}-card`) || page.querySelector(`halcyon-${type}-card`); if (el?.shadowRoot.querySelector("[data-act]")) return el; await wait(20); }
  return fail("the card inside the page didn't show");
};
window.loadCardHelpers = async () => ({ createCardElement: (c) => { const el = document.createElement(c.type.replace("custom:", "")); el.setConfig(c); return el; } });
test("Page card: a scene in a card inside it runs once", async () => { tap(await inside("modes", ["scene.movie"]), "[data-act=toggle]"); called(["scene.turn_on", on("scene.movie")]); });
test("Page card: a switch in a card inside it toggles once", async () => { tap(await inside("devices", ["switch.kettle"]), "[data-act=toggle]"); called(["switch.toggle", on("switch.kettle")]); });

// ---------- Every button on every card: one tap makes one call at most, to a service Home Assistant has, for a device the card shows
// ---------- Drag and drop in the editor's preview: a device dragged onto another takes its place in the list
const ROOM3 = { name: "Desk", entities: ["light.desk", "lock.front_door", "cover.blinds"] };
const centre = (el) => { const r = el.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
const pointer = (target, type, at, more = {}) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, button: 0, isPrimary: true, pointerType: "mouse", ...at, ...more }));
const moves = () => { const got = []; const hear = (e) => got.push(e.detail); addEventListener("halcyon-edit-move", hear); return [got, () => removeEventListener("halcyon-edit-move", hear)]; };
test("Editor preview: a device dragged onto another moves there, and the drop switches nothing", () => {
  const el = card("room", ROOM3); el.setAttribute("hx-pick", "");
  const from = find(el, '[data-act=toggle][data-e="light.desk"]'), to = find(el, '[data-act=toggle][data-e="cover.blinds"]'), [got, stop] = moves();
  pointer(from, "pointerdown", centre(from)); pointer(window, "pointermove", { clientX: centre(from).clientX + 20, clientY: centre(from).clientY });
  if (!el.hasAttribute("hx-drag")) { stop(); fail("the drag didn't start"); }
  pointer(window, "pointermove", centre(to)); pointer(window, "pointerup", centre(to)); from.click(); stop();
  if (!same(got, [{ type: "custom:halcyon-room-card", key: "entities", id: "light.desk", to: "cover.blinds" }])) fail(`moves ${show(got)}`);
  if (el.hasAttribute("hx-drag") || el.shadowRoot.querySelector("[hx-dragging], [hx-drop]")) fail("the drag left its marks behind");
  called();
});
test("Editor preview: Escape, or dropping a device back on its own place, moves nothing", () => {
  const el = card("room", ROOM3); el.setAttribute("hx-pick", "");
  const from = find(el, '[data-act=toggle][data-e="light.desk"]'), to = find(el, '[data-act=toggle][data-e="cover.blinds"]'), [got, stop] = moves();
  pointer(from, "pointerdown", centre(from)); pointer(window, "pointermove", centre(to));
  dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); pointer(window, "pointerup", centre(to));
  pointer(from, "pointerdown", centre(from)); pointer(window, "pointermove", { clientX: centre(from).clientX + 8, clientY: centre(from).clientY }); pointer(window, "pointerup", centre(from));
  stop(); if (got.length) fail(`moves ${show(got)}`);
});
test("Editor preview: a quick swipe of a finger scrolls, and drags nothing", () => {
  const el = card("room", ROOM3); el.setAttribute("hx-pick", "");
  const from = find(el, '[data-act=toggle][data-e="light.desk"]'), [got, stop] = moves();
  pointer(from, "pointerdown", centre(from), { pointerType: "touch" }); pointer(window, "pointermove", { clientX: centre(from).clientX, clientY: centre(from).clientY + 40 }, { pointerType: "touch" });
  pointer(window, "pointerup", centre(from), { pointerType: "touch" }); stop();
  if (got.length || el.hasAttribute("hx-drag")) fail("a swipe started a drag");
});
test("Editor preview: on the dashboard itself, a device can't be dragged", () => {
  const el = card("room", ROOM3), from = find(el, '[data-act=toggle][data-e="light.desk"]'), to = find(el, '[data-act=toggle][data-e="cover.blinds"]'), [got, stop] = moves();
  pointer(from, "pointerdown", centre(from)); pointer(window, "pointermove", centre(to)); pointer(window, "pointerup", centre(to)); stop();
  if (got.length) fail(`moves ${show(got)}`);
});
test("Editor: a device dropped in the preview moves in its list and keeps its own options", () => {
  card("light", { entity: "light.hall" }).remove();
  const ed = document.createElement("halcyon-card-editor"); ed.card = customElements.get("halcyon-room-card");
  ed.setConfig({ type: "custom:halcyon-room-card", name: "Desk", entities: [{ entity: "light.desk", name: "Lamp" }, "lock.front_door", "cover.blinds"] });
  document.body.append(ed);
  let saved = null; ed.addEventListener("config-changed", (e) => { saved = e.detail.config; });
  dispatchEvent(new CustomEvent("halcyon-edit-move", { detail: { type: "custom:halcyon-room-card", key: "entities", id: "light.desk", to: "cover.blinds" } }));
  ed.remove();
  if (!same(saved?.entities, ["lock.front_door", "cover.blinds", { entity: "light.desk", name: "Lamp" }])) fail(`saved ${show(saved)}`);
});

// The Adaptive card's own parts
const THERMO = { entity: "climate.living_room" }, BLOCKS = { entity: "climate.living_room", sections: ["head", "target", "modes"] };
test("Editor preview: a part of the Adaptive card dragged onto another takes its place, and switches nothing", () => {
  const el = card("adaptive", BLOCKS); el.setAttribute("hx-pick", "");
  const parts = [...el._dragParts().values()].map((x) => x[0]); if (parts.length !== 3) fail(`${parts.length} parts`);
  const [head, , modes] = parts, [got, stop] = moves(), button = modes.querySelector("button") || modes;
  pointer(button, "pointerdown", centre(button)); pointer(window, "pointermove", { clientX: centre(button).clientX, clientY: centre(button).clientY - 20 });
  if (!el.hasAttribute("hx-drag")) { stop(); fail("the drag didn't start"); }
  pointer(window, "pointermove", centre(head)); pointer(window, "pointerup", centre(head)); button.click(); stop();
  if (!same(got.map((x) => [x.type, x.key, x.order]), [["custom:halcyon-adaptive-card", "sections", ["modes", "head", "target"]]])) fail(`moves ${show(got)}`);
  if (el.hasAttribute("hx-drag") || el.shadowRoot.querySelector("[hx-dragging], [hx-drop]")) fail("the drag left its marks behind");
  called();
});
test("Editor preview: an Adaptive card with the usual blocks sends the whole order", () => {
  const el = card("adaptive", THERMO); el.setAttribute("hx-pick", "");
  const before = [...el._order], parts = [...el._dragParts()], [from, [a]] = parts[0], [to, [b]] = parts.at(-1), [got, stop] = moves();
  pointer(a, "pointerdown", centre(a)); pointer(window, "pointermove", centre(b)); pointer(window, "pointerup", centre(b)); stop();
  const want = [...before]; want.splice(to, 0, ...want.splice(from, 1));
  if (!same(got[0]?.order, want) || !before.includes("more")) fail(`moves ${show(got)}`);
});
test("Editor preview: Escape, or a drop on its own place, leaves the Adaptive card's parts alone", () => {
  const el = card("adaptive", BLOCKS); el.setAttribute("hx-pick", "");
  const [head, , modes] = [...el._dragParts().values()].map((x) => x[0]), [got, stop] = moves();
  pointer(modes, "pointerdown", centre(modes)); pointer(window, "pointermove", centre(head)); dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); pointer(window, "pointerup", centre(head));
  pointer(modes, "pointerdown", centre(modes)); pointer(window, "pointermove", { clientX: centre(modes).clientX + 8, clientY: centre(modes).clientY }); pointer(window, "pointerup", centre(modes));
  stop(); if (got.length) fail(`moves ${show(got)}`);
});
test("Editor preview: a part moves after a hold of the finger, and on the dashboard not at all", async () => {
  const el = card("adaptive", BLOCKS), [head, , modes] = [...el._dragParts().values()].map((x) => x[0]), [got, stop] = moves(), touch = { pointerType: "touch" };
  pointer(modes, "pointerdown", centre(modes)); pointer(window, "pointermove", centre(head)); pointer(window, "pointerup", centre(head));
  if (got.length) { stop(); fail("moved on the dashboard"); }
  el.setAttribute("hx-pick", ""); pointer(modes, "pointerdown", centre(modes), touch); await wait(420);
  pointer(window, "pointermove", centre(head), touch); pointer(window, "pointerup", centre(head), touch); stop();
  if (got.length !== 1) fail(`moves ${show(got)}`);
});
test("Editor preview: a card says what can be dragged on it, for the tip", () => {
  const says = (name, config) => card(name, config).hxDrags;
  const got = [says("room", ROOM3), says("adaptive", BLOCKS), says("adaptive", { ...BLOCKS, tiles: ["sensor.temperature", "lock.front_door"], sections: ["head", "tiles"] }), says("adaptive", { ...BLOCKS, sections: ["head"] }), says("light", { entity: "light.desk" })];
  if (!same(got, ["device", "part", "both", "", ""])) fail(show(got));
});
test("Editor: parts moved in the preview are saved as sections, only for the card being edited", () => {
  const ed = document.createElement("halcyon-card-editor"), config = { type: "custom:halcyon-adaptive-card", ...THERMO }; ed.card = customElements.get("halcyon-adaptive-card");
  ed.setConfig(config); document.body.append(ed);
  const saved = []; ed.addEventListener("config-changed", (e) => saved.push(e.detail.config));
  const send = (c) => dispatchEvent(new CustomEvent("halcyon-edit-move", { detail: { type: config.type, key: "sections", order: ["target", "head"], card: show(c) } }));
  send({ ...config, entity: "climate.bedroom" }); send(config); ed.remove();
  if (!same(saved, [{ ...config, sections: ["target", "head"] }])) fail(`saved ${show(saved)}`);
});

const SWEEP = {
  welcome: [{ weather: "weather.home", media: ["media_player.speaker"], remote: "remote.tv_adb", player: true }, { recent: "sensor.recent" }],
  weather: [{ entity: "weather.home" }], sensor: [{ entity: "sensor.temperature" }], people: [{ entities: ["person.ana"] }],
  room: [{ name: "Desk", entities: ["light.desk", "lock.front_door", "cover.blinds"] }],
  climate: [{ entity: "climate.living_room" }, { entity: "climate.bedroom", dial: "ticks" }],
  media: [{ entity: "media_player.speaker" }, { entity: "media_player.tv" }, { entity: "media_player.speaker", detail: true, recent: "sensor.recent" }],
  favorites: [{ favorites: [{ name: "Jazz", media_content_id: "http://example.com/jazz.mp3" }] }],
  modes: [{ entities: ["scene.movie", "script.good_night", "input_boolean.guests"] }, { entity: "input_select.mode" }],
  security: [{ alarm: "alarm_control_panel.home", entities: ["lock.front_door", "binary_sensor.window"], action: "lock.back_door" }],
  light: [{ entity: "light.desk" }, { entity: "light.hall" }], vacuum: [{ entity: "vacuum.robot" }, { entity: "vacuum.upstairs" }],
  devices: [{ entities: ["light.desk", "lock.front_door", "climate.living_room", "vacuum.robot", "media_player.speaker"] }],
  remote: [{ entity: "remote.tv" }, { entity: "remote.tv_adb", media: "media_player.speaker" }, { entity: "media_player.lg" }],
  adaptive: ["light.desk", "switch.kettle", "lock.front_door", "lock.back_door", "cover.blinds", "valve.garden", "fan.bedroom", "humidifier.bedroom", "climate.living_room", "climate.bedroom",
    "media_player.speaker", "media_player.tv", "media_player.lg", "remote.tv_adb", "vacuum.robot", "vacuum.upstairs"].map((entity) => ({ entity })),
};
// the rest of a tap's rules: calls is what it did, and the answer is a list of what's wrong with that
const check = (label) => {
  const calls = ha.hass.calls, problems = calls.length > 1 ? [`${label}: one tap made ${calls.length} calls, ${show(calls)}`] : [];
  for (const { service, data } of calls) {
    const [d, s] = service.split(".");
    if (!SERVICES[d]?.includes(s)) problems.push(`${label}: Home Assistant has no ${service}`);
    for (const id of [data.entity_id].flat()) if (!ha.hass.states[id]) problems.push(`${label}: ${service} called for ${id ? `${id}, which isn't in this home` : "no device"}`);
  }
  return problems;
};
const ACTIONS = "[data-act]:not([data-act=nav], [data-act=url])", nameOf = (b) => `${b.dataset.act} ${b.dataset.svc || b.dataset.k || b.dataset.e || ""}`.trim();
let buttons = 0;
for (const [name, configs] of Object.entries(SWEEP)) for (const config of configs) {
  const of = config.entity || config.alarm || "";
  test(`Every button: ${name} card${of ? `, ${of}` : ""}${configs.filter((c) => (c.entity || c.alarm || "") === of).length > 1 ? ` (${configs.indexOf(config) + 1})` : ""}`, async () => {
    const actions = (el) => [...el.shadowRoot.querySelectorAll(ACTIONS)];
    const count = actions(card(name, config)).length, problems = [];
    if (!count && !["sensor", "weather"].includes(name)) fail("it has no buttons at all");
    for (let i = 0; i < count; i++) {
      const el = card(name, config), b = actions(el)[i]; if (!b) continue;
      b.click(); buttons++;
      if (b.dataset.act === "step" || b.dataset.act === "nvjump") await wait(600); // these wait for more taps before they call
      problems.push(...check(nameOf(b)));
    }
    if (problems.length) fail(problems.join("\n"));
  });
}
// kinds whose pop-up draws its own buttons
for (const id of ["lock.front_door", "lock.back_door", "cover.blinds", "valve.garden", "switch.kettle", "input_boolean.guests", "scene.movie", "script.good_night", "button.restart", "lawn_mower.garden", "update.app", "update.skipped"])
  test(`Every button: pop-up, ${id}`, async () => {
    const actions = (p) => [...p.shadowRoot.querySelectorAll(`.body ${ACTIONS}`)].filter((b) => b.dataset.act !== "ha" && b.dataset.act !== "close");
    const count = actions(await popup(id)).length, problems = [];
    if (!count) fail("it has no buttons at all");
    for (let i = 0; i < count; i++) { const b = actions(await popup(id))[i]; if (!b) continue; b.click(); buttons++; problems.push(...check(nameOf(b))); }
    if (problems.length) fail(problems.join("\n"));
  });

// ---------- Ready-made dashboards: the Security card shows six devices, and garage doors and gates are always among them
const LOCKS = Array.from({ length: 8 }, (_, i) => `lock.door_${i + 1}`), GARAGE = { "cover.garage": "garage", "cover.gate": "gate" };
async function watched(strategy, locks, covers) {
  const hass = home(), add = (id, device_class) => { hass.states[id] = { ...hass.states["lock.front_door"], entity_id: id, attributes: { friendly_name: id, device_class } }; };
  for (const id of ["lock.front_door", "lock.back_door", "binary_sensor.window"]) delete hass.states[id];
  locks.forEach((id) => add(id)); Object.entries(covers).forEach(([id, kind]) => add(id, kind));
  const all = [], look = (x) => { if (x?.type === "custom:halcyon-security-card") all.push(x); if (x && typeof x === "object") Object.values(x).forEach(look); };
  look(await customElements.get(`ll-strategy-dashboard-${strategy}`).generate({}, hass));
  return all.length === 1 ? all[0].entities : fail(`${all.length} Security cards`);
}
for (const strategy of ["halcyon", "halcyon-home"]) for (const [what, locks, covers, want] of [
  ["eight locks leave room for the garage door and the gate", LOCKS, GARAGE, [...LOCKS.slice(0, 4), "cover.garage", "cover.gate"]],
  ["a garage door sensor counts too", LOCKS, { "binary_sensor.garage": "garage_door" }, [...LOCKS.slice(0, 5), "binary_sensor.garage"]],
  ["many garage doors leave room for three locks", LOCKS, { "cover.a": "garage", "cover.b": "garage", "cover.c": "gate", "cover.d": "garage" }, [...LOCKS.slice(0, 3), "cover.a", "cover.b", "cover.c"]],
  ["without one, six locks", LOCKS, { "cover.terrace": "door" }, LOCKS.slice(0, 6)],
  ["with two locks, everything fits", LOCKS.slice(0, 2), { "cover.terrace": "door", ...GARAGE }, [...LOCKS.slice(0, 2), "cover.garage", "cover.gate", "cover.terrace"]],
]) test(`Ready-made dashboard ${strategy}: ${what}`, async () => { const got = await watched(strategy, locks, covers); if (!same(got, want)) fail(`shows ${show(got)}, expected ${show(want)}`); });

const results = [], only = new URLSearchParams(location.search).get("only")?.toLowerCase();
for (const [name, run] of Object.entries(tests)) {
  if (only && !name.toLowerCase().includes(only)) continue;
  errors.length = 0; let problem = "";
  try { await run(); await wait(0); if (errors.length) problem = `error on the page: ${errors.join("; ")}`; } catch (e) { problem = e.message; }
  results.push({ name, problem });
}
await fetch("/results", { method: "POST", body: JSON.stringify({ results, buttons }) });
