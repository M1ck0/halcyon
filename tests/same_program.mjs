// Checks that the smaller copies of the scripts (slim.py) are the same programs as the files they are made from. Node reads both,
// and the two must have the same parts in the same order on the same lines. Only the CSS in a template string may differ, and
// there only in comments and in spaces next to a sign.
// tests/test_slim.py runs it: node --expose-internals tests/same_program.mjs folder-of-the-files folder-of-the-copies
// It reads the scripts with acorn, which Node carries inside for its own use, so there is nothing to install.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

let acorn;
try { acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn"); }
catch { console.error(`Node ${process.version} doesn't give the parser it carries inside. Start this with --expose-internals`); process.exit(2); }

const [files, copies] = process.argv.slice(2);
const read = (file) => acorn.parse(fs.readFileSync(file, "utf8"), { ecmaVersion: "latest", sourceType: "module", allowAwaitOutsideFunction: true, locations: true });
// CSS without its comments and without the spaces next to a sign, but for text in quotes. A \0 stands for a ${ }
const css = (text) => text.replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\/\*(?!@)[\s\S]*?\*\//g, (all, quoted) => quoted || " ")
  .replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\s+/g, (all, quoted) => quoted || " ").replace(/ ?([{};,]) ?/g, "$1").replace(/: /g, ":").replace(/ !/g, "!").replace(/;}/g, "}").trim();

const problems = [];
let styles = 0;
function same(a, b, at) {
  if (a && b && a.loc && b.loc) {
    at = `${at.split(":")[0]}:${a.loc.start.line}`;
    if (a.loc.start.line !== b.loc.start.line) return differs(at, "moved to another line");
  }
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length ? a.every((x, i) => same(x, b[i], at)) : differs(at, "has more or fewer parts");
  if (a instanceof RegExp) return String(a) === String(b) || differs(at, `${a} became ${b}`);
  if (a && typeof a === "object") {
    if (a.type !== b?.type) return differs(at, `${a.type} became ${b?.type}`);
    if (a.type === "TemplateLiteral") {
      const [was, is] = [a, b].map((x) => x.quasis.map((q) => q.value.raw).join("\0"));
      if (was !== is) { styles++; if (css(was) !== css(is) || was.split("\n").length !== is.split("\n").length) return differs(at, "the text of a template string changed"); }
      return same(a.expressions, b.expressions, at);
    }
    return Object.keys(a).filter((key) => !["start", "end", "loc"].includes(key)).every((key) => same(a[key], b[key], at));
  }
  return a === b || differs(at, `${String(a).slice(0, 80)} became ${String(b).slice(0, 80)}`);
}
function differs(at, what) { problems.push(`${at}: ${what}`); return false; }

const names = fs.readdirSync(files).filter((name) => name.endsWith(".js") && !name.startsWith("."));
for (const name of names) same(read(path.join(files, name)), read(path.join(copies, name)), name);
problems.forEach((problem) => console.log("DIFFERS", problem));
if (!problems.length) console.log(`the ${names.length} scripts and their copies are the same programs, with ${styles} pieces of CSS slimmed`);
process.exit(problems.length ? 1 : 0);
