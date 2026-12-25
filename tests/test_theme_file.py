"""Tests for the theme editor's files: what is read, what is refused, and that an exported theme comes back the same.
No Home Assistant needed (needs PyYAML).

Run from the repository root: python3 tests/test_theme_file.py
"""
import importlib.util
import logging
from pathlib import Path
import sys
import time
import types
import unittest

import yaml

HERE = Path(__file__).resolve().parent.parent / "custom_components" / "halcyon"
package = types.ModuleType("halcyon")  # without __init__.py, which needs Home Assistant
package.__path__ = [str(HERE)]
sys.modules["halcyon"] = package
for name in ("themes", "theme_file"):
    spec = importlib.util.spec_from_file_location(f"halcyon.{name}", HERE / f"{name}.py")
    module = sys.modules[f"halcyon.{name}"] = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
T = sys.modules["halcyon.theme_file"]
BUILTIN = yaml.safe_load((HERE / "themes" / "halcyon.yaml").read_text(encoding="utf-8"))


def one(text, filename="", themes=None):
    got = T.read_file(text, filename, themes)
    assert len(got["themes"]) == 1, got
    return got["themes"][0]


class Files(unittest.TestCase):
    def refused(self, code, call, *args):
        with self.assertRaises(T.ThemeError) as caught:
            call(*args)
        self.assertEqual(caught.exception.code, code)
        return caught.exception.detail

    def test_every_builtin_theme_comes_back_the_same(self):
        for name, theme in BUILTIN.items():
            mine = T.check_theme({**theme, "halcyon-author": "Ana Kovač"})
            text = T.write_file("My " + name, mine)
            got = one(text)
            self.assertEqual((got["name"], got["theme"], got["left_out"]), ("My " + name, mine, []))
            # Home Assistant's own loader reads the same, all as text
            self.assertEqual(yaml.safe_load(text), {"My " + name: mine})
            # and a second time round nothing changes either
            self.assertEqual(T.write_file("My " + name, got["theme"]), text)

    def test_the_shapes_home_assistant_takes(self):
        self.assertEqual(one("Sun:\n  primary-color: red\n")["name"], "Sun")
        self.assertEqual(one("frontend:\n  themes:\n    Sun:\n      primary-color: red\n")["name"], "Sun")
        self.assertEqual(one("frontend:\n  extra_module_url: [x]\n  themes:\n    Sun:\n      primary-color: red\n")["name"], "Sun")
        self.assertEqual(one("themes:\n  Sun:\n    primary-color: red\n")["name"], "Sun")
        got = one("primary-color: red\nmodes:\n  dark:\n    primary-color: blue\n", "deep_blue.yaml")
        self.assertEqual((got["name"], got["theme"]), ("deep blue", {"primary-color": "red", "modes": {"dark": {"primary-color": "blue"}}}))

    def test_values_stay_as_written(self):
        got = one("A:\n  halcyon-gradients: on\n  halcyon-round: 1.10\n  halcyon-pad: 1\n  x: 0x10\n  y: 2020-01-01\n")["theme"]
        self.assertEqual(got, {"halcyon-gradients": "on", "halcyon-round": "1.10", "halcyon-pad": "1", "x": "0x10", "y": "2020-01-01"})

    def test_shared_parts(self):
        got = T.read_file("A: &a\n  x: red\n  y: blue\nB:\n  <<: *a\n  y: green\n")["themes"]
        self.assertEqual(got[1]["theme"], {"x": "red", "y": "green"})

    def test_a_short_theme_is_filled_in(self):
        got = one('Halcyon Sun:\n  halcyon-extends: Modern\n  halcyon-accent: "#ff7a59"\n', themes=BUILTIN)["theme"]
        self.assertEqual(got["modes"]["dark"]["primary-color"], "#ff7a59")
        self.assertNotIn("halcyon-extends", got)
        logging.disable(logging.WARNING)
        try:
            self.assertEqual(T.read_file("A:\n  halcyon-extends: Nope\n  x: red\n")["problems"], [{"name": "A", "code": "no_base", "detail": "Nope"}])
        finally:
            logging.disable(logging.NOTSET)

    def test_values_that_are_left_out_of_a_file_and_refused_in_a_save(self):
        for bad in ("red; } body { display: none", "url(https://example.com/x.png)", "url(//example.com/x.png)", 'image-set("https://example.com/a" 1x)', "url(data:image/svg+xml,x)",
                    "url(javascript:alert(1))", "url(/api/states)", "url(/local/../../api/x)", "</style><script>alert(1)</script>", 'a "b', "calc(1px", "1px)", "red /* x", "\\75rl(x)", "u\\rl(x)",
                    "@import x", "red !important", "x" * 2001, "a\u0000b", "a\u202eb", "", True, None, ["red"], {"a": "b"}):
            theme = {"good": "red", "bad": bad}
            left = []
            self.assertEqual(T.check_theme(theme, left), {"good": "red"}, repr(bad))
            self.assertEqual(left, ["bad"])
            self.assertEqual(self.refused("value_bad", T.check_theme, theme), "bad")
        for key in ("a b", "a:b", "x}", "../x", "ključ", "", "card-mod-card-yaml", "a" * 101):
            self.refused("key_bad", T.check_theme, {"good": "red", key: "red"})

    def test_values_that_are_fine(self):
        for good in ("#fff", "rgba(1, 2, 3, 0.5)", "var(--halcyon-font)", 'url("/local/sky.jpg?v=2") center / cover', "url(/local/a.png)", "0 1px 2px rgb(0 0 0 / .1), inset 0 0 0 1px #000",
                     "'Segoe UI', \"Inter\", sans-serif", "calc(22px * var(--halcyon-round, 1))", "color-mix(in srgb, red 10%, transparent)"):
            self.assertEqual(T.check_theme({"x": good}), {"x": good})
        self.assertEqual(T.check_theme({"x": "a\n  b", "n": 3, "f": 0.5}), {"x": "a b", "n": "3", "f": "0.5"})

    def test_names(self):
        for good in ("Halcyon Sunset", "Zalazak sunca č", "夜", "हिन्दी", "Sam's (2)"):
            self.assertEqual(T.check_name(good), good)
        self.assertEqual(T.check_name("  a   b "), "a b")
        for bad in ("default", "None", "<b>x</b>", "a/b", "../x", ".x", 'a"b', "a=b", "a,b", "a:b", "a\u202eb"):
            self.refused("name_bad", T.check_name, bad)
        self.refused("name_empty", T.check_name, "  ")
        self.refused("name_empty", T.check_name, 5)
        self.refused("name_long", T.check_name, "a" * 61)

    def test_what_the_editor_writes_comes_back_the_same(self):
        # its own ways to write a background, a glow, round ends and the colours of tiles and charts (halcyon-theme-model.js)
        sent = {"halcyon-surface": "#ffffff", "halcyon-pill": "12px", "halcyon-circle": "30%", "halcyon-tile-temp": "#8a1f2b", "halcyon-chart-teal": "#118877", "halcyon-heat": "#dd5511",
                "halcyon-display-spacing": "-0.03em", "halcyon-on-shadow": "0 4px 18px color-mix(in srgb, var(--halcyon-on, var(--halcyon-accent)) 45%, transparent)",
                "modes": {"light": {"halcyon-scrim": "rgba(18, 22, 34, 0.55)", "lovelace-background": 'url("/local/a b/beach.jpg?v=2") center / cover no-repeat, #edf0f5'},
                          "dark": {"lovelace-background": "radial-gradient(1400px 700px at 50% -20%, rgba(142, 157, 255, 0.28) 0%, transparent 65%), #07080c"}}}
        self.assertEqual(T.check_theme(sent), sent)
        got = one(T.write_file("Mine", sent))
        self.assertEqual((got["theme"], got["left_out"]), (sent, []))

    def test_the_author_is_only_text(self):
        self.assertEqual(T.check_author(" Ana  @ana-k "), "Ana @ana-k")
        self.assertEqual(T.check_theme({"x": "red", "halcyon-author": ""}), {"x": "red"})
        for bad in ("<img src=x onerror=alert(1)>", "https://example.com", "a;b", "x" * 61, '"'):
            left = []
            T.check_theme({"x": "red", "halcyon-author": bad}, left)
            self.assertEqual(left, ["halcyon-author"])

    def test_files_that_make_no_sense(self):
        for text in ("a: [", "a: b: c", "\tx: 1", "a: &a [*b]", "[" * 30000, "a: !!int x"):
            self.refused("not_yaml", T.read_file, text)
        self.assertEqual(self.refused("not_yaml", T.read_file, "A:\n  x: red\n  y: [\n"), "4")
        for text in ("a: !include x.yaml", "a: !secret x", "a: !!python/object/apply:os.system [ls]", "!!python/name:os.system x"):
            self.refused("tag", T.read_file, text)
        for text in ("", "- a\n- b", "hello", "{}"):
            self.refused("no_themes", T.read_file, text)
        self.assertEqual(T.read_file("A:\n  modes:\n    noon:\n      x: red\n")["problems"][0]["code"], "modes_bad")
        self.assertEqual(T.read_file("A:\n  x: 'a;b'\n")["problems"][0]["code"], "empty")

    def test_files_that_are_too_big(self):
        self.refused("too_big", T.read_file, "a" * (T.MAX_FILE + 1))
        self.refused("many_themes", T.read_file, "".join(f"T{i}:\n  x: red\n" for i in range(51)))
        many = "".join(f"  k{i}: red\n" for i in range(1001))
        self.assertEqual(T.read_file("A:\n" + many)["problems"][0]["code"], "too_many")
        # a file that merges itself again and again stays small and quick
        text = "a0: &a0 {x: red}\n" + "".join(f"a{i}: &a{i} {{<<: [{', '.join([f'*a{i - 1}'] * 20)}], k{i}: red}}\n" for i in range(1, 40))
        began = time.monotonic()
        self.assertEqual(len(T.read_file(text)["themes"]), 40)
        self.assertLess(time.monotonic() - began, 5)
        self.refused("too_many", T.read_file, "a: &a {x: red}\nb: {<<: [" + ", ".join(["*a"] * 21) + "]}\n")

    def test_the_gallery_themes_import_whole(self):
        """The themes in docs/themes/gallery: each file reads as one theme, with nothing refused or left out, a light and
        a dark mode, every setting Halcyon Modern has, and a name none of the built-in themes has."""
        files = sorted((HERE.parent.parent / "docs" / "themes" / "gallery").glob("*.yaml"))
        self.assertEqual([f.name for f in files], ["halcyon-amber.yaml", "halcyon-apricot.yaml", "halcyon-blue.yaml", "halcyon-breeze.yaml", "halcyon-cloud.yaml", "halcyon-dune.yaml", "halcyon-lavender.yaml", "halcyon-meadow.yaml", "halcyon-peach.yaml", "halcyon-sage.yaml", "halcyon-teal.yaml", "halcyon-volt.yaml"])
        modern = BUILTIN["Halcyon Modern"]
        for f in files:
            got = T.read_file(f.read_text(encoding="utf-8"), f.name, BUILTIN)
            self.assertEqual(got["problems"], [], f.name)
            self.assertEqual(len(got["themes"]), 1, f.name)
            theme = got["themes"][0]
            self.assertEqual(theme["name"], "Halcyon " + f.stem.split("-")[1].capitalize())
            self.assertNotIn(theme["name"], BUILTIN)
            self.assertEqual(theme["left_out"], [], f.name)
            self.assertEqual(set(theme["theme"]["modes"]), {"light", "dark"}, f.name)
            self.assertEqual(set(modern) - set(theme["theme"]), set(), f.name)
            for mode in ("light", "dark"):
                self.assertEqual(set(modern["modes"][mode]) - set(theme["theme"]["modes"][mode]), set(), f"{f.name} {mode}")
            again = T.read_file(T.write_file(theme["name"], theme["theme"]), "", BUILTIN)["themes"][0]
            self.assertEqual(again["theme"], theme["theme"], f.name)

    def test_the_gallery_index_matches_the_files(self):
        """index.json is what the theme editor's Community themes tab lists: one entry for each file, the maker the file names,
        and colours the editor accepts. It's read without YAML, so the colours are checked against the file's own."""
        import json, re
        folder = HERE.parent.parent / "docs" / "themes" / "gallery"
        index = json.loads((folder / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(sorted(x["file"] for x in index), sorted(f.name for f in folder.glob("*.yaml")))
        colour = re.compile(r"^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$", re.I)
        for x in index:
            text = (folder / x["file"]).read_text(encoding="utf-8")
            self.assertEqual(re.search(r'halcyon-author: "([^"]+)"', text).group(1), x["by"], x["file"])
            self.assertEqual(x["community"], x["by"] != "Halcyon", x["file"])
            self.assertIn(f"Halcyon {x['file'].split('-')[1].split('.')[0].capitalize()}:", text, x["file"])
            for mode in ("light", "dark"):
                self.assertEqual(set(x["swatch"][mode]), {"bg", "surface", "on"}, x["file"])
                for v in x["swatch"][mode].values():
                    self.assertRegex(v, colour, x["file"])
            if x.get("picture"):
                self.assertTrue((folder / x["picture"]).exists(), x["file"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
