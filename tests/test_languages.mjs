// Checks how the cards put their texts together: a person's own texts, in any language, and Halcyon's English for the rest.
// Run from the repository root: node tests/test_languages.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CARDS, loadCards } from "./cards_node.mjs";

const en = JSON.parse(fs.readFileSync(path.join(path.dirname(CARDS), "languages", "en.json"), "utf8"));
for (const k of Object.keys(en)) if (/^(wizard|themes|alerts|print|quips)\./.test(k)) delete en[k]; // the quips, read when a card asks for them, and the setup wizard's, the theme editor's, the print page's and the phone alerts', which the cards don't read

// A page in this language where the integration answers with these texts of your own (or an error); returns what it says then
async function page(language, own, kept = {}) {
  const reg = loadCards(), warns = [], asked = [];
  console.warn = (...a) => warns.push(a.join(" "));
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; }, removeItem: (k) => { delete kept[k]; } };
  globalThis.fetch = async (url) => { throw new Error(`${url} was fetched, and nothing should be`); };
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
  async "a region asks for its own language, and nothing else is fetched"() {
    const p = await page("pt-BR", texts({ on: "Ligado" }));
    assert.deepEqual(p.all, { ...en, on: "Ligado" }); assert.equal(p.asked[0].language, "pt-BR"); assert.deepEqual(p.warns, []);
  },
  async "another language from your own file, with English for the rest"() {
    const p = await page("fr", texts({ on: "Allumé", "welcome.lights_on.many": "{n} lumières" }));
    assert.deepEqual(p.all, { ...en, on: "Allumé", "welcome.lights_on.many": "{n} lumières" }); assert.deepEqual(p.warns, []);
  },
  async "a broken file: English and one warning"() {
    const p = await page("de", texts({}, ["de.json could not be read"]));
    assert.deepEqual(p.all, en); assert.equal(p.warns.length, 1); assert.match(p.warns[0], /de\.json could not be read/);
  },
  async "unknown keys: one warning that names them"() {
    const p = await page("en", texts({ onn: "x", "off.x": "y", on: "Yes" }));
    assert.equal(p.all.on, "Yes"); assert.ok(!("onn" in p.all)); assert.equal(p.warns.length, 1); assert.match(p.warns[0], /onn, off\.x/);
  },
  async "quips in a file of your own are kept, also before a card has read Halcyon's"() {
    const p = await page("fr", texts({ "quips.rainy.1": "Il pleut." }));
    assert.deepEqual(p.all, { ...en, "quips.rainy.1": "Il pleut." }); assert.deepEqual(p.warns, []);
  },
  async "texts for the setup wizard, the theme editor and phone alerts are not the cards' and not a mistake"() {
    const p = await page("fr", texts({ "wizard.next": "Suivant", "themes.save": "Enregistrer", "alerts.offline": "{name} est hors ligne", "wizard.notice.title": "Halcyon est prêt" }));
    assert.deepEqual(p.all, en); assert.deepEqual(p.warns, []);
  },
  async "an integration that doesn't know the question yet"() {
    const p = await page("de", Object.assign(new Error("Unknown command"), { code: "unknown_command" }));
    assert.deepEqual(p.all, en); assert.deepEqual(p.warns, []);
  },
  async "no answer: the texts of the last visit stay"() {
    const p = await page("fr", new Error("offline"), { "halcyon-words:fr": JSON.stringify({ on: "Allumé" }) });
    assert.deepEqual(p.all, { ...en, on: "Allumé" }); assert.equal(p.redrawn, 0);
  },
  async "HTML in a text can't break a card"() {
    const p = await page("en", texts({ on: '<b onclick="x">On</b>' }));
    assert.ok(!/[<>"]/.test(p.all.on));
  },
};
let bad = 0;
for (const [name, run] of Object.entries(tests)) { const warn = console.warn; try { await run(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.message}`); } console.warn = warn; }
process.exit(bad ? 1 : 0);
