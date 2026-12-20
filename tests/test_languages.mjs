// Checks how the cards put their texts together: Halcyon's own file, a person's own texts on top, English for the rest.
// Run from the repository root: node tests/test_languages.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CARDS, loadCards } from "./cards_node.mjs";

const read = (lang) => JSON.parse(fs.readFileSync(path.join(path.dirname(CARDS), "languages", `${lang}.json`), "utf8"));
const en = read("en"), de = read("de");

// A page in this language where the integration answers with these texts of your own (or an error); returns what it says then
async function page(language, own, { offline = false } = {}) {
  const reg = loadCards(), warns = [], asked = [], kept = {};
  console.warn = (...a) => warns.push(a.join(" "));
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; }, removeItem: (k) => { delete kept[k]; } };
  globalThis.fetch = async (url) => (offline ? Promise.reject(new Error("offline")) : { ok: true, json: async () => read(/(\w+)\.json/.exec(url)[1]) });
  const card = new (reg.get("halcyon-climate-card"))(); card.localName = "halcyon-climate-card";
  let redrawn = 0; card._redraw = () => { redrawn++; };
  card.setConfig({ type: "custom:halcyon-climate-card", entity: "climate.room" });
  card._h = { language, locale: { language }, states: {}, themes: {}, callWS: async (m) => { asked.push(m); if (own instanceof Error) throw own; return own; } };
  card._paint();
  const first = card._html(); // before any answer: English, not nothing
  for (let i = 0; i < 20; i++) await null;
  await new Promise((r) => setImmediate(r));
  const log = console.log; console.log = () => {};
  const all = globalThis.Halcyon.strings(); console.log = log;
  return { all, first, html: card._html(), warns, asked, redrawn, kept };
}
const texts = (t, problems = []) => ({ texts: t, problems });
const tests = {
  async "English without a file of your own"() {
    const p = await page("en", texts({}));
    assert.deepEqual(p.all, en); assert.deepEqual(p.warns, []); assert.equal(p.redrawn, 0); assert.deepEqual(p.kept, {});
    assert.deepEqual(p.asked, [{ type: "halcyon/texts", language: "en" }]);
  },
  async "your own text wins over English, and the rest stays"() {
    const p = await page("en", texts({ missing: "Where is {id}?" }));
    assert.deepEqual(p.all, { ...en, missing: "Where is {id}?" });
    assert.match(p.first, /is not in Home Assistant/); assert.match(p.html, /Where is climate\.room\?/); assert.equal(p.redrawn, 1);
  },
  async "your own text wins over Halcyon's German, also for a region"() {
    const p = await page("de-CH", texts({ on: "Ein" }));
    assert.deepEqual(p.all, { ...en, ...de, on: "Ein" }); assert.equal(p.asked[0].language, "de-CH");
  },
  async "a language Halcyon doesn't have, with English for the rest"() {
    const p = await page("fr", texts({ on: "Allumé", "welcome.lights_on.many": "{n} lumières" }));
    assert.deepEqual(p.all, { ...en, on: "Allumé", "welcome.lights_on.many": "{n} lumières" }); assert.deepEqual(p.warns, []);
  },
  async "a broken file: Halcyon's own texts and one warning"() {
    const p = await page("de", texts({}, ["de.json could not be read"]));
    assert.deepEqual(p.all, { ...en, ...de }); assert.equal(p.warns.length, 1); assert.match(p.warns[0], /de\.json could not be read/);
  },
  async "unknown keys: one warning that names them"() {
    const p = await page("en", texts({ onn: "x", "off.x": "y", on: "Yes" }));
    assert.equal(p.all.on, "Yes"); assert.ok(!("onn" in p.all)); assert.equal(p.warns.length, 1); assert.match(p.warns[0], /onn, off\.x/);
  },
  async "an integration that doesn't know the question yet"() {
    const p = await page("de", Object.assign(new Error("Unknown command"), { code: "unknown_command" }));
    assert.deepEqual(p.all, { ...en, ...de }); assert.deepEqual(p.warns, []);
  },
  async "your own texts still count when Halcyon's file doesn't load"() {
    const p = await page("de", texts({ on: "Ein" }), { offline: true });
    assert.deepEqual(p.all, { ...en, on: "Ein" });
  },
  async "HTML in a text can't break a card"() {
    const p = await page("en", texts({ on: '<b onclick="x">On</b>' }));
    assert.ok(!/[<>"]/.test(p.all.on));
  },
};
let bad = 0;
for (const [name, run] of Object.entries(tests)) { const warn = console.warn; try { await run(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.message}`); } console.warn = warn; }
process.exit(bad ? 1 : 0);
