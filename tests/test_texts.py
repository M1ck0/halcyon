"""Tests for your own texts (custom_components/halcyon/texts.py). Run from the repository root: python3 tests/test_texts.py"""
import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

HALCYON = Path(__file__).parent.parent / "custom_components/halcyon"


def load(name):
    spec = importlib.util.spec_from_file_location(name, HALCYON / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module  # dataclasses look their module up by its name
    spec.loader.exec_module(module)
    return module


texts = load("texts")


class OwnTexts(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name) / "translations"
        self.folder.mkdir()

    def put(self, name, content):
        (self.folder / name).write_text(content if isinstance(content, str) else json.dumps(content), encoding="utf-8")

    def read(self, language):
        return texts.read_texts(self.folder, language)

    def test_no_folder_and_no_file(self):
        empty = {"texts": {}, "problems": []}
        self.assertEqual(self.read("de"), empty)
        self.assertEqual(texts.read_texts(self.folder / "nope", "de"), empty)

    def test_a_region_goes_on_top_of_its_language(self):
        self.put("de.json", {"on": "An", "off": "Aus"})
        self.put("de-CH.json", {"off": "Ab"})
        self.assertEqual(self.read("de-CH")["texts"], {"on": "An", "off": "Ab"})
        self.assertEqual(self.read("de")["texts"], {"on": "An", "off": "Aus"})

    def test_a_broken_file_is_named_and_left_out(self):
        self.put("de.json", '{ "on": "An", }')
        self.put("de-CH.json", {"off": "Ab"})
        got = self.read("de-CH")
        self.assertEqual(got["texts"], {"off": "Ab"})
        self.assertEqual(len(got["problems"]), 1)
        self.assertIn("de.json", got["problems"][0])

    def test_only_texts_count(self):
        self.put("de.json", {"on": "An", "off": 3})
        got = self.read("de")
        self.assertEqual(got["texts"], {"on": "An"})
        self.assertIn("off", got["problems"][0])
        self.put("de.json", ["on"])
        self.assertEqual(len(self.read("de")["problems"]), 1)

    def test_a_byte_order_mark_is_fine(self):
        self.put("de.json", "\ufeff" + json.dumps({"on": "Än"}))
        self.assertEqual(self.read("de"), {"texts": {"on": "Än"}, "problems": []})

    def test_a_language_cannot_leave_the_folder(self):
        (self.folder.parent / "secret.json").write_text('{"on": "x"}')
        for language in ("../secret", "..", "/etc/x", "de/../../secret", "", "de\n"):
            self.assertEqual(self.read(language), {"texts": {}, "problems": []}, language)


class WordsWithNoPageOpen(unittest.TestCase):
    """Phone alerts and the setup wizard's notice: someone's own text, or the English one."""

    def test_english_unless_the_file_has_the_text(self):
        self.assertEqual(texts.say({}, "alerts.offline", name="Smoke detector"), "Smoke detector is offline")
        self.assertEqual(texts.say(None, "alerts.works_again"), "It works again.")
        self.assertEqual(texts.say({"alerts.offline": "{name} est hors ligne"}, "alerts.offline", name="Détecteur"), "Détecteur est hors ligne")

    def test_a_name_can_move_or_be_left_out(self):
        self.assertEqual(texts.say({"alerts.in": "{area}: {kind}"}, "alerts.in", kind="Lock", area="Hall"), "Hall: Lock")
        self.assertEqual(texts.say({"alerts.hub": "Since {since}"}, "alerts.hub", n=3, since="12:00", names="A and B"), "Since 12:00")

    def test_a_text_that_is_empty_or_not_a_text_is_english(self):
        for wrong in ("", "  ", 3, None, ["x"]):
            self.assertEqual(texts.say({"alerts.a_hub": wrong}, "alerts.a_hub"), "A hub", repr(wrong))

    def test_a_name_with_no_value_stays_and_a_value_is_not_read_again(self):
        self.assertEqual(texts.say({"alerts.a_hub": "{nope} hub"}, "alerts.a_hub"), "{nope} hub")
        self.assertEqual(texts.say({}, "alerts.offline", name="{name} {since}"), "{name} {since} is offline")

    def test_a_key_without_a_text_never_stops_a_message(self):
        self.assertEqual(texts.say({}, "alerts.kind.new"), "alerts.kind.new")

    def test_every_kind_of_device_an_alert_is_about_has_a_name(self):
        for kind in load("health_rules").SAFE | {"lock"}:
            self.assertIn(f"alerts.kind.{kind}", texts.EN)

    def test_every_text_can_be_filled_in(self):
        for key, text in texts.EN.items():
            self.assertNotIn("{", texts.say({}, key, name="a", n=2, since="b", names="c", what="d", kind="e", area="f", time="g"), key)


if __name__ == "__main__":
    unittest.main(verbosity=2)
