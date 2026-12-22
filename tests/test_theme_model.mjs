// Tests what the theme editor makes of a theme: which settings move together, what a reset puts back, colours, and that the ten
// built-in themes have no text it calls hard to read. Run from the repository root: node tests/test_theme_model.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CARDS, loadCards } from "./cards_node.mjs";

const reg = loadCards(), dir = path.dirname(CARDS), copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-")), "model.mjs");
fs.copyFileSync(path.join(dir, "halcyon-theme-model.js"), copy);
const M = await import(pathToFileURL(copy).href);

// The built-in themes: "name:", then settings, with modes: light: dark: under them, all on lines of their own
const read = (file) => { const out = {}; let theme, at, inModes; for (const line of fs.readFileSync(file, "utf8").split("\n")) {
  const m = /^( *)("[^"]+"|[^\s#"][^:]*):(?: +(.*))?$/.exec(line); if (!m) continue; const deep = m[1].length, key = m[2].replace(/^"|"$/g, ""), raw = m[3];
  if (deep === 0) { theme = at = out[key] = {}; inModes = false; } else if (deep === 2 || (deep === 4 && !inModes && key !== "modes" && raw != null)) { if (key === "modes") { theme.modes = {}; inModes = true; } else { inModes = false; if (key === "<<") Object.assign(theme, { ...out["Halcyon Modern"], modes: undefined }); else theme[key] = clean(raw); } }
  else if (key === "modes" && raw == null) { theme.modes = {}; inModes = true; } else if (inModes && raw == null) at = theme.modes[key] = {}; else if (raw != null) at[key] = clean(raw); } return out; };
const clean = (v) => { v = v.trim(); if (v[0] === '"') return JSON.parse(/^"(?:[^"\\]|\\.)*"/.exec(v)[0]); if (v[0] === "'") return /^'((?:[^']|'')*)'/.exec(v)[1].replace(/''/g, "'"); return v.replace(/\s+#.*$/, ""); };
const T = read(path.join(dir, "..", "themes", "halcyon.yaml")), names = Object.keys(T).filter((n) => n.startsWith("Halcyon "));
const own = (t) => JSON.stringify(t);

const tests = {
  "the ten themes are read, and every setting offered has a value in them"() {
    assert.equal(names.length, 10);
    for (const n of names) for (const mode of M.modesOf(T[n])) for (const g of M.GROUPS) for (const [key, kind, o] of g.items) {
      const v = M.value(T[n], key, mode);
      if (kind === "colour" && key !== "halcyon-art-bg") assert.ok(M.parse(v), `${n} ${mode} ${key}: ${v}`);
      if (kind === "gradient") assert.ok(M.stopsOf(v), `${n} ${key}: ${v}`);
      if (kind === "font") assert.ok(M.fontOf(v), `${n} ${key}: ${v}`);
      if (kind === "range") { const x = parseFloat(v); assert.ok(x >= o.min && x <= o.max, `${n} ${mode} ${key}: ${v}`); }
      if (kind === "list") assert.ok(o.options.includes(v), `${n} ${key}: ${v}`);
    }
  },
  "every setting has a name, in plain words"() { for (const g of [...M.GROUPS, ...M.PLAIN_GROUPS]) { assert.ok(M.has(`themes.group.${g.id}`), g.id); for (const [key] of g.items) assert.ok(M.has(`themes.set.${key}`), key); } },
  "nothing in the built-in themes is called hard to read"() { const bad = names.flatMap((n) => M.unreadable(T[n]).map((x) => `${n} ${x.mode} ${x.name} on ${x.on}: ${x.ratio.toFixed(2)}`)); assert.deepEqual(bad, []); },
  "a new accent takes its followers along, in its own mode only"() {
    const t = T["Halcyon Modern"], was = own(t), n = M.put(t, "halcyon-accent", "#e05563", "light", true);
    assert.equal(own(t), was, "the theme given stays as it was");
    assert.equal(n.modes.light["halcyon-accent"], "#e05563"); assert.equal(n.modes.light["primary-color"], "#e05563"); assert.equal(n.modes.light["switch-checked-color"], "#e05563");
    assert.notEqual(n.modes.light["halcyon-accent-text"], t.modes.light["halcyon-accent-text"]);
    assert.equal(own(n.modes.dark), own(t.modes.dark)); assert.equal(n.modes.light["halcyon-surface"], t.modes.light["halcyon-surface"]); assert.equal(n.modes.light["halcyon-text"], t.modes.light["halcyon-text"]);
  },
  "a new page colour leaves cards and the light on the page alone"() {
    const t = T["Halcyon Modern"], n = M.put(t, "halcyon-bg", "#f3e8e2", "light", true).modes.light; assert.equal(n["halcyon-bg"], "#f3e8e2"); assert.equal(n["primary-background-color"], "#f9ede6", "it stays as much lighter as it was"); assert.equal(n["halcyon-surface"], "#ffffff");
    assert.ok(n["lovelace-background"].startsWith(t.modes.light["lovelace-background"].slice(0, 60))); assert.notEqual(n["lovelace-background"], t.modes.light["lovelace-background"]);
  },
  "changing a colour and changing it back gives the same colours"() {
    for (const n of names) for (const mode of M.modesOf(T[n])) { const a = M.value(T[n], "halcyon-line", mode); assert.deepEqual(M.parse(M.value(M.put(M.put(T[n], "halcyon-line", "rgba(120, 120, 120, 0.3)", mode, true), "halcyon-line", a, mode, true), "divider-color", mode)), M.parse(M.value(T[n], "divider-color", mode)), n); }
  },
  "a setting for both modes changes both"() { const n = M.put(T["Halcyon Mono"], "halcyon-kind-fan", "#112233", "dark", false); assert.equal(M.value(n, "halcyon-kind-fan", "light"), "#112233"); assert.equal(M.value(n, "halcyon-kind-fan", "dark"), "#112233"); },
  "reset puts a setting and its followers back, for every setting"() {
    for (const n of ["Halcyon Modern", "Halcyon Glass", "Halcyon Night"]) for (const mode of M.modesOf(T[n])) for (const g of M.GROUPS) for (const [key, kind, o] of g.items) {
      if (kind === "depth") continue; const to = kind === "gradient" ? M.gradient(["#112233", "#445566", "#778899"]) : kind === "colour" ? "#123456" : "1";
      const back = M.putBack(M.put(T[n], key, to, mode, o.each), T[n], key, mode, o.each); assert.deepEqual(back, T[n], `${n} ${mode} ${key}`);
    }
    assert.deepEqual(M.putBack(M.setDepth(T["Halcyon Mono"], "raised"), T["Halcyon Mono"], "halcyon-card-shadow", "light", false), T["Halcyon Mono"]);
  },
  "depth: each choice is recognised again"() { for (const d of Object.keys(M.DEPTHS)) { const n = M.setDepth(T["Halcyon Modern"], d); for (const m of ["light", "dark"]) assert.equal(M.depthOf(n, m), d); } },
  "text that is hard to read is found, and Fix makes it readable"() {
    const n = M.put(T["Halcyon Modern"], "halcyon-text", "#dddddd", "light", true), hard = M.unreadable(n), h = hard.find((x) => x.key === "halcyon-text"); assert.ok(h && h.mode === "light");
    const ok = M.put(n, h.key, M.readable(n, h), h.mode, true); assert.ok(!M.unreadable(ok).some((x) => x.key === "halcyon-text" && x.on === h.on));
  },
  "a theme with one mode can get the other"() { const n = M.addMode(T["Halcyon Night"], T["Halcyon Modern"]); assert.deepEqual(M.modesOf(n), ["light", "dark"]); assert.equal(own(n.modes.dark), own(T["Halcyon Night"].modes.dark)); assert.deepEqual(M.unreadable(n).filter((x) => /text|muted|bg/.test(x.key)), []); },
  "colours: hex, short hex, rgb with commas or spaces, and nothing else"() {
    assert.deepEqual(M.parse("#abc"), { r: 170, g: 187, b: 204, a: 1 }); assert.equal(M.write(M.parse("rgba(1, 2, 3, 0.5)")), "rgba(1, 2, 3, 0.5)"); assert.equal(M.write(M.parse("rgb(1 2 3 / 50%)")), "rgba(1, 2, 3, 0.5)");
    for (const x of ["var(--a)", "linear-gradient(red, blue)", "", null, "#12"]) assert.equal(M.parse(x), null);
    assert.equal(M.ratio(M.parse("#000"), M.parse("#fff")), 21);
  },
  "an ordinary Home Assistant theme works too"() { const t = { "primary-color": "#ff0000", "card-background-color": "#ffffff", "primary-text-color": "#f8f8f8" }; assert.equal(M.isHalcyon(t), false); assert.equal(M.value(t, "primary-background-color", "light"), "#fafafa"); assert.ok(M.unreadable(t).length); assert.equal(M.put(t, "primary-color", "#00ff00", "light", true)["primary-color"], "#00ff00"); },
  "the preview's cards accept their configuration"() { for (const [, c] of M.CARDS()) { const el = new (reg.get(c.type))(); el.setConfig({ ...c, type: `custom:${c.type}` }); } },
};
let bad = 0; for (const [name, run] of Object.entries(tests)) { try { await run(); console.log("ok", name); } catch (e) { bad++; console.log("FAIL", name, "\n", e.message.slice(0, 1500)); } } process.exit(bad ? 1 : 0);
