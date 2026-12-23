"""What counts as offline: the Health card's rules (healthIndex and healthOf in halcyon-cards.js), for the phone alerts.

Plain Python with no Home Assistant imports, so tests/test_health_rules.py can run it on its own. Both are tested with the same
homes in tests/browser/health_cases.json: change a rule in one of them and that test fails until the other has it too.
"""
from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
import heapq

UNAVAILABLE = "unavailable"
UNKNOWN = "unknown"
# sensors that warn of danger, by device class
SAFE = {"moisture", "smoke", "gas", "carbon_monoxide"}
# entities worked out from others: they can keep a value while their device is gone, or be gone along with it
HELPERS = {"group", "template", "utility_meter", "derivative", "integration", "statistics", "min_max", "threshold", "trend", "filter", "history_stats", "bayesian", "mold_indicator", "generic_thermostat", "generic_hygrostat", "powercalc"}
# a lamp or a player that is offline is often only switched off at the wall. With one of these on board it isn't just that
LOUD = {"lock", "alarm_control_panel", "camera", "climate", "cover", "valve", "vacuum", "lawn_mower", "water_heater", "siren"}
LAMPS = 5  # when all lamps of one hub are offline and there are this many, it is the hub and not the wall switches


@dataclass
class Entity:
    """An entity as Home Assistant has it now. changed: when its state last changed, in seconds."""

    id: str
    state: str
    changed: float
    kind: str | None = None  # its device class
    platform: str | None = None
    device: str | None = None
    area: str | None = None
    category: str | None = None
    hidden: bool = False  # hidden in Home Assistant, or by the label halcyon-hide on it, its device or its area

    @property
    def domain(self) -> str:
        return self.id.split(".", 1)[0]


@dataclass
class Device:
    """A device as Home Assistant's registry has it."""

    id: str
    entry: str | None = None  # its integration
    via: str | None = None  # the device it goes through
    area: str | None = None
    service: bool = False


@dataclass(eq=False)
class Thing:
    """One device, or an entity without one, with what it is for."""

    key: str
    device: Device | None
    main: list[Entity] = field(default_factory=list)
    area: str | None = None

    @property
    def safe(self) -> list[Entity]:
        return [e for e in self.main if e.domain == "binary_sensor" and e.kind in SAFE]

    @property
    def locks(self) -> list[Entity]:
        return [e for e in self.main if e.domain == "lock"]

    @property
    def matters(self) -> bool:
        """It warns of danger or locks a door: the phone alerts are about these."""
        return bool(self.safe or self.locks)

    @property
    def lamp(self) -> bool:
        return any(e.domain == "light" for e in self.main)

    @property
    def quiet(self) -> bool:
        domains = {e.domain for e in self.main}
        return bool(domains & {"light", "media_player"}) and not self.safe and not domains & LOUD

    @property
    def since(self) -> float | None:
        """Since when everything it is for is unavailable. None: it isn't."""
        return max(e.changed for e in self.main) if self.main and all(e.state == UNAVAILABLE for e in self.main) else None

    @property
    def back(self) -> bool:
        """Something of it works. Unknown says nothing yet: many devices are that for a moment after a restart."""
        return any(e.state not in (UNAVAILABLE, UNKNOWN) for e in self.main)


@dataclass
class Problem:
    """A device that is offline, or a whole hub or integration that is."""

    key: str  # as the Health card names it, so "I know about this" is about the same thing
    things: list[Thing]
    since: float
    hub: Device | None = None  # the hub they all go through, when that is what is gone

    @property
    def whole(self) -> bool:
        return self.key.startswith("hub:")

    @property
    def matter(self) -> list[Thing]:
        return [t for t in self.things if t.matters]


@dataclass
class Home:
    """Every device, and which belong together."""

    things: dict[str, Thing]
    devices: dict[str, Device]
    entries: dict[str, list[Thing]]
    hubs: dict[str, list[Thing]]
    up: float  # when Home Assistant started, or 0: what was so then has been for longer than it can tell

    def watch(self) -> set[str]:
        """The entities the alerts depend on: of what matters, and of what shares its hub or integration."""
        out: set[str] = set()
        for thing in self.things.values():
            if not thing.matters:
                continue
            out.update(e.id for e in thing.main)
            if thing.device:
                for mate in (*self.entries.get(thing.device.entry, ()), *self.hubs.get(thing.device.via, ())):
                    out.update(e.id for e in mate.main)
        return out


def read_home(entities: Iterable[Entity], devices: dict[str, Device]) -> Home:
    """Sort the entities into devices, and leave out what isn't a device or only follows one."""
    entities = list(entities)
    things: dict[str, Thing] = {}
    for e in entities:
        device = devices.get(e.device) if e.device else None
        if (device and device.service) or e.platform == "mobile_app" or e.platform in HELPERS:
            continue
        if not device and not (e.domain == "binary_sensor" and e.kind in SAFE) and e.domain not in ("lock", "alarm_control_panel"):
            continue
        if e.hidden or e.category or e.domain in ("device_tracker", "update") or (e.kind == "battery" and e.domain in ("sensor", "binary_sensor")):
            continue
        key = device.id if device else e.id
        thing = things.setdefault(key, Thing(key, device))
        thing.main.append(e)
        thing.area = thing.area or (device.area if device else None) or e.area
    entries: dict[str, list[Thing]] = {}
    hubs: dict[str, list[Thing]] = {}
    for thing in things.values():
        if thing.device and thing.device.entry:
            entries.setdefault(thing.device.entry, []).append(thing)
        if thing.device and thing.device.via:
            hubs.setdefault(thing.device.via, []).append(thing)
    # the earliest change, when at least ten things changed within three minutes of it
    first = heapq.nsmallest(10, (e.changed for e in entities))
    up = first[0] + 180 if first else 0
    return Home(things, devices, entries, hubs, up if len(first) == 10 and first[9] <= up else 0)


def offline(home: Home, now: float, wait: float, safe_wait: float) -> tuple[list[Problem], list[float]]:
    """What is offline and matters, and when to look again. wait, safe_wait: seconds, the second for sensors that warn of danger."""
    down = {key: (thing, since) for key, thing in home.things.items() if (since := thing.since) is not None}
    done: set[str] = set()
    found: list[Problem] = []
    later: list[float] = []

    def group(key: str, things: list[Thing], hub: Device | None) -> None:
        """All devices of one integration, or behind one hub, are one problem, once most of them have been gone long enough."""
        if len(things) < 2 or any(t.key not in down or t.key in done for t in things):
            return
        if all(t.quiet for t in things) and not (len(things) >= LAMPS and all(t.lamp for t in things)):
            return
        since = sorted(down[t.key][1] for t in things)[len(things) >> 1]
        due = since + (safe_wait if any(t.safe for t in things) else wait)
        if now < due:
            later.append(due)
            return
        done.update(t.key for t in things)
        if hub:
            done.add(hub.id)
        found.append(Problem(f"hub:{key}", things, since, hub))

    for key, things in home.entries.items():
        group(key, things, None)
    for key, things in home.hubs.items():
        group(key, things, home.devices.get(key))
    for key, (thing, since) in down.items():
        if key in done or not thing.matters:
            continue
        due = since + (safe_wait if thing.safe else wait)
        if now < due:
            later.append(due)
        else:
            found.append(Problem(f"offline:{key}", [thing], since))
    return [p for p in found if p.matter], later


def is_known(problem: Problem, at: float | None, up: float) -> bool:
    """Someone pressed "I know about this" at that time, and it hasn't come back and gone again since."""
    return at is not None and not (problem.since > at and problem.since > up)
