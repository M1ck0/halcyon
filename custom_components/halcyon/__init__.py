"""Halcyon: calm themes and a matching look for Home Assistant's own pages.

What this integration does, all in memory (Home Assistant's own files are never changed):
- serves the Halcyon front-end files at /halcyon_static and loads them on every page,
- adds the Halcyon themes (no configuration.yaml edits), and keeps them after "Reload themes",
- adds the setup wizard's page at /halcyon-setup (wizard.py),
- adds the theme editor's page at /halcyon-themes, and the themes people made there (own_themes.py),
- keeps what people said they know about on the Health card (health.py),
- if someone turned it on: tells their phones when a smoke, gas or leak sensor or a lock is offline (alerts.py),
- paints the loading screen in the theme's colours, so a light theme does not flash dark on refresh.

Everything else here is cosmetic: if Home Assistant changes an internal detail, Halcyon logs a warning and
leaves that part stock instead of breaking startup.
"""
from __future__ import annotations

from urllib.parse import quote

import gzip
import hashlib
import io
import logging
from pathlib import Path
from typing import Any

import jinja2
import voluptuous as vol

from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_THEMES_UPDATED, MAJOR_VERSION, MINOR_VERSION
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers.start import async_at_started
from homeassistant.util.yaml import load_yaml_dict

from . import alerts, health, own_themes, wizard
from .pihole import async_register as _pihole_ws
from .const import CONF_ALERTS, CONF_ALERTS_TO, CONF_ALERTS_WAIT, CONF_ALL_DASHBOARDS, CONF_HALCYON_DASHBOARDS, CONF_PAGES, CONF_PLAIN_DASHBOARDS, CONF_POPUPS, CONF_THEMES, DOMAIN, MODULES, THEME_EDITOR, URL_BASE, VERSION, WIZARD
from .slim import SLIM, slim_css, slim_js
from .start_page import SNIPPET, MARK
from .texts import FOLDER, read_texts
from .themes import EXTENDS, extend as _extend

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
    _pihole_ws(hass)
    websocket_api.async_register_command(hass, _ws_texts)
    entry.async_on_unload(await health.async_setup(hass))
    if stop := await alerts.async_setup(hass, bool(entry.options.get(CONF_ALERTS)), entry.options.get(CONF_ALERTS_TO, []), entry.options.get(CONF_ALERTS_WAIT, alerts.WAIT)):
        entry.async_on_unload(stop)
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
    looks = _dashboard_themes(entry.options.get(CONF_THEMES, ""))
    ui = "&themes=" + quote(",".join(f"{k}={v}" for k, v in looks.items()), safe="") if looks else ""
    ui += "&scope=all" if entry.options.get(CONF_ALL_DASHBOARDS) else ""
    for key, conf in (("yes", CONF_HALCYON_DASHBOARDS), ("no", CONF_PLAIN_DASHBOARDS)):
        names = _dashboard_names(entry.options.get(conf, ""))
        ui += f"&{key}=" + quote(",".join(names), safe="") if names else ""
    extra = {"halcyon-cards.js": popups, "halcyon-ui.js": ui}
    urls = [
        f"{URL_BASE}/{name}?v={VERSION}" + (f"-{hashes[name]}" if name in hashes else "") + extra.get(name, "")
        for name in MODULES
        if name != "halcyon-ui.js" or entry.options.get(CONF_PAGES, True)
    ]
    # older releases can load these too early, so there they go through a small file that waits (halcyon-late.js says why)
    loaded = urls
    if (MAJOR_VERSION, MINOR_VERSION) < (2026, 12):
        late = f"{URL_BASE}/halcyon-late.js?v={VERSION}-{hashes.get('halcyon-late.js', '')}&src="
        loaded = [late + quote(url, safe="/?=") for url in urls]
    for url in loaded:
        frontend.add_extra_js_url(hass, url)

    await wizard.async_setup(hass, entry, f"{URL_BASE}/{WIZARD}?v={VERSION}-{hashes.get(WIZARD, '')}")

    themes = await hass.async_add_executor_job(load_yaml_dict, str(THEMES_FILE))
    own = await own_themes.async_setup(hass, f"{URL_BASE}/{THEME_EDITOR}?v={VERSION}-{hashes.get(THEME_EDITOR, '')}", set(themes))
    unsub = await _async_setup_themes(hass, themes, own)
    await _async_patch_start_page(hass, urls)

    # again once everything has started: an integration set up after this one may have put its own start page in
    # place; then the snippet wraps that one too
    async def _again(_hass: HomeAssistant) -> None:
        await _async_patch_start_page(_hass, urls)

    entry.async_on_unload(async_at_started(hass, _again))

    @callback
    def _unload() -> None:
        unsub()
        for url in loaded:
            frontend.remove_extra_js_url(hass, url)
        _unpatch_start_page(hass)

    entry.async_on_unload(_unload)
    return True


@websocket_api.websocket_command({vol.Required("type"): "halcyon/texts", vol.Required("language"): str})
@websocket_api.async_response
async def _ws_texts(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's own texts for the cards, read from the config folder each time a page asks."""
    folder = Path(hass.config.path(*FOLDER))
    connection.send_result(msg["id"], await hass.async_add_executor_job(read_texts, folder, msg["language"]))


def _dashboard_names(text: str) -> list[str]:
    """Dashboard addresses from "wall, /energy/0, halcyon-home" -> ["wall", "energy", "halcyon-home"]."""
    out: list[str] = []
    for part in str(text or "").replace("\n", ",").split(","):
        name = part.strip().strip("/").split("/")[0]
        if name and all(c.isalnum() or c in "-_" for c in name) and name not in out:
            out.append(name)
    return out


def _dashboard_themes(text: str) -> dict[str, str]:
    """Dashboards with a theme of their own: "halcyon-home=Halcyon Glass, /wall/0 = Halcyon Night" gives
    {"halcyon-home": "Halcyon Glass", "wall": "Halcyon Night"}. Commas and = can't be in a theme name here."""
    out: dict[str, str] = {}
    for part in str(text or "").replace("\n", ",").split(","):
        page, _, theme = part.partition("=")
        name = page.strip().strip("/").split("/")[0]  # "/wall/0" -> "wall"; only letters, digits, - and _ are kept
        if name and all(c.isalnum() or c in "-_" for c in name) and theme.strip():
            out[name] = theme.strip()
    return out


def _compress(folder: Path) -> dict[str, str]:
    """Keep a small gzip copy next to each script and the style sheet, and return a short hash of each file by name.

    Home Assistant sends the copy to browsers that accept gzip. It is made from the file without its comment lines and
    indentation (slim.py), so the cards file is about a quarter of its size on its way to the browser.
    Each copy carries a mark with the hash of the file it was made from, and is made again only when that differs:
    contents are compared, not dates, as an update can unpack files with old dates. If the folder cannot be written,
    the files are sent as they are.
    """
    hashes: dict[str, str] = {}
    for src in sorted([*folder.glob("*.js"), *folder.glob("*.css")]):
        if src.name.startswith("."):  # hidden files, such as the ._ copies macOS leaves next to files
            continue
        dst = src.with_name(src.name + ".gz")
        try:
            raw = src.read_bytes()
            full = hashlib.sha256(raw).hexdigest()
            hashes[src.name] = full[:8]
            mark = f"halcyon-{SLIM}-{full}"
            if dst.exists() and _mark(dst) == mark:
                continue
            slim = (slim_css if src.suffix == ".css" else slim_js)(raw.decode("utf-8")).encode("utf-8")
            data = io.BytesIO()
            with gzip.GzipFile(filename=mark, mode="wb", compresslevel=9, fileobj=data, mtime=0) as file:
                file.write(slim)
            tmp = dst.with_name(dst.name + ".tmp")
            tmp.write_bytes(data.getvalue())
            tmp.replace(dst)
        except OSError:
            _LOGGER.debug("Halcyon: could not write %s, sending the file uncompressed", dst.name)
    # a file that loads another one does so at its own ?v=, so a change to either gives both a new address
    for first, second in (("halcyon-cards.js", "halcyon-editor.js"), (WIZARD, "halcyon-wizard-build.js"), (THEME_EDITOR, "halcyon-theme-model.js"),
                          ("halcyon-theme-menu.js", "halcyon-wizard-after.js"), ("halcyon-theme-menu.js", "halcyon-wizard-build.js"),
                          ("halcyon-theme-menu.js", "halcyon-arrange.js")):
        if first in hashes and second in hashes:
            hashes[first] = hashlib.sha256((hashes[first] + hashes[second]).encode()).hexdigest()[:8]
    return hashes


def _mark(path: Path) -> str:
    """The mark in a gzip copy: the name field of its header."""
    with path.open("rb") as file:
        head = file.read(200)
    return head[10:].split(b"\0", 1)[0].decode("latin-1") if head[:2] == b"\x1f\x8b" and len(head) > 10 and head[3] & 8 else ""


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload Halcyon. Its themes stay until the next restart or "Reload themes"."""
    wizard.async_unload(hass)
    own_themes.async_unload(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Halcyon was removed: the setup wizard's saved answers, what was known on the Health card and which phone alerts were sent go too. The themes a person made stay in Home Assistant's
    storage, so they are back when Halcyon is."""
    await wizard.async_remove(hass)
    await health.async_remove(hass)
    await alerts.async_remove(hass)


async def _async_setup_themes(hass: HomeAssistant, themes: dict[str, Any], own: own_themes.OwnThemes):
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
        # and the ones made in the theme editor
        changed = own.place() or changed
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
        ours = {*themes, *own.placed}
        if light in ours and hass.data.get(DATA_DEFAULT_THEME) == DEFAULT_THEME:
            hass.data[DATA_DEFAULT_THEME] = light
            changed = True
        if dark in ours and not hass.data.get(DATA_DEFAULT_DARK_THEME):
            hass.data[DATA_DEFAULT_DARK_THEME] = dark
            changed = True
        # remember a Halcyon default the user picks later, so a reload can bring it back
        if hass.data.get(DATA_DEFAULT_THEME) in ours:
            remembered["light"] = hass.data[DATA_DEFAULT_THEME]
        if hass.data.get(DATA_DEFAULT_DARK_THEME) in ours:
            remembered["dark"] = hass.data[DATA_DEFAULT_DARK_THEME]
        if changed:
            hass.bus.async_fire(EVENT_THEMES_UPDATED)

    _ensure()
    return hass.bus.async_listen(EVENT_THEMES_UPDATED, _ensure)


class _WithSnippet:
    """The start page template with the loading-screen snippet added after <head> when it is drawn, and a
    modulepreload line for each Halcyon script: the browser then fetches them while Home Assistant's own scripts
    load, instead of only after them, so Halcyon cards draw sooner after a reload."""

    def __init__(self, base, urls: list[str]) -> None:
        self.base = base
        self.urls = urls
        self.on = True  # off while Halcyon is unloaded: the page is then Home Assistant's own again

    def render(self, *args, **kwargs) -> str:
        html = self.base.render(*args, **kwargs)
        if not self.on or MARK in html:
            return html
        preload = "".join(f'<link rel="modulepreload" href="{url}">' for url in self.urls if '"' not in url)
        return html.replace("<head>", "<head>" + SNIPPET + preload, 1)


async def _async_patch_start_page(hass: HomeAssistant, urls: list[str] | None = None) -> None:
    """Add the loading-screen snippet to the start page template Home Assistant keeps in memory."""
    try:
        view = next(
            (r for r in hass.http.app.router.resources() if isinstance(r, frontend.IndexView)), None
        )
        if view is None:
            _LOGGER.warning("Halcyon: Home Assistant's start page was not found, left as is")
            return

        # Another integration may already have put its own template in place (another loading-screen patch, for
        # one): wrap whatever is there, so both run, instead of reading the file again and replacing theirs.
        base = getattr(view, "_template_cache", None)
        if isinstance(base, _WithSnippet):
            # the options changed the addresses, or Halcyon was unloaded and is loaded again
            if not base.on or (urls is not None and base.urls != urls):
                base.on = True
                base.urls = base.urls if urls is None else urls
                frontend._async_render_index_cached.cache_clear()
            return
        if base is None:
            def _read() -> str:
                with (frontend._frontend_root(view.repo_path) / "index.html").open(encoding="utf8") as file:
                    return file.read()

            text = await hass.async_add_executor_job(_read)
            if MARK in text:
                return
            if text.count("<head>") != 1:
                _LOGGER.warning("Halcyon: unexpected start page layout, left as is")
                return
            base = jinja2.Template(text)
        view._template_cache = _WithSnippet(base, urls or [])
        frontend._async_render_index_cached.cache_clear()
    except Exception:  # noqa: BLE001  internal API: never break startup over a cosmetic patch
        _LOGGER.warning("Halcyon: could not patch the start page, left as is", exc_info=True)


@callback
def _unpatch_start_page(hass: HomeAssistant) -> None:
    """Halcyon is unloaded: take the snippet and the script lines off the start page again.

    Without this they stayed until Home Assistant restarted, so every page still fetched Halcyon's scripts
    and showed its loading screen after the integration was turned off or removed. The wrapper itself stays
    in place, switched off: another integration may have wrapped it in turn.
    """
    try:
        view = next(
            (r for r in hass.http.app.router.resources() if isinstance(r, frontend.IndexView)), None
        )
        template, changed = getattr(view, "_template_cache", None), False
        for _ in range(8):  # ours, or ours inside another integration's
            if template is None:
                break
            if isinstance(template, _WithSnippet) and template.on:
                template.on, changed = False, True
            template = getattr(template, "base", None)
        if changed:
            frontend._async_render_index_cached.cache_clear()
    except Exception:  # noqa: BLE001  internal API: never break an unload over a cosmetic patch
        _LOGGER.debug("Halcyon: could not restore the start page", exc_info=True)
