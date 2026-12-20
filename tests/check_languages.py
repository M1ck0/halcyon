"""Checks the words on the cards: the English table in halcyon-cards.js and the files in frontend/languages.

Fails when a card asks for a key the table doesn't have, the table has a key no card uses, or a language file has an
unknown key, other {placeholders} than the English text, or characters that would break a card's HTML. A key a language
lacks is fine: it shows in English, and is only counted here. languages/en.json is a copy of the English table, for people
to start their own file from: --write updates it. Run from the repository root.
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


def holes(text: str) -> set[str]:
    return set(re.findall(r"\{(\w+)\}", text))


def check_text(where: str, key: str, text: object) -> None:
    if not isinstance(text, str) or not text.strip():
        problems.append(f"{where}: {key} has no text")
    elif re.search(r'[<>"&]', text):
        problems.append(f"{where}: {key} has one of < > \" &, which would break a card's HTML")


code = re.sub(r"^\s*//.*$", "", src[:start] + src[end:], flags=re.M)
keys = {base(k) for k in english}
used = set(re.findall(r'\bsay\("([^"]+)"', code))
used |= {k for a, b in re.findall(r'\bsay\([^"`()]*\? "([^"]+)" : "([^"]+)"', code) for k in (a, b)}
# say(`hvac.${...}`) and word2("mode", ...) pick from a group of keys
groups = set(re.findall(r"\bsay\(`([\w.]+\.)\$\{", code)) | {g + "." for g in re.findall(r'\bword2\("(\w+)"', code)}
for key in sorted(used - keys):
    problems.append(f"halcyon-cards.js: say(\"{key}\") is not in the English table")
for key in sorted(k for k in keys - used if not any(k.startswith(g) for g in groups)):
    problems.append(f"English table: no card uses {key}")
for key, text in english.items():
    check_text("English table", key, text)

listed = set(json.loads(re.search(r"const LANGUAGES = (\[.*?\]);", src)[1]))
files = {f.stem: f for f in sorted((FRONTEND / "languages").glob("*.json")) if f.stem != "en"}
copy, text_en = FRONTEND / "languages" / "en.json", json.dumps(english, ensure_ascii=False, indent=2) + "\n"
if "--write" in sys.argv:
    copy.write_text(text_en, encoding="utf-8")
elif not copy.exists() or copy.read_text(encoding="utf-8") != text_en:
    problems.append("en.json is out of date: run python3 tests/check_languages.py --write")
for lang in sorted(listed ^ set(files)):
    problems.append(f"{lang}: needs both a file in languages/ and a place in LANGUAGES in halcyon-cards.js")
for lang, path in files.items():
    try:
        words = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as err:
        problems.append(f"{path.name}: not valid JSON: {err}")
        continue
    for key, text in words.items():
        source = english.get(key) or (english.get(f"{base_key}.other") if (base_key := key.rpartition(".")[0]) and key.rpartition(".")[2] in PLURALS else None)
        if source is None:
            problems.append(f"{path.name}: {key} is not in the English table")
            continue
        check_text(path.name, key, text)
        allowed = holes(source) | ({"sky", "place"} if key in ("welcome.outside", "people.is_at") else set())
        if isinstance(text, str) and holes(text) - allowed:
            problems.append(f"{path.name}: {key} has {{{', '.join(sorted(holes(text) - allowed))}}}, which the English text doesn't")
    done = sum(k in words for k in english)
    print(f"ok {path.name}: {done} of {len(english)} texts" if done == len(english) else f"{path.name}: {done} of {len(english)} texts, the rest shows in English")

if problems:
    print("\n".join(problems))
    sys.exit(1)
print(f"ok English: {len(english)} texts")
