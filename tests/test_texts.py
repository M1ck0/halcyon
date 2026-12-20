"""Tests for your own texts (custom_components/halcyon/texts.py). Run from the repository root: python3 tests/test_texts.py"""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("texts", Path(__file__).parent.parent / "custom_components/halcyon/texts.py")
texts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(texts)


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


if __name__ == "__main__":
    unittest.main(verbosity=2)
