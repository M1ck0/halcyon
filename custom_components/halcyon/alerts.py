"""Phone alerts: a message when a smoke, gas or leak sensor or a lock is offline. Off until someone turns it on in Halcyon's options.

What counts as offline is the Health card's (health_rules.py), and so is "I know about this" (health.py). This follows only the
entities it depends on and one timer, for the moment the next one has been gone long enough. Each outage is told once: what was
told is kept in .storage/halcyon.alerts, so a restart doesn't tell it again. Messages go out through the notify actions that Home
Assistant already has, and nowhere else.
"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import datetime
import logging
from pathlib import Path
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import Event, HomeAssistant, State, callback
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_call_later, async_track_state_added_domain, async_track_state_change_event, async_track_state_removed_domain
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.loader import async_get_integration
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .health import DATA as HEALTH
from .health_rules import UNAVAILABLE, UNKNOWN, Device, Entity, Home, Problem, Thing, is_known, offline, read_home
from .texts import FOLDER, read_texts, say

_LOGGER = logging.getLogger(__name__)

STORE = f"{DOMAIN}.alerts"
LOCK = f"{DOMAIN}_alerts_lock"
WAIT = 15  # minutes, unless the options say otherwise
START = 5 * 60  # seconds after a start in which nothing is told, whatever the wait: devices need time to come back
STEADY = 2 * 60  # a device that is back this long is back. Gone again before that, and it is still the same outage
AGAIN = 30 * 60  # when no phone could be reached
SOON = 1  # changes that come together are looked at once
HIDE = "halcyon_hide"


def _now() -> float:
    return dt_util.utcnow().timestamp()


# ---------- Who gets it

def _phones(hass: HomeAssistant) -> dict[str, tuple[str, str]]:
    """The phones and tablets with the Home Assistant app that can get messages: {device ID: (name, notify action)}."""
    try:
        from homeassistant.components.mobile_app.const import DATA_CONFIG_ENTRIES, DATA_DEVICES, DOMAIN as APP
        from homeassistant.components.mobile_app.util import get_notify_service

        app = hass.data.get(APP) or {}
        out = {}
        for webhook in app.get(DATA_CONFIG_ENTRIES, {}):
            device = app.get(DATA_DEVICES, {}).get(webhook)
            if device and (action := get_notify_service(hass, webhook)):
                device = dr.async_get(hass).async_get(device.id) or device
                out[device.id] = (device.name_by_user or device.name or action, action)
        return out
    except (ImportError, KeyError, AttributeError):  # Home Assistant's own, so it can change: the actions below still work
        return {}


def choices(hass: HomeAssistant) -> dict[str, str]:
    """Whom the options can offer: people with the app, their phones, and everything else that can notify."""
    phones = _phones(hass)
    out = {s.entity_id: s.name for s in sorted(hass.states.async_all("person"), key=lambda s: s.name) if _of_person(hass, s, phones)}
    out |= {f"device:{key}": name for key, (name, _action) in sorted(phones.items(), key=lambda x: x[1][0])}
    taken = {action for _name, action in phones.values()}
    out |= {f"notify.{x}": x.removeprefix("mobile_app_").replace("_", " ").capitalize()
            for x in sorted(hass.services.async_services_for_domain("notify")) if x.startswith("mobile_app_") and x not in taken}
    reg = er.async_get(hass)
    for state in sorted(hass.states.async_all("notify"), key=lambda s: s.name):
        entry = reg.async_get(state.entity_id)
        if not entry or entry.platform != "mobile_app":
            out.setdefault(state.entity_id, state.name)
    return out


def _of_person(hass: HomeAssistant, person: State | None, phones: dict[str, tuple[str, str]]) -> list[str]:
    reg = er.async_get(hass)
    entries = [reg.async_get(x) for x in (person.attributes.get("device_trackers") or [])] if person else []
    return [phones[e.device_id][1] for e in entries if e and e.device_id in phones]


def _reach(hass: HomeAssistant, chosen: str, phones: dict[str, tuple[str, str]]) -> list[str]:
    """How to reach one of them now: notify actions ("action:mobile_app_x") or notify entities ("notify.x"). Empty: gone."""
    if chosen.startswith("person."):
        return [f"action:{x}" for x in _of_person(hass, hass.states.get(chosen), phones)]
    if chosen.startswith("device:"):
        phone = phones.get(chosen[7:])
        return [f"action:{phone[1]}"] if phone else []
    if hass.services.has_service("notify", chosen[7:]):
        return [f"action:{chosen[7:]}"]
    state = hass.states.get(chosen)
    return [chosen] if state and state.state != UNAVAILABLE else []


# ---------- What Home Assistant has now

def _home(hass: HomeAssistant) -> Home:
    ents, devs, areas = er.async_get(hass), dr.async_get(hass), ar.async_get(hass)

    def hides(labels: Any) -> bool:
        return any(x.replace("-", "_") == HIDE for x in labels or ())

    hidden_areas = {a.id for a in areas.async_list_areas() if hides(a.labels)}
    devices: dict[str, Device] = {}
    hidden: set[str] = set()

    def device_of(key: str | None) -> Device | None:
        """A device, and the hub it goes through. Since 2026.12 a device has one config entry, and can be a part of another."""
        if not key or key in devices:
            return devices.get(key) if key else None
        if not (d := devs.async_get(key)):
            return None
        entry = getattr(d, "config_entry_id", None) or d.primary_config_entry or next(iter(d.config_entries), None)
        parent = devs.async_get(d.parent_device_id) if getattr(d, "parent_device_id", None) else None
        via = getattr(d, "via_device_id", None)
        devices[key] = Device(key, entry, via, d.area_id or (parent.area_id if parent else None), getattr(d, "entry_type", None) is dr.DeviceEntryType.SERVICE)
        if hides(d.labels):
            hidden.add(key)
        device_of(via)
        return devices[key]

    entities = []
    for s in hass.states.async_all():
        e = ents.async_get(s.entity_id)
        device = device_of(e.device_id if e else None)
        area = (e.area_id if e else None) or (device.area if device else None)
        entities.append(Entity(
            s.entity_id, s.state, s.last_changed.timestamp(), s.attributes.get("device_class"), e.platform if e else None,
            device.id if device else None, area, e.entity_category if e else None,
            bool(e and (e.hidden_by or hides(e.labels))) or (device is not None and device.id in hidden) or area in hidden_areas))
    return read_home(entities, devices)


def _find(config: Any, card: str, block: str) -> bool:
    """Whether a dashboard, or a part of it, shows this card or lets a ready-made dashboard show it."""
    if isinstance(config, list):
        return any(_find(x, card, block) for x in config)
    if not isinstance(config, dict):
        return False
    kind = config.get("type")
    if kind == f"custom:{card}":
        return True
    if isinstance(kind, str) and kind.startswith("custom:halcyon") and (config.get(block) is True or block in (config.get("sections") or ())):
        return True
    return any(_find(x, card, block) for x in config.values() if isinstance(x, (dict, list)))


async def _page(hass: HomeAssistant) -> str:
    """The page a tap opens: the first with the Health card, else with the Right now card, else the start page."""
    second = None
    for path, board in list(getattr(hass.data.get("lovelace"), "dashboards", {}).items()):
        if (getattr(board, "config", None) or {}).get("require_admin"):
            continue  # not everyone who gets the message can open it
        try:
            config = await board.async_load(False)
        except Exception:  # noqa: BLE001  one without a configuration, or a broken file
            continue
        base = f"/{path or 'lovelace'}"
        views = config.get("views") if isinstance(config, dict) else None
        pages = [(f"{base}/{v.get('path') or i}", v) for i, v in enumerate(views or []) if isinstance(v, dict)] or [(base, config)]
        for page, view in pages:
            if _find(view, "halcyon-health-card", "health"):
                return page
            if not second and _find(view, "halcyon-right-now-card", "right_now"):
                second = page
    return second or "/"


# ---------- What it says

async def _own(hass: HomeAssistant) -> dict[str, str]:
    """Someone's own words (texts.py) in the language of Home Assistant itself: a phone has no profile to ask.

    Read for each message. Messages are rare, and a changed file counts without a restart.
    """
    try:
        return (await hass.async_add_executor_job(read_texts, Path(hass.config.path(*FOLDER)), hass.config.language))["texts"]
    except Exception:  # noqa: BLE001  a message in English is better than none
        return {}


def _since(own: dict[str, str], problem: Problem, up: float) -> str:
    at = dt_util.as_local(datetime.fromtimestamp(problem.since, dt_util.UTC))
    text = at.strftime("%H:%M" if at.date() == dt_util.now().date() else "%Y-%m-%d %H:%M")
    return say(own, "alerts.or_longer", time=text) if problem.since <= up else text


def _name(hass: HomeAssistant, thing: Thing) -> str:
    device = dr.async_get(hass).async_get(thing.key) if thing.device else None
    entity = (thing.safe or thing.locks)[0].id
    state = hass.states.get(entity)
    return (device and (device.name_by_user or device.name)) or (state.name if state else entity)


async def _hub_name(hass: HomeAssistant, own: dict[str, str], problem: Problem) -> str:
    through = {t.device.via for t in problem.things if t.device}
    device = dr.async_get(hass).async_get(problem.hub.id if problem.hub else next(iter(through)) or "") if problem.hub or len(through) == 1 else None
    if device and (device.name_by_user or device.name):
        return device.name_by_user or device.name
    entry = hass.config_entries.async_get_entry(problem.key.removeprefix("hub:"))
    if not entry:
        return say(own, "alerts.a_hub")
    try:
        return (await async_get_integration(hass, entry.domain)).name
    except Exception:  # noqa: BLE001  a custom integration that was taken out
        return entry.title


async def words(hass: HomeAssistant, problem: Problem, up: float) -> tuple[str, str, str]:
    """The name of what is offline, then the title and the text of the message."""
    own = await _own(hass)
    since = _since(own, problem, up)
    if problem.whole:
        names = [_name(hass, t) for t in problem.matter]
        rest = len(names) - 3
        if rest > 0:
            some = say(own, "alerts.and_more", names=", ".join(names[:3]), n=rest)
        else:
            some = say(own, "alerts.and", names=", ".join(names[:-1]), name=names[-1]) if len(names) > 1 else names[0]
        name = await _hub_name(hass, own, problem)
        return name, say(own, "alerts.offline", name=name), say(own, "alerts.hub", n=len(problem.things), since=since, names=some)
    thing = problem.matter[0]
    area = ar.async_get(hass).async_get_area(thing.area) if thing.area else None
    kind = say(own, f"alerts.kind.{thing.safe[0].kind if thing.safe else 'lock'}")
    what = say(own, "alerts.in", kind=kind, area=area.name) if area else kind
    name = _name(hass, thing)
    return name, say(own, "alerts.offline", name=name), say(own, "alerts.sensor" if thing.safe else "alerts.lock", what=what, since=since)


# ---------- The watch

class Alerts:
    """Looks when something it depends on changes, and tells each outage once."""

    def __init__(self, hass: HomeAssistant, to: list[str], wait: float) -> None:
        self.hass = hass
        self.to = to
        self.wait = wait * 60
        self.store: Store[dict[str, Any]] = Store(hass, 1, STORE)
        # by device: what was told, as {"tag": the message} or {"known": the problem someone knows about}
        self.told: dict[str, dict[str, str]] = {}
        self.sent: dict[str, dict[str, Any]] = {}  # messages that are still out there: {tag: {"to": [...], "name": ...}}
        self.back: dict[str, float] = {}  # devices that are back, but not for long yet
        self.missing: set[str] = set()  # who couldn't be reached, so that is logged once
        self.ready = False  # Home Assistant has started
        self.after = 0.0  # nothing is told before this
        self.lock: asyncio.Lock = hass.data.setdefault(LOCK, asyncio.Lock())  # shared, so a reload waits for a message that is on its way
        self.stopped = False
        self.watched: set[str] = set()
        self.unwatch: Callable[[], None] | None = None
        self.unsubs: list[Callable[[], None]] = []
        self.timer: Callable[[], None] | None = None
        self.due = 0.0

    async def load(self) -> None:
        try:
            saved = await self.store.async_load() or {}
            self.told = {k: dict(v) for k, v in saved.get("told", {}).items()}
            self.sent = {k: {"to": list(v["to"]), "name": str(v["name"])} for k, v in saved.get("sent", {}).items()}
        except Exception:  # noqa: BLE001  a damaged file must not stop the themes and cards
            _LOGGER.warning("Halcyon: which phone alerts were sent could not be read, starting again", exc_info=True)
            self.told, self.sent = {}, {}

    @callback
    def start(self) -> None:
        running = self.hass.is_running

        @callback
        def started(hass: HomeAssistant) -> None:
            self.ready = True
            if not running:
                self.after = _now() + max(self.wait, START)
            self.look_in(SOON)

        @callback
        def changed(_event: Event) -> None:
            self.look_in(5)  # a new device comes with many of these

        bus = self.hass.bus
        self.unsubs = [
            async_at_started(self.hass, started),
            *(bus.async_listen(x, changed) for x in (er.EVENT_ENTITY_REGISTRY_UPDATED, dr.EVENT_DEVICE_REGISTRY_UPDATED, ar.EVENT_AREA_REGISTRY_UPDATED)),
            async_track_state_added_domain(self.hass, ["binary_sensor", "lock"], changed),
            async_track_state_removed_domain(self.hass, ["binary_sensor", "lock"], changed),
        ]
        known = self.hass.data[HEALTH]
        listener = lambda: self.look_in(SOON)  # noqa: E731  someone knows about one now, or no longer
        known.listeners.add(listener)
        self.unsubs.append(lambda: known.listeners.discard(listener))

    @callback
    def stop(self) -> None:
        self.stopped = True
        for unsub in self.unsubs:
            unsub()
        self.unsubs = []
        if self.unwatch:
            self.unwatch()
            self.unwatch = None
        if self.timer:
            self.timer()
            self.timer = None

    @callback
    def look_in(self, seconds: float) -> None:
        """Look after this long, or earlier when that was planned already."""
        at = _now() + max(seconds, SOON)
        if self.stopped or not self.ready or not self.hass.is_running or (self.timer and self.due <= at):
            return
        if self.timer:
            self.timer()
        self.due = at

        @callback
        def now(_at: datetime) -> None:
            self.timer = None
            self.hass.async_create_task(self.look(), "halcyon phone alerts")

        self.timer = async_call_later(self.hass, max(seconds, SOON), now)

    @callback
    def _changed(self, event: Event) -> None:
        """Only coming and going matters, not what a sensor reads."""
        sides = [s.state if s and s.state in (UNAVAILABLE, UNKNOWN) else "" for s in (event.data["old_state"], event.data["new_state"])]
        if sides[0] != sides[1]:
            self.look_in(SOON)

    async def look(self) -> None:
        async with self.lock:
            if self.stopped or not self.hass.is_running:
                return
            try:
                later = await self._look()
            except Exception:  # noqa: BLE001  never more than one line of trouble, and the next change looks again
                _LOGGER.exception("Halcyon: the phone alerts could not look at your devices")
                return
            if later:
                self.look_in(min(later) - _now())

    async def _look(self) -> list[float]:
        now = _now()
        home = _home(self.hass)
        watch = home.watch()
        if watch != self.watched:
            if self.unwatch:
                self.unwatch()
            self.watched, self.unwatch = watch, async_track_state_change_event(self.hass, watch, self._changed) if watch else None
        if now < self.after:
            return [self.after]
        found, later = offline(home, now, self.wait, self.wait)
        before = repr((self.told, self.sent))
        returned: set[str] = set()  # messages about something that is back

        for key in list(self.told):
            thing = home.things.get(key)
            if thing and thing.matters:
                if not thing.back:
                    self.back.pop(key, None)
                    continue
                steady = self.back.setdefault(key, now) + STEADY
                if now < steady:
                    later.append(steady)
                    continue
                returned.add(self.told[key].get("tag", ""))
            self.back.pop(key, None)
            del self.told[key]

        known = self.hass.data[HEALTH].items
        for problem in found:
            item = known.get(problem.key)
            at = dt_util.parse_datetime(item["at"]) if item else None
            if is_known(problem, at.timestamp() if at else None, home.up):
                for thing in problem.matter:
                    self.told[thing.key] = {"known": problem.key}
                continue
            for thing in problem.matter:  # it counts again
                if self.told.get(thing.key, {}).get("known") == problem.key:
                    del self.told[thing.key]
            if all(t.key in self.told for t in problem.matter):
                continue
            name, title, message = await words(self.hass, problem, home.up)
            tag = f"halcyon-{problem.key}"
            reached = await self._send(title, message, tag)
            if not reached:
                later.append(now + AGAIN)
                continue
            for thing in problem.matter:
                self.told[thing.key] = {"tag": tag}
            self.sent[tag] = {"to": reached, "name": name}

        out = {x["tag"] for x in self.told.values() if "tag" in x}
        for tag in [t for t in self.sent if t not in out]:
            await self._clear(tag, tag in returned)
        if repr((self.told, self.sent)) != before:
            await self.store.async_save({"told": self.told, "sent": self.sent})
        return later

    async def _send(self, title: str, message: str, tag: str) -> list[str]:
        """Tell everyone who was chosen. Returns who was reached."""
        phones = _phones(self.hass)
        ways: dict[str, None] = {}
        for chosen in self.to:
            reach = _reach(self.hass, chosen, phones)
            ways.update(dict.fromkeys(reach))
            self._missing(chosen, not reach, "it is gone, or has no phone with the Home Assistant app")
        page = await _page(self.hass)
        # url for iPhones and iPads, clickAction for Android. No sound or priority of its own: Do Not Disturb stays in charge
        data = {"tag": tag, "group": "halcyon", "url": page, "clickAction": page}
        return [way for way in ways if await self._call(way, title, message, data)]

    async def _clear(self, tag: str, returned: bool) -> None:
        """Take a message off the phones. What can't do that hears that the device is back, if it is."""
        sent = self.sent.pop(tag)
        own = await _own(self.hass) if returned else {}
        for way in sent["to"]:
            if way.startswith("action:"):
                await self._call(way, None, "clear_notification", {"tag": tag})
            elif returned:
                await self._call(way, say(own, "alerts.back", name=sent["name"]), say(own, "alerts.works_again"), None)

    async def _call(self, way: str, title: str | None, message: str, data: dict[str, Any] | None) -> bool:
        call: dict[str, Any] = {"message": message, **({"title": title} if title else {})}
        try:
            if way.startswith("action:"):
                await self.hass.services.async_call("notify", way[7:], {**call, "data": data}, blocking=True)
            else:
                await self.hass.services.async_call("notify", "send_message", {**call, ATTR_ENTITY_ID: way}, blocking=True)
        except Exception as err:  # noqa: BLE001  a phone that is gone must not keep the others from hearing it
            self._missing(way, True, str(err) or type(err).__name__)
            return False
        self._missing(way, False)
        return True

    @callback
    def _missing(self, who: str, gone: bool, why: str = "") -> None:
        if not gone:
            self.missing.discard(who)
        elif who not in self.missing:
            self.missing.add(who)
            _LOGGER.warning("Halcyon: a phone alert could not be sent to %s: %s", who.removeprefix("action:"), why)

    async def end(self) -> None:
        """Turned off: take what is still on the phones away, and forget it."""
        for tag in list(self.sent):
            await self._clear(tag, False)
        await self.store.async_remove()


async def async_setup(hass: HomeAssistant, on: bool, to: list[str], wait: float) -> Callable[[], None] | None:
    """Start watching, if someone turned it on. Returns what stops it."""
    alerts = None
    try:
        alerts = Alerts(hass, to, wait)
        async with alerts.lock:
            await alerts.load()
            if not on:
                if alerts.told or alerts.sent:
                    await alerts.end()
                return None
        alerts.start()
    except Exception:  # noqa: BLE001  the themes and cards work without it
        _LOGGER.exception("Halcyon: the phone alerts could not start")
        if alerts:
            alerts.stop()
        return None
    return alerts.stop


async def async_remove(hass: HomeAssistant) -> None:
    """Halcyon was removed: forget what was sent."""
    await Store(hass, 1, STORE).async_remove()
