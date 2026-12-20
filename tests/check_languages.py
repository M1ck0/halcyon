"""Checks the words on the cards: the English table in halcyon-cards.js and its copy, frontend/languages/en.json.

Fails when a card asks for a key the table doesn't have, the table has a key no card uses, a text has characters that would
break a card's HTML, or en.json isn't the same as the table. en.json is there for people to start their own file from:
--write updates it. Halcyon comes in English only. test_texts.py and test_languages.mjs test people's own files. Run from the
repository root.
"""
import json
import re
import sys
from pathlib import Path

FRONTEND = Path("custom_components/halcyon/frontend")
PLURALS = {"zero", "one", "two", "few", "many", "other"}

src = (FRONTEND / "halcyon-cards.js").read_text(encoding="utf-8")
start = src.index("  const EN = {\n")
end = src.index("\n  };", start)
problems: list[str] = []

pairs = re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),$', src[start:end], re.M)
english = {json.loads(k): json.loads(v) for k, v in pairs}
lines = [x for x in src[start:end].split("\n")[1:] if not x.strip().startswith("//")]
if len(lines) != len(english):
    problems.append("English table: one \"key\": \"text\", per line, and no key twice")


def base(key: str) -> str:
    """welcome.lights_on.one -> welcome.lights_on, for a key with plural forms."""
    stem, _, form = key.rpartition(".")
    return stem if form in PLURALS and f"{stem}.other" in english else key


def check_text(where: str, key: str, text: object) -> None:
    if not isinstance(text, str) or not text.strip():
        problems.append(f"{where}: {key} has no text")
    elif re.search(r'[<>"&]', text):
        problems.append(f"{where}: {key} has one of < > \" &, which would break a card's HTML")


editor = (FRONTEND / "halcyon-editor.js").read_text(encoding="utf-8")
code = re.sub(r"^\s*//.*$", "", src[:start] + src[end:] + editor, flags=re.M)
keys = {base(k) for k in english}
used = set(re.findall(r'\bsay\("([^"]+)"', code))
used |= {k for a, b in re.findall(r'\bsay\([^"`()]*\? "([^"]+)" : "([^"]+)"', code) for k in (a, b)}
# say(`hvac.${...}`) and word2("mode", ...) pick from a group of keys
groups = set(re.findall(r"\bsay\(`([\w.]+\.)\$\{", code)) | {g + "." for g in re.findall(r'\bword2\("(\w+)"', code)}
for key in sorted(used - keys):
    problems.append(f"halcyon-cards.js or halcyon-editor.js: say(\"{key}\") is not in the English table")
for key in sorted(k for k in keys - used if not any(k.startswith(g) for g in groups)):
    problems.append(f"English table: no card uses {key}")
for key, text in english.items():
    check_text("English table", key, text)

copy, text_en = FRONTEND / "languages" / "en.json", json.dumps(english, ensure_ascii=False, indent=2) + "\n"
if "--write" in sys.argv:
    copy.write_text(text_en, encoding="utf-8")
elif not copy.exists() or copy.read_text(encoding="utf-8") != text_en:
    problems.append("en.json is out of date: run python3 tests/check_languages.py --write")
for path in sorted((FRONTEND / "languages").glob("*.json")):
    if path.name != "en.json":
        problems.append(f"languages/{path.name}: Halcyon comes in English only, other languages are people's own files")

if problems:
    print("\n".join(problems))
    sys.exit(1)
print(f"ok English: {len(english)} texts")
