"""Your own texts for the cards: JSON files in <config>/halcyon/translations, one per language, such as de.json.

Plain Python with no Home Assistant imports, so tests/test_texts.py can run it on its own. The cards ask for them with the
`halcyon/texts` websocket command, so a changed file shows after a refresh, without a restart.
"""
from __future__ import annotations

import json
from pathlib import Path
import re

FOLDER = ("halcyon", "translations")
_CODE = re.compile(r"[A-Za-z0-9]+([-_][A-Za-z0-9]+)*")
_MAX = 1_000_000  # bytes; the full list is about 10 KB


def read_texts(folder: Path, language: str) -> dict[str, object]:
    """The texts for a language: {"texts": {key: text}, "problems": [...]}.

    "de-CH" takes de.json first, then de-CH.json on top. A missing file is normal; a broken one is left out and named in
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
