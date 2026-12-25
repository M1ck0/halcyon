"""Fails when the code that runs in every Home Assistant, or in CI, does something that should get a closer look.

Run from the repository root: python3 tests/check_code_safety.py

It checks four things, so a pull request can't slip them in unseen:
- the scripts under custom_components/halcyon/frontend don't build code from text (eval, new Function, string timers,
  document.write, importScripts, a script tag) and don't load code from another site
- every web address in them is on the list below. A new site means a new line here, which is a line a reviewer sees,
  and a line on docs/reference/privacy-and-data.md
- every action the workflows use is pinned to a full commit, so a change in someone else's repository can't run in CI
- .github/CODEOWNERS names an owner for the workflows, the tests and the scripts
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "custom_components" / "halcyon" / "frontend"

# Sites the scripts may name. Add one only together with its line on the privacy page.
HOSTS = {
    "api.tvmaze.com", "en.wikipedia.org", "www.wikidata.org", "images.metahub.space", "www.youtube.com", "github.com", "raw.githubusercontent.com",
    "homeassistant.local",
    "www.w3.org",  # the XML namespace of an SVG, not an address that is fetched
}

BANNED = [
    (r"\beval\s*\(", "eval()"),
    (r"\bnew\s+Function\s*\(", "new Function()"),
    (r"\bdocument\s*\.\s*write(ln)?\s*\(", "document.write()"),
    (r"\bimportScripts\s*\(", "importScripts()"),
    (r"\b(setTimeout|setInterval)\s*\(\s*[\"'`]", "a timer given a string"),
    (r"<script", "a script tag"),
    (r"\bimport\s*\(\s*[\"'`]https?:", "code imported from another site"),
]

problems: list[str] = []

for path in sorted(FRONTEND.glob("*.js")):
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        for pattern, what in BANNED:
            if re.search(pattern, line):
                problems.append(f"{path.name}:{number}: {what}")
        for host in re.findall(r"https?://([A-Za-z0-9.-]+)", line):
            if host.lower() not in HOSTS:
                problems.append(f"{path.name}:{number}: {host} is not on the list of sites in tests/check_code_safety.py")

for path in sorted((ROOT / ".github" / "workflows").glob("*.y*ml")):
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        used = re.match(r"\s*-?\s*uses:\s*(\S+)", line)
        if used and not used.group(1).startswith("./") and not re.search(r"@[0-9a-f]{40}$", used.group(1)):
            problems.append(f"{path.name}:{number}: {used.group(1)} is not pinned to a full commit")

owners = ROOT / ".github" / "CODEOWNERS"
text = owners.read_text(encoding="utf-8") if owners.exists() else ""
for need in ("/.github/", "/tests/", "/custom_components/halcyon/frontend/", "/custom_components/halcyon/__init__.py"):
    if not re.search(rf"^{re.escape(need)}\s+@\S+", text, re.M):
        problems.append(f".github/CODEOWNERS has no owner for {need}")

if problems:
    print("\n".join(problems))
    sys.exit(1)
print("The scripts, the workflows and the code owners are as they should be")
