"""What people said they know about on the Health card: "I know about this" on an offline device, a low battery or the backup.

Kept for the whole home in Home Assistant's own storage (.storage/halcyon.health). Everyone who is signed in can read it, and
only administrators can change it, since it also quiets the card for a smoke or leak sensor on everyone's screen. A problem is
forgotten here as soon as it is fixed, also while no dashboard is open, so the next time it happens it counts again.
"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
import logging
import re
from typing import Any

try:  # Home Assistant moved its form schemas from voluptuous to probatio (same API)
    import probatio as vol
except ImportError:  # pragma: no cover
    import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.const import STATE_OFF, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, HomeAssistant, State, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

STORE = f"{DOMAIN}.health"
DATA = f"{DOMAIN}_health"
MOST = 500  # problems kept
MOST_ENTITIES = 5000  # in one problem: a whole hub can be behind it
RISE = 5  # a battery that wavers around the limit isn't a new one
# what is wrong, and with which device, hub or entity (its ID in Home Assistant)
KEY = re.compile(r"(offline|battery|hub|backup):[A-Za-z0-9_.\-]{1,255}")


def _key(value: Any) -> str:
    if not isinstance(value, str) or not KEY.fullmatch(value):
        raise vol.Invalid("not a problem the Health card can have")
    return value


ITEM = vol.Schema({
    vol.Required("at"): str,
    vol.Required("entities"): vol.All([cv.entity_id], vol.Length(min=1, max=MOST_ENTITIES)),
    vol.Optional("limit", default=15): vol.All(vol.Coerce(float), vol.Range(min=1, max=100)),
})


class Known:
    """The problems people know about, and a watch on their entities."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store[dict[str, Any]] = Store(hass, 1, STORE)
        self.items: dict[str, dict[str, Any]] = {}
        self.listeners: set[Callable[[], None]] = set()
        self.lock = asyncio.Lock()
        self.unwatch: Callable[[], None] | None = None

    async def load(self) -> None:
        try:
            saved = await self.store.async_load()
        except Exception:  # noqa: BLE001  a damaged file must not stop the themes and cards
            _LOGGER.warning("Halcyon: what you know about on the Health card could not be read, starting again", exc_info=True)
            saved = None
        self.items = {}
        for key, item in ((saved or {}).get("known") or {}).items():
            try:
                self.items[_key(key)] = ITEM(item)
            except vol.Invalid:
                _LOGGER.warning("Halcyon: left out something on the Health card that can't be read: %s", key)

    def shown(self) -> dict[str, Any]:
        """What the cards need: which problems, and since when they are known."""
        return {"known": {key: {"at": item["at"]} for key, item in self.items.items()}}

    async def know(self, key: str, entities: list[str], limit: float) -> None:
        async with self.lock:
            if key not in self.items and len(self.items) >= MOST:
                raise ValueError("full")
            await self._keep({**self.items, key: {"at": dt_util.utcnow().isoformat(), "entities": list(dict.fromkeys(entities)), "limit": limit}})

    async def forget(self, keys: set[str]) -> None:
        async with self.lock:
            if keys & self.items.keys():
                await self._keep({k: v for k, v in self.items.items() if k not in keys})

    async def _keep(self, items: dict[str, dict[str, Any]]) -> None:
        """Write the new list, and only then use it."""
        await self.store.async_save({"known": items})
        self.items = items
        self.watch()
        for listener in list(self.listeners):
            listener()

    @callback
    def watch(self) -> None:
        """Follow the entities behind the problems, and only those."""
        self.stop()
        entities = {e for item in self.items.values() for e in item["entities"]}
        if entities:
            self.unwatch = async_track_state_change_event(self.hass, entities, self._changed)

    @callback
    def stop(self) -> None:
        if self.unwatch:
            self.unwatch()
            self.unwatch = None

    @callback
    def _changed(self, event: Event) -> None:
        # while Home Assistant starts, entities come and go: check() looks once it has started
        if self.hass.is_running:
            self._look(event.data["entity_id"])

    @callback
    def check(self) -> None:
        """Look at all of them, for what was fixed while Home Assistant was off."""
        self._look(None)

    @callback
    def _look(self, entity_id: str | None) -> None:
        fixed = {key for key, item in self.items.items() if (entity_id is None or entity_id in item["entities"]) and self._fixed(key, item)}
        if fixed:
            self.hass.async_create_task(self.forget(fixed), "halcyon health")

    def _fixed(self, key: str, item: dict[str, Any]) -> bool:
        states = [s for s in map(self.hass.states.get, item["entities"]) if s]
        if key.startswith("battery:"):
            return bool(states) and all(_charged(s, item["limit"]) for s in states)
        if key.startswith("backup:"):  # its entity is the time of the last good backup: fixed by a newer one
            since = dt_util.parse_datetime(item["at"])
            return any(_later(s, since) for s in states)
        # unknown says nothing yet: many devices are that for a moment after a restart
        return any(s.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN) for s in states)


def _later(state: State, since: Any) -> bool:
    when = dt_util.parse_datetime(state.state) if since else None
    return bool(when) and when > since


def _charged(state: State, limit: float) -> bool:
    if state.domain == "binary_sensor":
        return state.state == STATE_OFF
    try:
        return float(state.state) > min(limit + RISE, 99)
    except ValueError:
        return False


async def async_setup(hass: HomeAssistant) -> Callable[[], None]:
    """Read what is known and answer the cards. Returns what stops it."""
    known = hass.data.get(DATA)
    if known is None:  # after a reload the open pages still listen to the same one
        known = hass.data[DATA] = Known(hass)
    await known.load()
    for command in (_ws_known, _ws_know, _ws_forget):
        websocket_api.async_register_command(hass, command)

    @callback
    def started(_hass: HomeAssistant) -> None:
        known.watch()
        known.check()

    unsub = async_at_started(hass, started)

    @callback
    def stop() -> None:
        unsub()
        known.stop()

    return stop


async def async_remove(hass: HomeAssistant) -> None:
    """Halcyon was removed: forget it all."""
    hass.data.pop(DATA, None)
    await Store(hass, 1, STORE).async_remove()


@websocket_api.websocket_command({vol.Required("type"): "halcyon/health/known"})
@callback
def _ws_known(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What is known now, and again each time that changes."""
    known: Known = hass.data[DATA]

    @callback
    def send() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], known.shown()))

    known.listeners.add(send)
    connection.subscriptions[msg["id"]] = lambda: known.listeners.discard(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command({
    vol.Required("type"): "halcyon/health/know", vol.Required("key"): _key,
    vol.Required("entities"): vol.All([cv.entity_id], vol.Length(min=1, max=MOST_ENTITIES)),
    vol.Optional("limit", default=15): vol.All(vol.Coerce(float), vol.Range(min=1, max=100)),
})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_know(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Someone knows about this problem. limit: the percentage below which the card calls a battery low."""
    try:
        await hass.data[DATA].know(msg["key"], msg["entities"], msg["limit"])
    except ValueError:
        connection.send_error(msg["id"], "full", f"No more than {MOST}")
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "halcyon/health/forget", vol.Required("key"): _key})
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_forget(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Undo that."""
    await hass.data[DATA].forget({msg["key"]})
    connection.send_result(msg["id"])
