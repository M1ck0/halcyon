"""Makes the copies of the scripts and the style sheet that browsers get smaller, without a build step.

slim_js leaves out the lines that are only a // comment and the spaces at the start of a line, and slim_css the comments
and those spaces. Nothing else changes: every line keeps its number, so a line in someone's error report is the same
line in the file here. Text inside template strings (the cards' HTML and CSS) is left as it is.
Plain Python, no Home Assistant imports, so tests/test_slim.py can check it.
"""
from __future__ import annotations

import re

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
