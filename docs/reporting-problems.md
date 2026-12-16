# When a card doesn't work

A card that shows nothing, shows the wrong thing or looks broken can usually be fixed in one release, as long as the issue says which device it is and what Home Assistant tells the card about it. This page shows you how to collect that in about two minutes.

## Before you open an issue

1. **Refresh the page.** Each Halcyon update changes the address of its files, so a normal refresh gets the new ones. If the card still looks old, reload without the cache: Ctrl+Shift+R on a computer (Cmd+Shift+R on a Mac), or in the Home Assistant app, Settings > Companion app > Debugging > Reset frontend cache.
2. **Check the version.** Settings > Devices & services > Halcyon shows it. If the Marketplace offers an update, install it first: the problem may already be fixed.
3. **Look for an existing issue** with the card's name in [the issue list](https://github.com/M1ck0/halcyon/issues). A thumbs-up and your report as a comment help more than a second issue.
4. **Check if Halcyon causes it.** Switch to Home Assistant's default theme in your profile. If Home Assistant's own pages still look wrong, the cause is probably Home Assistant or another plugin, such as card-mod.

## Collect the details

Open the dashboard with the broken card, then open the browser console:

- **Chrome, Edge or Firefox on a computer**: F12, or right-click the page > Inspect, then the Console tab.
- **Safari on a Mac**: turn on Settings > Advanced > Show features for web developers, then press Option+Cmd+C.
- **Phone or tablet**: open the same dashboard on a computer if the problem shows there too. If it only happens on the phone, skip the console and send a screenshot plus the device and app version.

Type this into the console and press Enter:

```js
Halcyon.report()
```

The report is copied to your clipboard. It holds the Halcyon and Home Assistant versions, your browser and screen size, the theme, and for every Halcyon card on the page its settings and what each of its entities reports. Picture links, tokens, keys, passwords, addresses and locations are removed before it is copied. Read it once before you paste it anyway: names of rooms and devices stay in.

While the console is open, copy any red lines that mention `halcyon`. They tell us where the code broke.

## Open the issue

Use [New issue > Card or page problem](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml) and fill in:

- **What you expected and what you see.** "The climate dial shows 0° while the thermostat is at 21°" beats "climate card broken".
- **The device**: brand and model, and the integration it uses (shown in the report as `platform`, such as `androidtv_remote` or `tado`).
- **The report** from `Halcyon.report()`.
- **A screenshot** of the card. Crop it to the card if the rest of the page shows things you'd rather keep private.
- **Console errors**, if there were any.

Cameras: never paste a stream address or a link with `token=` in it. The report leaves them out for this reason.

## A device that isn't supported yet

Some cards need to know how a device works, such as the key names of a TV remote. If your device doesn't respond, say what the device's own Home Assistant page can do with it (for example "Developer tools > Actions > remote.send_command with command `KEY_UP` works"). The remote card already takes your own key names:

```yaml
type: custom:halcyon-remote-card
entity: remote.my_tv
commands:
  up: KEY_UP
  ok: KEY_ENTER
```

Write in the issue which names worked, and the next release can know them for everyone.
