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
        check("after restart: dark default is Halcyon Glass", hass.data.get("frontend_default_dark_theme") == "Halcyon Glass", hass.data.get("frontend_default_dark_theme"))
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
    check("10 Halcyon themes added", len(halcyon) == 10, ", ".join(halcyon))
    check("user's own theme kept", "Mine" in themes)
    check("themes have light and dark", all("modes" in themes[t] for t in halcyon))
    sunset = themes.get("Sunset", {})
    check("a short theme is filled in from its base", "halcyon-extends" not in sunset and sunset.get("modes", {}).get("light", {}).get("primary-color") == "#ff7a59" and len(sunset.get("modes", {}).get("dark", {})) > 50, str(sunset)[:200])

    urls = [u for u in hass.data["frontend_extra_module_url"].urls]
    check("strategies, UI layer, theme menu and cards loaded on every page", all(any(m in u for u in urls) for m in ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-theme-menu.js", "halcyon-cards.js")), str(urls))

    async with aiohttp.ClientSession() as s:
        for path in ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-ui.css", "halcyon-theme-menu.js", "halcyon-cards.js", "halcyon-editor.js", "halcyon-wizard.js", "halcyon-wizard-build.js", "halcyon-wizard-after.js", "fonts/figtree/figtree-latin.woff2"):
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

    # a Halcyon house default must survive "Reload themes" (which only knows configuration.yaml)
    await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Glass"}, blocking=True)
    await hass.services.async_call("frontend", "set_theme", {"name": "Halcyon Glass", "mode": "dark"}, blocking=True)
    await hass.async_block_till_done()
    check("house default set", hass.data["frontend_default_theme"] == "Halcyon Glass")
    await hass.services.async_call("frontend", "reload_themes", {}, blocking=True)
    await hass.async_block_till_done()
    themes = hass.data["frontend_themes"]
    check("themes back after reload", len([t for t in themes if t.startswith("Halcyon ")]) == 10 and "Mine" in themes)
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
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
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

    await hass.async_stop()
    failed = [k for k, v in results.items() if not v]
    print("RESULT", "all passed" if not failed else "failed: " + ", ".join(failed), flush=True)
    sys.exit(1 if failed else 0)


asyncio.run(main())
