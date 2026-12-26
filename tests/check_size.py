"""Prints what a page downloads from Halcyon, and fails when that is more than the limit, so it can't grow unnoticed.

Run from the repository root: python3 tests/check_size.py

Every page gets the scripts in const.py's MODULES and the style sheet. They are weighed here as browsers get them:
without comments and the spaces nothing needs and in gzip (slim.py), and in brotli too where that module is installed.
The limit is on the gzip copies, which every browser can get. A KB is 1024 bytes, as on the Performance page.

When a change needs more room, look first at what could load later instead, as the visual editors do. If it is worth
the room, raise LIMIT in the same pull request and say why there.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "halcyon"
sys.path.insert(0, str(ROOT))
from const import MODULES  # noqa: E402
from slim import SLIM, _brotli, packed, slim_css, slim_js  # noqa: E402

LIMIT = 262  # KB in gzip, for everything a page needs

PAGE = [*MODULES, "halcyon-ui.css"]
brotli = _brotli()


def weigh(name: str) -> tuple[int, int, int | None]:
    """A file's size as written, in gzip and in brotli, in bytes."""
    text = (ROOT / "frontend" / name).read_text(encoding="utf-8")
    css = name.endswith(".css")
    # the mark in the gzip header is as long as the real one: a hash of the file
    gz = len(packed(text, css, f"halcyon-{SLIM}-{'0' * 64}"))
    slim = (slim_css if css else slim_js)(text).encode("utf-8")
    return len(text.encode("utf-8")), gz, len(brotli.compress(slim, mode=brotli.MODE_TEXT, quality=11)) if brotli else None


def kb(size: int | str | None) -> str:
    return "" if size is None else size if isinstance(size, str) else f"{size / 1024:.1f} KB"


def row(name: str, sizes: tuple | list) -> str:
    return f"{name:<28}{kb(sizes[0]):>12}{kb(sizes[1]):>12}{kb(sizes[2]):>12}".rstrip()


missing = [name for name in PAGE if not (ROOT / "frontend" / name).exists()]
if missing:
    print("FAILED a page needs", ", ".join(missing), "but there is no such file")
    sys.exit(1)

print(row("Every page gets", ("as written", "gzip", "brotli" if brotli else None)))
total = [0, 0, 0 if brotli else None]
for name in PAGE:
    sizes = weigh(name)
    total = [a + b if a is not None else None for a, b in zip(total, sizes)]
    print(row(name, sizes))
print(row("In all", total))

later = sorted(p.name for p in (ROOT / "frontend").glob("*.js") if p.name not in PAGE and not p.name.startswith("."))
print("\nNot on every page: loaded when someone opens what they are for")
for name in later:
    print(row(name, weigh(name)))
if not brotli:
    print("\nThe brotli module is not installed here, so only gzip was weighed.")

over = total[1] / 1024 - LIMIT
if over > 0:
    print(f"\nFAILED a page downloads {kb(total[1])} in gzip, {over:.1f} KB over the limit of {LIMIT} KB.")
    print("Look at what could load later instead, or raise LIMIT in tests/check_size.py and say why in the pull request.")
    sys.exit(1)
print(f"\nsize: all good, {kb(total[1])} of {LIMIT} KB in gzip")
