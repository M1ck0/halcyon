"""Tests for short themes (halcyon-extends). No Home Assistant needed.

Run from the repository root: python3 tests/test_themes.py
"""
import importlib.util
import logging
import unittest
from pathlib import Path

_spec = importlib.util.spec_from_file_location(
    "halcyon_themes", Path(__file__).resolve().parent.parent / "custom_components" / "halcyon" / "themes.py"
)
themes = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(themes)
extend, rgb, EXTENDS = themes.extend, themes.rgb, themes.EXTENDS


def base():
    """A small stand-in for a Halcyon theme: tokens, and Home Assistant values copied from them."""
    return {
        "halcyon-round": "1",
        "ha-card-border-radius": "calc(22px * 1)",
        "modes": {
            "light": {
                "halcyon-accent": "#5157e8",
                "halcyon-bg": "#ffffff",
                "primary-color": "#5157e8",
                "state-active-color": "rgba(81, 87, 232, 0.2)",
                "accent-border": "1px solid #5157E8",
            },
            "dark": {
                "halcyon-accent": "#8f9bff",
                "halcyon-bg": "#0b0e1a",
                "primary-color": "#8f9bff",
                "state-active-color": "rgba(143, 155, 255, 0.2)",
            },
        },
    }


class ShortThemes(unittest.TestCase):
    def test_rgb(self):
        self.assertEqual(rgb("#8e9dff"), "142, 157, 255")
        self.assertIsNone(rgb("1"))
        self.assertIsNone(rgb("var(--x)"))

    def test_one_accent_reaches_both_modes_and_its_copies(self):
        t = {"Halcyon Modern": base(), "Mine": {EXTENDS: "Modern", "halcyon-accent": "#ff7a59"}}
        full = extend(t, "Mine")
        for mode in ("light", "dark"):
            m = full["modes"][mode]
            self.assertEqual(m["halcyon-accent"], "#ff7a59")
            self.assertEqual(m["primary-color"], "#ff7a59")
            self.assertEqual(m["state-active-color"], "rgba(255, 122, 89, 0.2)")
        self.assertEqual(full["modes"]["light"]["accent-border"], "1px solid #ff7a59")  # case-insensitive
        self.assertEqual(full["modes"]["light"]["halcyon-bg"], "#ffffff")  # untouched values come from the base
        self.assertNotIn(EXTENDS, full)

    def test_own_modes_win_over_top_level(self):
        t = {"Halcyon Modern": base(),
             "Mine": {EXTENDS: "Halcyon Modern", "halcyon-accent": "#ff7a59", "modes": {"light": {"halcyon-accent": "#00aa55"}}}}
        full = extend(t, "Mine")
        self.assertEqual(full["modes"]["light"]["halcyon-accent"], "#00aa55")
        self.assertEqual(full["modes"]["light"]["primary-color"], "#00aa55")
        self.assertEqual(full["modes"]["dark"]["halcyon-accent"], "#ff7a59")

    def test_a_value_the_child_sets_itself_is_kept(self):
        t = {"Halcyon Modern": base(),
             "Mine": {EXTENDS: "Modern", "halcyon-accent": "#ff7a59", "primary-color": "#123456"}}
        full = extend(t, "Mine")
        self.assertEqual(full["modes"]["light"]["primary-color"], "#123456")

    def test_a_chain_of_two(self):
        t = {"Halcyon Modern": base(),
             "Halcyon Warm": {EXTENDS: "Modern", "halcyon-accent": "#ff7a59"},
             "Mine": {EXTENDS: "Warm", "halcyon-round": "0.4"}}
        full = extend(t, "Mine")
        self.assertEqual(full["modes"]["light"]["primary-color"], "#ff7a59")
        self.assertEqual(full["halcyon-round"], "0.4")

    def test_a_changed_number_does_not_rewrite_other_values(self):
        t = {"Halcyon Modern": base(), "Mine": {EXTENDS: "Modern", "halcyon-round": "0.4"}}
        full = extend(t, "Mine")
        self.assertEqual(full["ha-card-border-radius"], "calc(22px * 1)")
        self.assertEqual(full["modes"]["light"]["state-active-color"], "rgba(81, 87, 232, 0.2)")

    def test_a_missing_base_or_a_loop_leaves_the_theme_alone(self):
        logging.disable(logging.WARNING)
        try:
            self.assertIsNone(extend({"Mine": {EXTENDS: "Nowhere"}}, "Mine"))
            self.assertIsNone(extend({"Mine": {EXTENDS: "Mine"}}, "Mine"))
            loop = {"A": {EXTENDS: "B", "x": "1"}, "B": {EXTENDS: "A", "y": "2"}}
            full = extend(loop, "A")
            self.assertTrue(full is None or "x" in full)  # never recurses forever
        finally:
            logging.disable(logging.NOTSET)

    def test_a_base_without_modes(self):
        t = {"Flat": {"halcyon-accent": "#5157e8", "primary-color": "#5157e8"}, "Mine": {EXTENDS: "Flat", "halcyon-accent": "#ff7a59"}}
        full = extend(t, "Mine")
        self.assertEqual(full["primary-color"], "#ff7a59")
        self.assertNotIn("modes", full)


if __name__ == "__main__":
    unittest.main(verbosity=2)
