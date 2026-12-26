// Loads halcyon-cards.js in Node, and the cards with a file of their own, with just enough of a browser for the cards to register and read a config.
// Nothing is drawn. Used by check_docs.py (every YAML example loads) and by card_reference.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CARDS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "custom_components", "halcyon", "frontend", "halcyon-cards.js");

export function loadCards(file = CARDS) {
  const src = fs.readFileSync(file, "utf8").replaceAll("import.meta.url", JSON.stringify("http://localhost/halcyon-cards.js?v=test"));
  const reg = new Map(), noop = () => {};
  // anything the cards ask the page for answers with something harmless
  const any = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => "" : any()), apply: () => any(), construct: () => any(), set: () => true });
  Object.assign(globalThis, {
    window: globalThis, document: any(), addEventListener: noop, removeEventListener: noop, dispatchEvent: noop,
    setTimeout: noop, setInterval: noop, requestAnimationFrame: noop, matchMedia: () => ({ matches: false, addEventListener: noop }),
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    customElements: { get: (t) => reg.get(t), define: (t, c) => reg.set(t, c), whenDefined: () => Promise.resolve() },
    HTMLElement: class { attachShadow() { this.shadowRoot = any(); return this.shadowRoot; } addEventListener() {} toggleAttribute() {} },
    CSSStyleSheet: class { replaceSync() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
  });
  for (let i = 0; i < 60; i++) {
    reg.clear(); delete globalThis.__halcyonCards;
    try {
      (0, eval)(src);
      // each card with a file of its own, as when that file has arrived (cardFile in halcyon-cards.js)
      for (const [name, f] of globalThis.Halcyon._cardFiles) f.put((0, eval)(`(() => { ${fs.readFileSync(path.join(path.dirname(file), `halcyon-card-${name}.js`), "utf8").replace(/^export default (\w+);$/m, "return $1;")} })()`));
      return reg;
    } catch (e) {
      const m = /^(\w+) is not defined/.exec(e.message);
      if (!(e instanceof ReferenceError && m)) throw e;
      globalThis[m[1]] = /^[A-Z]/.test(m[1]) ? class { constructor() { return any(); } } : any();
    }
  }
  throw new Error("halcyon-cards.js needs more of a browser than tests/cards_node.mjs gives it");
}

// node tests/cards_node.mjs configs.json: loads each { where, config } and prints the ones that throw or warn, as JSON
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const reg = loadCards(), warns = [], out = [];
  console.warn = (...a) => warns.push(a.join(" "));
  for (const { where, config } of JSON.parse(fs.readFileSync(process.argv[2], "utf8"))) {
    const tag = String(config.type).replace(/^custom:/, ""), Card = reg.get(tag);
    if (!Card) { out.push({ where, tag, problem: `there's no card called ${config.type}` }); continue; }
    const card = new Card(); card.localName = tag; warns.length = 0;
    try { card.setConfig(config); } catch (e) { out.push({ where, tag, problem: e.message }); continue; }
    for (const w of warns) out.push({ where, tag, problem: w });
  }
  console.log(JSON.stringify(out));
}
