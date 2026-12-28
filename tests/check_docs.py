"""Check that the docs still match Halcyon.

Run from the repository root: python3 tests/check_docs.py (needs PyYAML and Node).

- Every relative link in a Markdown file points to a file that exists, and every #anchor to a heading in it.
- Every ```yaml block parses.
- Every Halcyon card in those blocks loads in the real card (halcyon-cards.js, in Node through tests/cards_node.mjs)
  without an error or a warning, including each entry under popups:, as the card the pop-up shows for it.
- docs/card-reference.json is what tests/card_reference.mjs makes from the cards today, and every option in it
  is on that card's page: under "All options" in docs/cards/<name>.md, or in docs/adaptive-card/options.md.
- The docs keep their structure (see "How the docs are organised" in CONTRIBUTING.md): every folder in docs/ has a
  README.md that lists its pages, every card has a page with the headings in order, and nothing links to a page
  that moved.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml

yaml.SafeLoader.add_constructor("!secret", lambda loader, node: node.value)  # Home Assistant's own tag, fine in an example

REPO = Path(__file__).resolve().parent.parent
# files git ignores, such as your own notes, aren't part of the docs
IGNORED = {
    REPO / name for name in subprocess.run(
        ["git", "ls-files", "--others", "--ignored", "--exclude-standard", "docs"],
        cwd=REPO, capture_output=True, text=True, check=False).stdout.splitlines()
}
DOCS = sorted({*REPO.glob("*.md"), *(REPO / "docs").rglob("*.md")} - IGNORED)

# Pages in docs/cards that aren't about one card
SHARED_PAGES = {"README", "shared-options", "readings", "ready-made-setups"}
# The pages that were in docs/ before it had folders. Each stays, and says where its sections went.
MOVED = {
    "adaptive-examples", "adb", "ai-agents", "cards", "customise", "device-panels", "devices-card", "faq", "favorites",
    "home-layout", "layouts", "phones", "popup", "reporting-problems", "tv", "visual-editor",
}

# Warnings the cards give today for options they do read. Remove a line once the card stops giving it.
KNOWN: list[str] = []

problems: list[str] = []


def slug(heading: str) -> str:
    """The anchor GitHub gives a heading."""
    heading = re.sub(r"[`*]|<[^>]+>", "", heading).strip().lower()
    return re.sub(r"[^\w\- ]", "", heading).replace(" ", "-")


def anchors(path: Path) -> set[str]:
    text = re.sub(r"```.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)
    seen: dict[str, int] = {}
    out = set()
    for heading in re.findall(r"^#{1,6} (.+)$", text, flags=re.M):
        base = slug(heading)
        n = seen.get(base, 0)
        out.add(base if n == 0 else f"{base}-{n}")
        seen[base] = n + 1
    return out | set(re.findall(r'<a (?:name|id)="([^"]+)"', text))


def check_links() -> int:
    count = 0
    for doc in DOCS:
        text = re.sub(r"```.*?```", "", doc.read_text(encoding="utf-8"), flags=re.S)
        for link in re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:href|src)="([^"]+)"', text):
            if re.match(r"[a-z]+:", link) or link.startswith("//"):
                continue
            count += 1
            target, _, anchor = link.partition("#")
            path = (doc.parent / target).resolve() if target else doc
            where = f"{doc.relative_to(REPO)}: {link}"
            if not path.exists():
                problems.append(f"{where}: no such file")
            elif anchor and path.suffix == ".md" and anchor not in anchors(path):
                problems.append(f"{where}: no heading for #{anchor}")
    return count


# The card the pop-up shows for each kind of entity, read from the pop-up itself (POPUP_CARD in halcyon-cards.js)
_JS = (REPO / "custom_components" / "halcyon" / "frontend" / "halcyon-cards.js").read_text(encoding="utf-8")
POPUP_CARD = dict(re.findall(r'(\w+): "(\w+)"', re.search(r"const POPUP_CARD = \{(.*?)\};", _JS).group(1)))
# what the pop-up keeps for itself rather than giving to the card
POPUP_OWN = {"type", "entity", "css", "footer", "footer_icon", "card", "title", "title_icon", "subtitle", "also"}


def popup_card(entity: str, opts: dict) -> dict:
    """The card config the pop-up builds for entity with these options, as in the pop-up's open()."""
    kind = opts.get("card")
    kind = "control" if kind == "adaptive" else kind or POPUP_CARD.get(entity.split(".")[0]) or "control"
    config = {"type": f"custom:halcyon-{kind}-card", **{k: v for k, v in opts.items() if k not in POPUP_OWN}}
    if kind == "security":
        config["alarm"] = entity
    elif kind == "agenda":
        config["entities"] = [entity]
    else:
        config["entity"] = entity
    return config


def cards_in(value, where: str, out: list) -> None:
    if isinstance(value, dict):
        kind = value.get("type")
        if isinstance(kind, str) and kind.startswith("custom:halcyon-") and kind.endswith("-card"):
            out.append({"where": where, "config": value})
        for key, inner in value.items():
            if key == "popups" and isinstance(inner, dict):
                for entity, opts in inner.items():
                    if isinstance(opts, dict):
                        out.append({"where": f"{where} (pop-up for {entity})", "config": popup_card(entity, opts)})
            cards_in(inner, where, out)
    elif isinstance(value, list):
        for inner in value:
            cards_in(inner, where, out)


def check_examples() -> int:
    configs: list[dict] = []
    for doc in DOCS:
        text = doc.read_text(encoding="utf-8")
        for match in re.finditer(r"```yaml\n(.*?)```", text, flags=re.S):
            where = f"{doc.relative_to(REPO)}:{text.count(chr(10), 0, match.start()) + 2}"
            try:
                data = yaml.safe_load(match.group(1))
            except yaml.YAMLError as err:
                problems.append(f"{where}: YAML doesn't parse: {str(err).splitlines()[0]}")
                continue
            cards_in(data, where, configs)
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(configs, f, default=str)
    try:
        run = subprocess.run(["node", str(REPO / "tests" / "cards_node.mjs"), f.name], capture_output=True, text=True, cwd=REPO)
    finally:
        os.unlink(f.name)
    if run.returncode:
        problems.append(f"tests/cards_node.mjs failed: {run.stderr.strip()[-600:]}")
        return len(configs)
    for p in json.loads(run.stdout.strip().splitlines()[-1]):
        if not any(re.search(k, p["problem"]) for k in KNOWN):
            problems.append(f"{p['where']}: {p['tag']}: {p['problem']}")
    return len(configs)


def check_reference() -> None:
    run = subprocess.run(["node", str(REPO / "tests" / "card_reference.mjs"), "--print"], capture_output=True, text=True, cwd=REPO)
    if run.returncode:
        problems.append(f"tests/card_reference.mjs failed: {run.stderr.strip()[-600:]}")
    elif run.stdout != (REPO / "docs" / "card-reference.json").read_text(encoding="utf-8"):
        problems.append("docs/card-reference.json is out of date: run node tests/card_reference.mjs and commit the result")


def page_text(path: Path) -> str:
    return re.sub(r"```.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)


def links_to(path: Path) -> set[Path]:
    """The files a page links to."""
    found = re.findall(r"\]\(([^)\s#]+)[^)\s]*\)", page_text(path)) + re.findall(r'href="([^"#]+)[^"]*"', page_text(path))
    return {(path.parent / link).resolve() for link in found if not re.match(r"[a-z]+:", link)}


def check_options() -> None:
    """Every card has a page, and every option in docs/card-reference.json is in that page's table."""
    cards = json.loads((REPO / "docs" / "card-reference.json").read_text(encoding="utf-8"))["cards"]
    names = set()
    for kind, card in cards.items():
        if "renamed" in card:
            continue
        name = kind.removeprefix("custom:halcyon-").removesuffix("-card")
        adaptive = name == "adaptive"
        page = REPO / "docs" / ("adaptive-card/options.md" if adaptive else f"cards/{name}.md")
        where = page.relative_to(REPO)
        if not adaptive:
            names.add(name)
        if not page.exists():
            problems.append(f"{where}: missing, {kind} needs a page")
            continue
        text = page_text(page)
        if not adaptive:
            found = re.search(r"^## All options\n(.*?)(?=^## |\Z)", text, flags=re.S | re.M)
            text = found.group(1) if found else ""
            order = [h for h in re.findall(r"^## (.+)$", page_text(page), flags=re.M)
                     if h in ("Basic example", "All options", "When something doesn't work", "Related")]
            wanted = [h for h in ("Basic example", "All options", "When something doesn't work", "Related")
                      if h != "When something doesn't work" or h in order]
            if order != wanted:
                problems.append(f"{where}: its headings should be {', '.join(wanted)}, in that order")
        rows = "\n".join(line for line in text.splitlines() if line.startswith("|"))
        for option in [*card.get("options", {}), *card.get("more_settings", [])]:
            if f"`{option}`" not in rows:
                problems.append(f"{where}: no row for `{option}`")
    for page in (REPO / "docs" / "cards").glob("*.md"):
        if page.stem not in names | SHARED_PAGES:
            problems.append(f"{page.relative_to(REPO)}: no card is called halcyon-{page.stem}-card")


def check_structure() -> None:
    """Every page can be found from docs/README.md, and nothing links to a page that moved."""
    docs = REPO / "docs"
    moved = {docs / f"{name}.md" for name in MOVED}
    for page in moved:
        if not page.exists():
            problems.append(f"{page.relative_to(REPO)}: missing. Old links point here: keep the page that says where it went")
    for page in sorted(set(docs.rglob("*.md")) - IGNORED):
        where = page.relative_to(REPO)
        if page.parent == docs:
            if page.name != "README.md" and page not in moved:
                problems.append(f"{where}: put it in one of the folders in docs/")
            continue
        if not page.read_text(encoding="utf-8").startswith("[Docs]("):
            problems.append(f"{where}: start it with the line of links back to the docs")
        index = (page.parent.parent if page.name == "README.md" else page.parent) / "README.md"
        if not index.exists():
            problems.append(f"{index.relative_to(REPO)}: missing, every folder needs one")
        elif page.resolve() not in links_to(index):
            problems.append(f"{index.relative_to(REPO)}: doesn't list {where}")
    for doc in DOCS:
        # CONTRIBUTING.md shows one as the example of how to move a page
        for target in links_to(doc) & {p.resolve() for p in moved}:
            if doc.name != "CONTRIBUTING.md":
                problems.append(f"{doc.relative_to(REPO)}: links to {target.relative_to(REPO)}, which moved")


def main() -> int:
    links = check_links()
    cards = check_examples()
    check_reference()
    check_options()
    check_structure()
    if problems:
        print("\n".join(problems))
        print(f"\n{len(problems)} problem(s)")
        return 1
    print(f"{len(DOCS)} docs, {links} links and {cards} card examples: all good")
    return 0


if __name__ == "__main__":
    sys.exit(main())
