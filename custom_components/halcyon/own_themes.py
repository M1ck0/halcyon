"""The theme editor: its page at /halcyon-themes, and the themes people make or import there.

The page is frontend/halcyon-theme-editor.js, loaded only when someone opens it. The themes are kept complete in Home
Assistant's own storage (.storage/halcyon.themes): they are in its backups, no update of Halcyon changes them, and the person's
configuration.yaml and theme files are never written to. Only administrators can read a file, save or delete here, and every
theme is checked by theme_file.py on the way in.
"""
from __future__ import annotations

import asyncio
import logging
from typing import Any

try:  # Home Assistant moved its form schemas from voluptuous to probatio (same API)
    import probatio as vol
except ImportError:  # pragma: no cover
    import voluptuous as vol

from homeassistant.components import frontend, websocket_api
from homeassistant.const import EVENT_THEMES_UPDATED
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .theme_file import ThemeError, check_name, check_theme, read_file, write_file
from .themes import EXTENDS

_LOGGER = logging.getLogger(__name__)

PATH = "halcyon-themes"
STORE = f"{DOMAIN}.themes"
DATA = f"{DOMAIN}_themes"
MOST = 100  # themes kept
HA_THEMES = "frontend_themes"  # Home Assistant's own keys, as in __init__.py
HA_DEFAULT = "frontend_default_theme"
HA_DEFAULT_DARK = "frontend_default_dark_theme"


def _complete(theme: Any) -> dict[str, Any]:
    """A checked theme that stands on its own: what it was made from no longer matters."""
    return check_theme({k: v for k, v in theme.items() if k != EXTENDS} if isinstance(theme, dict) else theme)


class OwnThemes:
    """The saved themes, and which of them are in Home Assistant's list now."""

    def __init__(self, hass: HomeAssistant, builtin: set[str]) -> None:
        self.hass = hass
        self.builtin = builtin
        self.store: Store[dict[str, Any]] = Store(hass, 1, STORE)
        self.themes: dict[str, dict[str, Any]] = {}
        self.unread: dict[str, Any] = {}  # kept as they are in the file, so nothing of a person's is thrown away
        self.placed: dict[str, dict[str, Any]] = {}
        self.lock = asyncio.Lock()

    async def load(self) -> None:
        try:
            saved = await self.store.async_load()
        except Exception:  # noqa: BLE001  a damaged file must not stop Halcyon's own themes and cards
            _LOGGER.warning("Halcyon: the saved themes could not be read", exc_info=True)
            saved = None
        self.themes, self.unread = {}, {}
        for name, theme in ((saved or {}).get("themes") or {}).items():
            try:
                self.themes[check_name(name)] = _complete(theme)
            except ThemeError as err:
                _LOGGER.warning("Halcyon: the saved theme %s can't be used (%s)", name, err)
                self.unread[name] = theme

    def foreign(self, name: str) -> bool:
        """A theme of this name comes from the person's own files: it is theirs, so it stays."""
        there = self.hass.data.get(HA_THEMES, {}).get(name)
        return there is not None and there is not self.placed.get(name)

    @callback
    def place(self) -> bool:
        """Put the saved themes in Home Assistant's list. True when that changed something."""
        current = self.hass.data.get(HA_THEMES)
        if current is None:
            return False
        changed = False
        for name in [n for n in self.placed if n not in self.themes]:
            if current.get(name) is self.placed.pop(name):
                del current[name]
                changed = True
        for name, theme in self.themes.items():
            if current.get(name) is theme or name in self.builtin or self.foreign(name):
                continue
            current[name] = self.placed[name] = theme
            changed = True
        return changed

    async def keep(self, themes: dict[str, dict[str, Any]]) -> None:
        """Write the new list, and only then use it."""
        await self.store.async_save({"themes": {**self.unread, **themes}})
        self.themes = themes

    async def save(self, name: Any, theme: Any, was: str | None, overwrite: bool) -> str:
        name, theme = check_name(name), _complete(theme)
        async with self.lock:
            if name.casefold() in {x.casefold() for x in self.builtin}:
                raise ThemeError("builtin", name)
            if self.foreign(name):
                raise ThemeError("taken", name)
            if name in self.themes and name != was and not overwrite:
                raise ThemeError("exists", name)
            themes = {**self.themes, name: theme}
            renamed = was is not None and was != name and was in self.themes
            if len(themes) - renamed > MOST:
                raise ThemeError("full", str(MOST))
            if renamed:
                # the new one first, so the house default can move to it before the old one goes
                await self.keep(themes)
                self._show()
                await self._default(was, name)
                themes = {k: v for k, v in themes.items() if k != was}
            await self.keep(themes)
            self._show()
        return name

    async def delete(self, name: str) -> None:
        async with self.lock:
            if name not in self.themes:
                raise ThemeError("gone", name)
            await self.keep({k: v for k, v in self.themes.items() if k != name})
            # out of the list before the house default changes: Halcyon puts back a default that is one of its themes
            self._show()
            await self._default(name, None)

    @callback
    def _show(self) -> None:
        if self.place():
            self.hass.bus.async_fire(EVENT_THEMES_UPDATED)

    async def _default(self, old: str, new: str | None) -> None:
        """The house default was the old theme: it becomes the new one, or Home Assistant's own."""
        for mode, key in (("light", HA_DEFAULT), ("dark", HA_DEFAULT_DARK)):
            if self.hass.data.get(key) == old and not self.foreign(old):
                await self.hass.services.async_call("frontend", "set_theme", {"name": new or "none", "mode": mode}, blocking=True)


async def async_setup(hass: HomeAssistant, url: str, builtin: set[str]) -> OwnThemes:
    """Read the saved themes and add the page. It isn't in the sidebar: the theme menu and Halcyon's options lead to it."""
    own = OwnThemes(hass, builtin)
    if DATA in hass.data:  # Halcyon was reloaded: the themes put in place before are still ours
        own.placed = hass.data[DATA].placed
    await own.load()
    hass.data[DATA] = own
    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        frontend_url_path=PATH,
        config={"_panel_custom": {"name": "halcyon-theme-editor", "module_url": url, "embed_iframe": False, "trust_external": False}},
        require_admin=True,
        update=True,
    )
    for command in (_ws_list, _ws_save, _ws_delete, _ws_read, _ws_write):
        websocket_api.async_register_command(hass, command)
    return own


@callback
def async_unload(hass: HomeAssistant) -> None:
    """Take the page away again. The themes stay until the next restart, as Halcyon's own do."""
    frontend.async_remove_panel(hass, PATH)


def _command(func):
    """For administrators only, and with a ThemeError as the answer when there is one."""

    @websocket_api.require_admin
    @websocket_api.async_response
    async def run(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            connection.send_result(msg["id"], await func(hass, hass.data[DATA], msg))
        except ThemeError as err:
            connection.send_error(msg["id"], err.code, err.detail)

    return run


@websocket_api.websocket_command({vol.Required("type"): "halcyon/themes/list"})
@_command
async def _ws_list(hass: HomeAssistant, own: OwnThemes, msg: dict[str, Any]) -> dict[str, Any]:
    """The saved themes, Halcyon's own names, and the names that come from the person's files."""
    names = hass.data.get(HA_THEMES, {})
    return {"themes": own.themes, "builtin": sorted(own.builtin), "files": sorted(n for n in names if n not in own.builtin and own.foreign(n))}


@websocket_api.websocket_command({
    vol.Required("type"): "halcyon/themes/save", vol.Required("name"): str, vol.Required("theme"): dict,
    vol.Optional("was"): vol.Any(str, None), vol.Optional("overwrite", default=False): bool,
})
@_command
async def _ws_save(hass: HomeAssistant, own: OwnThemes, msg: dict[str, Any]) -> dict[str, Any]:
    """Save a theme. was: the name it had, so a new name moves it. overwrite: the person agreed to replace another one."""
    name = await own.save(msg["name"], msg["theme"], msg.get("was"), msg["overwrite"])
    return {"name": name, "theme": own.themes[name]}


@websocket_api.websocket_command({vol.Required("type"): "halcyon/themes/delete", vol.Required("name"): str})
@_command
async def _ws_delete(hass: HomeAssistant, own: OwnThemes, msg: dict[str, Any]) -> None:
    await own.delete(msg["name"])


@websocket_api.websocket_command({vol.Required("type"): "halcyon/themes/read", vol.Required("text"): str, vol.Optional("filename", default=""): str})
@_command
async def _ws_read(hass: HomeAssistant, own: OwnThemes, msg: dict[str, Any]) -> dict[str, Any]:
    """What is in a file someone wants to import. Nothing is saved yet: the page shows it first."""
    return await hass.async_add_executor_job(read_file, msg["text"], msg["filename"][:200], dict(hass.data.get(HA_THEMES, {})))


@websocket_api.websocket_command({vol.Required("type"): "halcyon/themes/write", vol.Required("name"): str, vol.Required("theme"): dict})
@_command
async def _ws_write(hass: HomeAssistant, own: OwnThemes, msg: dict[str, Any]) -> dict[str, str]:
    """A theme as the text of a file, saved or not."""
    return {"text": write_file(check_name(msg["name"]), check_theme(msg["theme"]))}
