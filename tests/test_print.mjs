// Tests the page that prints an automation: the YAML it writes, how it says each step, and which path of a run it draws, on made-up
// automations and runs. Run from the repository root: node tests/test_print.mjs (needs PyYAML, which reads the YAML back)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "custom_components", "halcyon", "frontend");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-")), copy = path.join(tmp, "print.mjs"); // Node reads a .js file as an old-style script
fs.copyFileSync(path.join(dir, "halcyon-print.js"), copy);
const P = await import(pathToFileURL(copy).href);

const names = { "light.hall": "Hall light", "light.desk": "Desk", "binary_sensor.door": "Front door", "sensor.outside": "Outside", "person.sam": "Sam", "zone.home": "Home", "input_boolean.film": "Film" };
const h = { states: Object.fromEntries(Object.entries(names).map(([id, n]) => [id, { entity_id: id, state: "off", attributes: { friendly_name: n } }])), areas: { hall: { name: "Hallway" } }, devices: { d1: { name: "Remote" } }, locale: { language: "en" },
  formatEntityState: (s, v) => (s.entity_id.startsWith("binary_sensor.") ? { on: "Open", off: "Closed" }[v] || v : v.charAt(0).toUpperCase() + v.slice(1)), localize: (k) => ({ "component.light.services.turn_on.name": "Turn on light", "component.light.triggers.turned_on.name": "Light turned on" })[k] || "" };
const T = P.teller(h, { reg1: "light.hall" });
const back = (v) => { const f = path.join(tmp, "x.yaml"); fs.writeFileSync(f, P.yaml(v)); return JSON.parse(execFileSync("python3", ["-c", "import json, sys, yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1], encoding='utf-8', newline=''))))", f], { encoding: "utf8" })); };
// a run: { path: result or { error } or an array of them }
const run = (log, more = {}) => ({ state: "stopped", script_execution: "finished", last_step: Object.keys(log).at(-1), timestamp: { start: "2026-01-01T10:00:00Z", finish: "2026-01-01T10:00:02Z" }, ...more,
  trace: Object.fromEntries(Object.entries(log).map(([k, v]) => [k, (Array.isArray(v) ? v : [v]).map((x) => ({ path: k, timestamp: "2026-01-01T10:00:01Z", ...(x?.error ? { error: x.error } : x ? { result: x } : {}) }))])) });
const yes = { result: true }, no = { result: false };
const CHOOSE = { triggers: [{ trigger: "state", entity_id: "binary_sensor.door", to: "on" }, { trigger: "sun", event: "sunset" }], conditions: [{ condition: "state", entity_id: "input_boolean.film", state: "off" }],
  actions: [{ choose: [{ conditions: "{{ a }}", sequence: [{ delay: 1 }] }, { conditions: [], sequence: [{ action: "light.turn_on", target: { entity_id: "light.hall" } }] }], default: [{ stop: "Done" }] }, { action: "light.turn_off", target: { entity_id: "light.desk" } }] };

const tests = {
  "YAML reads back as what it was, with every text that means something else without quotes"() {
    const texts = ["", "on", "No", "y", "12:30", "1:2:3", "1e3", "0x1f", "017", "08", ".5", "+1", "1_000", "2026-01-01", "null", "~", "=", "<<", "a: b", "a:", "a #b", "- x", "-", "? a", "#x", "it's", '"q"', "it's \"q\"", "a\\b", "{{ x }}", "[x]", "*b", "&a", "!t", "|", "%a", "@b", "`c", "---", " x", "x ",
      "{% if a %}\n  b\n{% endif %}\n", "  first\nx", "x\n\n\n", "\n\nx", "\n", " \n ", "a\tb", "\tq\nz", "\r\nq", "é 😀", "\u0085", "\u2028z", "\ufeff"];
    const v = { texts, deep: texts.map((x) => ({ k: x, l: [x, [x, { z: x }]] })), none: null, yes: true, n: 1.5, big: 1e21, small: 1e-7, e: {}, el: [], in: [[], [[]], {}, { a: [] }], "a: b": 1, on: 2 };
    assert.deepEqual(back(v), v);
    assert.equal(P.yaml({ a: "{{ is_state('x', 'on') }}" }), "a: \"{{ is_state('x', 'on') }}\"\n");
  },
  "durations, in every way they can be written"() {
    for (const [x, want] of [[90, "1 min 30 s"], ["90", "1 min 30 s"], ["00:01:30", "1 min 30 s"], ["1:30", "1 h 30 min"], [{ minutes: 1, seconds: 30 }, "1 min 30 s"], [{ milliseconds: 300 }, "0.3 s"], [{ days: 1, hours: 2 }, "1 d 2 h"], ["-00:30:00", "30 min"], [0, "no time"], ["{{ x }}", "A template"], [{ seconds: "{{ x }}" }, "A template"]]) assert.equal(P.span(x), want, JSON.stringify(x));
  },
  "what a trigger, a condition and an action say"() {
    const t = (x) => T.trigger(x).title, c = (x) => T.condition(x).title, a = (x) => T.action(x, P.kindOf(x)).title;
    assert.equal(t({ trigger: "state", entity_id: "binary_sensor.door", from: "off", to: "on", for: 5 }), "Front door changes from Closed to Open for 5 s");
    assert.equal(t({ platform: "numeric_state", entity_id: ["sensor.outside"], below: 5 }), "Outside goes below 5");
    assert.equal(t({ trigger: "sun", event: "sunset", offset: "-00:30:00" }), "30 min before sunset");
    assert.equal(t({ trigger: "time", at: ["07:00:00", "08:15:30"] }), "At 07:00 or 08:15:30");
    assert.equal(t({ trigger: "time_pattern", minutes: "/5" }), "At times like *:/5:0"); assert.equal(t({ trigger: "time_pattern", hours: 3 }), "At times like 3:0:0");
    assert.equal(t({ trigger: "light.turned_on", target: { area_id: "hall" } }), "Light turned on: Hallway");
    assert.equal(t({ trigger: "device", domain: "light", type: "turned_on", device_id: "d1", entity_id: "reg1" }), "Hall light: Turned on");
    assert.equal(t({ trigger: "something_new", a: 1 }), "Trigger: Something new");
    assert.equal(c({ condition: "state", entity_id: "binary_sensor.door", state: ["on", "off"] }), "Front door is Open or Closed"); assert.equal(c("{{ x }}"), "A template is true"); assert.equal(c({ or: [] }), "Any of these");
    assert.equal(c({ condition: "sun", after: "sunset", after_offset: "-01:00:00" }), "After 1 h before sunset"); assert.equal(c({ condition: "time", weekday: ["mon", "sun"] }), "On Mon, Sun");
    assert.equal(a({ service: "light.turn_on", entity_id: "light.hall" }), "Turn on light: Hall light"); assert.equal(a({ action: "light.turn_on", target: { entity_id: ["light.hall", "light.desk", "a.b", "c.d"] } }), "Turn on light: Hall light, Desk +2");
    assert.equal(a({ scene: "scene.x" }), "Turn on: scene.x"); assert.equal(a({ repeat: { count: 3, sequence: [] } }), "Repeat 3 times"); assert.equal(a({ stop: "" }), "Stop"); assert.equal(a({ odd: 1 }), "Action");
  },
  "nothing that is set is left out of the steps"() {
    const act = { alias: "Mine", action: "light.turn_on", target: { entity_id: "light.hall", area_id: "hall" }, data: { brightness_pct: 40, rgb_color: [1, 2, 3], more: { a: "b" } }, response_variable: "r", continue_on_error: true, note: "Why" };
    const s = T.action(act, "action"), text = JSON.stringify(s); assert.equal(s.title, "Mine");
    for (const x of ["Turn on light: Hall light, Hallway", "light.turn_on", "Hall light (light.hall)", "Hallway", "40", "1, 2, 3", "a: b", "\"r\"", "Continue on error", "Why"]) assert.ok(text.includes(x), `${x} in ${text}`);
  },
  "the old ways to write an automation count as the new ones, a real change doesn't"() {
    const old = { alias: "A", trigger: { platform: "state", entity_id: "a.b", to: "on" }, condition: "{{ x }}", action: { service: "a.b", data: {} } }, now = { alias: "B", triggers: [{ trigger: "state", entity_id: ["a.b"], to: "on" }], conditions: [{ condition: "template", value_template: "{{ x }}" }], actions: [{ action: "a.b", metadata: {} }] };
    assert.ok(P.sameSteps(old, now)); assert.ok(P.sameSteps({ actions: [{ if: "{{ x }}", then: { delay: 1 } }] }, { actions: [{ if: [{ condition: "template", value_template: "{{ x }}" }], then: [{ delay: 1 }] }] }));
    assert.ok(!P.sameSteps(old, { ...now, actions: [{ action: "a.c" }] })); assert.ok(!P.sameSteps(old, { ...now, actions: [...now.actions, { delay: 1 }] }));
    assert.equal(P.normal({ triggers: [{ triggers: [{ trigger: "a" }, { triggers: { trigger: "b" } }] }, { trigger: "c" }] }).triggers.length, 3);
  },
  "a run through the second option, to the end"() {
    const t = P.tree(CHOOSE, T, run({ "trigger/0": null, "condition/0": yes, "action/0": { choice: 1 }, "action/0/choose/0": no, "action/0/choose/0/conditions/0": no, "action/0/choose/1": yes, "action/0/choose/1/sequence/0": {}, "action/1": {} }));
    assert.deepEqual(t.triggers.map((n) => n.ran), [true, false]); assert.ok(t.conditions[0].met && !t.conditions[0].failed);
    assert.deepEqual(t.actions[0].branches.map((b) => [b.ran, b.done]), [[false, false], [true, true], [false, false]]); assert.ok(t.actions[0].branches[0].conds[0].failed); assert.ok(t.actions[1].ran && t.done);
    assert.equal(t.actions[0].branches[1].nodes[0].no, "1.2.1"); assert.equal(t.actions[0].branches[1].nodes[0].at, 1);
  },
  "a run that a condition, a stop, an error or a wait ended"() {
    let t = P.tree(CHOOSE, T, run({ "trigger/1": null, "condition/0": no }, { script_execution: "failed_conditions" })); assert.ok(t.conditions[0].failed && !t.actions[0].passed && !t.done);
    t = P.tree(CHOOSE, T, run({ "trigger/0": null, "condition/0": yes, "action/0": null, "action/0/default/0": { stop: "Done" } })); assert.deepEqual(t.actions[0].branches.map((b) => [b.ran, b.done]), [[false, false], [false, false], [true, false]]); assert.ok(!t.actions[1].passed && !t.done);
    const two = { actions: [{ action: "a.b" }, { action: "c.d" }] }; t = P.tree(two, T, run({ "action/0": { error: "not found" } }, { script_execution: "error" })); assert.ok(t.actions[0].error && !t.actions[1].passed && !t.done);
    t = P.tree({ actions: [{ action: "a.b", continue_on_error: true }] }, T, run({ "action/0": { error: "not found" } })); assert.ok(t.done);
    t = P.tree({ actions: [{ wait_template: "x", timeout: 1, continue_on_timeout: false }] }, T, run({ "action/0": { wait: { completed: false, remaining: 0 }, timeout: true } }, { script_execution: "aborted" })); assert.ok(!t.done);
  },
  "if without else, a step that is off, a repeat and branches at the same time"() {
    const c = { actions: [{ if: [{ condition: "state", entity_id: "light.hall", state: "on" }], then: [{ delay: 1 }] }, { delay: 1, enabled: false }, { repeat: { count: 2, sequence: [{ delay: 1 }] } }, { parallel: [{ delay: 1 }, { sequence: [{ delay: 1 }, { event: "x" }] }] }] };
    const t = P.tree(c, T, run({ "action/0": null, "action/0/if": no, "action/0/if/condition/0": no, "action/1": { enabled: false }, "action/2": null, "action/2/repeat/sequence/0": [{ done: true }, { done: true }], "action/3": null, "action/3/parallel/0/sequence/0": { done: true }, "action/3/parallel/1/sequence/0": { done: true }, "action/3/parallel/1/sequence/1": {} }));
    assert.deepEqual(t.actions[0].branches.map((b) => b.done), [false, true]); assert.ok(t.actions[0].conds[0].failed);
    assert.ok(t.actions[1].passed && !t.actions[1].ran && t.actions[1].off); assert.equal(t.actions[2].loops, 2); assert.ok(t.actions[3].branches.every((b) => b.done) && t.done);
  },
  "without a run nothing is marked, and a run by hand has a path without a trigger"() {
    let html = P.flowHtml(P.tree(CHOOSE, T)) + P.stepsHtml(P.tree(CHOOSE, T)); assert.ok(!/ ran| on"|chip ok/.test(html), html.match(/.{40}( ran| on"|chip ok).{20}/)?.[0]);
    html = P.flowHtml(P.tree({ ...CHOOSE, conditions: [], actions: [{ delay: 1 }] }, T, run({ "action/0": { done: true } }))); assert.equal(html.match(/class="ln on"/g).length, 2); assert.ok(html.includes('class="end on"'));
  },
  "names and texts from the automation stay text"() {
    const bad = '<img src=x onerror="alert(1)">', c = { triggers: [{ trigger: bad, alias: bad, x: bad }, { trigger: "event", event_type: bad }, { trigger: "tag", tag_id: bad }], conditions: [{ condition: bad }, { condition: "state", entity_id: bad, state: bad }], actions: [{ action: `${bad}.${bad}`, data: { [bad]: bad } }, { choose: [{ alias: bad, conditions: bad, sequence: [{ stop: bad }] }] }, { parallel: [{ alias: bad, sequence: [] }] }, { variables: { [bad]: bad } }, { [bad]: bad }] };
    const t = P.tree(c, T, run({ "action/0": { error: bad } })), html = P.flowHtml(t) + P.stepsHtml(t); assert.ok(!html.includes("<img") && !html.includes('onerror="'), "a tag came through"); assert.ok(!/undefined|NaN|\[object/.test(html), html.match(/.{40}(undefined|NaN|\[object).{20}/)?.[0]);
  },
  "each word of an automation and of its run stays text, one at a time"() {
    const bad = `x"'><img src=x>`, clean = (html, at) => assert.ok(!html.includes("<img"), `${at.join(".")} came out as HTML`);
    function* words(v, at = []) { if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) yield* words(x, [...at, k]); else yield at; }
    const put = (v, [k, ...rest]) => { const o = Array.isArray(v) ? [...v] : { ...v }; o[k] = rest.length ? put(o[k], rest) : bad; return o; };
    const act = { action: "light.turn_on", target: { entity_id: "light.hall", area_id: "hall", device_id: "d", label_id: "l", floor_id: "f" }, data: { brightness_pct: 50, text: "a" }, alias: "On", response_variable: "r" };
    const c = { alias: "A", description: "B", mode: "single", triggers: [...CHOOSE.triggers, { trigger: "time", at: "10:00", weekday: ["mon"] }, { trigger: "numeric_state", entity_id: "sensor.outside", above: "1", below: "2", for: "00:01:00", attribute: "a" }, { trigger: "zone", entity_id: "person.sam", zone: "zone.home", event: "enter" },
      { trigger: "time_pattern", minutes: "/5", hours: "1", seconds: "2" }, { trigger: "mqtt", topic: "t", payload: "p" }, { trigger: "webhook", webhook_id: "w" }, { trigger: "calendar", entity_id: "calendar.a", event: "start", offset: "-1:00" }, { trigger: "sun", event: "sunrise", offset: "-00:10:00" }, { trigger: "conversation", command: ["hi"] }, { trigger: "device", device_id: "d", domain: "light", type: "turned_on", subtype: "s", entity_id: "reg1" }, { trigger: "template", value_template: "{{ x }}", for: "5" }],
      conditions: [{ condition: "and", conditions: [{ condition: "time", after: "10:00", before: "11:00", weekday: ["mon"] }, { condition: "sun", after: "sunset", after_offset: "1:00", before: "sunrise" }, { condition: "trigger", id: "a" }, { condition: "numeric_state", entity_id: "sensor.outside", above: "1", below: "2" }] }, { condition: "zone", entity_id: "person.sam", zone: "zone.home" }, { condition: "device", device_id: "d", type: "is_on", domain: "light" }, "{{ a }}"],
      actions: [act, ...CHOOSE.actions, { delay: { minutes: "1" } }, { delay: "00:01:00" }, { wait_template: "{{ x }}", timeout: "10", continue_on_timeout: true }, { wait_for_trigger: [{ trigger: "event", event_type: "e", event_data: { a: "b" } }], timeout: "5" }, { if: [{ condition: "state", entity_id: "light.desk", state: "on" }], then: [act], else: [{ stop: "x", error: true }] },
        { repeat: { count: "3", sequence: [act] } }, { repeat: { while: ["{{ a }}"], sequence: [act] } }, { repeat: { until: ["{{ a }}"], sequence: [act] } }, { repeat: { for_each: ["a", "b"], sequence: [act] } }, { parallel: [{ sequence: [act] }, act] }, { event: "e", event_data: { a: "b" } }, { variables: { a: "b" } }, { scene: "scene.a" }, { set_conversation_response: "x" }, { device_id: "d", domain: "light", type: "turn_on", entity_id: "reg1" }] };
    const log = run({ "trigger/0": null, "condition/0": yes, "action/0": { error: "no" }, "action/2": { choice: 1 } }), page = (a, r) => { const t = P.tree(a, T, r); return P.flowHtml(t) + P.stepsHtml(t); };
    let n = 0; for (const at of words(c)) { clean(page(put(c, at)), at); n++; } assert.ok(n > 120, `only ${n} words were tried`);
    for (const at of words(log)) { let html = ""; try { html = page(c, put(log, at)); } catch { continue; } clean(html, ["run", ...at]); }
  },
  "odd and empty automations still make a page"() {
    for (const c of [{}, { triggers: null, actions: null }, { triggers: [null, "x"], conditions: [null], actions: [null, "{{ x }}", {}, { choose: null }, { choose: [null, {}] }, { if: null, then: null }, { repeat: null }, { parallel: null }, { parallel: [null] }, { sequence: null }, { variables: null }, { wait_for_trigger: null }, { delay: null }, { delay: { minutes: "{{ x }}" } }] }]) for (const r of [undefined, run({ "action/0": null })]) {
      const t = P.tree(c, T, r), html = P.flowHtml(t) + P.stepsHtml(t); assert.ok(!/undefined|NaN|\[object/.test(html), html.match(/.{60}(undefined|NaN|\[object).{20}/)?.[0]);
    }
  },
};
let bad = 0;
for (const [name, test] of Object.entries(tests)) try { test(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.stack.split("\n").slice(0, 12).join("\n  ")}`); }
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
