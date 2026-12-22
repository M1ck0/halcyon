"""Theme files: reads one that someone hands over, checks every name and value in it, and writes one.

Plain Python with no Home Assistant imports (only PyYAML, which Home Assistant has), so tests/test_theme_file.py can run it on
its own. A file from outside is never trusted. It is read as plain text values, so no tag can make anything else; its size, its
themes and its settings are counted; and a value may only hold what a colour, a size, a font or a shadow needs. A theme's
values end up as CSS on every page of whoever picks it, so nothing that starts another rule, loads something from another
address or closes a quote it didn't open gets through.
"""
from __future__ import annotations

import re
from typing import Any
import unicodedata

import yaml

from .themes import EXTENDS, extend

MAX_FILE = 512 * 1024  # characters; one complete Halcyon theme is about 10 KB
MAX_THEMES = 50  # in one file
MAX_KEYS = 1000  # settings in one mode of a theme
MAX_VALUE = 2000
MAX_NAME = 60
AUTHOR = "halcyon-author"  # who made it, shown under its name in the theme menu; any other program sees an unused setting
MODES = ("light", "dark")
RESERVED = {"default", "none", "backend-selected"}  # names Home Assistant gives a meaning of its own

_KEY = re.compile(r"[A-Za-z0-9_-]{1,100}")
_URL = re.compile(r"url\(\s*(['\"]?)/(?:local|static|halcyon_static|hacsfiles)/[\w./ ?=&%-]*\1\s*\)", re.I)
# { } ; end or start a rule, a colon is in every address with a scheme, @ and \ and < > have no use in a value
_BAD = re.compile(r"[{};:@\\<>!`]|//|/\*|\*/")


class ThemeError(ValueError):
    """A theme that can't be used. code picks the sentence the editor shows, detail is what it is about."""

    def __init__(self, code: str, detail: str = "") -> None:
        super().__init__(f"{code}: {detail}" if detail else code)
        self.code = code
        self.detail = detail


def check_name(name: Any) -> str:
    """The name as it will be kept: letters of any language, digits, spaces and a few marks."""
    text = " ".join(unicodedata.normalize("NFC", name).split()) if isinstance(name, str) else ""
    if not text:
        raise ThemeError("name_empty")
    if len(text) > MAX_NAME:
        raise ThemeError("name_long", str(MAX_NAME))
    if text.casefold() in RESERVED or not text[0].isalnum() or not all(_letter(c) or c in " _-.()+&'" for c in text):
        raise ThemeError("name_bad", text)
    return text


def _letter(char: str) -> bool:
    return char.isalnum() or unicodedata.category(char)[0] == "M"  # M: the vowel signs of Hindi and other scripts


def check_author(author: Any) -> str:
    """The maker's name: text to show, never more."""
    text = " ".join(unicodedata.normalize("NFC", author).split()) if isinstance(author, str) else ""
    if len(text) > MAX_NAME or not all(_letter(c) or c in " _-.()+&@" for c in text):
        raise ThemeError("author_bad", AUTHOR)
    return text


def check_value(key: str, value: Any) -> str:
    """The value as text, or a ThemeError that names the setting."""
    if key == AUTHOR:
        return check_author(value)
    if isinstance(value, bool) or not isinstance(value, (str, int, float)):
        raise ThemeError("value_bad", key)
    text = " ".join(str(value).split())  # a folded YAML value may hold line ends
    if not text or len(text) > MAX_VALUE or not text.isprintable():
        raise ThemeError("value_bad", key)
    rest = _URL.sub("none", text)  # a picture from this Home Assistant is fine, any other address is not
    if _BAD.search(rest) or ".." in text or re.search(r"url\s*\(", rest, re.I) or not _closed(text):
        raise ThemeError("value_bad", key)
    return text


def _closed(text: str) -> bool:
    """Every quote and bracket that opens also closes, so the value can't swallow what comes after it."""
    depth, quote = 0, ""
    for char in text:
        if quote:
            quote = "" if char == quote else quote
        elif char in "'\"":
            quote = char
        elif char == "(":
            depth += 1
        elif char == ")":
            depth -= 1
            if depth < 0:
                return False
    return not quote and depth == 0


def check_theme(theme: Any, left_out: list[str] | None = None) -> dict[str, Any]:
    """The theme with only settings Home Assistant's themes can have: key: text, and modes with light, dark or both.

    With left_out (a file from someone else), a setting that can't be used is dropped and named there. Without it (a theme
    that is saved), the first one is an error.
    """
    if not isinstance(theme, dict):
        raise ThemeError("not_a_theme")

    def part(values: Any) -> dict[str, str]:
        if not isinstance(values, dict):
            raise ThemeError("not_a_theme")
        if len(values) > MAX_KEYS:
            raise ThemeError("too_many", str(MAX_KEYS))
        out: dict[str, str] = {}
        for key, value in values.items():
            try:
                # card-mod's own settings are style rules, not values
                if not isinstance(key, str) or not _KEY.fullmatch(key) or key.startswith("card-mod"):
                    raise ThemeError("key_bad", str(key)[:80])
                text = check_value(key, value)
                if text:
                    out[key] = text
            except ThemeError as err:
                if left_out is None:
                    raise
                if err.detail not in left_out:
                    left_out.append(err.detail)
        return out

    out: dict[str, Any] = part({k: v for k, v in theme.items() if k != "modes"})
    if theme.get("modes") is not None:
        modes = theme["modes"]
        if not isinstance(modes, dict) or not modes or set(modes) - set(MODES):
            raise ThemeError("modes_bad")
        out["modes"] = {mode: part(modes[mode] or {}) for mode in MODES if mode in modes}
    if not any(out.get("modes", {}).values()) and not {k for k in out if k not in ("modes", AUTHOR, EXTENDS)}:
        raise ThemeError("empty")
    return out


class _Loader(yaml.SafeLoader):
    """Reads every value as the text it is, so on stays on and 1.10 stays 1.10. Tags such as !include are errors."""

    yaml_implicit_resolvers = {"<": [("tag:yaml.org,2002:merge", re.compile(r"^(?:<<)$"))]}

    def flatten_mapping(self, node: yaml.MappingNode) -> None:
        """Fill in <<: *base. Each setting is kept once, so a file that merges itself again and again can't grow."""
        merges = [v for k, v in node.value if k.tag == "tag:yaml.org,2002:merge"]
        if sum(len(v.value) if isinstance(v, yaml.SequenceNode) else 1 for v in merges) > 20:
            raise ThemeError("too_many", str(MAX_KEYS))
        super().flatten_mapping(node)
        if len(node.value) > MAX_KEYS:
            node.value = list({(k.tag, k.value) if isinstance(k, yaml.ScalarNode) else id(k): (k, v) for k, v in node.value}.values())
            if len(node.value) > 2 * MAX_KEYS:
                raise ThemeError("too_many", str(MAX_KEYS))


def read_file(text: str, filename: str = "", themes: dict[str, Any] | None = None) -> dict[str, list[dict[str, Any]]]:
    """The themes in a file: {"themes": [{name, theme, left_out}], "problems": [{name, code, detail}]}.

    It takes what Home Assistant takes: names with their settings, the same under frontend: and themes:, or one theme's
    settings alone, which is then named after the file. themes are the ones already here, for halcyon-extends.
    """
    if len(text) > MAX_FILE:
        raise ThemeError("too_big", str(MAX_FILE // 1024))
    try:
        found = yaml.load(text.lstrip("\ufeff"), Loader=_Loader)  # noqa: S506  a SafeLoader with fewer types
    except yaml.constructor.ConstructorError as err:
        raise ThemeError("tag" if "tag" in str(err.problem) else "not_yaml", _where(err)) from None
    except yaml.YAMLError as err:
        raise ThemeError("not_yaml", _where(err)) from None
    except (ValueError, TypeError, AttributeError, RecursionError) as err:
        if isinstance(err, ThemeError):
            raise
        raise ThemeError("not_yaml") from None
    if not isinstance(found, dict) or not found:
        raise ThemeError("no_themes")
    for key in ("frontend", "themes"):
        if set(found) == {key} and isinstance(found[key], dict):
            found = found[key]
    if "themes" in found and isinstance(found["themes"], dict) and not isinstance(found.get("modes"), dict):
        found = found["themes"]  # frontend: with other settings beside themes:
    if not any(isinstance(v, dict) for k, v in found.items() if k != "modes"):
        found = {re.sub(r"[_\s]+", " ", re.sub(r"\.ya?ml$", "", filename, flags=re.I)).strip() or "Imported theme": found}
    if len(found) > MAX_THEMES:
        raise ThemeError("many_themes", str(MAX_THEMES))

    out: list[dict[str, Any]] = []
    problems: list[dict[str, str]] = []
    checked: dict[str, tuple[dict[str, Any], list[str]]] = {}
    for given, theme in found.items():
        try:
            left_out: list[str] = []
            name = check_name(given)
            checked[name] = check_theme(theme, left_out), left_out
        except ThemeError as err:
            problems.append({"name": str(given)[:MAX_NAME], "code": err.code, "detail": err.detail})
    pool = {**(themes or {}), **{name: theme for name, (theme, _) in checked.items()}}
    for name, (theme, left_out) in checked.items():
        if EXTENDS in theme:
            theme = extend(pool, name)
            if theme is None:
                problems.append({"name": name, "code": "no_base", "detail": str(checked[name][0][EXTENDS])})
                continue
            theme = check_theme({k: v for k, v in theme.items() if k != EXTENDS}, left_out)
        out.append({"name": name, "theme": theme, "left_out": left_out})
    if not out and not problems:
        raise ThemeError("no_themes")
    return {"themes": out, "problems": problems}


def _where(err: yaml.YAMLError) -> str:
    mark = getattr(err, "problem_mark", None)
    return str(mark.line + 1) if mark else ""


def write_file(name: str, theme: dict[str, Any]) -> str:
    """The theme as a file for Home Assistant's themes folder. Every value is in it, so it works without Halcyon too."""
    head = ("# A Home Assistant theme. Import it in Halcyon's theme editor (/halcyon-themes), or put this file in your themes folder.\n"
            "# Made with Halcyon: https://github.com/M1ck0/halcyon\n")
    return head + yaml.safe_dump({name: theme}, sort_keys=False, allow_unicode=True, default_flow_style=False, width=100000)
