"""Short themes: a theme that names a base in halcyon-extends gets the base's other values.

Plain Python with no Home Assistant imports, so the rules can be tested on their own (tests/test_themes.py).
"""
from __future__ import annotations

import logging
import re
from typing import Any

LOGGER = logging.getLogger(__package__ or __name__)

EXTENDS = "halcyon-extends"
_HEX = re.compile(r"^#([0-9a-fA-F]{6})$")


def rgb(value: str) -> str | None:
    """'#8e9dff' -> '142, 157, 255', the form Home Assistant's rgba() colours use."""
    m = _HEX.match(value.strip()) if isinstance(value, str) else None
    return ", ".join(str(int(m.group(1)[i : i + 2], 16)) for i in (0, 2, 4)) if m else None


def swap(values: dict[str, Any], old: dict[str, Any], new: dict[str, Any], keep: set[str]) -> dict[str, Any]:
    """Point the base's copies of a changed token at its new value.

    Home Assistant's own colours hold plain values copied from the tokens (primary-color is the accent's hex,
    the quiet fills are rgba() of it). Wherever the base used a changed token's old value, the new one goes in,
    as a hex or as its "r, g, b". Keys the short theme sets itself are left as it set them.
    """
    pairs = []
    for key, after in new.items():
        before = old.get(key)
        # only colours: a changed number (halcyon-round 1 -> 0.4) must not rewrite every "1" in other values
        rb, ra = rgb(before), rgb(after)
        if rb and ra and rb != ra:
            pairs += [(before.strip(), after.strip()), (rb, ra)]
    if not pairs:
        return values
    out = dict(values)
    for key, value in values.items():
        if key in keep or not isinstance(value, str):
            continue
        for before, after in pairs:
            if before.startswith("#"):
                value = re.sub(re.escape(before) + r"(?![0-9a-fA-F])", after, value, flags=re.I)
            else:
                value = re.sub(r"(?<![\d.])" + re.escape(before) + r"(?![\d.])", after, value)
        out[key] = value
    return out


def extend(themes: dict[str, Any], name: str, seen: tuple[str, ...] = ()) -> dict[str, Any] | None:
    """Fill a short theme in from the theme it names in halcyon-extends ("Modern" or "Halcyon Modern").

    Its own top-level values apply in light and dark, its own modes win over those, and everything it leaves out
    comes from the base. A base can itself be short. A missing base, or a loop, leaves the theme as it is.
    """
    child = themes[name]
    base_name = str(child.get(EXTENDS, "")).strip()
    if base_name and base_name not in themes:
        base_name = "Halcyon " + base_name
    base = themes.get(base_name)
    if not isinstance(base, dict) or base_name == name or base_name in seen:
        LOGGER.warning("Halcyon: theme %s extends %r, which was not found; left as is", name, child.get(EXTENDS))
        return None
    if EXTENDS in base:
        base = extend(themes, base_name, (*seen, name)) or base
    top = {k: v for k, v in child.items() if k not in ("modes", EXTENDS)}
    base_top = {k: v for k, v in base.items() if k != "modes"}
    full: dict[str, Any] = {**swap(base_top, base_top, top, set(top)), **top}
    base_modes = base.get("modes") or {}
    child_modes = child.get("modes") or {}
    if base_modes:
        full["modes"] = {}
        for mode in set(base_modes) | set(child_modes):
            was = {**base_top, **(base_modes.get(mode) or {})}
            own = {**top, **(child_modes.get(mode) or {})}
            full["modes"][mode] = {**swap(base_modes.get(mode) or {}, was, own, set(own)), **own}
    elif child_modes:
        full["modes"] = child_modes
    return full  # without halcyon-extends: a theme built on this one takes it as it is
