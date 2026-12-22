"""Install Halcyon into a fresh Home Assistant through its setup screen and check what it promises.

Run inside the Home Assistant container with the config folder at /cfg (see .github/workflows/validate.yml).
Pass "restart" for the second boot, which checks that a Halcyon house default survives a restart.
"""
import asyncio
import gzip
import json
import sys
from pathlib import Path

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
    hass = await bootstrap.async_setup_hass(RuntimeConfig(config_dir=CFG, skip_pip=True, safe_mode=False, recovery_mode=False, verbose=False, log_rotate_days=None, log_file=None, log_no_color=True, debug=False, open_ui=False))
    await hass.async_start()
    await hass.async_block_till_done()

    if len(sys.argv) > 1 and sys.argv[1] == "restart":
        # second boot: the entry exists and the saved house default is a Halcyon theme
        check("after restart: default is Halcyon Glass", hass.data["frontend_default_theme"] == "Halcyon Glass", hass.data["frontend_default_theme"])
        own = hass.data["frontend_themes"].get("Halcyon Seaside", {})
        check("after restart: a theme from the theme editor is still there", own.get("modes", {}).get("light", {}).get("halcyon-accent") == "#0a7d8c" and own.get("halcyon-author") == "Ana", str(own)[:200])
        check("after restart: it is still the dark default", hass.data.get("frontend_default_dark_theme") == "Halcyon Seaside", hass.data.get("frontend_default_dark_theme"))
        known = hass.data["halcyon_health"].items
        check("after restart: what someone knows about on the Health card is still known", list(known) == ["offline:kept"], str(known))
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

    async with aiohttp.ClientSession() as s:
        for path in ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-ui.css", "halcyon-theme-menu.js", "halcyon-arrange.js", "halcyon-cards.js", "halcyon-editor.js", "halcyon-wizard.js", "halcyon-wizard-build.js", "halcyon-wizard-after.js", "halcyon-theme-editor.js", "halcyon-theme-model.js", "fonts/figtree/figtree-latin.woff2"):
            async with s.get(f"http://127.0.0.1:{PORT}/halcyon_static/{path}") as r:
                body = await r.read()
                check(f"serves {path}", r.status == 200 and len(body) > 1000, f"{r.status}, {len(body)} bytes")
                kind = {"js": "javascript", "css": "text/css"}.get(path.rsplit(".", 1)[1])
                if kind:
                    check(f"sends the small copy of {path}", r.headers.get("Content-Encoding") == "gzip" and kind in r.content_type
                          and len(body) < (Path(CFG) / "custom_components/halcyon/frontend" / path).stat().st_size, str(dict(r.headers)))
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

    # the option "Style Home Assistant's own pages": off leaves only that script out, on brings it back
    for on in (False, True):
        of = await hass.config_entries.options.async_init(entry.entry_id)
        await hass.config_entries.options.async_configure(of["flow_id"], {"popups_everywhere": True, "restyle_pages": on})
        await hass.async_block_till_done()
        entry = hass.config_entries.async_entries("halcyon")[0]
        urls = [u for u in hass.data["frontend_extra_module_url"].urls]
        check(f"page styling {'on' if on else 'off'}", any("halcyon-ui.js" in u for u in urls) == on and any("halcyon-cards.js" in u for u in urls), str(urls))

    await hass.config_entries.async_unload(entry.entry_id)
    urls = [u for u in hass.data["frontend_extra_module_url"].urls]
    check("unload removes the page scripts", not any("halcyon" in u for u in urls), str(urls))
    check("unload removes the setup wizard", page() is None, str(page()))
    check("unload removes the theme editor", "halcyon-themes" not in hass.data["frontend_panels"])
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    check("themes from the theme editor are there after a reload", "Halcyon Seaside" in hass.data["frontend_themes"] and "halcyon-themes" in hass.data["frontend_panels"])
    check("Health card: what is known is there after a reload", list(hass.data["halcyon_health"].items) == ["offline:kept"], str(hass.data["halcyon_health"].items))
    check("setup wizard keeps its answers after a reload", hass.data["halcyon_wizard"]["state"].get("answers") == {"mode": "simple"} and page(), str(page()))
    check("reload works (static path not registered twice)", entry.state.value == "loaded", entry.state.value)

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
    check("an edit refreshes the gzip copy after a reload", gz.endswith("window.__halcyonInstallTest = 1;\n"))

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
        await ask(admin, "know", **one)
        check("Health card: undo", await told() == {"offline:abc"} and await ask(admin, "forget", key="offline:abc") is True and await told() == set() and not known.items)
        await ask(admin, "know", key="offline:kept", entities=["switch.kept"])
        await told()
        await guest.close()
        await hass.async_block_till_done()
        check("Health card: a closed page is no longer told", not known.listeners, str(known.listeners))


asyncio.run(main())
