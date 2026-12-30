"""Fails when the code that runs in every Home Assistant, or in CI, does something that should get a closer look.

Run from the repository root: python3 tests/check_code_safety.py

It checks six things, so a pull request can't slip them in unseen:
- the scripts under custom_components/halcyon/frontend don't build code from text (eval, new Function, string timers,
  document.write, importScripts, a script tag) and don't load code from another site
- every web address in them is on the list below. A new site means a new line here, which is a line a reviewer sees,
  and a line on docs/reference/privacy-and-data.md
- a value such as ${x.color} goes into HTML through esc(), or is on the list below. A setting copied from someone else's
  dashboard, a device's attribute or a server's answer can hold HTML, which would run as the person who looks at the card.
  The same for a name that got its value first, such as c = x.color or id = `s-${key}`, and later id="${id}"
- everything that draws HTML has a browser test that fills it with names and values that hold HTML, so a new page can't come without one
- every action the workflows use is pinned to a full commit, so a change in someone else's repository can't run in CI
- .github/CODEOWNERS names an owner for the workflows, the tests and the scripts
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "custom_components" / "halcyon" / "frontend"
sys.path.insert(0, str(ROOT / "custom_components" / "halcyon"))
from slim import _BEFORE_REGEX, _JS, _REGEX, _TEMPLATE  # noqa: E402

# Sites the scripts may name. Add one only together with its line on the privacy page.
HOSTS = {
    "api.tvmaze.com", "en.wikipedia.org", "www.wikidata.org", "images.metahub.space", "www.youtube.com", "github.com", "raw.githubusercontent.com",
    "homeassistant.local",
    "www.w3.org",  # the XML namespace of an SVG, not an address that is fetched
}

BANNED = [
    (r"\beval\s*\(", "eval()"),
    (r"\bnew\s+Function\s*\(", "new Function()"),
    (r"\bdocument\s*\.\s*write(ln)?\s*\(", "document.write()"),
    (r"\bimportScripts\s*\(", "importScripts()"),
    (r"\b(setTimeout|setInterval)\s*\(\s*[\"'`]", "a timer given a string"),
    (r"<script", "a script tag"),
    (r"\bimport\s*\(\s*[\"'`]https?:", "code imported from another site"),
]

# Values the scripts put into HTML as they are, because they come from a table or a count in the scripts themselves, or were made safe
# where they were set. Before you add one, follow it back: if any part of it can come from a card's settings, a state, an attribute, a
# name or an answer from outside, use esc(), num(), cssVal(), cssUrl() or a check against the list of what it may be instead.
SAFE = {
    "halcyon-card-adaptive.js": {"V.col", "col from PI_COLS[i % PI_COLS.length]", "it.dur", "mid[0]", "pos from px, py", "t.art", "t.cls", "x.attrs", "x[0]"},
    "halcyon-card-canvas.js": {"cls from i", "css from cols, pos", "f from a?.dataset?.field", "o.on", "p.mix", "r.v"},
    "halcyon-card-diagram.js": {"cls[l.st]", "k.s", "k.x", "k.y", "x.st"},
    "halcyon-card-energy-tips.js": {"COL[t.kind]", "t.icon", "t.id", "t.kind"},
    "halcyon-card-network.js": {"ch.svg"},
    "halcyon-card-todo.js": {"x.done"},
    "halcyon-cards.js": {"AL[1]", "AL[2]", "E_COLORS[i % E_COLORS.length]", "MI[m]", "S.buttons", "S.open", "WX_ICON[f.condition]", "WX_ICON[w.state]", "area from path", "cls from sky", "col from lamp?.col", "d.col", "f.brand.color", "f.i", "g.v.col", "g.v.icon", "l.col", "l.ink", "r.icon", "r.list", "r.tone", "tip[1]", "tip[2]", "title from greet", "v.ep.e", "v.ep.s", "v.i", "v.liveState", "x.cls", "x.fx", "x.i", "x.icon", "x.label", "x.liveState", "x.p", "x.pick", "x.sel", "x.tabs", "x.value"},
    "halcyon-dial.js": {"MI[m]"},
    "halcyon-editor.js": {"CV_KIND[kind].i", "g.n", "k from l[(l.indexOf(b.dataset.tab) + s + l.length) % l.length]"},
    "halcyon-light.js": {"next from can[(can.indexOf(at) + 1) % can.length]"},
    "halcyon-print.js": {"m[0]", "n.kind", "was from r.activeElement?.dataset?.k"},
    "halcyon-shapes.js": {"at from sec", "from[0]", "from[1]", "g.hi", "g.lo", "h[2]", "q[0]", "q[1]", "vb[0]", "vb[1]"},
    "halcyon-theme-editor.js": {"el from this.shadowRoot.activeElement?.dataset?.a", "o.max", "o.min", "o.off", "o.on", "o.step", "o.unit"},
    "halcyon-ui.js": {"dlg._hxPart"},
    "halcyon-wizard.js": {"k.id"},
}

# What draws HTML, and the browser test in tests/browser that fills it with names and values that hold HTML: each element that isn't a
# card, and each script that draws and has no element of its own. "Every card" draws every card and pop-up, so a new card is in it already.
CARDS, EDITORS = "Every card, hostile text", "Editors: a card's settings"
HOSTILE_TEST = {
    "halcyon-popup": CARDS, "halcyon-right-now-list": CARDS, "halcyon-health-list": CARDS, "halcyon-today-list": CARDS,
    "halcyon-card-editor": EDITORS, "halcyon-strategy-editor": EDITORS, "halcyon-canvas-editor": EDITORS, "ha-selector-halcyon_colour": EDITORS,
    "halcyon-canvas-studio": "Canvas studio: a group's name",
    "halcyon-arrange": "Setup wizard and Arrange my home: names", "halcyon-wizard": "Setup wizard and Arrange my home: names",
    "halcyon-wizard-after.js": "After the setup wizard: a new device",
    "halcyon-print": "Print an automation: names",
    "halcyon-theme-editor": "Theme editor: a theme from someone else's file", "halcyon-theme-menu": "Theme menu: a theme from someone else's file",
    "halcyon-card-canvas.js": CARDS, "halcyon-card-diagram.js": CARDS, "halcyon-card-page.js": CARDS, "halcyon-card-todo.js": CARDS, "halcyon-dial.js": CARDS,
    "halcyon-ui.js": "", "halcyon-weather-backdrop.js": "", "halcyon-glance": "",  # draw only words and icons of their own
}
DEFINES = re.compile(r"customElements\.define\(\"([\w-]+)\"")


def bare_values(src: str) -> list[tuple[int, str]]:
    """Line and value of each ${a.b} and ${a[0]} that a script puts into HTML as it is.

    Also each plain ${name} that was set to such a value, as in c = x.color, or to a text with one in it, as in id = `s-${key}`:
    "c from x.color" and "id from key". Any other plain ${name}, such as what a function was called with, isn't found. The sweeps in tests/browser/sweeps.js and the tests with
    "can't put HTML on the page" in tests/browser/taps.js are for that: they put HTML in everything that comes from outside.
    """
    built: dict[str, list[str]] = {}  # names set to a text that isn't HTML: the values in it that nothing made safe
    found: list[tuple[int, str]] = []
    braces: list[int | None] = []  # each open brace: where the code of a ${ } starts, or None for any other
    open_: list[dict] = []  # the template strings being read: their text so far, the values in them, and the string they are part of
    pos, last = 0, ""  # last: the code just before, which tells a regular expression from a division
    # what makes a value safe, or only looks it up. t() is esc(say()) in the files that have it
    safe_calls = {"esc", "cssVal", "cssUrl", "encodeURIComponent", "has"} | ({"t"} if re.search(r"\bt = \([^)]*\) => esc\(say\(", src) else set())

    def template(at: int) -> tuple[int, str]:
        stop = _TEMPLATE.match(src, at).end()
        this = open_[-1]
        this["text"] += src[at:stop]
        if src[stop] == "`":
            open_.pop()
            if LIKE_HTML.search(this["text"]):
                found.extend(this["values"])
            elif this["name"]:
                built[this["name"]] = this["parts"]
            elif this["in"]:  # HTML if the string around it is
                this["in"]["values"].extend(this["values"])
            return stop + 1, "`"
        braces.append(stop + 2)
        return stop + 2, "{"

    while pos < len(src):
        m = _JS.match(src, pos)
        kind, part, pos = m.lastgroup, m.group(), m.end()
        if kind in ("nl", "line", "space", "block"):
            continue
        if kind == "tick":
            start = next((b for b in reversed(braces) if b is not None), None)  # of the ${ } this string is in
            made_safe = start is not None and any(call in safe_calls for call in calls_around(src[start:m.start()]))
            name = re.search(r"(?<![\w$.])([A-Za-z_$][\w$]*)\s*=\s*$", src[max(0, m.start() - 80):m.start()])
            open_.append({"text": "", "values": [], "parts": [], "name": name and name[1], "in": open_[-1] if open_ and not made_safe else None})
            pos, last = template(pos)
        elif kind == "close":
            start = braces.pop()
            last = "}"
            if start is not None:
                code, line = src[start:m.start()].strip(), src.count("\n", 0, start) + 1
                value = BARE.fullmatch(code)
                if value and not value[1].endswith(".length"):
                    open_[-1]["values"].append((line, value[1]))
                    open_[-1]["parts"].append(value[1])
                elif re.fullmatch(r"[A-Za-z_$][\w$]*", code):
                    open_[-1]["parts"].append(code)
                    if built.get(code):
                        open_[-1]["values"].append((line, f"{code} from {', '.join(dict.fromkeys(built[code]))}"))
                pos, last = template(pos)
        elif kind == "slash" and (last in _BEFORE_REGEX or not re.match(r"[\w$)\]}`\"']", last[-1:] or "(")):
            pos, last = _REGEX.match(src, m.start()).end(), ")"
        else:
            arrow = part.find("=>") if kind == "other" else -1
            if arrow >= 0 or (kind == "open" and METHOD.search(src[max(0, m.start() - 200):m.start()])):
                for name in parameters(src, m.start() + max(arrow, 0)):  # they hold what the function is called with
                    built.pop(name, None)
            if kind == "open":
                braces.append(None)
            elif re.match(r"=(?![=>])", part):  # the name holds something else from here
                built.pop(last, None)
                copied = COPIED.match(src, m.end() - len(part) + 1)
                if copied and not copied[1].endswith(".length") and not re.search(r"\.\s*[\w$]+\s*$", src[max(0, m.start() - 80):m.start()]):
                    built[last] = [copied[1]]
            last = part
    return sorted(found)


LIKE_HTML = re.compile(r"<[a-zA-Z/!]|[\w-]=\"")
# x.color, x?.color, x[0] and x.color || "red"
BARE = re.compile(r"([A-Za-z_$][\w$]*(?:\??\.[A-Za-z_$][\w$]*|\[[^\[\]]*\])+)(?:\s*(?:\|\||\?\?)\s*(?:\"[^\"]*\"|'[^']*'|\d+))?")

# a function with a name, up to its brace: _row(key, kind) {
METHOD = re.compile(r"(?<![\w$.])(?!(?:if|for|while|switch|catch|with)\b)[A-Za-z_$][\w$]*\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$")
# the same as all that a name is set to: c = x.color, or c = x.color || "red"
COPIED = re.compile(r"\s*" + BARE.pattern + r"\s*(?=[,;)}\n])")


def parameters(src: str, end: int) -> list[str]:
    """The names in the brackets that close just before this place, or the one name there: c and i for '(c, i)', c for 'c'."""
    while src[end - 1].isspace():
        end -= 1
    start, depth = end, 0
    if src[end - 1] == ")":
        while start:
            start -= 1
            depth += {")": 1, "(": -1}.get(src[start], 0)
            if not depth:
                break
        return re.findall(r"(?<![\w$.])[A-Za-z_$][\w$]*", src[start:end])
    name = re.search(r"[A-Za-z_$][\w$]*$", src[max(0, end - 80):end])
    return [name[0]] if name else []


def calls_around(code: str) -> list[str]:
    """The functions whose brackets are still open at the end of this code: esc and say for 'esc(say('."""
    around: list[str] = []
    for m in re.finditer(r"([\w$]*)\(|\)", code):
        if m.group() != ")":
            around.append(m[1])
        elif around:
            around.pop()
    return around


problems: list[str] = []

# that it still finds what it is for
if [v for _, v in bare_values('a = `<i style="--c:${x.color}" class="${x.on ? `b ${x.show}` : ""}">${esc(`${x.name}`)}${y[0] || "z"}</i>`; b = `${x.id}|1`;')] != ["x.color", "x.show", "y[0]"]:
    problems.append("bare_values in tests/check_code_safety.py doesn't find a value that goes into HTML as it is")
if [v for _, v in bare_values('id = `s-${key}`, ok = esc(`s-${key}`), n = `a-${esc(key)}`; a = `<i id="${id}" class="${ok} ${n}"></i>`; id = 1; b = `<i id="${id}"></i>`;')] != ["id from key"]:
    problems.append("bare_values in tests/check_code_safety.py doesn't find a name that was put together from a value")

if [v for _, v in bare_values('const c = x.color, d = x.d || "red", e = esc(x.e), n = x.n.length; a = `<i style="${c} ${d} ${e} ${n}"></i>`; y.map((c) => `<b class="${c}"></b>`); f(d) { return `<b class="${d}"></b>`; }')] != ["c from x.color", "d from x.d"]:
    problems.append("bare_values in tests/check_code_safety.py doesn't find a value that was copied into a name first")

for path in sorted(FRONTEND.glob("*.js")):
    values, safe = bare_values(path.read_text(encoding="utf-8")), SAFE.get(path.name, set())
    for number, value in values:
        if value not in safe:
            problems.append(f"{path.name}:{number}: ${{{value}}} goes into HTML as it is. Put it through esc(), or see SAFE in tests/check_code_safety.py")
    for value in sorted(safe - {value for _, value in values}):
        problems.append(f"{path.name}: {value} is on the list SAFE in tests/check_code_safety.py, but no longer in the script")

for path in sorted(FRONTEND.glob("*.js")):
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        for pattern, what in BANNED:
            if re.search(pattern, line):
                problems.append(f"{path.name}:{number}: {what}")
        for host in re.findall(r"https?://([A-Za-z0-9.-]+)", line):
            if host.lower() not in HOSTS:
                problems.append(f"{path.name}:{number}: {host} is not on the list of sites in tests/check_code_safety.py")

drawn: dict[str, str] = {}  # what draws HTML, and where it is
for path in sorted(FRONTEND.glob("*.js")):
    script = path.read_text(encoding="utf-8")
    elements = [x for x in DEFINES.findall(script) if not x.endswith("-card") and not x.startswith("ll-strategy-")]
    if elements or re.search(r"\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b", script):
        drawn.update(dict.fromkeys(elements or [path.name], path.name))
tests = "\n".join(re.findall(r"tests?(?:\(|\[)([\"'`].*)", "\n".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "tests" / "browser").glob("*.js")))))
for name, where in drawn.items():
    if name not in HOSTILE_TEST:
        problems.append(f"{where}: {name} draws HTML, and no test fills it with names and values that hold HTML. Add one to tests/browser/taps.js, and its name to HOSTILE_TEST in tests/check_code_safety.py")
    elif HOSTILE_TEST[name] not in tests:
        problems.append(f"tests/browser has no test called \"{HOSTILE_TEST[name]}\" any more, which HOSTILE_TEST in tests/check_code_safety.py has for {name}")
for name in sorted(HOSTILE_TEST.keys() - drawn.keys()):
    problems.append(f"{name} is on the list HOSTILE_TEST in tests/check_code_safety.py, but draws no HTML any more")

for path in sorted((ROOT / ".github" / "workflows").glob("*.y*ml")):
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        used = re.match(r"\s*-?\s*uses:\s*(\S+)", line)
        if used and not used.group(1).startswith("./") and not re.search(r"@[0-9a-f]{40}$", used.group(1)):
            problems.append(f"{path.name}:{number}: {used.group(1)} is not pinned to a full commit")

owners = ROOT / ".github" / "CODEOWNERS"
text = owners.read_text(encoding="utf-8") if owners.exists() else ""
for need in ("/.github/", "/tests/", "/custom_components/halcyon/frontend/", "/custom_components/halcyon/__init__.py"):
    if not re.search(rf"^{re.escape(need)}\s+@\S+", text, re.M):
        problems.append(f".github/CODEOWNERS has no owner for {need}")

if problems:
    print("\n".join(problems))
    sys.exit(1)
print("The scripts, the workflows and the code owners are as they should be")
