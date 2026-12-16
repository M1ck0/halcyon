"""Halcyon: calm themes and a matching look for Home Assistant's own pages.

What this integration does, all in memory (Home Assistant's own files are never changed):
- serves the Halcyon front-end files at /halcyon_static and loads them on every page,
- adds the Halcyon themes (no configuration.yaml edits), and keeps them after "Reload themes",
- paints the loading screen in the theme's colours, so a light theme does not flash dark on refresh.

Everything here is cosmetic: if Home Assistant changes an internal detail, Halcyon logs a warning and
leaves that part stock instead of breaking startup.
"""
from __future__ import annotations

import gzip
import hashlib
import logging
import re
from pathlib import Path
from typing import Any

import jinja2

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_THEMES_UPDATED
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util.yaml import load_yaml_dict

from .const import CONF_POPUPS, DOMAIN, MODULES, URL_BASE, VERSION
from .start_page import SNIPPET, MARK

_LOGGER = logging.getLogger(__name__)

HERE = Path(__file__).parent
THEMES_FILE = HERE / "themes" / "halcyon.yaml"

# Home Assistant's own keys for loaded themes and the house default (homeassistant/components/frontend/helpers.py)
DATA_THEMES = "frontend_themes"
DATA_THEMES_STORE = "frontend_themes_store"
DATA_DEFAULT_THEME = "frontend_default_theme"
DATA_DEFAULT_DARK_THEME = "frontend_default_dark_theme"
DEFAULT_THEME = "default"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set Halcyon up from its config entry."""
    state: dict[str, Any] = hass.data.setdefault(DOMAIN, {})

    # Runs on every setup, so an edited script shows after "Reload" on the Halcyon entry and a normal refresh,
    # without restarting Home Assistant. Only files that changed are rewritten.
    hashes = await hass.async_add_executor_job(_compress, HERE / "frontend")

    # The static path can only be registered once per run, even if the entry is reloaded
    if not state.get("static"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(URL_BASE, str(HERE / "frontend"), True)]
        )
        state["static"] = True

    # Every address carries ?v=VERSION-hash, so browsers may keep a file until its contents change
    # (an update or an edit), and no one needs a hard refresh. The cards module reads its options from its
    # own address (Halcyon pop-ups everywhere).
    popups = "&popups=all" if entry.options.get(CONF_POPUPS) else ""
    urls = [
        f"{URL_BASE}/{name}?v={VERSION}" + (f"-{hashes[name]}" if name in hashes else "")
        + (popups if name == "halcyon-cards.js" else "")
        for name in MODULES
    ]
    for url in urls:
        frontend.add_extra_js_url(hass, url)

    themes = await hass.async_add_executor_job(load_yaml_dict, str(THEMES_FILE))
    unsub = await _async_setup_themes(hass, themes)
    await _async_patch_start_page(hass)

    @callback
    def _unload() -> None:
        unsub()
        for url in urls:
            frontend.remove_extra_js_url(hass, url)

    entry.async_on_unload(_unload)
    return True


def _compress(folder: Path) -> dict[str, str]:
    """Keep a gzip copy next to each script, and return a short hash of each script's contents by file name.

    Home Assistant sends the gzip copy to browsers that accept gzip; the cards file goes from about 235 KB to 63 KB.
    Contents are compared, not dates (an update can unpack files with old dates), and a copy is written only when it
    differs. If the folder cannot be written, the files are sent as they are. The style sheet is left out: it can be
    edited without a reload, and a stale copy would hide the edit.
    """
    hashes: dict[str, str] = {}
    for src in folder.glob("*.js"):
        if src.name.startswith("."):  # hidden files, such as the ._ copies macOS leaves next to files
            continue
        dst = src.with_name(src.name + ".gz")
        try:
            raw = src.read_bytes()
            hashes[src.name] = hashlib.sha256(raw).hexdigest()[:8]
            data = gzip.compress(raw, 9, mtime=0)
            if dst.exists() and dst.read_bytes() == data:
                continue
            tmp = dst.with_name(dst.name + ".tmp")
            tmp.write_bytes(data)
            tmp.replace(dst)
        except OSError:
            _LOGGER.debug("Halcyon: could not write %s, sending the file uncompressed", dst.name)
    return hashes


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload Halcyon. Its themes stay until the next restart or "Reload themes"."""
    return True


async def _async_setup_themes(hass: HomeAssistant, themes: dict[str, Any]):
    """Add our themes next to the user's own, and keep a Halcyon house default working.

    Home Assistant checks the saved house default before integrations load, and "Reload themes" swaps the theme
    list for the one in configuration.yaml. Either way a Halcyon default would silently fall back to "default",
    so the default is put back whenever our themes are (re)added.
    """
    remembered: dict[str, str | None] = {}
    resolved: dict[str, Any] = {}  # short themes already filled in, by name, so a repeat pass leaves them alone

    store = hass.data.get(DATA_THEMES_STORE)
    saved = await store.async_load() if store else None
    if isinstance(saved, dict):
        remembered["light"] = saved.get(DATA_DEFAULT_THEME)
        remembered["dark"] = saved.get(DATA_DEFAULT_DARK_THEME)

    @callback
    def _ensure(_event: Event | None = None) -> None:
        current = hass.data.get(DATA_THEMES)
        if current is None:
            return
        changed = False
        # ours replace any older copy, so reloading Halcyon after an update brings the new values without a restart
        for name, theme in themes.items():
            if current.get(name) is not theme:
                current[name] = theme
                changed = True
        # short themes that name a base with halcyon-extends get the base's other values
        for name in list(current):
            theme = current[name]
            if not isinstance(theme, dict) or EXTENDS not in theme or resolved.get(name) is theme:
                continue
            full = _extend(current, name)
            if full is not None:
                current[name] = resolved[name] = full
                changed = True
        light, dark = remembered.get("light"), remembered.get("dark")
        if light in themes and hass.data.get(DATA_DEFAULT_THEME) == DEFAULT_THEME:
            hass.data[DATA_DEFAULT_THEME] = light
            changed = True
        if dark in themes and not hass.data.get(DATA_DEFAULT_DARK_THEME):
            hass.data[DATA_DEFAULT_DARK_THEME] = dark
            changed = True
        # remember a Halcyon default the user picks later, so a reload can bring it back
        if hass.data.get(DATA_DEFAULT_THEME) in themes:
            remembered["light"] = hass.data[DATA_DEFAULT_THEME]
        if hass.data.get(DATA_DEFAULT_DARK_THEME) in themes:
            remembered["dark"] = hass.data[DATA_DEFAULT_DARK_THEME]
        if changed:
            hass.bus.async_fire(EVENT_THEMES_UPDATED)

    _ensure()
    return hass.bus.async_listen(EVENT_THEMES_UPDATED, _ensure)


EXTENDS = "halcyon-extends"
_HEX = re.compile(r"^#([0-9a-fA-F]{6})$")


def _rgb(value: str) -> str | None:
    """'#8e9dff' -> '142, 157, 255', the form Home Assistant's rgba() colours use."""
    m = _HEX.match(value.strip()) if isinstance(value, str) else None
    return ", ".join(str(int(m.group(1)[i : i + 2], 16)) for i in (0, 2, 4)) if m else None


def _swap(values: dict[str, Any], old: dict[str, Any], new: dict[str, Any], keep: set[str]) -> dict[str, Any]:
    """Point the base's copies of a changed token at its new value.

    Home Assistant's own colours hold plain values copied from the tokens (primary-color is the accent's hex,
    the quiet fills are rgba() of it). Wherever the base used a changed token's old value, the new one goes in,
    as a hex or as its "r, g, b". Keys the short theme sets itself are left as it set them.
    """
    pairs = []
    for key, after in new.items():
        before = old.get(key)
        # only colours: a changed number (halcyon-round 1 -> 0.4) must not rewrite every "1" in other values
        rb, ra = _rgb(before), _rgb(after)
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


def _extend(themes: dict[str, Any], name: str, seen: tuple[str, ...] = ()) -> dict[str, Any] | None:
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
        _LOGGER.warning("Halcyon: theme %s extends %r, which was not found; left as is", name, child.get(EXTENDS))
        return None
    if EXTENDS in base:
        base = _extend(themes, base_name, (*seen, name)) or base
    top = {k: v for k, v in child.items() if k not in ("modes", EXTENDS)}
    base_top = {k: v for k, v in base.items() if k != "modes"}
    full: dict[str, Any] = {**_swap(base_top, base_top, top, set(top)), **top}
    base_modes = base.get("modes") or {}
    child_modes = child.get("modes") or {}
    if base_modes:
        full["modes"] = {}
        for mode in set(base_modes) | set(child_modes):
            was = {**base_top, **(base_modes.get(mode) or {})}
            own = {**top, **(child_modes.get(mode) or {})}
            full["modes"][mode] = {**_swap(base_modes.get(mode) or {}, was, own, set(own)), **own}
    elif child_modes:
        full["modes"] = child_modes
    return full  # without halcyon-extends: a theme built on this one takes it as it is


async def _async_patch_start_page(hass: HomeAssistant) -> None:
    """Add the loading-screen snippet to the start page template Home Assistant keeps in memory."""
    try:
        view = next(
            (r for r in hass.http.app.router.resources() if isinstance(r, frontend.IndexView)), None
        )
        if view is None:
            _LOGGER.warning("Halcyon: Home Assistant's start page was not found, left as is")
            return

        def _read() -> str:
            with (frontend._frontend_root(view.repo_path) / "index.html").open(encoding="utf8") as file:
                return file.read()

        text = await hass.async_add_executor_job(_read)
        if MARK in text:
            return
        if text.count("<head>") != 1:
            _LOGGER.warning("Halcyon: unexpected start page layout, left as is")
            return
        view._template_cache = jinja2.Template(text.replace("<head>", "<head>" + SNIPPET, 1))
        frontend._async_render_index_cached.cache_clear()
    except Exception:  # noqa: BLE001  internal API: never break startup over a cosmetic patch
        _LOGGER.warning("Halcyon: could not patch the start page, left as is", exc_info=True)
