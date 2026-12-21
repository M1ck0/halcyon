// Writes docs/card-reference.json: every card's options, from the same definitions its visual editor uses.
// Run from the repository root after changing a card's options: node tests/card_reference.mjs
// check_docs.py fails when the file is out of date.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCards } from "./cards_node.mjs";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "card-reference.json");

export function reference() {
  const reg = loadCards(), cards = {};
  const selector = (s) => {
    if (!s) return {};
    const [kind, v] = Object.entries(s)[0] || [];
    const out = { kind };
    if (kind === "entity" && v?.domain) out.domains = [v.domain].flat();
    if (kind === "entity" && v?.multiple) out.multiple = true;
    if (kind === "select" && v?.options) out.choices = v.options.map((o) => (typeof o === "object" ? o.value : o));
    if (kind === "number") for (const k of ["min", "max", "step", "unit_of_measurement"]) if (v?.[k] !== undefined) out[k] = v[k];
    return out;
  };
  for (const [tag, Card] of [...reg].sort(([a], [b]) => a.localeCompare(b))) {
    if (!tag.startsWith("halcyon-") || !tag.endsWith("-card")) continue;
    const form = Card.getConfigForm?.() || {}, options = {};
    const text = (fn, name) => { try { const t = fn?.({ name }); return typeof t === "string" && t ? t : undefined; } catch { return undefined; } };
    const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
    const field = (f, group) => clean({ label: f.label || text(form.computeLabel, f.name), help: f.helper || text(form.computeHelper, f.name), group: group || undefined, required: f.required || undefined, ...selector(f.selector) });
    const walk = (schema, group) => {
      for (const f of schema || []) {
        // fields the editor uses for itself, such as the picture's pins (pn_...) and the covers shown as rows (ed_...), aren't options
        if (f.name && /^(pn|ed)_/.test(f.name)) continue;
        // a fold-out with a name is one option saved as an object, with its fields inside
        if (f.schema && f.name) { options[f.name] ??= clean({ label: f.title, group: group || undefined, kind: "group", fields: Object.fromEntries(f.schema.filter((x) => x.name).map((x) => [x.name, field(x)])) }); continue; }
        if (f.name && !options[f.name]) options[f.name] = field(f, group);
        if (f.schema) walk(f.schema, f.title || group);
      }
    };
    walk(form.schema, "");
    // options it reads that its form doesn't show: in the editor they're under More settings (the card's page in docs/cards has what each takes)
    let more = Card.options || [];
    try { more = Card.optionsFor?.({}, { states: {}, entities: {}, devices: {} }) || more; } catch { /* keep Card.options */ }
    more = [...new Set(more)].filter((k) => !options[k]).sort();
    if (tag === "halcyon-control-card") { cards[`custom:${tag}`] = { renamed: "custom:halcyon-adaptive-card", note: "The old name of the Adaptive card. It still works; use the new name." }; continue; }
    let example; try { example = Card.getStubConfig?.({ states: {}, entities: {}, devices: {}, areas: {} }); } catch { example = undefined; }
    cards[`custom:${tag}`] = { options, ...(more.length ? { more_settings: more } : {}), ...(example ? { example } : {}) };
  }
  return { about: "Generated from Halcyon's card editors by tests/card_reference.mjs. Don't edit by hand. Options every card takes, such as look, css and grid_options, are in docs/cards/shared-options.md.", cards };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const json = JSON.stringify(reference(), null, 1) + "\n";
  if (process.argv[2] === "--print") process.stdout.write(json);
  else { fs.writeFileSync(OUT, json); console.log(`wrote ${path.relative(process.cwd(), OUT)}`); }
}
