"""Install Halcyon into a fresh Home Assistant through its setup screen and check what it promises.

Run inside the Home Assistant container with the config folder at /cfg (see .github/workflows/validate.yml).
Pass "restart" for the second boot, which checks that a Halcyon house default survives a restart.
"""
import asyncio
import gzip
import importlib.util
import json
import logging
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import aiohttp

from homeassistant import bootstrap
from homeassistant.runner import RuntimeConfig

CFG = "/cfg"
PORT = 8199
VERSION = json.loads((Path(CFG) / "custom_components/halcyon/manifest.json").read_text())["version"]
results = {}


def check(name, ok, detail=""):
    results[name] = bool(ok)
    print(("PASS " if ok else "FAIL ") + name + (f"  ({detail})" if detail else ""), flush=True)


async def main():
    front = Path(CFG) / "custom_components/halcyon/frontend"
    brotli = importlib.util.find_spec("brotli") is not None
    if len(sys.argv) > 1 and sys.argv[1] == "restart":
        # Home Assistant was stopped: the brotli copies are set aside, so an older Halcyon someone goes back to never sends them
        check("while stopped: no brotli copy is where browsers get it", not list(front.glob("*.br")) and (not brotli or (front / "halcyon-cards.js.br.kept").exists()), str(sorted(f.name for f in front.glob("*.br*"))))

    hass = await bootstrap.async_setup_hass(RuntimeConfig(config_dir=CFG, skip_pip=True, safe_mode=False, recovery_mode=False, verbose=False, log_rotate_days=None, log_file=None, log_no_color=True, debug=False, open_ui=False))
    await hass.async_start()
    await hass.async_block_till_done()

    async def packed(*names):
        """Wait until these files have a brotli copy (all scripts and the style sheet when no name is given)."""
        files = [front / n for n in names] or await hass.async_add_executor_job(lambda: [f for f in [*front.glob("*.js"), *front.glob("*.css")] if not f.name.startswith(".")])
        for _ in range(240):
            if not brotli or all(f.with_name(f.name + ".br").exists() for f in files):
                break
            await asyncio.sleep(0.5)

    if len(sys.argv) > 1 and sys.argv[1] == "restart":
        await packed()
        left = await hass.async_add_executor_job(lambda: sorted(f.name for f in front.glob("*.kept")))
        check("after restart: the brotli copies are back in place", not left and (not brotli or (front / "halcyon-cards.js.br").exists()), str(left))
        # second boot: the entry exists and the saved house default is a Halcyon theme
        check("after restart: default is Halcyon Glass", hass.data["frontend_default_theme"] == "Halcyon Glass", hass.data["frontend_default_theme"])
        own = hass.data["frontend_themes"].get("Halcyon Seaside", {})
        check("after restart: a theme from the theme editor is still there", own.get("modes", {}).get("light", {}).get("halcyon-accent") == "#0a7d8c" and own.get("halcyon-author") == "Ana", str(own)[:200])
        check("after restart: it is still the dark default", hass.data.get("frontend_default_dark_theme") == "Halcyon Seaside", hass.data.get("frontend_default_dark_theme"))
        known = hass.data["halcyon_health"].items
        check("after restart: what someone knows about on the Health card is still known", list(known) == ["offline:kept"], str(known))
        from homeassistant.helpers.storage import Store
        check("after restart: which phone alerts were sent is still known", list((await Store(hass, 1, "halcyon.alerts").async_load() or {}).get("told", {})) == ["kept"])
        await hass.async_stop()
        failed = [k for k, v in results.items() if not v]
        print("RESULT", "all passed" if not failed else "failed: " + ", ".join(failed), flush=True)
        sys.exit(1 if failed else 0)

    flow = await hass.config_entries.flow.async_init("halcyon", context={"source": "user"})
    check("setup form shown", flow.get("type") == "form", flow.get("type"))
    done = await hass.config_entries.flow.async_configure(flow["flow_id"], {})
    check("entry created", done.get("type") == "create_entry", done.get("type"))
    await hass.async_block_till_done()
    entry = hass.config_entries.async_entries("halcyon")[0]
    check("entry loaded", entry.state.value == "loaded", entry.state.value)

    again = await hass.config_entries.flow.async_init("halcyon", context={"source": "user"})
    check("only one instance", again.get("type") == "abort", again.get("reason"))

    themes = hass.data["frontend_themes"]
    halcyon = sorted(t for t in themes if t.startswith("Halcyon "))
    check("11 Halcyon themes added", len(halcyon) == 11, ", ".join(halcyon))
    check("user's own theme kept", "Mine" in themes)
    check("themes have light and dark", all("modes" in themes[t] for t in halcyon))
    sunset = themes.get("Sunset", {})
    check("a short theme is filled in from its base", "halcyon-extends" not in sunset and sunset.get("modes", {}).get("light", {}).get("primary-color") == "#ff7a59" and len(sunset.get("modes", {}).get("dark", {})) > 50, str(sunset)[:200])

    urls = [u for u in hass.data["frontend_extra_module_url"].urls]
    check("strategies, UI layer, theme menu and cards loaded on every page", all(any(m in u for u in urls) for m in ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-theme-menu.js", "halcyon-cards.js")), str(urls))

    asked = [parse_qs(urlsplit(u).query).get("src", [u])[0] for u in urls]  # (older releases load each one through halcyon-late.js)
    first, cards = (urlsplit(next(u for u in asked if name in u)).query for name in ("halcyon-strategies.js", "halcyon-cards.js"))
    check("the first script knows the address of the cards with a file of their own", parse_qs(first).get("cards") == [f"?{cards}"], f"{first} and {cards}")

    # the brotli copies are made once Home Assistant has started, where it has the brotli module
    if not brotli:
        print("NOTE this Home Assistant has no brotli module, so Halcyon keeps gzip copies only", flush=True)
    await packed()

    async with aiohttp.ClientSession() as s:
        for path in ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-ui.css", "halcyon-theme-menu.js", "halcyon-arrange.js", "halcyon-print.js", "halcyon-cards.js", "halcyon-editor.js", "halcyon-shapes.js", "halcyon-weather-backdrop.js", "halcyon-weather-icons.js", "halcyon-light.js", "halcyon-dial.js", "halcyon-quips.js", "halcyon-wizard.js", "halcyon-wizard-build.js", "halcyon-wizard-after.js", "halcyon-theme-editor.js", "halcyon-theme-model.js", "fonts/figtree/figtree-latin.woff2", *sorted(p.name for p in front.glob("halcyon-card-*.js"))):
            kind = {"js": "javascript", "css": "text/css"}.get(path.rsplit(".", 1)[1])
            async with s.get(f"http://127.0.0.1:{PORT}/halcyon_static/{path}", headers={"Accept-Encoding": "gzip"}) as r:
                body = await r.read()
                check(f"serves {path}", r.status == 200 and len(body) > 1000, f"{r.status}, {len(body)} bytes")
                if kind:
                    check(f"sends the small copy of {path}", r.headers.get("Content-Encoding") == "gzip" and kind in r.content_type
                          and len(body) < (front / path).stat().st_size, str(dict(r.headers)))
            if kind:
                # browsers ask for brotli over HTTPS, and get the smaller copy with the same text in it
                async with s.get(f"http://127.0.0.1:{PORT}/halcyon_static/{path}", headers={"Accept-Encoding": "gzip, deflate, br"}) as r:
                    same = await r.read() == body
                    if brotli:
                        check(f"sends the brotli copy of {path} to a browser that asks for one", r.headers.get("Content-Encoding") == "br" and kind in r.content_type and same
                              and (front / f"{path}.br").stat().st_size < (front / f"{path}.gz").stat().st_size, str(dict(r.headers)))
                    else:
                        check(f"without brotli, a browser that asks for it gets the gzip copy of {path}", r.headers.get("Content-Encoding") == "gzip" and same, str(dict(r.headers)))
        async with s.get(f"http://127.0.0.1:{PORT}/", allow_redirects=False) as r:
            html = await r.text()
            check("start page patched", "halcyon_start" in html and "halcyon-start-bg" in html)

    # the person's own texts: read from the config folder through the websocket, each time a page asks
    own = Path(CFG) / "halcyon/translations"
    own.mkdir(parents=True, exist_ok=True)
    (own / "fr.json").write_text('{"on": "Allumé"}', encoding="utf-8")
    user = await hass.auth.async_create_user("Texts", group_ids=["system-users"])
    token = hass.auth.async_create_access_token(await hass.auth.async_create_refresh_token(user, "http://127.0.0.1/"))
    async with aiohttp.ClientSession() as s, s.ws_connect(f"http://127.0.0.1:{PORT}/api/websocket") as ws:
        await ws.receive_json()
        await ws.send_json({"type": "auth", "access_token": token})
        await ws.receive_json()

        async def ask(number, language):
            await ws.send_json({"id": number, "type": "halcyon/texts", "language": language})
            return (await ws.receive_json(timeout=10)).get("result")

        got = await ask(1, "fr")
        check("your own texts reach the cards", got == {"texts": {"on": "Allumé"}, "problems": []}, str(got))
        (own / "fr.json").write_text('{"on": "Oui"}', encoding="utf-8")
        got = await ask(2, "fr")
        check("a changed text shows without a restart", got and got["texts"] == {"on": "Oui"}, str(got))
        (own / "fr.json").write_text("{", encoding="utf-8")
        got = await ask(3, "fr")
        check("a broken text file is named, not fatal", got and not got["texts"] and len(got["problems"]) == 1, str(got))

    # the setup wizard: a page for administrators, in the sidebar until it is finished, with answers that are kept
    def page():
        found = hass.data["frontend_panels"].get("halcyon-setup")
        return found and found.to_response()

    now = page()
    check("setup wizard offered to a new install", now and now["require_admin"] and now["title"] == "Halcyon setup" and "halcyon-wizard.js?v=" in now["config"]["_panel_custom"]["module_url"], str(now))
    for group, allowed in (("system-users", False), ("system-admin", True)):
        user = await hass.auth.async_create_user(group, group_ids=[group])
        token = hass.auth.async_create_access_token(await hass.auth.async_create_refresh_token(user, "http://127.0.0.1/"))
        async with aiohttp.ClientSession() as s, s.ws_connect(f"http://127.0.0.1:{PORT}/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": token})
            await ws.receive_json()
            await ws.send_json({"id": 1, "type": "halcyon/wizard/save", "state": {"answers": {"mode": "simple"}, "step": "rooms", "done": True, "other": 1}})
            got = await ws.receive_json(timeout=10)
            check(f"setup wizard's answers: {group}", got["success"] == allowed and (not allowed or (got["result"]["done"] and "other" not in got["result"])), str(got))
    check("setup wizard leaves the sidebar when it is finished", page() and page()["title"] is None, str(page()))

    await theme_editor(hass)
    await health(hass)
    await phone_alerts(hass, entry)
    await pihole_login(hass, entry)

    # a Halcyon house default must survive "Reload themes" (which only knows configuration.yaml)
    await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Glass"}, blocking=True)
    await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Glass", "mode": "dark"}, blocking=True)
    await hass.async_block_till_done()
    check("house default set", hass.data["frontend_default_theme"] == "Halcyon Glass")
    await hass.services.async_call("frontend", "reload_themes", {}, blocking=True)
    await hass.async_block_till_done()
    themes = hass.data["frontend_themes"]
    check("themes back after reload", len([t for t in themes if t.startswith("Halcyon ")]) == 12 and "Mine" in themes)
    check("a theme from the theme editor is back after reload", "Halcyon Seaside" in themes)
    check("default kept after reload", hass.data["frontend_default_theme"] == "Halcyon Glass", hass.data["frontend_default_theme"])
    check("dark default kept after reload", hass.data.get("frontend_default_dark_theme") == "Halcyon Glass", hass.data.get("frontend_default_dark_theme"))

    # the option "Use Halcyon pop-ups everywhere" reaches the cards module through its address
    of = await hass.config_entries.options.async_init(entry.entry_id)
    check("options form shown", of.get("type") == "form", of.get("type"))
    await hass.config_entries.options.async_configure(of["flow_id"], {"popups_everywhere": True})
    await hass.async_block_till_done()
    entry = hass.config_entries.async_entries("halcyon")[0]
    urls = [u for u in hass.data["frontend_extra_module_url"].urls]
    check("pop-ups option reaches the cards", any("halcyon-cards.js" in u and "popups=all" in u for u in urls), str(urls))

    # the option "Style Home Assistant's own pages": off tells the script so in its address, and it then draws only the bottom bar
    for on in (False, True):
        of = await hass.config_entries.options.async_init(entry.entry_id)
        await hass.config_entries.options.async_configure(of["flow_id"], {"popups_everywhere": True, "restyle_pages": on})
        await hass.async_block_till_done()
        entry = hass.config_entries.async_entries("halcyon")[0]
        urls = [u for u in hass.data["frontend_extra_module_url"].urls]
        check(f"page styling {'on' if on else 'off'}", any("halcyon-ui.js" in u and ("pages=off" in u) != on for u in urls) and any("halcyon-cards.js" in u for u in urls), str(urls))

    # the option "Show scrollbars" reaches the page styling through its address
    for on in (True, False):
        of = await hass.config_entries.options.async_init(entry.entry_id)
        await hass.config_entries.options.async_configure(of["flow_id"], {"show_scrollbars": on})
        await hass.async_block_till_done()
        entry = hass.config_entries.async_entries("halcyon")[0]
        urls = [u for u in hass.data["frontend_extra_module_url"].urls]
        check(f"scrollbars {'on' if on else 'off'}", any("halcyon-ui.js" in u and "bars=on" in u for u in urls) == on, str(urls))

    await hass.config_entries.async_unload(entry.entry_id)
    urls = [u for u in hass.data["frontend_extra_module_url"].urls]
    check("unload removes the page scripts", not any("halcyon" in u for u in urls), str(urls))
    check("unload removes the setup wizard", page() is None, str(page()))
    check("unload removes the theme editor", "halcyon-themes" not in hass.data["frontend_panels"])

    async def start_page():
        async with aiohttp.ClientSession() as s, s.get(f"http://127.0.0.1:{PORT}/", allow_redirects=False) as r:
            return await r.text()
    html = await start_page()
    check("unload gives the start page back", "halcyon_start" not in html and "halcyon_static" not in html and "<head>" in html, html[:300])
    # the wizard's place in the menu and its notice in someone's own words, which are read as Halcyon starts: a new install again
    from homeassistant.helpers.storage import Store
    kept = await Store(hass, 1, "halcyon.wizard").async_load()
    await Store(hass, 1, "halcyon.wizard").async_save({k: v for k, v in kept.items() if k not in ("done", "told")})
    words = Path(CFG) / "halcyon/translations/en.json"
    words.write_text(json.dumps({"wizard.title": "Set my home up", "wizard.notice.title": "Halcyon is here", "wizard.notice.link": "Start"}), encoding="utf-8")
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    note = dict(hass.data.get("persistent_notification", {}).get("halcyon-setup") or {})
    check("setup wizard: its name in the menu and its notice in your own words, and in English where you have none",
          page() and page()["title"] == "Set my home up" and note.get("title") == "Halcyon is here"
          and note.get("message") == "Answer a few questions and get a finished dashboard with your own devices on it.\n\n[Start](/halcyon-setup)", f"{page()} {note}")
    words.unlink()
    hass.data["halcyon_wizard"]["state"] = kept  # finished, as it was
    await hass.data["halcyon_wizard"]["store"].async_save(kept)
    await hass.services.async_call("persistent_notification", "dismiss", {"notification_id": "halcyon-setup"}, blocking=True)
    check("themes from the theme editor are there after a reload", "Halcyon Seaside" in hass.data["frontend_themes"] and "halcyon-themes" in hass.data["frontend_panels"])
    check("Health card: what is known is there after a reload", list(hass.data["halcyon_health"].items) == ["offline:kept"], str(hass.data["halcyon_health"].items))
    check("setup wizard keeps its answers after a reload", hass.data["halcyon_wizard"]["state"].get("answers") == {"mode": "simple"} and page(), str(page()))
    check("reload works (static path not registered twice)", entry.state.value == "loaded", entry.state.value)
    html = await start_page()
    check("the start page is patched again after a reload", "halcyon_start" in html and html.count("halcyon_start") == 1 and 'rel="modulepreload" href="/halcyon_static/halcyon-cards.js' in html, html[:300])

    # an edited script shows after a reload of the entry, without a restart: new address, new gzip copy
    def card_url():
        return next((u for u in hass.data["frontend_extra_module_url"].urls if "halcyon-theme-menu.js" in u), "")
    before = card_url()
    check("addresses carry the version and a hash", f"?v={VERSION}-" in before, before)
    src = Path(CFG) / "custom_components/halcyon/frontend/halcyon-theme-menu.js"
    src.write_text(src.read_text() + "\nwindow.__halcyonInstallTest = 1;\n")
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    after = card_url()
    check("an edit changes the address after a reload", after and after != before, f"{before} -> {after}")
    gz = gzip.decompress(src.with_name(src.name + ".gz").read_bytes()).decode()
    check("an edit refreshes the gzip copy after a reload", gz.endswith("window.__halcyonInstallTest=1;\n"), gz[-60:])  # (the copy has no spaces that nothing needs)
    if brotli:
        import brotli as codec
        await packed(src.name)
        br = src.with_name(src.name + ".br")
        check("an edit refreshes the brotli copy after a reload", br.exists() and codec.decompress(br.read_bytes()).decode() == gz)

    await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Seaside", "mode": "dark"}, blocking=True)
    await hass.async_block_till_done()
    await hass.async_stop()
    failed = [k for k, v in results.items() if not v]
    print("RESULT", "all passed" if not failed else "failed: " + ", ".join(failed), flush=True)
    sys.exit(1 if failed else 0)


async def theme_editor(hass):
    """The theme editor: a page for administrators, and themes that are saved, renamed, replaced, imported and deleted."""
    panel = hass.data["frontend_panels"].get("halcyon-themes")
    now = panel and panel.to_response()
    check("theme editor: a page for administrators, not in the sidebar", now and now["require_admin"] and not now["title"] and "halcyon-theme-editor.js?v=" in now["config"]["_panel_custom"]["module_url"], str(now))
    themes, before = hass.data["frontend_themes"], json.dumps(hass.data["frontend_themes"], sort_keys=True, default=str)
    theme = json.loads(json.dumps(themes["Halcyon Modern"]))
    theme["modes"]["light"]["halcyon-accent"], theme["halcyon-author"] = "#0a7d8c", "Ana"
    for group in ("system-users", "system-admin"):
        user = await hass.auth.async_create_user(f"themes {group}", group_ids=[group])
        token = hass.auth.async_create_access_token(await hass.auth.async_create_refresh_token(user, "http://127.0.0.1/"))
        async with aiohttp.ClientSession() as s, s.ws_connect(f"http://127.0.0.1:{PORT}/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": token})
            await ws.receive_json()
            number = 0

            async def ask(command, **more):
                nonlocal number
                number += 1
                await ws.send_json({"id": number, "type": f"halcyon/themes/{command}", **more})
                got = await ws.receive_json(timeout=10)
                await hass.async_block_till_done()
                return got.get("result") if got["success"] else got["error"]["code"]

            if group == "system-users":
                calls = {"list": {}, "save": {"name": "Halcyon Seaside", "theme": theme}, "delete": {"name": "Halcyon Modern"}, "read": {"text": "A:\n  primary-color: red\n"}, "write": {"name": "A", "theme": theme}}
                got = {c: await ask(c, **more) for c, more in calls.items()}
                check("theme editor: every command is for administrators only", set(got.values()) == {"unauthorized"}, str(got))
                continue
            got = await ask("save", name="Halcyon Sea", theme=theme)
            check("theme editor: a saved theme is in the list at once", isinstance(got, dict) and themes.get("Halcyon Sea", {}).get("modes", {}).get("light", {}).get("halcyon-accent") == "#0a7d8c", str(got)[:200])
            for name, code in (("Halcyon Modern", "builtin"), ("halcyon modern", "builtin"), ("Mine", "taken"), ("Halcyon Sea", "exists"), ("", "name_empty"), ("../up", "name_bad"), ("<b>x</b>", "name_bad")):
                got = await ask("save", name=name, theme=theme)
                check(f"theme editor: refuses the name {name!r}", got == code, str(got)[:100])
            got = await ask("save", name="Halcyon Bad", theme={"primary-color": "red; } body { display: none"})
            check("theme editor: refuses CSS in a value", got == "value_bad" and "Halcyon Bad" not in themes, str(got)[:100])
            await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Sea"}, blocking=True)
            got = await ask("save", name="Halcyon Seaside", theme=theme, was="Halcyon Sea")
            check("theme editor: a new name moves the theme, and the house default with it", isinstance(got, dict) and "Halcyon Sea" not in themes and "Halcyon Seaside" in themes and hass.data["frontend_default_theme"] == "Halcyon Seaside", str(hass.data["frontend_default_theme"]))
            text = (await ask("write", name="Halcyon Seaside", theme=theme))["text"]
            got = await ask("read", text=text, filename="seaside.yaml")
            back = got["themes"][0]
            check("theme editor: export, then import, gives the same theme", back["name"] == "Halcyon Seaside" and back["theme"] == themes["Halcyon Seaside"] and not back["left_out"] and not got["problems"], str(got)[:200])
            got = await ask("save", name="Halcyon Seaside", theme=back["theme"], overwrite=True)
            check("theme editor: replaces a theme when asked to", isinstance(got, dict), str(got)[:100])
            got = await ask("read", text="a: !secret password\n")
            check("theme editor: a file with a secret is refused", got == "tag", str(got)[:100])
            await ask("save", name="Halcyon Gone", theme=theme)
            await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Gone"}, blocking=True)
            got = await ask("delete", name="Halcyon Gone")
            check("theme editor: a deleted theme leaves the list and the house default", got is None and "Halcyon Gone" not in themes and hass.data["frontend_default_theme"] != "Halcyon Gone", f"{got} {hass.data['frontend_default_theme']}")
            check("theme editor: a theme it didn't make can't be deleted", await ask("delete", name="Mine") == "gone" and "Mine" in themes)
            got = await ask("list")
            check("theme editor: the list", list(got["themes"]) == ["Halcyon Seaside"] and len(got["builtin"]) == 11 and "Mine" in got["files"], str(got)[:200])
    rest = {k: v for k, v in themes.items() if k != "Halcyon Seaside"}
    check("theme editor: every other theme is untouched", json.dumps(rest, sort_keys=True, default=str) == before)


async def health(hass):
    """The Health card's "I know about this": who can change it, what is refused, and that a problem that is fixed is forgotten."""
    known = hass.data["halcyon_health"]
    for name in ("one", "two", "kept"):
        hass.states.async_set(f"switch.{name}", "unavailable")
    hass.states.async_set("sensor.cell", "9")
    hass.states.async_set("binary_sensor.cell", "on")
    people = {}
    for group in ("system-users", "system-admin"):
        user = await hass.auth.async_create_user(f"health {group}", group_ids=[group])
        people[group] = hass.auth.async_create_access_token(await hass.auth.async_create_refresh_token(user, "http://127.0.0.1/"))
    async with aiohttp.ClientSession() as s, s.ws_connect(f"http://127.0.0.1:{PORT}/api/websocket") as guest, s.ws_connect(f"http://127.0.0.1:{PORT}/api/websocket") as admin:
        for ws, group in ((guest, "system-users"), (admin, "system-admin")):
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": people[group]})
            await ws.receive_json()
        number = 0

        async def ask(ws, command, **more):
            nonlocal number
            number += 1
            await ws.send_json({"id": number, "type": f"halcyon/health/{command}", **more})
            got = await ws.receive_json(timeout=10)
            await hass.async_block_till_done()
            return True if got["success"] else got["error"]["code"]

        async def told():
            return set((await guest.receive_json(timeout=10))["event"]["known"])

        async def state(entity, value):
            hass.states.async_set(entity, value)
            await hass.async_block_till_done()

        one = {"key": "offline:abc", "entities": ["switch.one", "switch.two"]}
        check("Health card: everyone can read what is known", await ask(guest, "known") is True and await told() == set())
        got = [await ask(guest, "know", **one), await ask(guest, "forget", key="offline:abc")]
        check("Health card: only administrators can change it", got == ["unauthorized"] * 2 and not known.items, str(got))
        bad = [{**one, "key": k} for k in ("other:abc", "offline:", "offline:a b", "offline:<b>", "offline:abc\n", "offline:" + "a" * 256)] + [{**one, "entities": e} for e in ([], ["x"], ["switch.one"] * 5001)] + [{**one, "limit": n} for n in (0, 101, "x")]
        got = [await ask(admin, "know", **b) for b in bad]
        check("Health card: refuses what can't be a problem", got == ["invalid_format"] * len(bad) and not known.items, str(got))
        check("Health card: 'I know about this' reaches every open page", await ask(admin, "know", **one) is True and await told() == {"offline:abc"})
        await state("switch.one", "unknown")
        check("Health card: unknown isn't fixed", "offline:abc" in known.items)
        await state("switch.one", "off")
        check("Health card: forgotten as soon as the device is back, with no page asking", not known.items and await told() == set(), str(known.items))
        await ask(admin, "know", key="battery:abc", entities=["sensor.cell", "binary_sensor.cell"], limit=15)
        await told()
        for value in ("16", "20", "unavailable"):
            await state("sensor.cell", value)
        await state("binary_sensor.cell", "off")
        check("Health card: a battery that wavers around the limit stays known", "battery:abc" in known.items)
        await state("sensor.cell", "100")
        check("Health card: a new battery is forgotten", not known.items and await told() == set())
        await state("sensor.last_backup", "2026-01-01T03:00:00+00:00")
        await ask(admin, "know", key="backup:auto", entities=["sensor.last_backup"])
        await told()
        for value in ("unknown", "2026-01-01T03:00:00+00:00", "soon"):
            await state("sensor.last_backup", value)
        check("Health card: a backup that failed stays known without a newer one", "backup:auto" in known.items)
        await state("sensor.last_backup", "2099-01-01T03:00:00+00:00")
        check("Health card: a new backup is forgotten", not known.items and await told() == set())
        await ask(admin, "know", **one)
        check("Health card: undo", await told() == {"offline:abc"} and await ask(admin, "forget", key="offline:abc") is True and await told() == set() and not known.items)
        await ask(admin, "know", key="offline:kept", entities=["switch.kept"])
        await told()
        await guest.close()
        await hass.async_block_till_done()
        check("Health card: a closed page is no longer told", not known.listeners, str(known.listeners))


async def pihole_login(hass, entry):
    """The Pi-hole top lists use the address and app password saved in Halcyon's own options, never another integration's."""
    from homeassistant.config_entries import ConfigEntryState
    from custom_components.halcyon import pihole

    client = pihole._Pihole(hass)
    try:
        client._data()
        check("pi-hole: nothing saved means no login", False)
    except RuntimeError as err:
        check("pi-hole: nothing saved means no login", "Halcyon's options" in str(err), str(err))
    async def options(part):
        f = await hass.config_entries.options.async_init(entry.entry_id)
        return await hass.config_entries.options.async_configure(f["flow_id"], {"pihole": part} if part is not None else {})
    f = await options({"pihole_host": "pi.hole:8080", "pihole_ssl": True, "pihole_password": "app-secret"})
    check("pi-hole: the options are saved", f["type"] == "create_entry", str(f.get("type")))
    await hass.async_block_till_done()
    d = client._data()
    check("pi-hole: the login comes from Halcyon's own options", d == {"host": "pi.hole:8080", "ssl": True, "verify_ssl": False, "api_key": "app-secret"}, str(d))
    await options({"pihole_host": "pi.hole:8080", "pihole_ssl": True})  # password left empty: the saved one stays
    await options(None)  # other options leave it alone
    await hass.async_block_till_done()
    check("pi-hole: an empty password or another save keeps the login", client._data()["api_key"] == "app-secret")
    await options({"pihole_host": ""})
    await hass.async_block_till_done()
    try:
        client._data()
        check("pi-hole: an empty address turns it off", False)
    except RuntimeError:
        check("pi-hole: an empty address turns it off", True)


async def phone_alerts(hass, entry):
    """The alerts about offline safety sensors and locks, with a phone that is registered as the app does it, and a push address on this computer."""
    from aiohttp import web
    from custom_components.halcyon import alerts
    from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er, label_registry as lr

    got, slow = [], []

    async def push(request):
        got.append(await request.json())
        if slow:
            await asyncio.sleep(1.5)
        return web.json_response({}, status=201)

    app = web.Application()
    app.router.add_post("/push", push)
    runner = web.AppRunner(app)
    await runner.setup()
    await web.TCPSite(runner, "127.0.0.1", 8198).start()
    owner = await hass.auth.async_create_user("Phone", group_ids=["system-users"])

    async def phone(name):
        done = await hass.config_entries.flow.async_init("mobile_app", context={"source": "registration"}, data={
            "app_id": "test", "app_name": "Test", "app_version": "1", "device_id": name, "device_name": name, "manufacturer": "Test", "model": "Test", "os_name": "Android", "os_version": "1",
            "supports_encryption": False, "app_data": {"push_token": name, "push_url": "http://127.0.0.1:8198/push"}, "user_id": owner.id, "webhook_id": f"hook-{name}"})
        await hass.async_block_till_done()
        return done["result"]

    one, two = await phone("Pixel"), await phone("Tablet")
    devs, ents = dr.async_get(hass), er.async_get(hass)
    of = {e.entry_id: d.id for e in (one, two) for d in dr.async_entries_for_config_entry(devs, e.entry_id)}
    tracker = next((e.entity_id for e in er.async_entries_for_config_entry(ents, one.entry_id) if e.domain == "device_tracker"), None)
    hass.states.async_set("person.ana", "home", {"friendly_name": "Ana", "device_trackers": [tracker]})
    hass.states.async_set("person.bo", "home", {"friendly_name": "Bo", "device_trackers": []})
    said = []
    hass.states.async_set("notify.old_bell", "unknown", {"friendly_name": "Old bell"})
    who = alerts.choices(hass)
    seen = []
    listener = type("S", (logging.Handler,), {"emit": lambda self, r: seen.append(r.getMessage()) if "halcyon/alerts.py" in r.getMessage() else None})()
    logging.getLogger("homeassistant.helpers.frame").addHandler(listener)  # Home Assistant says here what will stop working
    check("phone alerts: offers people with a phone, phones and other notifiers", {"person.ana": "Ana", f"device:{of[one.entry_id]}": "Pixel", f"device:{of[two.entry_id]}": "Tablet", "notify.old_bell": "Old bell"}.items() <= who.items()
          and "person.bo" not in who and not any(x.startswith("notify.mobile_app") for x in who), str(who))

    # the devices: one that always works, so that not the whole integration is offline, a hub, and what is behind it
    hall = ar.async_get(hass).async_create("Entrance hall").id

    def device(name, *entities, via=None):
        d = devs.async_get_or_create(config_entry_id=entry.entry_id, identifiers={("halcyon", name)}, name=name)
        d = devs.async_update_device(d.id, area_id=hall, via_device_id=via)
        out = []
        for domain, kind in entities:
            e = ents.async_get_or_create(domain, "halcyon", f"{name}-{domain}", device_id=d.id, suggested_object_id=name.lower().replace(" ", "_"))
            hass.states.async_set(e.entity_id, "off", {"device_class": kind} if kind else {})
            out.append(e.entity_id)
        return d.id, *out

    device("Always on", ("switch", None))
    smoke_key, smoke = device("Smoke detector", ("binary_sensor", "smoke"))
    bridge, _sensor = device("Bridge", ("sensor", None))
    lock_key, lock = device("Front door", ("lock", None), via=bridge)
    _key, leak = device("Leak sensor", ("binary_sensor", "moisture"), via=bridge)
    _key, plug = device("Plug", ("switch", None), via=bridge)
    clock = {"ahead": 0.0}
    real_now, alerts._now = alerts._now, lambda: real_now() + clock["ahead"]
    known = hass.data["halcyon_health"]

    def put(value, *entities):
        for x in entities:
            hass.states.async_set(x, value, dict(hass.states.get(x).attributes))

    async def look(watch, minutes=0):
        """Time goes by, and the watch looks. Returns the titles that came, and "-" for a message that was taken away."""
        clock["ahead"] += minutes * 60
        got.clear()
        await watch.look()
        await hass.async_block_till_done()
        return sorted("-" if x["message"] == "clear_notification" else x["title"] for x in got)

    async def watch(to=(f"device:{of[one.entry_id]}",), wait=15):
        w = alerts.Alerts(hass, list(to), wait)
        await w.load()
        w.start()
        return w

    async def reset(w):
        w.stop()
        await w.store.async_remove()

    w = await watch()
    put("unavailable", smoke)
    check("phone alerts: waits", await look(w) == [] and await look(w, 14) == [])
    now = await look(w, 2)
    text = got[0] if got else {}
    check("phone alerts: says what is offline, where, since when and what to try", now == ["Smoke detector is offline"] and text["message"].startswith("Smoke detector in Entrance hall, offline since ") and "change its battery" in text["message"], str(got))
    check("phone alerts: an ordinary message that opens a page", text.get("data", {}).get("url") == text.get("data", {}).get("clickAction") == "/" and not {"push", "priority", "ttl", "channel", "importance"} & text.get("data", {}).keys(), str(text.get("data")))
    check("phone alerts: once for each outage", await look(w, 60) == [] and await look(w, 3000) == [])
    put("unknown", smoke)
    check("phone alerts: unknown isn't back", await look(w, 10) == [] and smoke_key in w.told)
    put("off", smoke)
    first = await look(w)
    put("unavailable", smoke)
    check("phone alerts: back for a moment and gone again is the same outage", first == [] and await look(w, 30) == [])
    put("off", smoke)
    check("phone alerts: the message goes when the device is back", await look(w) == [] and await look(w, 3) == ["-"] and got[0]["data"]["tag"] == text["data"]["tag"] and not w.told and not w.sent, str(got))
    put("unavailable", smoke)
    clock["ahead"] = 0
    check("phone alerts: the next outage is told again", await look(w) == [] and await look(w, 16) == ["Smoke detector is offline"])

    # a restart of Home Assistant, and a reload of Halcyon
    w.stop()
    w = await watch()
    check("phone alerts: a restart or reload doesn't tell it again", list(w.told) == [smoke_key] and await look(w, 60) == [])
    w.after = alerts._now() + 300
    put("unavailable", lock)
    clock["ahead"] += 200
    early = await look(w)
    check("phone alerts: quiet after a start", early == [] and await look(w, 20) == ["Front door is offline"] and "locked" in got[0]["message"], str(got))

    # a whole hub: the lock was told already, and its message makes place for one about all of them
    put("unavailable", leak, plug)
    clock["ahead"] = w.after = 0
    now = await look(w, 16)
    check("phone alerts: a whole hub is one message", now == ["-", "Bridge is offline"] and "All 3 of its devices" in next(x for x in got if "title" in x)["message"] and "Front door" in next(x for x in got if "title" in x)["message"], str(got))
    put("on", plug)
    check("phone alerts: what is left of a hub isn't told again", await look(w, 60) == [])
    put("off", lock, leak)
    check("phone alerts: the hub's message goes when all of it is back", await look(w) == [] and await look(w, 3) == ["-"], str(w.told))

    # "I know about this"
    await known.know(f"offline:{smoke_key}", [smoke], 15)
    check("phone alerts: 'I know about this' takes the message away", await look(w) == ["-"] and await look(w, 60) == [])
    await known.forget({f"offline:{smoke_key}"})
    check("phone alerts: 'Count it again' does", await look(w) == ["Smoke detector is offline"])
    put("off", smoke, lock)
    await look(w); await look(w, 3)
    clock["ahead"] = 0
    put("unavailable", lock)
    await known.know(f"offline:{lock_key}", [lock], 15)
    check("phone alerts: silent about what someone knows already", await look(w, 30) == [])
    put("off", lock)
    await hass.async_block_till_done()
    await look(w); await look(w, 3)
    clock["ahead"] = 0

    # left out with the label, and what the alerts aren't about
    devs.async_update_device(smoke_key, labels={lr.async_get(hass).async_create("halcyon-hide").label_id})
    put("unavailable", smoke, plug)
    check("phone alerts: not about what is labelled halcyon-hide, or a plug", await look(w, 60) == [])
    devs.async_update_device(smoke_key, labels=set())
    put("off", smoke, plug)
    await reset(w)

    # people, several phones, and one that is gone
    clock["ahead"] = 0
    put("unavailable", smoke)
    w = await watch(("person.ana", f"device:{of[one.entry_id]}", f"device:{of[two.entry_id]}", "device:gone", "person.bo", "notify.old_bell"))
    missing = []
    handler = type("H", (logging.Handler,), {"emit": lambda self, r: missing.append(r.getMessage())})()
    logging.getLogger("custom_components.halcyon.alerts").addHandler(handler)
    now = await look(w, 16)
    check("phone alerts: each phone once, also through its owner", now == ["Smoke detector is offline"] * 2, str(got))
    check("phone alerts: one line in the log for each that is gone", sum("device:gone" in x for x in missing) == 1 and sum("person.bo" in x for x in missing) == 1, str(missing))
    await reset(w)
    missing.clear()
    w = await watch(("device:gone",))
    now = await look(w, 16)
    check("phone alerts: nobody reached, so it is tried again later, with nothing more in the log", now == [] and not w.told and await look(w, 40) == [] and len(missing) == 1, str(missing))
    w.to = [f"device:{of[one.entry_id]}"]
    check("phone alerts: and told when there is a phone again", await look(w, 40) == ["Smoke detector is offline"])
    await reset(w)
    logging.getLogger("custom_components.halcyon.alerts").removeHandler(handler)

    # a notifier that can't take a message away hears that the device is back
    async def bell(call):
        said.append((call.data.get("title"), call.data["message"]))
    if hass.services.has_service("notify", "send_message"):
        hass.services.async_remove("notify", "send_message")
    hass.services.async_register("notify", "send_message", bell)
    w = await watch(("notify.old_bell",))
    clock["ahead"] = 0
    await look(w, 16)
    put("off", smoke)
    await look(w); await look(w, 3)
    check("phone alerts: another notifier gets a short message when it is back", [x[0] for x in said] == ["Smoke detector is offline", "Smoke detector is back"], str(said))
    await reset(w)
    # in someone's own words, for the language of Home Assistant itself. The file is read for each message, so no restart
    words = Path(CFG) / "halcyon/translations/en.json"
    words.parent.mkdir(parents=True, exist_ok=True)
    words.write_text(json.dumps({"alerts.offline": "{name} doesn't answer", "alerts.in": "{area}: {kind}", "alerts.kind.smoke": "Smoke alarm", "alerts.back": "{name} answers again"}), encoding="utf-8")
    said.clear()
    put("unavailable", smoke)
    w = await watch(("notify.old_bell",))
    clock["ahead"] = 0
    await look(w, 16)
    put("off", smoke)
    await look(w); await look(w, 3)
    check("phone alerts: in your own words, and in English where you have none",
          [x[0] for x in said] == ["Smoke detector doesn't answer", "Smoke detector answers again"] and said[0][1].startswith("Entrance hall: Smoke alarm, offline since ")
          and "change its battery" in said[0][1] and said[1][1] == "It works again.", str(said))
    words.unlink()
    await reset(w)

    # by itself: the timer and the changes, with a wait of a second
    alerts._now, clock["ahead"] = real_now, 0
    was, alerts.STEADY, alerts.SOON = (alerts.STEADY, alerts.SOON), 1, .1
    w = await watch(wait=1 / 60)
    await asyncio.sleep(.3)
    got.clear()
    put("unavailable", smoke)
    await asyncio.sleep(2)
    first = [x.get("title") for x in got]
    put("off", smoke)
    await asyncio.sleep(2)
    check("phone alerts: work by themselves, with no page open", first == ["Smoke detector is offline"] and got[-1]["message"] == "clear_notification" and len(got) == 2, str(got))
    check("phone alerts: follow only what they depend on", smoke in w.watched and plug in w.watched and not any(x.startswith(("sun.", "person.")) for x in w.watched), str(w.watched))
    check("phone alerts: rest when nothing is wrong", w.timer is None)
    # a reload while a message is on its way
    slow.append(1)
    got.clear()
    put("unavailable", smoke)
    await asyncio.sleep(1.4)
    w.stop()
    stop = await alerts.async_setup(hass, True, [f"device:{of[one.entry_id]}"], 1 / 60)
    slow.clear()
    await asyncio.sleep(2)
    check("phone alerts: a reload while one is being sent doesn't send it twice", [x.get("title") for x in got] == ["Smoke detector is offline"], str(got))
    stop()
    put("off", smoke)
    w = await watch(wait=1 / 60)
    await asyncio.sleep(2)
    listening = len(known.listeners)
    put("unavailable", smoke)
    w.stop()
    got.clear()
    await asyncio.sleep(1.5)
    check("phone alerts: stop completely", not got and not w.timer and not w.unwatch and len(known.listeners) == listening - 1, str(got))
    alerts.STEADY, alerts.SOON = was

    # the options: off until someone turns them on, and never without a phone
    broken, alerts.Alerts = alerts.Alerts, None
    stop = await alerts.async_setup(hass, True, ["person.ana"], 15)
    alerts.Alerts = broken
    check("phone alerts: trouble in them doesn't stop Halcyon", stop is None)

    async def options(part):
        f = await hass.config_entries.options.async_init(entry.entry_id)
        f = await hass.config_entries.options.async_configure(f["flow_id"], {"phone_alerts": part} if part is not None else {})
        await hass.async_block_till_done()
        return f
    check("phone alerts: off by default", not known.listeners and not hass.config_entries.async_entries("halcyon")[0].options.get("offline_alerts"))
    f = await options({"offline_alerts": True})
    check("phone alerts: not without someone who gets them", f["type"] == "form" and f["errors"] == {"base": "alerts_to"}, str(f.get("errors")))
    hass.config_entries.options.async_abort(f["flow_id"])
    f = await options({"offline_alerts": True, "offline_alerts_to": ["person.ana"], "offline_alerts_wait": 20})
    kept = dict(hass.config_entries.async_entries("halcyon")[0].options)
    check("phone alerts: on with the options", f["type"] == "create_entry" and kept["offline_alerts"] is True and kept["offline_alerts_wait"] == 20 and len(known.listeners) == 1, str(kept))
    await options(None)
    kept = dict(hass.config_entries.async_entries("halcyon")[0].options)
    check("phone alerts: a reload leaves one watch, and the other options leave them alone", kept.get("offline_alerts_to") == ["person.ana"] and len(known.listeners) == 1, str(kept))
    await alerts.Store(hass, 1, alerts.STORE).async_save({"told": {"x": {"tag": "halcyon-x"}}, "sent": {"halcyon-x": {"to": ["action:mobile_app_pixel"], "name": "x"}}})
    got.clear()
    await options({"offline_alerts": False})
    check("phone alerts: turned off, they stop and take their messages away", not known.listeners and [x["message"] for x in got] == ["clear_notification"] and await alerts.Store(hass, 1, alerts.STORE).async_load() is None, str(got))

    for e in (one, two):
        await hass.config_entries.async_remove(e.entry_id)
    for x in (smoke, lock, leak, plug, "person.ana", "person.bo", "notify.old_bell"):
        hass.states.async_remove(x)
    await runner.cleanup()
    check("phone alerts: use nothing that Home Assistant is about to remove", not seen, str(seen))
    await alerts.Store(hass, 1, alerts.STORE).async_save({"told": {"kept": {"known": "offline:kept"}}, "sent": {}})  # for the second boot
    hass.config_entries.async_update_entry(hass.config_entries.async_entries("halcyon")[0], options={"offline_alerts": True, "offline_alerts_to": ["person.ana"]})


asyncio.run(main())
