"""Check that the docs still match Halcyon.

Run from the repository root: python3 tests/check_docs.py (needs PyYAML and Node).

- Every relative link in a Markdown file points to a file that exists, and every #anchor to a heading in it.
- Every ```yaml block parses.
- Every Halcyon card in those blocks loads in the real card (halcyon-cards.js, in Node through tests/cards_node.mjs)
  without an error or a warning, including each entry under popups:, as the card the pop-up shows for it.
- docs/card-reference.json is what tests/card_reference.mjs makes from the cards today, and every option in it
  is in that card's table in docs/ai-agents.md.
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

REPO = Path(__file__).resolve().parent.parent
DOCS = sorted([*REPO.glob("*.md"), *(REPO / "docs").glob("*.md")])

# Warnings the cards give today for options they do read. Remove a line once the card stops giving it.
KNOWN = [
    r'option "look"',  # look is read by every card, but isn't in the list the spelling check uses
    r'option "colors"',  # the same for colors on the Devices card
]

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


def check_agent_guide() -> None:
    """Every option in docs/card-reference.json is in that card's table in docs/ai-agents.md."""
    cards = json.loads((REPO / "docs" / "card-reference.json").read_text(encoding="utf-8"))["cards"]
    guide = (REPO / "docs" / "ai-agents.md").read_text(encoding="utf-8")
    for kind, card in cards.items():
        if "renamed" in card:
            continue
        tag = kind.removeprefix("custom:")
        section = re.search(rf"#### `{tag}`\n(.*?)(?=\n#### |\n## )", guide, flags=re.S)
        if not section:
            problems.append(f"docs/ai-agents.md: no table for {tag}")
            continue
        for option in [*card.get("options", {}), *card.get("more_settings", [])]:
            if f"`{option}`" not in section.group(1):
                problems.append(f"docs/ai-agents.md: {tag}'s table doesn't list `{option}`")


def main() -> int:
    links = check_links()
    cards = check_examples()
    check_reference()
    check_agent_guide()
    if problems:
        print("\n".join(problems))
        print(f"\n{len(problems)} problem(s)")
        return 1
    print(f"{len(DOCS)} docs, {links} links and {cards} card examples: all good")
    return 0


if __name__ == "__main__":
    sys.exit(main())
