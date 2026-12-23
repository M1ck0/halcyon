"""Your own texts: JSON files in <config>/halcyon/translations, one per language, such as fr.json.

Plain Python with no Home Assistant imports, so tests/test_texts.py can run it on its own. The cards ask for them with the
`halcyon/texts` websocket command, so a changed file shows after a refresh, without a restart.

Also here: the words Halcyon says with no page open, which are the phone alerts (alerts.py) and the setup wizard's notice and
its place in the menu (wizard.py). Nobody is looking, so they are in the language of Home Assistant itself, not of a profile.
"""
from __future__ import annotations

from collections.abc import Mapping
import json
from pathlib import Path
import re

FOLDER = ("halcyon", "translations")
_CODE = re.compile(r"[A-Za-z0-9]+([-_][A-Za-z0-9]+)*")
_MAX = 1_000_000  # bytes; the full list is about 10 KB

# English for what is said with no page open. One "key": "text", per line: tests/check_languages.py reads this table and
# copies it to frontend/languages/en.json. A key that another table has too (wizard.title) has the same text there.
EN = {
    # phone alerts (alerts.py): the title, then the text for a whole hub, a safety sensor and a lock
    "alerts.offline": "{name} is offline",
    "alerts.hub": "All {n} of its devices have been offline since {since}, including {names}. Check that the hub has power and is connected to your network, then restart it.",
    "alerts.sensor": "{what}, offline since {since}. It can't warn you until it is back. Check its power, or change its battery.",
    "alerts.lock": "{what}, offline since {since}. Home Assistant can't see whether it is locked. Check the door, then the lock's power or battery.",
    # {what} above: the kind of device, with its room when it has one
    "alerts.in": "{kind} in {area}",
    "alerts.kind.smoke": "Smoke detector",
    "alerts.kind.gas": "Gas detector",
    "alerts.kind.carbon_monoxide": "Carbon monoxide detector",
    "alerts.kind.moisture": "Leak sensor",
    "alerts.kind.lock": "Lock",
    # {since} when it was already offline as Home Assistant started, and {names}: "A, B and C" or "A, B, C and 4 more"
    "alerts.or_longer": "{time} or longer",
    "alerts.and": "{names} and {name}",
    "alerts.and_more": "{names} and {n} more",
    "alerts.a_hub": "A hub",
    # for a phone that can't take a message away again, once the device is back
    "alerts.back": "{name} is back",
    "alerts.works_again": "It works again.",
    # the setup wizard (wizard.py): its place in the menu on the left, and the notice after a new install
    "wizard.title": "Halcyon setup",
    "wizard.notice.title": "Halcyon is ready",
    "wizard.notice.text": "Answer a few questions and get a finished dashboard with your own devices on it.",
    "wizard.notice.link": "Set up my home",
}


def say(own: Mapping[str, object] | None, key: str, **values: object) -> str:
    """The text for a key: the person's own, or the English one. Each {name} is filled in; one with no value stays as it is.

    A key with no text at all gives the key, as on the cards: a message that reads oddly is better than one that isn't sent.
    """
    text = (own or {}).get(key)
    if not isinstance(text, str) or not text.strip():
        text = EN.get(key, key)
    return re.sub(r"\{(\w+)\}", lambda m: str(values[m.group(1)]) if m.group(1) in values else m.group(0), text)


def read_texts(folder: Path, language: str) -> dict[str, object]:
    """The texts for a language: {"texts": {key: text}, "problems": [...]}.

    "pt-BR" takes pt.json first, then pt-BR.json on top. A missing file is normal; a broken one is left out and named in
    problems, and the rest still counts.
    """
    texts: dict[str, str] = {}
    problems: list[str] = []
    if not _CODE.fullmatch(language):  # it becomes a file name
        return {"texts": texts, "problems": problems}
    for code in dict.fromkeys((re.split("[-_]", language)[0], language)):
        path = folder / f"{code}.json"
        try:
            if path.stat().st_size > _MAX:
                problems.append(f"{path.name} is too big")
                continue
            words = json.loads(path.read_text(encoding="utf-8-sig"))  # Windows editors may add a byte order mark
        except FileNotFoundError:
            continue
        except (OSError, ValueError, RecursionError) as err:
            problems.append(f"{path.name} could not be read: {err}")
            continue
        if not isinstance(words, dict):
            problems.append(f"{path.name} should be a list of \"key\": \"text\" between {{ and }}")
            continue
        for key, text in words.items():
            if isinstance(text, str):
                texts[key] = text
            else:
                problems.append(f"{path.name}: {key} is not a text")
    return {"texts": texts, "problems": problems}
