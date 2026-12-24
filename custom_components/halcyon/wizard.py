"""The setup wizard: its page at /halcyon-setup, and the answers it keeps.

The page itself is frontend/halcyon-wizard.js, loaded only when someone opens it. It does its work through Home Assistant's own
calls, as the signed-in admin. Kept here: the answers, which dashboard it made (so it never touches another one) and the copy of
that dashboard from before the last change.
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import frontend, persistent_notification, websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import CONF_NEW, DOMAIN
from .texts import FOLDER, read_texts, say

_LOGGER = logging.getLogger(__name__)

PATH = "halcyon-setup"
STORE = f"{DOMAIN}.wizard"
DATA = f"{DOMAIN}_wizard"
# built: the answers the dashboard was last made with. known: the devices that were here then, so a new one can be asked about
KEYS = ("answers", "step", "done", "dashboard", "mark", "backup", "sidebar", "told", "built", "known")


async def async_setup(hass: HomeAssistant, entry: ConfigEntry, url: str) -> None:
    """Add the wizard's page. It shows in the sidebar for a new install until it is finished, and later only if asked."""
    store: Store[dict[str, Any]] = Store(hass, 1, STORE)
    try:
        state = await store.async_load()
    except Exception:  # noqa: BLE001  a damaged file must not stop the themes and cards
        _LOGGER.warning("Halcyon: the setup wizard's saved answers could not be read, starting again", exc_info=True)
        state = None
    # someone's own words for the menu and the notice, in the language of Home Assistant itself. Read once: they count after a restart
    try:
        own = (await hass.async_add_executor_job(read_texts, Path(hass.config.path(*FOLDER)), hass.config.language))["texts"]
    except Exception:  # noqa: BLE001  English is better than no wizard
        own = {}
    data = hass.data[DATA] = {"store": store, "state": state if isinstance(state, dict) else {}, "url": url, "new": bool(entry.data.get(CONF_NEW)), "own": own}
    _show(hass)
    websocket_api.async_register_command(hass, _ws_get)
    websocket_api.async_register_command(hass, _ws_save)
    if data["new"] and not data["state"].get("done") and not data["state"].get("told"):
        persistent_notification.async_create(
            hass, f"{say(own, 'wizard.notice.text')}\n\n[{say(own, 'wizard.notice.link')}](/{PATH})", say(own, "wizard.notice.title"), PATH)
        data["state"]["told"] = True
        await store.async_save(data["state"])


@callback
def async_unload(hass: HomeAssistant) -> None:
    """Take the page away again."""
    if hass.data.pop(DATA, None) is not None:
        frontend.async_remove_panel(hass, PATH)


async def async_remove(hass: HomeAssistant) -> None:
    """Halcyon was removed: forget the answers. The dashboards it made stay."""
    await Store(hass, 1, STORE).async_remove()
    persistent_notification.async_dismiss(hass, PATH)


@callback
def _show(hass: HomeAssistant) -> None:
    data = hass.data[DATA]
    state = data["state"]
    listed = state.get("sidebar")
    if listed is None:
        listed = data["new"] and not state.get("done")
    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        sidebar_title=say(data["own"], "wizard.title") if listed else None,
        sidebar_icon="mdi:creation-outline" if listed else None,
        frontend_url_path=PATH,
        config={"_panel_custom": {"name": "halcyon-wizard", "module_url": data["url"], "embed_iframe": False, "trust_external": False}},
        require_admin=True,
        update=True,
    )


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "halcyon/wizard/get", vol.Optional("keys"): [str]})
@callback
def _ws_get(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The wizard's saved answers, or only the parts that are asked for."""
    state = hass.data.get(DATA, {}).get("state", {})
    connection.send_result(msg["id"], {k: v for k, v in state.items() if "keys" not in msg or k in msg["keys"]})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "halcyon/wizard/save", vol.Required("state"): dict})
@websocket_api.async_response
async def _ws_save(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Change the given parts of the saved answers, a part that is null is forgotten."""
    data = hass.data.get(DATA)
    if data is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Halcyon is not loaded")
        return
    state = {**data["state"], **{k: v for k, v in msg["state"].items() if k in KEYS}}
    data["state"] = state = {k: v for k, v in state.items() if v is not None}
    await data["store"].async_save(state)
    if "sidebar" in msg["state"] or "done" in msg["state"]:
        _show(hass)
    if state.get("done"):
        persistent_notification.async_dismiss(hass, PATH)
    connection.send_result(msg["id"], state)
