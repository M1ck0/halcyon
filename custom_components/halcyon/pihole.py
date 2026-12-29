"""Top lists and the day's numbers from Pi-hole for the Halcyon cards (websockets `halcyon/pihole_top` and
`halcyon/pihole_stats`).

Home Assistant's Pi-hole integration has counters but no lists, such as the sites blocked most often.
This asks a Pi-hole (version 6 API) with the address and app password given in Halcyon's own options; it
never reads another integration's settings. It only reads, for admins, and keeps answers for a minute.
Pi-hole allows few logins at once, so this keeps one session, logs it out when Home Assistant stops, and
waits a while before trying again when Pi-hole says all its sessions are taken.
"""

from __future__ import annotations

import asyncio
import time
from typing import Any

import aiohttp
import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import CONF_PIHOLE_HOST, CONF_PIHOLE_PASSWORD, CONF_PIHOLE_SSL, CONF_PIHOLE_VERIFY, DOMAIN

KEY = "halcyon_pihole"
TTL = 60
BUSY_WAIT = 600  # seconds to leave Pi-hole alone after it says all its sessions are taken


class _Pihole:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.sid: str | None = None
        self.lock = asyncio.Lock()
        self.cache: dict[int, tuple[float, dict]] = {}
        self.busy_until = 0.0
        self.stats_cache: tuple[float, dict] | None = None

    def _data(self) -> dict:
        """The address and app password saved in Halcyon's own options."""
        for e in self.hass.config_entries.async_entries(DOMAIN):
            o = e.options
            if o.get(CONF_PIHOLE_HOST):
                return {"host": o[CONF_PIHOLE_HOST], "ssl": o.get(CONF_PIHOLE_SSL, False), "verify_ssl": o.get(CONF_PIHOLE_VERIFY, False), "api_key": o.get(CONF_PIHOLE_PASSWORD, "")}
        raise RuntimeError("Add your Pi-hole address and app password in Halcyon's options")

    def _url(self, d: dict, path: str) -> str:
        return f"{'https' if d.get('ssl') else 'http'}://{d['host']}/api/{path}"

    async def _get(self, path: str, params: dict) -> Any:
        d = self._data()
        sess = async_get_clientsession(self.hass, verify_ssl=bool(d.get("verify_ssl")))
        for attempt in (0, 1):
            if not self.sid:
                if time.monotonic() < self.busy_until:
                    raise RuntimeError("Pi-hole has no free sessions right now, trying again in a few minutes")
                async with sess.post(self._url(d, "auth"), json={"password": d.get("api_key") or ""}, timeout=aiohttp.ClientTimeout(total=10)) as r:
                    busy = r.status == 429
                    s = ((await r.json(content_type=None)) or {}).get("session") or {}
                if busy:
                    self.busy_until = time.monotonic() + BUSY_WAIT
                    raise RuntimeError("Pi-hole has no free sessions right now, trying again in a few minutes")
                if not s.get("valid"):
                    raise RuntimeError("Pi-hole refused the password saved in Halcyon's options (top lists need Pi-hole 6)")
                self.sid = s.get("sid")
            async with sess.get(self._url(d, path), params=params, headers={"X-FTL-SID": self.sid or ""}, timeout=aiohttp.ClientTimeout(total=15)) as r:
                if r.status == 401 and attempt == 0:
                    self.sid = None
                    continue
                r.raise_for_status()
                return await r.json(content_type=None)
        raise RuntimeError("Pi-hole login failed")

    async def logout(self) -> None:
        """Give the session back, so restarts don't use up Pi-hole's few login seats."""
        sid, self.sid = self.sid, None
        if not sid:
            return
        try:
            d = self._data()
            sess = async_get_clientsession(self.hass, verify_ssl=bool(d.get("verify_ssl")))
            async with sess.delete(self._url(d, "auth"), headers={"X-FTL-SID": sid}, timeout=aiohttp.ClientTimeout(total=5)):
                pass
        except Exception:  # noqa: BLE001  stopping anyway; Pi-hole ends the session itself later
            pass

    async def top(self, count: int) -> dict:
        async with self.lock:
            hit = self.cache.get(count)
            if hit and time.monotonic() - hit[0] < TTL:
                return hit[1]
            out: dict[str, list] = {}
            # one at a time: Pi-hole answers parallel calls on one session poorly
            for name, path, params in (
                ("blocked", "stats/top_domains", {"blocked": "true", "count": count}),
                ("domains", "stats/top_domains", {"count": count}),
                ("clients", "stats/top_clients", {"count": count}),
            ):
                j = await self._get(path, params) or {}
                rows = j.get("domains") if "domains" in j else j.get("clients") or []
                out[name] = [{"name": x.get("domain") or x.get("name") or x.get("ip") or "", "count": x.get("count", 0)} for x in rows or []]
            self.cache[count] = (time.monotonic(), out)
            return out


    async def stats(self) -> dict:
        """Everything the ad blocking page shows: the summary, 24 hours in 10 minute steps, the top sites both ways,
        the devices (all lookups and blocked ones), where answers came from and what kinds of lookups were made."""
        async with self.lock:
            if self.stats_cache and time.monotonic() - self.stats_cache[0] < TTL:
                return self.stats_cache[1]
            out: dict[str, Any] = {}
            for name, path, params in (
                ("summary", "stats/summary", {}),
                ("history", "history", {}),
                ("blocked", "stats/top_domains", {"blocked": "true", "count": 10}),
                ("allowed", "stats/top_domains", {"count": 10}),
                ("clients", "stats/top_clients", {"count": 12}),
                ("clients_blocked", "stats/top_clients", {"blocked": "true", "count": 12}),
                ("upstreams", "stats/upstreams", {}),
                ("types", "stats/query_types", {}),
            ):
                try:
                    out[name] = await self._get(path, params)
                except Exception:  # noqa: BLE001  one missing part leaves the rest of the page
                    if name == "summary":
                        raise
                    out[name] = None
            self.stats_cache = (time.monotonic(), out)
            return out


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "halcyon/pihole_stats"})
@websocket_api.async_response
async def _ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    client = hass.data.setdefault(KEY, _Pihole(hass))
    try:
        connection.send_result(msg["id"], await client.stats())
    except Exception as err:  # noqa: BLE001  the page shows the reason and falls back to the sensors
        connection.send_error(msg["id"], "pihole_unavailable", str(err)[:200])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "halcyon/pihole_top", vol.Optional("count", default=10): vol.All(int, vol.Range(min=1, max=50))})
@websocket_api.async_response
async def _ws_top(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    client = hass.data.setdefault(KEY, _Pihole(hass))
    try:
        connection.send_result(msg["id"], await client.top(msg["count"]))
    except Exception as err:  # noqa: BLE001  the card shows the reason instead of a blank list
        connection.send_error(msg["id"], "pihole_unavailable", str(err)[:200])


@callback
def async_register(hass: HomeAssistant) -> None:
    """Add the websocket command once; it stays until Home Assistant stops."""
    if hass.data.get(f"{KEY}_ws"):
        return
    hass.data[f"{KEY}_ws"] = True
    websocket_api.async_register_command(hass, _ws_top)
    websocket_api.async_register_command(hass, _ws_stats)

    async def _stop(_: Event) -> None:
        client = hass.data.get(KEY)
        if client:
            await client.logout()

    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _stop)
