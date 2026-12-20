"""Checks slim.py, which makes the smaller copies of the scripts and the style sheet that browsers get.

Run from the repository root: python3 tests/test_slim.py
With a folder after it, the slimmed files are also written there. HALCYON_FRONTEND=that-folder node tests/test_cards.mjs then
taps the cards as browsers get them, and node --check can parse them.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "halcyon"
sys.path.insert(0, str(ROOT))
from slim import slim_css, slim_js  # noqa: E402

problems: list[str] = []

JS = [
    ("a comment line goes, its line stays", "a;\n  // b\n  c;", "a;\n\nc;"),
    ("a comment after code stays", "a; // b\nc;", "a; // b\nc;"),
    ("text in a template stays", "x = `\n  // b\n    c ${\n  d} // e\n  f`;\n  g;", "x = `\n  // b\n    c ${\nd} // e\n  f`;\ng;"),
    ("a template inside a template", "`a ${b ? `\n  c` : {\n  d: 1 }.d}\n  e`;\n  f;", "`a ${b ? `\n  c` : {\nd: 1 }.d}\n  e`;\nf;"),
    ("slashes in quotes", 'a = "http://x";\n  b = \'//\';', 'a = "http://x";\nb = \'//\';'),
    ("a quote in a regular expression", "a.replace(/[`'\"/]/g, b);\n  // c\n  d;", "a.replace(/[`'\"/]/g, b);\n\nd;"),
    ("a regular expression after return", "return /`/.test(a);\n  b;", "return /`/.test(a);\nb;"),
    ("a division", "a = b / c; d = (e) / f;\n  g;", "a = b / c; d = (e) / f;\ng;"),
    ("a block comment stays", "/* a\n   // b */\n  c;", "/* a\n   // b */\nc;"),
    ("a file it can't read stays as it is", "a = `\n  b;", "a = `\n  b;"),
    ("a brace too many", "a }\n  b;", "a }\n  b;"),
]
CSS = [
    ("comments and indentation go", "a {\n  /* b */\n  c: d;\n}", "a {\n\nc: d;\n}"),
    ("a block's header stays", "/*@ ha-card */\n  a { }", "/*@ ha-card */\na { }"),
    ("text in quotes stays", "a::before { content: \"/* b */\"; }", "a::before { content: \"/* b */\"; }"),
    ("a comment over two lines keeps the line count", "a /* b\n c */ d", "a \n d"),
]
for name, src, want in JS:
    if slim_js(src) != want:
        problems.append(f"script: {name}: {slim_js(src)!r}")
for name, src, want in CSS:
    if slim_css(src) != want:
        problems.append(f"style sheet: {name}: {slim_css(src)!r}")

out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if out:
    out.mkdir(parents=True, exist_ok=True)
for path in sorted([*(ROOT / "frontend").glob("*.js"), *(ROOT / "frontend").glob("*.css")]):
    if path.name.startswith("."):
        continue
    src = path.read_text(encoding="utf-8")
    slim = (slim_css if path.suffix == ".css" else slim_js)(src)
    if slim == src:
        problems.append(f"{path.name}: nothing was left out, so slim.py couldn't read it")
    if slim.count("\n") != src.count("\n"):
        problems.append(f"{path.name}: the lines don't keep their numbers")
    if path.suffix == ".js":
        for n, (a, b) in enumerate(zip(src.split("\n"), slim.split("\n")), 1):
            if b != a and b != a.lstrip(" \t") and not (b == "" and a.lstrip().startswith("//")):
                problems.append(f"{path.name}:{n}: more than a comment or indentation changed")
    if out:
        (out / path.name).write_text(slim, encoding="utf-8")
    print(f"{path.name}: {len(src.encode()) // 1000} KB to {len(slim.encode()) // 1000} KB")

for problem in problems:
    print("FAILED", problem)
print("slim copies: all good" if not problems else f"{len(problems)} problems")
sys.exit(1 if problems else 0)
