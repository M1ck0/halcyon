"""Makes the copies of the scripts and the style sheet that browsers get smaller, without a build step.

slim_js leaves out what only people read in a script: the comments and the spaces that separate nothing. slim_css does the
same with a style sheet, and slim_js with the CSS in a script's template strings. It knows those by what is in front of them:
a name that ends in css (Card.css = `...`, const DIAL_CSS = `...`) or the comment /* css */. Every other template string,
such as a card's HTML, stays as it is.
Nothing else changes: every line keeps its number, so a line in someone's error report is the same line in the file here.
gzip_copies and brotli_copies keep those copies next to the files, compressed, and Home Assistant sends them to browsers.
set_aside takes the brotli ones out of the way while Halcyon isn't running.
Plain Python, no Home Assistant imports, so tests/test_slim.py can check it.
"""
from __future__ import annotations

import gzip
import hashlib
import io
import logging
import re
import threading
import zlib
from pathlib import Path

_LOGGER = logging.getLogger(__name__)

SLIM = "2"  # goes into the mark on each copy: raise it when the rules below change, so old copies are made again

# The parts of a script that can hold a quote, a brace or two slashes that mean nothing to the code around them
_JS = re.compile(
    r"""(?P<line>//[^\n]*)|(?P<block>/\*.*?\*/)|(?P<text>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(?P<tick>`)|(?P<open>\{)|(?P<close>\})"""
    r"""|(?P<slash>/)|(?P<word>[\w$]+)|(?P<nl>\n[ \t]*)|(?P<space>[ \t\r]+)|(?P<other>[^\w$\s"'`{}/]+|.)""",
    re.S,
)
_REGEX = re.compile(r"/(?:[^/\\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*")
_TEMPLATE = re.compile(r"(?:[^`\\$]|\\.|\$(?!\{))*", re.S)
# after these words a slash starts a regular expression, after any other word it divides
_BEFORE_REGEX = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "await", "yield"}
# what is in front of a template string with CSS in it: css = `, X.css += A + B.css + `, X_CSS = (a, b) => ` or /* css */ `
_CSS_NAME = re.compile(r"(?:(?:css|CSS)\s*\+?=\s*(?:(?:\([^()]*\)|[\w$]+)\s*=>\s*)?(?:[\w$.]+\s*\+\s*)*|/\*\s*css\s*\*/\s*)$")
_HOLE = "\0"  # stands for a ${ } while the CSS around it is slimmed, as a string or a comment can go on after one


_NAME = re.compile(r"[\w$\\]")


def _apart(end: str, start: str) -> bool:
    """Whether two parts of a script need the space between them: without it they would read as something else."""
    if _NAME.match(end):
        return bool(_NAME.match(start)) or (start == "." and end.isdigit())
    return end + start in ("++", "--", "//", "/*", "<!", "->")


def slim_js(src: str) -> str:
    """The script without comments and the spaces nothing needs, or as it is when it can't be read for certain."""
    out: list[str] = []
    stack: list[str] = []  # what each open brace belongs to: "{" for code, "$" for a ${ } in a template string
    open_css: list[list[int] | None] = []  # for each template string being read: where its text is in out, or None if it isn't CSS
    pos, size, last = 0, len(src), ""  # last: the code just before, which tells a regular expression from a division
    end, gap = "\n", False  # the last character that went out, and whether a space or a comment came after it

    def put(text: str, ends: str = "") -> None:
        """Adds a part of the script, after a space if the two would run together."""
        nonlocal end, gap
        if gap and _apart(end, text[0]):
            out.append(" ")
        out.append(text)
        end, gap = ends or text[-1], False

    def template(at: int) -> int:
        """Copies a template string from here to its end, or to the next ${ in it."""
        nonlocal last
        stop = _TEMPLATE.match(src, at).end()
        if stop >= size:
            raise ValueError("a template string that doesn't end")
        if open_css[-1] is not None:
            open_css[-1].append(len(out))
        out.append(src[at:stop])
        if src[stop] == "`":
            put("`")
            last = "`"
            places = open_css.pop()
            if places:
                parts = slim_css(_HOLE.join(out[i] for i in places)).split(_HOLE)
                if len(parts) == len(places):  # not when a comment around a ${ } would take it along
                    for i, part in zip(places, parts):
                        out[i] = part
            return stop + 1
        put("${")
        stack.append("$")
        last = "{"
        return stop + 2

    try:
        while pos < size:
            m = _JS.match(src, pos)
            kind, text = m.lastgroup, m.group()
            pos = m.end()
            if kind == "nl":
                put("\n")
            elif kind == "line":
                pass
            elif kind == "block" and "\n" in text:
                put("\n" * text.count("\n"))
            elif kind in ("space", "block"):
                gap = end != "\n"
            elif kind == "tick":
                put("`")
                open_css.append([] if _CSS_NAME.search(src, max(0, m.start() - 300), m.start()) else None)
                pos = template(pos)
            elif kind == "close":
                put("}")
                last = "}"
                if stack.pop() == "$":
                    pos = template(pos)
            else:
                if kind == "slash" and (last in _BEFORE_REGEX or not re.match(r"[\w$)\]}`\"']", last[-1:] or "(")):
                    found = _REGEX.match(src, m.start())
                    if not found:
                        raise ValueError("a slash that is neither a division nor a regular expression")
                    pos = found.end()
                    put(found.group(), "g")  # a word after it would read as its flags
                    last = ")"  # like a value: a slash after it divides
                    continue
                if kind == "open":
                    stack.append("{")
                put(text)
                last = text
    except (ValueError, IndexError):
        return src
    slim = "".join(out)
    return slim if not stack and slim.count("\n") == src.count("\n") else src


# What stays as it is in CSS: the /*@ ... */ lines that say where a block goes, text in quotes, and addresses
_CSS_KEEP = r"""(?P<keep>/\*@.*?\*/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|url\([^)"']*\)"""
_CSS_COMMENTS = re.compile(_CSS_KEEP + r""")|(?P<drop>/\*.*?\*/)|[ \t]*(?P<nl>\n)[ \t]*""", re.S)
# then the spaces: around { } ; and a comma, after a colon and before !important. One in front of a colon stays (a :hover isn't
# a:hover), and so do those around + and - in calc(). An empty value (--a: ;) keeps its space
_CSS_SPACES = re.compile(_CSS_KEEP + r"""|:[ \t]+(?=[;}]))|[ \t]*;(?=\s*\})|[ \t]*(?P<sign>[{};,])[ \t]*|(?P<colon>:)[ \t]+|[ \t]+(?=!)|(?P<run>[ \t]{2,})""", re.S)


def slim_css(src: str) -> str:
    """The style sheet without comments and the spaces nothing needs. The /*@ ... */ lines that say where a block goes stay."""
    def comment(m: re.Match[str]) -> str:
        # one that is all there is between two values (1px/* a */2px) leaves a space
        glue = m["drop"] and re.match(r"[\w-]", src[max(0, m.start() - 1):m.start()]) and re.match(r"[\w-]", src[m.end():m.end() + 1])
        return m["keep"] or "\n" * m.group().count("\n") or (" " if glue else "")

    text = _CSS_COMMENTS.sub(comment, src)
    return _CSS_SPACES.sub(lambda m: m["keep"] or m["sign"] or m["colon"] or (" " if m["run"] else ""), text)


# One at a time: a copy is only ever put next to the file it was made from
_COPIES = threading.Lock()
# While Halcyon isn't running, its brotli copies are set aside under this ending, where no browser is sent them (set_aside)
KEPT = ".kept"
_aside = False


def _files(folder: Path) -> list[Path]:
    """The scripts and the style sheet in a folder, without hidden files such as the ._ copies macOS leaves next to files."""
    return [path for path in sorted([*folder.glob("*.js"), *folder.glob("*.css")]) if not path.name.startswith(".")]


def packed(text: str, css: bool = False, mark: str = "") -> bytes:
    """A script or a style sheet as browsers get it: slimmed and in gzip, with a mark in the gzip header."""
    data = io.BytesIO()
    with gzip.GzipFile(filename=mark, mode="wb", compresslevel=9, fileobj=data, mtime=0) as file:
        file.write((slim_css if css else slim_js)(text).encode("utf-8"))
    return data.getvalue()


def _mark(path: Path) -> str:
    """The mark in a gzip copy: the name field of its header."""
    with path.open("rb") as file:
        head = file.read(200)
    return head[10:].split(b"\0", 1)[0].decode("latin-1") if head[:2] == b"\x1f\x8b" and len(head) > 10 and head[3] & 8 else ""


def gzip_copies(folder: Path) -> dict[str, str]:
    """Keep a small gzip copy next to each script and the style sheet, and return a short hash of each file by name.

    Home Assistant sends the copy to browsers that accept gzip. It is made from the file without its comments and the
    spaces nothing needs, so the cards file is about a quarter of its size on its way to the browser.
    Each copy carries a mark with the hash of the file it was made from, and is made again only when that differs:
    contents are compared, not dates, as an update can unpack files with old dates. If the folder cannot be written,
    the files are sent as they are. When a copy is made again, the file's brotli copy goes first, so that no browser
    gets one of the file as it was; brotli_copies makes the new one.
    """
    global _aside
    with _COPIES:
        _aside = False  # Halcyon is starting
    hashes: dict[str, str] = {}
    for src in _files(folder):
        dst = src.with_name(src.name + ".gz")
        try:
            raw = src.read_bytes()
            full = hashlib.sha256(raw).hexdigest()
            hashes[src.name] = full[:8]
            mark = f"halcyon-{SLIM}-{full}"
            if dst.exists() and _mark(dst) == mark:
                continue
            data = packed(raw.decode("utf-8"), src.suffix == ".css", mark)
            with _COPIES:
                for old in (".br", ".br" + KEPT):
                    src.with_name(src.name + old).unlink(missing_ok=True)
                tmp = dst.with_name(dst.name + ".tmp")
                tmp.write_bytes(data)
                tmp.replace(dst)
        except OSError:
            _LOGGER.debug("Halcyon: could not write %s, sending the file uncompressed", dst.name)
    return hashes


def _brotli():
    """The brotli module, which comes with Home Assistant OS and the Home Assistant container, or None without it."""
    try:
        import brotli
    except ImportError:
        return None
    return brotli


def brotli_copies(folder: Path) -> list[str]:
    """Keep a brotli copy next to each gzip copy, and return the names of the files whose copy was made now.

    Brotli packs the same text about a quarter smaller than gzip. Browsers ask for it over HTTPS only, and Home
    Assistant sends it to those that do, as it does with its own pages. Run after gzip_copies.
    A copy is trusted only when it unpacks to what the gzip copy holds, so each one is checked: the one in place, or
    the one set_aside put away, which then goes back. A copy that doesn't is made again. Packing takes a few seconds,
    so Halcyon does this after Home Assistant has started. A copy of a file that changed while it was being packed is
    thrown away. Without the brotli module there are no brotli copies at all.
    """
    brotli = _brotli()
    made: list[str] = []
    for src in _files(folder):
        gz, br = src.with_name(src.name + ".gz"), src.with_name(src.name + ".br")
        kept = br.with_name(br.name + KEPT)
        try:
            with _COPIES:
                if _aside:
                    break
                mark = _mark(gz) if gz.exists() else ""
                try:
                    text = gzip.decompress(gz.read_bytes()) if brotli and mark else None
                except (EOFError, zlib.error, gzip.BadGzipFile):
                    text = None
                if text is None:  # nothing to check a copy against: no brotli here, or no gzip copy that can be read
                    br.unlink(missing_ok=True)
                    kept.unlink(missing_ok=True)
                    continue
                good = None
                for copy in (br, kept):
                    try:
                        if copy.exists() and brotli.decompress(copy.read_bytes()) == text:
                            good = copy
                            break
                    except brotli.error:
                        pass
                if good:
                    if good is kept:
                        kept.replace(br)
                    else:
                        kept.unlink(missing_ok=True)
                    continue
            data = brotli.compress(text, mode=brotli.MODE_TEXT, quality=11)
            with _COPIES:
                # the file changed meanwhile (the run that saw it makes its copy), or Halcyon is stopping
                if _aside or not gz.exists() or _mark(gz) != mark:
                    continue
                tmp = br.with_name(br.name + ".tmp")
                tmp.write_bytes(data)
                tmp.replace(br)
                kept.unlink(missing_ok=True)
            made.append(src.name)
        except OSError:
            _LOGGER.debug("Halcyon: could not write %s, browsers that ask for brotli get the gzip copy", br.name)
    return made


def set_aside(folder: Path) -> None:
    """Take the brotli copies out of the way while Halcyon isn't running: each one gets .kept after its name.

    A Halcyon from before these copies doesn't know them. After going back to one, they would stay where they are, and
    Home Assistant would go on sending them in place of that version's own files. Set aside, they are files that no
    browser is sent. brotli_copies puts each one back at the next start, if it still holds what the gzip copy holds.
    """
    global _aside
    with _COPIES:
        _aside = True
        for br in sorted(folder.glob("*.br")):
            try:
                br.replace(br.with_name(br.name + KEPT))
            except OSError:
                _LOGGER.debug("Halcyon: could not set %s aside", br.name)
