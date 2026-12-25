// Tests what the theme editor makes of a theme: which settings move together, what a reset puts back, colours, and that the eleven
// built-in themes have no text it calls hard to read. Run from the repository root: node tests/test_theme_model.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readThemes } from "./browser/themes.mjs";
import { CARDS, loadCards } from "./cards_node.mjs";

const reg = loadCards(), dir = path.dirname(CARDS), copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-")), "model.mjs");
fs.copyFileSync(path.join(dir, "halcyon-theme-model.js"), copy);
const M = await import(pathToFileURL(copy).href);

const T = readThemes(fs.readFileSync(path.join(dir, "..", "themes", "halcyon.yaml"), "utf8")), names = Object.keys(T).filter((n) => n.startsWith("Halcyon "));
const own = (t) => JSON.stringify(t);

const tests = {
  "the eleven themes are read, and every setting offered has a value in them"() {
    assert.equal(names.length, 11);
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
  // A setting the cards or pages read has to be somewhere in the editor: a control of its own, along with another one, or by name under Advanced
  "every --halcyon- setting that is read is in the editor"() {
    const files = fs.readdirSync(dir).filter((f) => /^halcyon-.*\.(js|css)$/.test(f) && !/^halcyon-theme-(editor|model)/.test(f)), text = files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
    const read = new Set([...text.matchAll(/(?:var\(\s*|style\(\s*|getPropertyValue\(["'`])--(halcyon-[\w-]+)/g)].map((m) => m[1])), offered = new Set([...M.GROUPS, ...M.PLAIN_GROUPS].flatMap((g) => g.items.map((i) => i[0])));
    // not a theme's: what Halcyon's scripts or a card's own options set, or a person's own choice in the theme menu
    const ours = ["chrome", "corners", "dark-invert", "dialog", "gradients-pick", "kiosk", "menu-size", "nav-space", "nav-w", "simple", "volume"].map((k) => `halcyon-${k}`);
    // Advanced lists what the theme sets, and RARE; every built-in theme sets these
    const everywhere = (k) => names.every((n) => M.modesOf(T[n]).every((m) => k in M.flat(T[n], m)));
    const lost = [...read].filter((k) => !offered.has(k) && !M.RARE.includes(k) && !ours.includes(k) && !everywhere(k));
    assert.deepEqual(lost, [], "add these to GROUPS or RARE in halcyon-theme-model.js, or to the list above if a theme doesn't set them");
    for (const k of [...ours, ...M.RARE]) assert.ok(read.has(k), `${k} is listed and nothing reads it`);
    for (const k of offered) if (k.startsWith("halcyon-") && k !== "halcyon-card-shadow") assert.ok(read.has(k), `${k} is offered and nothing reads it`); // (that one goes through ha-card-box-shadow)
  },
  "every setting only some built-in themes have is in the editor too"() {
    const offered = new Set(M.GROUPS.flatMap((g) => g.items.map((i) => i[0]))), all = names.map((n) => new Set(M.modesOf(T[n]).flatMap((m) => Object.keys(M.flat(T[n], m)))));
    const some = [...new Set(all.flatMap((s) => [...s]))].filter((k) => k.startsWith("halcyon-") && !all.every((s) => s.has(k)));
    const kept = ["halcyon-font-mono", "halcyon-swatch"]; // the first is for other people's cards; the second, the dot in the theme menu, goes along with the colours
    assert.deepEqual(some.filter((k) => !offered.has(k) && !M.RARE.includes(k) && !kept.includes(k)), []);
  },
  "every card is in the preview, or says why not"() {
    const shown = new Set(M.VIEWS.flatMap(([v]) => M.CARDS(v).map(([, c]) => c.type))), all = [...reg.keys()].filter((k) => /^halcyon-.*-card$/.test(k) && k !== "halcyon-control-card"); // (the Adaptive card's old name)
    assert.ok(all.length > 25); assert.deepEqual(all.filter((k) => !shown.has(k) && !M.NO_PREVIEW[k]), [], "add these to the cards in halcyon-theme-model.js, or to NO_PREVIEW with the reason");
    for (const k of Object.keys(M.NO_PREVIEW)) assert.ok(all.includes(k) && !shown.has(k), k);
  },
  "a colour the cards use on their own is the one the editor shows"() {
    const css = fs.readFileSync(CARDS, "utf8"), t = { "halcyon-surface": "#ffffff" };
    for (const [k, item] of [["charts", /^halcyon-chart-/], ["tiles", /^halcyon-tile-/]]) for (const [key] of M.GROUPS.find((g) => g.id === k).items) if (item.test(key)) {
      const v = M.value(t, key, "light"), tile = key.replace("halcyon-tile-", ""); assert.ok(k === "charts" ? css.includes(`var(--${key}, ${v})`) : new RegExp(`\\.wb\\.${tile} \\{ --wbt:var\\(--${key}\\); --wbg:${v}`).test(css), `${key}: ${v}`);
    }
  },
  "behind the cards: each choice is recognised again, keeps the page colour, and follows a new one"() {
    for (const n of names) for (const kind of Object.keys(M.BACKDROPS)) {
      const x = M.setBackdrop(T[n], kind); for (const m of M.modesOf(T[n])) { assert.equal(M.backdropOf(x, m), kind, `${n} ${kind}`); const last = (t) => /(#[0-9a-f]{3,8}|rgba?\([^()]*\))\s*$/i.exec(M.value(t, "lovelace-background", m))?.[1]; if (last(T[n])) assert.equal(last(x), last(T[n])); }
    }
    const p = M.setBackdrop(T["Halcyon Modern"], "picture", "/local/beach.jpg"); assert.equal(M.backdropOf(p, "dark"), "picture"); assert.equal(M.pictureOf(p, "dark"), "/local/beach.jpg"); assert.equal(M.pictureOf(M.put(p, "halcyon-bg", "#223344", "dark", true), "dark"), "/local/beach.jpg");
    for (const ok of ["/local/a b.jpg", "/hacsfiles/x/y.webp?v=2"]) assert.ok(M.isPicture(ok), ok); for (const no of ["", "beach.jpg", "https://example.com/a.jpg", "/local/../secrets.yaml", "/local//a.jpg", '/local/a.jpg") red, url("/local/b.jpg', "/api/a.jpg"]) assert.ok(!M.isPicture(no), no);
  },
  "the preview's cards accept their configuration"() { for (const [v] of M.VIEWS) for (const [, c] of M.CARDS(v)) { const el = new (reg.get(c.type))(); el.setConfig({ ...c, type: `custom:${c.type}` }); } },
};
let bad = 0; for (const [name, run] of Object.entries(tests)) { try { await run(); console.log("ok", name); } catch (e) { bad++; console.log("FAIL", name, "\n", e.message.slice(0, 1500)); } } process.exit(bad ? 1 : 0);
