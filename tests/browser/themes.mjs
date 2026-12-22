// Reads halcyon.yaml, for tests that need the eleven themes. Not a YAML reader: it knows only how that file is written.
// The built-in themes: "name:", then settings, with modes: light: dark: under them, all on lines of their own
export const readThemes = (text) => { const out = {}; let theme, at, inModes; for (const line of text.split("\n")) {
  const m = /^( *)("[^"]+"|[^\s#"][^:]*):(?: +(.*))?$/.exec(line); if (!m) continue; const deep = m[1].length, key = m[2].replace(/^"|"$/g, ""), raw = m[3];
  if (deep === 0) { theme = at = out[key] = {}; inModes = false; } else if (deep === 2 || (deep === 4 && !inModes && key !== "modes" && raw != null)) { if (key === "modes") { theme.modes = {}; inModes = true; } else { inModes = false; if (key === "<<") Object.assign(theme, { ...out["Halcyon Modern"], modes: undefined }); else theme[key] = clean(raw); } }
  else if (key === "modes" && raw == null) { theme.modes = {}; inModes = true; } else if (inModes && raw == null) at = theme.modes[key] = {}; else if (raw != null) at[key] = clean(raw); } return out; };
const clean = (v) => { v = v.trim(); if (v[0] === '"') return JSON.parse(/^"(?:[^"\\]|\\.)*"/.exec(v)[0]); if (v[0] === "'") return /^'((?:[^']|'')*)'/.exec(v)[1].replace(/''/g, "'"); return v.replace(/\s+#.*$/, ""); };
