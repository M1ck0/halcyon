"""Checks the words on the cards, in the setup wizard, in the theme editor, on the print page and in what Halcyon says with
no page open: the English tables in halcyon-cards.js, halcyon-quips.js, halcyon-wizard-build.js, halcyon-theme-model.js,
halcyon-print.js and texts.py, and their copy, frontend/languages/en.json.

Fails when something asks for a key its table doesn't have, a table has a key nothing uses, a text has characters that would
break a card's HTML, or en.json isn't the same as the tables. en.json is there for people to start their own file from:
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
arrange = (FRONTEND / "halcyon-arrange.js").read_text(encoding="utf-8")
cards = "".join(p.read_text(encoding="utf-8") for p in sorted(FRONTEND.glob("halcyon-card-*.js")))  # the cards with a file of their own
code = re.sub(r"^\s*//.*$", "", src[:start] + src[end:] + editor + arrange + cards, flags=re.M)
keys = {base(k) for k in english}
used = set(re.findall(r'\bsay\("([^"]+)"', code))
used |= {k for a, b in re.findall(r'\bsay\([^"`()]*\? "([^"]+)" : "([^"]+)"', code) for k in (a, b)}
# say(`hvac.${...}`) and word2("mode", ...) pick from a group of keys
groups = set(re.findall(r"\bsay\(`([\w.]+\.)\$\{", code)) | {g + "." for g in re.findall(r'\bword2\("(\w+)"', code)}
for key in sorted(used - keys):
    problems.append(f"halcyon-cards.js, a halcyon-card-*.js, halcyon-editor.js or halcyon-arrange.js: say(\"{key}\") is not in the English table")
for key in sorted(k for k in keys - used if not any(k.startswith(g) for g in groups)):
    problems.append(f"English table: no card uses {key}")
for key, text in english.items():
    check_text("English table", key, text)

# the quips of the Welcome and Weather cards: the same rules. A key is quips.<what about>.<number>
source_quips = (FRONTEND / "halcyon-quips.js").read_text(encoding="utf-8")
at = source_quips.index("export const EN = {\n")
to = source_quips.index("\n};", at)
lines = [x for x in source_quips[at:to].split("\n")[1:] if x.strip() and not x.strip().startswith("//")]
quips = {json.loads(k): json.loads(v) for k, v in re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),$', source_quips[at:to], re.M)}
if len(lines) != len(quips):
    problems.append("the quips: one \"key\": \"text\", per line, and no key twice")
rest = source_quips[to:]
# how many there can be: a place in WHEN for each about the weather, and three for each thing about the home
room = {k: len(re.findall(r"ANY|\[(?=\")", v)) for k, v in re.findall(r"^  (\w+): \[(.*)\],$", rest[rest.index("const WHEN = {"):rest.index("const SKY = {")], re.M)}
room |= {k: 3 for k in re.findall(r'\badd\("(\w+)"', rest)}
seen = set()
for key, text in quips.items():
    check_text("the quips", key, text)
    m = re.fullmatch(r"quips\.(\w+)\.(\d+)(?:\.(?:one|other))?", key)
    if not m or not 0 < int(m[2]) <= room.get(m[1], 0):
        problems.append(f"the quips: nothing uses {key}")
    else:
        seen.add(m[1])
for name in sorted(set(room) - seen):
    problems.append(f"the quips: there is none for {name}")
english |= quips

# the setup wizard's table: the same rules, and every key starts with wizard.
build = (FRONTEND / "halcyon-wizard-build.js").read_text(encoding="utf-8")
at = build.index("export const EN = {\n")
stop = build.index("\n};", at)
table, rest = build[at:stop], build[stop:]
lines = [x for x in table.split("\n")[1:] if x.strip() and not x.strip().startswith("//")]
wizard = {json.loads(k): json.loads(v) for k, v in re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),?$', table, re.M)}
if len(lines) != len(wizard):
    problems.append("the wizard's table: one \"key\": \"text\", per line, and no key twice")
code = re.sub(r"^\s*//.*$", "", rest + (FRONTEND / "halcyon-wizard.js").read_text(encoding="utf-8") + (FRONTEND / "halcyon-wizard-after.js").read_text(encoding="utf-8"), flags=re.M)
needs = {f"wizard.need.{x}" for x in re.findall(r'\bB\("\w+", "[^"]+", "(\w+)"\)', code)}
used = set(re.findall(r'"(wizard\.[\w.]*\w)"', code)) | needs
# `wizard.kind.${k.id}` uses every wizard.kind. key, and `wizard.${step}.title` the title of every step
shapes = [re.compile(r"\w+".join(re.escape(p) for p in re.split(r"\$\{[^}]*\}", x))) for x in set(re.findall(r"`(wizard\.[^`]*\$\{[^`]*)`", code)) if not x.startswith("wizard.need.")]
stems = {k.rpartition(".")[0] if k.rpartition(".")[2] in PLURALS and f"{k.rpartition('.')[0]}.other" in wizard else k for k in wizard}
for key in sorted(used - stems):
    problems.append(f"the wizard: \"{key}\" is not in its table")
for key in sorted(k for k in stems - used if not any(x.fullmatch(k) for x in shapes)):
    problems.append(f"the wizard's table: nothing uses {key}")
for key, text in wizard.items():
    check_text("the wizard's table", key, text)
    if not key.startswith("wizard."):
        problems.append(f"the wizard's table: {key} has to start with wizard.")
english |= wizard

# the theme editor's table: the same rules, and every key starts with themes.
model = (FRONTEND / "halcyon-theme-model.js").read_text(encoding="utf-8")
at = model.index("export const EN = {\n")
to = model.index("\n};", at)
lines = [x for x in model[at:to].split("\n")[1:] if x.strip() and not x.strip().startswith("//")]
editor_words = {json.loads(k): json.loads(v) for k, v in re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),?$', model[at:to], re.M)}
if len(lines) != len(editor_words):
    problems.append("the theme editor's table: one \"key\": \"text\", per line, and no key twice")
code = re.sub(r"^\s*//.*$", "", model[:at] + model[to:] + (FRONTEND / "halcyon-theme-editor.js").read_text(encoding="utf-8"), flags=re.M)
offered = set(re.findall(r'"((?:halcyon|app|sidebar|ha|primary|secondary|accent|card|divider|warning|success|error|info|state|lovelace)-[\w-]+)"', code))
used = set(re.findall(r'"(themes\.[\w.-]*\w)"', code)) | set(re.findall(r'say\(`(themes\.[\w.]+)`', code))
shapes = [re.compile(r"[\w-]*".join(re.escape(p) for p in re.split(r"\$\{[^}]*\}", x))) for x in set(re.findall(r"`(themes\.[^`]*\$\{[^`]*)`", code)) if x not in ("themes.set.${key}", "themes.hint.${key}")]
stems = {k.rpartition(".")[0] if k.rpartition(".")[2] in PLURALS and f"{k.rpartition('.')[0]}.other" in editor_words else k for k in editor_words}
for key in sorted(used - stems):
    problems.append(f"the theme editor: \"{key}\" is not in its table")
for key in sorted(k for k in stems - used if not any(s.fullmatch(k) for s in shapes)):
    if key.startswith(("themes.set.", "themes.hint.")) and (key.rpartition(".")[2] in offered or key.startswith(("themes.set.halcyon-sky-", "themes.set.halcyon-chart-", "themes.hint.halcyon-chart-", "themes.set.halcyon-tile-"))):
        continue
    problems.append(f"the theme editor's table: nothing uses {key}")
for key, text in editor_words.items():
    check_text("the theme editor's table", key, text)
    if not key.startswith("themes."):
        problems.append(f"the theme editor's table: {key} has to start with themes.")
english |= editor_words

# the page that prints an automation: the same rules, and every key starts with print.
source_print = (FRONTEND / "halcyon-print.js").read_text(encoding="utf-8")
at = source_print.index("export const EN = {\n")
to = source_print.index("\n};", at)
lines = [x for x in source_print[at:to].split("\n")[1:] if x.strip() and not x.strip().startswith("//")]
printed = {json.loads(k): json.loads(v) for k, v in re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),?$', source_print[at:to], re.M)}
if len(lines) != len(printed):
    problems.append("the print page's table: one \"key\": \"text\", per line, and no key twice")
code = re.sub(r"^\s*//.*$", "", source_print[:at] + source_print[to:], flags=re.M)
used = set(re.findall(r'"(print\.[\w.]*\w)"', code))
# `print.trigger.${k}` picks from a group of keys
groups = set(re.findall(r"`(print\.[\w.]+\.)\$\{", code)) | ({"print."} if "`print.${k}`" in code else set())
for key in sorted(used - set(printed)):
    problems.append(f"the print page: \"{key}\" is not in its table")
for key in sorted(k for k in set(printed) - used if not any(k.startswith(g) and "." not in k[len(g):] for g in groups)):
    problems.append(f"the print page's table: nothing uses {key}")
for key, text in printed.items():
    check_text("the print page's table", key, text)
    if not key.startswith("print."):
        problems.append(f"the print page's table: {key} has to start with print.")
english |= printed

# what Halcyon says with no page open, the phone alerts and the wizard's notice: the table in texts.py, read by alerts.py and
# wizard.py. The same rules. Its keys start with alerts. or wizard., which the cards leave alone in a person's file.
PY = FRONTEND.parent
source = (PY / "texts.py").read_text(encoding="utf-8")
at = source.index("EN = {\n")
to = source.index("\n}", at)
lines = [x for x in source[at:to].split("\n")[1:] if x.strip() and not x.strip().startswith("#")]
server = {json.loads(k): json.loads(v) for k, v in re.findall(r'^    ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),$', source[at:to], re.M)}
if len(lines) != len(server):
    problems.append("the table in texts.py: one \"key\": \"text\", per line, and no key twice")
code = re.sub(r"^\s*#.*$", "", (PY / "alerts.py").read_text(encoding="utf-8") + (PY / "wizard.py").read_text(encoding="utf-8"), flags=re.M)
used = set(re.findall(r"""\bsay\([^,()]+, ["']([\w.]+)["']""", code))
used |= {b for b in re.findall(r"""\bsay\([^,()]+, "[\w.]+" if [^,]+ else "([\w.]+)\"""", code)}
groups = set(re.findall(r"""\bsay\([^,()]+, f"([\w.]+\.)\{""", code))  # say(own, f"alerts.kind.{kind}") picks from a group of keys
for key in sorted(used - set(server)):
    problems.append(f"alerts.py or wizard.py: say(..., \"{key}\") is not in the table in texts.py")
for key in sorted(k for k in set(server) - used if not any(k.startswith(g) for g in groups)):
    problems.append(f"the table in texts.py: nothing uses {key}")
for key, text in server.items():
    check_text("the table in texts.py", key, text)
    if not key.startswith(("alerts.", "wizard.")):
        problems.append(f"the table in texts.py: {key} has to start with alerts. or wizard.")
    if english.get(key, text) != text:
        problems.append(f"the table in texts.py: {key} is \"{text}\" here and \"{english[key]}\" in the wizard's table")
english |= server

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
