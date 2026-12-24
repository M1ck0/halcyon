"""Makes the copies of the scripts and the style sheet that browsers get smaller, without a build step.

slim_js leaves out the lines that are only a // comment and the spaces at the start of a line, and slim_css the comments
and those spaces. Nothing else changes: every line keeps its number, so a line in someone's error report is the same
line in the file here. Text inside template strings (the cards' HTML and CSS) is left as it is.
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

SLIM = "1"  # goes into the mark on each copy: raise it when the rules below change, so old copies are made again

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


def slim_js(src: str) -> str:
    """The script without comment lines and indentation, or as it is when it can't be read for certain."""
    out: list[str] = []
    stack: list[str] = []  # what each open brace belongs to: "{" for code, "$" for a ${ } in a template string
    pos, size, last = 0, len(src), ""  # last: the code just before, which tells a regular expression from a division

    def template(at: int) -> int:
        """Copies a template string from here to its end, or to the next ${ in it."""
        nonlocal last
        end = _TEMPLATE.match(src, at).end()
        if end >= size:
            raise ValueError("a template string that doesn't end")
        if src[end] == "`":
            last = "`"
            end += 1
        else:
            stack.append("$")
            last = "{"
            end += 2
        out.append(src[at:end])
        return end

    try:
        while pos < size:
            m = _JS.match(src, pos)
            kind, text = m.lastgroup, m.group()
            pos = m.end()
            if kind == "nl":
                out.append("\n")
            elif kind == "line":
                # a comment with a line to itself goes; one after code stays, so nothing on a line with code changes
                if out and not out[-1].endswith("\n"):
                    out.append(text)
            elif kind in ("space", "block"):
                out.append(text)
            elif kind == "tick":
                out.append("`")
                pos = template(pos)
            elif kind == "close":
                out.append("}")
                last = "}"
                if stack.pop() == "$":
                    pos = template(pos)
            else:
                if kind == "slash" and (last in _BEFORE_REGEX or not re.match(r"[\w$)\]}`\"']", last[-1:] or "(")):
                    found = _REGEX.match(src, m.start())
                    if not found:
                        raise ValueError("a slash that is neither a division nor a regular expression")
                    text = found.group()
                    pos = found.end()
                    out.append(text)
                    last = ")"  # like a value: a slash after it divides
                    continue
                if kind == "open":
                    stack.append("{")
                out.append(text)
                last = text
    except (ValueError, IndexError):
        return src
    slim = "".join(out)
    return slim if not stack and slim.count("\n") == src.count("\n") else src


def slim_css(src: str) -> str:
    """The style sheet without comments and indentation. The /*@ ... */ lines that say where a block goes stay."""
    part = re.compile(r"""(?P<keep>/\*@.*?\*/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|url\([^)"']*\))|(?P<drop>/\*.*?\*/)|(?P<nl>\n[ \t]*)""", re.S)
    return part.sub(lambda m: m.group() if m["keep"] else "\n" * m.group().count("\n"), src)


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

    Home Assistant sends the copy to browsers that accept gzip. It is made from the file without its comment lines and
    indentation, so the cards file is about a quarter of its size on its way to the browser.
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
