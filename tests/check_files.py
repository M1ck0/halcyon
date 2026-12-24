"""Check Halcyon's theme file and style sheet without Home Assistant.

Run from the repository root: python3 tests/check_files.py (needs PyYAML).
The scripts are checked separately with node --check (see .github/workflows/validate.yml).

- halcyon.yaml: every theme loads and has a light mode, a dark mode or both; a theme with both names the same
  values in each (a value set in only one mode is easy to miss in a long file).
- halcyon-ui.css: halcyon-ui.js splits it on /*@ tag */ headers and gives each block to the elements it names,
  so every header needs a tag and a closing */, every comment must close, and the braces in each block must match.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "halcyon"
THEMES = ROOT / "themes" / "halcyon.yaml"
CSS = ROOT / "frontend" / "halcyon-ui.css"

problems: list[str] = []


def check_themes() -> int:
    themes = yaml.safe_load(THEMES.read_text(encoding="utf-8"))
    if not isinstance(themes, dict) or not themes:
        problems.append(f"{THEMES.name}: no themes found")
        return 0
    for name, theme in themes.items():
        modes = theme.get("modes") if isinstance(theme, dict) else None
        if not isinstance(modes, dict) or not any(isinstance(modes.get(m), dict) for m in ("light", "dark")):
            problems.append(f"{THEMES.name}: {name} needs modes: with light:, dark: or both")
            continue
        if not (isinstance(modes.get("light"), dict) and isinstance(modes.get("dark"), dict)):
            continue  # a theme with one mode only, such as Halcyon Night
        light, dark = set(modes["light"]), set(modes["dark"])
        for key in sorted(light - dark):
            problems.append(f"{THEMES.name}: {name} sets {key} in light but not in dark")
        for key in sorted(dark - light):
            problems.append(f"{THEMES.name}: {name} sets {key} in dark but not in light")
    return len(themes)


def _braces(css: str) -> int:
    """Return the brace depth at the end of css, ignoring comments and strings (-1 if it ever goes below 0)."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'', '""', css)
    depth = 0
    for ch in css:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                return -1
    return depth


def check_css() -> int:
    text = CSS.read_text(encoding="utf-8")
    # every comment closes (an open one would swallow the rest of the file)
    rest = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    if "/*" in rest:
        line = text.count("\n", 0, text.rfind("/*")) + 1
        problems.append(f"{CSS.name}: a comment near line {line} never closes")
    parts = text.split("/*@")
    if _braces(parts[0]) != 0:
        problems.append(f"{CSS.name}: braces don't match before the first /*@ header")
    line = parts[0].count("\n") + 1
    for part in parts[1:]:
        end = part.find("*/")
        head = part[:end] if end >= 0 else part[:40]
        tags = [t.strip() for t in head.split(",") if t.strip()]
        if end < 0:
            problems.append(f"{CSS.name}:{line}: the /*@ header has no closing */")
        elif not tags:
            problems.append(f"{CSS.name}:{line}: the /*@ header names no element")
        else:
            depth = _braces(part[end + 2:])
            if depth != 0:
                what = "a } with no {" if depth < 0 else f"{depth} unclosed {{"
                problems.append(f"{CSS.name}:{line}: the block for {', '.join(tags)} has {what}")
        line += part.count("\n")
    return len(parts) - 1


def check_ui_scopes() -> None:
    """halcyon-ui.js is several separate blocks; each that uses `store.` must define its own `store`."""
    text = (ROOT / "frontend" / "halcyon-ui.js").read_text(encoding="utf-8")
    for n, block in enumerate(re.split(r"^\(\(\) => \{$", text, flags=re.M)[1:], 1):
        if re.search(r"\bstore\.(get|set|del)\(", block) and not re.search(r"\bconst store =", block):
            problems.append(f"halcyon-ui.js: block {n} uses store but does not define it")


def main() -> int:
    themes = check_themes()
    blocks = check_css()
    check_ui_scopes()
    for p in problems:
        print("FAIL " + p)
    print(f"{themes} themes, {blocks} style blocks: " + ("all good" if not problems else f"{len(problems)} problems"))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
