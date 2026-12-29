"""Checks slim.py, which makes the smaller copies of the scripts and the style sheet that browsers get.

Run from the repository root: python3 tests/test_slim.py
With a folder after it, the slimmed files are also written there. HALCYON_FRONTEND=that-folder node tests/test_cards.mjs then
taps the cards as browsers get them, and node --check can parse them.
Where Node is installed, same_program.mjs also reads each script and its copy, and fails when the two aren't the same program.
"""
from __future__ import annotations

import gzip
import shutil
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "halcyon"
sys.path.insert(0, str(ROOT))
import slim as copies  # noqa: E402
from slim import brotli_copies, gzip_copies, set_aside, slim_css, slim_js  # noqa: E402

problems: list[str] = []

JS = [
    ("a comment line goes, its line stays", "a;\n  // b\n  c;", "a;\n\nc;"),
    ("a comment after code goes", "a; // b\nc; /* d */ e;", "a;\nc;e;"),
    ("a block comment goes, its lines stay", "/* a\n   // b */\n  c;", "\n\nc;"),
    ("a comment between two words leaves a space", "return/* a */b; const /* c */ d;", "return b;const d;"),
    ("spaces nothing needs go", "if (a === b) { c(d, 1); } else { e = [ f ]; }  \ng;", "if(a===b){c(d,1);}else{e=[f];}\ng;"),
    ("a space between two words stays", "const a = new B, c = typeof d in e;", "const a=new B,c=typeof d in e;"),
    ("signs that would become another sign stay apart", "a + ++b; c++ + d; e - -f; g - --h;", "a+ ++b;c++ +d;e- -f;g- --h;"),
    ("a number stays apart from a dot", "1 .a; b ? .5 : c;", "1 .a;b?.5:c;"),
    ("a division stays apart from a regular expression", "a / /b/.c; d = /e/ in f;", "a/ /b/.c;d=/e/ in f;"),
    ("no old kind of comment comes out", "a < !--b; c-- > d;", "a< !--b;c-- >d;"),
    ("text in a template stays", "x = `\n  // b\n    c ${\n  d} // e\n  f`;\n  g;", "x=`\n  // b\n    c ${\nd} // e\n  f`;\ng;"),
    ("a template inside a template", "`a ${b ? `\n  c` : {\n  d: 1 }.d}\n  e`;\n  f;", "`a ${b?`\n  c`:{\nd:1}.d}\n  e`;\nf;"),
    ("slashes in quotes", 'a = "http://x";\n  b = \'// c  d\';', 'a="http://x";\nb=\'// c  d\';'),
    ("a quote in a regular expression", "a.replace(/[`'\"/]  /g, b);\n  // c\n  d;", "a.replace(/[`'\"/]  /g,b);\n\nd;"),
    ("a regular expression after return", "return /`/.test(a);\n  b;", "return/`/.test(a);\nb;"),
    ("a division", "a = b / c; d = (e) / f;\n  g;", "a=b/c;d=(e)/f;\ng;"),
    ("the CSS of a card", "A.css = `\n  .b { c: d; } /* e */\n  .f, .g:h { i: 1px 2px }`;", "A.css=`\n.b{c:d}\n.f,.g:h{i:1px 2px}`;"),
    ("CSS put after other CSS", "A.css += B + C.css + ` a { b: c; }`; D_CSS = (e, f) => `g { h: i; }`;", "A.css+=B+C.css+` a{b:c}`;D_CSS=(e,f)=>`g{h:i}`;"),
    ("CSS with a mark in front", "a.textContent = /* css */ `b { c: d; }`;", "a.textContent=`b{c:d}`;"),
    ("CSS with parts filled in", "a.css = `b { c: ${ d ? ` e; ` : \"\" }; f: \"${ g } , h\"; }`;", "a.css=`b{c:${d?` e; `:\"\"};f:\"${g} , h\"}`;"),
    ("CSS with a comment around a part stays", "a.css = `b { c: d; } /* e ${ f } */`;", "a.css=`b { c: d; } /* e ${f} */`;"),
    ("HTML with a style in it stays", "a = `<b style=\"c: d; e: f\"> ${ g } </b>`; css === ` a { } `;", "a=`<b style=\"c: d; e: f\"> ${g} </b>`;css===` a { } `;"),
    ("a file it can't read stays as it is", "a = `\n  b;", "a = `\n  b;"),
    ("a brace too many", "a }\n  b;", "a }\n  b;"),
]
CSS = [
    ("comments, indentation and spaces go", "a {\n  /* b */\n  c: d;\n}", "a{\n\nc:d\n}"),
    ("a block's header stays", "/*@ ha-card */\n  a { }", "/*@ ha-card */\na{}"),
    ("text in quotes and addresses stay", "a::before { content: \"/* b */ , c\"; d: url( /*e*/;f ); }", "a::before{content:\"/* b */ , c\";d:url( /*e*/;f )}"),
    ("a comment over two lines keeps the line count", "a /* b\n c */ d", "a \n d"),
    ("a comment between two values leaves a space", "a { b: 1px/* c */2px /* d */ 3px; }", "a{b:1px 2px 3px}"),
    ("a comment inside a selector doesn't", "a/* b */.c { }", "a.c{}"),
    ("a space that means something stays", "a :hover, b + c > d { e: calc(1px + 2px) f(g); } @media (h: 1px) and (i) { }", "a :hover,b + c > d{e:calc(1px + 2px) f(g)}@media (h:1px) and (i){}"),
    ("an empty value stays", "a { --b: ; c: d !important ; }", "a{--b: ;c:d!important}"),
]
for name, src, want in JS:
    if slim_js(src) != want:
        problems.append(f"script: {name}: {slim_js(src)!r}")
for name, src, want in CSS:
    if slim_css(src) != want:
        problems.append(f"style sheet: {name}: {slim_css(src)!r}")

scratch = tempfile.TemporaryDirectory()
out = Path(sys.argv[1] if len(sys.argv) > 1 else scratch.name)
out.mkdir(parents=True, exist_ok=True)
for path in sorted([*(ROOT / "frontend").glob("*.js"), *(ROOT / "frontend").glob("*.css")]):
    if path.name.startswith("."):
        continue
    src = path.read_text(encoding="utf-8")
    slim = (slim_css if path.suffix == ".css" else slim_js)(src)
    if slim == src:
        problems.append(f"{path.name}: nothing was left out, so slim.py couldn't read it")
    if slim.count("\n") != src.count("\n"):
        problems.append(f"{path.name}: the lines don't keep their numbers")
    (out / path.name).write_text(slim, encoding="utf-8")
    print(f"{path.name}: {len(src.encode()) // 1000} KB to {len(slim.encode()) // 1000} KB")
if shutil.which("node"):
    same = subprocess.run(["node", "--expose-internals", str(Path(__file__).with_name("same_program.mjs")), str(ROOT / "frontend"), str(out)], capture_output=True, text=True, check=False)
    print(same.stdout.strip())
    if same.returncode:
        problems.append("a script and its smaller copy are not the same program" + (f": {same.stderr.strip()}" if same.stderr.strip() else ""))
else:
    print("Node is not installed here, so the scripts and their copies were not compared")
scratch.cleanup()


# ---------- The copies next to the files: gzip for every browser, brotli for those that ask
class Packer:
    """Stands in for the brotli module, so the rules for its copies are checked where it isn't installed. It packs with zlib."""
    MODE_TEXT = 0
    error = zlib.error

    packs = 0  # how many copies were packed

    def __init__(self, meanwhile=None):
        self.meanwhile = meanwhile  # what happens while a copy is being packed

    def compress(self, data, mode=0, quality=11):
        Packer.packs += 1
        if self.meanwhile:
            self.meanwhile()
        return zlib.compress(data)

    def decompress(self, data):
        return zlib.decompress(data)


def check(name: str, ok: bool, detail: str = "") -> None:
    if not ok:
        problems.append(f"copies: {name}" + (f": {detail}" if detail else ""))


real = copies._brotli
with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    script, sheet = folder / "a.js", folder / "b.css"
    script.write_text("a;\n  // b\n  c;", encoding="utf-8")
    sheet.write_text("a {\n  /* b */\n  c: d;\n}", encoding="utf-8")
    (folder / "._a.js").write_text("x;", encoding="utf-8")
    gz, br = folder / "a.js.gz", folder / "a.js.br"

    hashes = gzip_copies(folder)
    check("a short hash of each file, and none of a hidden one", sorted(hashes) == ["a.js", "b.css"] and all(len(h) == 8 for h in hashes.values()), str(hashes))
    check("the gzip copy holds the slimmed file", gzip.decompress(gz.read_bytes()) == b"a;\n\nc;" and gzip.decompress((folder / "b.css.gz").read_bytes()) == b"a{\n\nc:d\n}")
    check("a hidden file gets no copy", not (folder / "._a.js.gz").exists())
    first = gz.stat().st_ino
    check("a file that didn't change keeps its copy, and its hash", gzip_copies(folder) == hashes and gz.stat().st_ino == first)

    copies._brotli = lambda: None
    br.write_bytes(b"old")
    check("without brotli, no brotli copies are made and old ones go", brotli_copies(folder) == [] and not br.exists() and not (folder / "b.css.br").exists())

    copies._brotli = Packer
    check("with brotli, each file gets a copy", brotli_copies(folder) == ["a.js", "b.css"] and zlib.decompress(br.read_bytes()) == b"a;\n\nc;")
    first = br.stat().st_ino
    check("a copy that holds what the gzip copy holds stays", brotli_copies(folder) == [] and br.stat().st_ino == first)
    br.write_bytes(b"not a copy")
    check("a copy that can't be unpacked is made again", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"a;\n\nc;")
    br.write_bytes(zlib.compress(b"something else;"))
    check("a copy of something else is made again", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"a;\n\nc;")

    script.write_text("d;\n  // e\n  f;", encoding="utf-8")
    changed = gzip_copies(folder)
    check("a changed file gets a new hash and a new gzip copy", changed["a.js"] != hashes["a.js"] and changed["b.css"] == hashes["b.css"] and gzip.decompress(gz.read_bytes()) == b"d;\n\nf;")
    check("and its old brotli copy goes at once, so no browser gets the file as it was", not br.exists() and (folder / "b.css.br").exists())
    check("until the next one is made", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"d;\n\nf;")

    def edited() -> None:  # someone edits the file and reloads Halcyon while its copy is being packed
        script.write_text("g;", encoding="utf-8")
        gzip_copies(folder)

    br.unlink()
    copies._brotli = lambda: Packer(edited)
    check("a copy of a file that changed while it was packed is thrown away", brotli_copies(folder) == [] and not br.exists() and gzip.decompress(gz.read_bytes()) == b"g;")
    copies._brotli = Packer
    check("and the next run makes the copy of the file as it is now", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"g;")

    # While Halcyon isn't running its brotli copies are set aside, so that an older Halcyon never sends them
    kept, sheet_br = folder / "a.js.br.kept", folder / "b.css.br"
    set_aside(folder)
    check("when Halcyon stops, its brotli copies are set aside", not br.exists() and not sheet_br.exists() and kept.exists() and (folder / "b.css.br.kept").exists())
    check("and stay there while it isn't running", brotli_copies(folder) == [] and not br.exists() and kept.exists())
    Packer.packs = 0
    gzip_copies(folder)
    check("at the next start they go back as they are, without packing again", brotli_copies(folder) == [] and Packer.packs == 0 and zlib.decompress(br.read_bytes()) == b"g;"
          and sheet_br.exists() and not kept.exists() and not (folder / "b.css.br.kept").exists())
    set_aside(folder)
    script.write_text("h;", encoding="utf-8")
    gzip_copies(folder)
    check("a copy set aside goes when its file changed meanwhile", not kept.exists() and not br.exists() and (folder / "b.css.br.kept").exists())
    check("and a new one is made", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"h;" and sheet_br.exists())
    set_aside(folder)
    kept.write_bytes(zlib.compress(b"something else;"))
    gzip_copies(folder)
    check("a copy set aside that holds something else is not put back", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"h;" and not kept.exists())
    br.unlink()
    copies._brotli = lambda: Packer(lambda: set_aside(folder))
    check("a copy that was being packed when Halcyon stopped is not put in place", brotli_copies(folder) == [] and not br.exists() and not sheet_br.exists())
    copies._brotli = Packer
    gzip_copies(folder)
    check("and is made at the next start", brotli_copies(folder) == ["a.js"] and zlib.decompress(br.read_bytes()) == b"h;" and sheet_br.exists())
    script.write_text("g;", encoding="utf-8")
    gzip_copies(folder)
    brotli_copies(folder)

    gz.write_bytes(gz.read_bytes()[:-8])
    check("no brotli copy next to a gzip copy that is cut short", brotli_copies(folder) == [] and not br.exists())
    br.write_bytes(zlib.compress(b"g;"))
    gz.write_bytes(b"broken")
    check("or next to one that isn't gzip", brotli_copies(folder) == [] and not br.exists())
    gz.unlink()
    br.write_bytes(zlib.compress(b"g;"))
    check("or next to no gzip copy at all", brotli_copies(folder) == [] and not br.exists())
    check("no half-written copies are left behind", not [p.name for p in folder.iterdir() if p.name.endswith(".tmp")], str(sorted(p.name for p in folder.iterdir())))

    copies._brotli = real
    if real():
        gzip_copies(folder)
        # the stand-in's copy of b.css is not brotli, so the real module makes that one again too
        check("the real brotli module: its copies unpack to what the gzip copies hold", brotli_copies(folder) == ["a.js", "b.css"]
              and real().decompress(br.read_bytes()) == gzip.decompress(gz.read_bytes()) == b"g;"
              and real().decompress((folder / "b.css.br").read_bytes()) == b"a{\n\nc:d\n}" and brotli_copies(folder) == [])
    else:
        print("the brotli module is not installed here: its rules were checked with a stand-in")
copies._brotli = real

for problem in problems:
    print("FAILED", problem)
print("slim copies: all good" if not problems else f"{len(problems)} problems")
sys.exit(1 if problems else 0)
