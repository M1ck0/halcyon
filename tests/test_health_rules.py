"""Tests for what counts as offline in the phone alerts (custom_components/halcyon/health_rules.py).

Run from the repository root: python3 tests/test_health_rules.py. The Health card has the same rules in halcyon-cards.js, and
tests/browser/taps.js tests it with the same homes, so the card and the phone can't say different things.
"""
import importlib.util
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).parent.parent
spec = importlib.util.spec_from_file_location("health_rules", ROOT / "custom_components/halcyon/health_rules.py")
rules = importlib.util.module_from_spec(spec)
sys.modules["health_rules"] = rules
spec.loader.exec_module(rules)
CASES = json.loads((ROOT / "tests/browser/health_cases.json").read_text(encoding="utf-8"))["cases"]
CARDS = (ROOT / "custom_components/halcyon/frontend/halcyon-cards.js").read_text(encoding="utf-8")
NOW = 1_800_000_000


def home(case):
    """A home from the shared cases, as alerts.py makes it from Home Assistant's registries."""
    def hides(labels):
        return any(x.replace("-", "_") == "halcyon_hide" for x in labels or ())

    shy = {a for a, x in case.get("areas", {}).items() if hides(x.get("labels"))}
    devices, entities = {}, []

    def add(ident, value, since, device=None, reg=None):
        state, attributes, more = [*value, {}, {}][:3] if len(value) < 3 else value
        area = more.get("area_id") or (reg or {}).get("area_id")
        entities.append(rules.Entity(ident, state, NOW - more.get("since", since) * 60, attributes.get("device_class"), more.get("platform", "demo"), device, area,
                                     more.get("entity_category"), bool(more.get("hidden")) or hides(more.get("labels")) or hides((reg or {}).get("labels")) or area in shy))

    for i in range(case.get("fill", 0)):
        devices[f"fill{i}"] = rules.Device(f"fill{i}")
        add(f"sensor.fill{i}", ["1"], case["fill_since"], f"fill{i}")
    for key, d in case.get("devices", {}).items():
        devices[key] = rules.Device(key, d.get("config_entry_id") or d.get("primary_config_entry") or next(iter(d.get("config_entries", [])), None), d.get("via_device_id"), d.get("area_id"), d.get("entry_type") == "service")
        for ident, value in d["is"].items():
            add(ident, value, d.get("since", 30), key, d)
    for ident, value in case.get("loose", {}).items():
        add(ident, value, 30)
    return rules.read_home(entities, devices)


class SameAsTheCard(unittest.TestCase):
    def test_shared_homes(self):
        for case in CASES:
            with self.subTest(case["name"]):
                at, wait = home(case), case.get("wait", 15)
                found, _later = rules.offline(at, NOW, wait * 60, min(wait, 5) * 60)
                known = {k: NOW - minutes * 60 for k, minutes in case.get("known", {}).items()}
                self.assertEqual({p.key: rules.is_known(p, known.get(p.key), at.up) for p in found}, case["expect"])

    def test_same_lists(self):
        def words(name):
            return set(re.findall(r'"(\w+)"', re.search(rf"const {name} = (.*?);\n", CARDS).group(1)))

        self.assertEqual(words("HELPERS"), rules.HELPERS)
        self.assertEqual(words("LOUD"), rules.LOUD)
        self.assertEqual(set(re.findall(r"(\w+): \[\(\)", re.search(r"const NOW_SAFE = (.*)\n", CARDS).group(1))), rules.SAFE)
        self.assertIn(f"const LAMPS = {rules.LAMPS};", CARDS)


class WhenToLook(unittest.TestCase):
    def test_looks_again_when_the_next_one_is_due(self):
        case = {"devices": {"a": {"since": 4, "is": {"lock.a": ["unavailable"]}}, "b": {"since": 40, "is": {"lock.b": ["unavailable"]}}, "c": {"is": {"lock.c": ["locked"]}}, "d": {"since": 1, "is": {"switch.d": ["unavailable"]}}}}
        found, later = rules.offline(home(case), NOW, 900, 900)
        self.assertEqual(([p.key for p in found], later), (["offline:b"], [NOW + 11 * 60]))

    def test_follows_only_what_it_depends_on(self):
        case = {"devices": {"a": {"config_entries": ["e"], "is": {"lock.a": ["locked"], "sensor.a_battery": ["9", {"device_class": "battery"}]}}, "b": {"config_entries": ["e"], "is": {"light.b": ["on"]}},
                            "c": {"config_entries": ["other"], "is": {"switch.c": ["on"]}}, "d": {"is": {"sensor.d": ["1"]}}}}
        self.assertEqual(home(case).watch(), {"lock.a", "light.b"})
        self.assertEqual(home({"devices": {"c": case["devices"]["c"]}}).watch(), set())

    def test_back_means_something_works(self):
        for states, back in ((["unavailable", "unknown"], False), (["unavailable", "off"], True)):
            self.assertEqual(home({"devices": {"a": {"is": {f"lock.a{i}": [s] for i, s in enumerate(states)}}}}).things["a"].back, back)


if __name__ == "__main__":
    unittest.main()
