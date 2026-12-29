[Docs](../README.md) › [Reference](README.md) › What Halcyon reads, stores and sends

# What Halcyon reads, stores and sends

Halcyon is mostly cards and themes that run in your browser. A small part runs inside Home Assistant. This page lists everything in it that reaches beyond the cards, so you can decide what you are comfortable with. All of it is open: the code is in [custom_components/halcyon](../../custom_components/halcyon).

**In short:** Halcyon has no account, no analytics and no update check, and it sends nothing about you to the project. The only things that talk to the internet are the ones in [What your browser asks other sites](#what-your-browser-asks-other-sites), and the first of them is off until you turn it on.

## Pi-hole: the lists the integration doesn't have

Home Assistant's Pi-hole integration gives counters, such as queries and ads blocked. It has no lists, such as the sites blocked most or the busiest devices. Halcyon's ad blocking cards and the Adaptive card's `lists` block (`source: pihole`) get those from Pi-hole itself.

- **Where the login comes from.** You enter it in Halcyon's own options, under **Pi-hole**: the address and an app password (a password field). Halcyon keeps them in its own settings and never reads another integration's settings, including the Pi-hole integration's.
- **Where it goes.** To the Pi-hole you configured, and nowhere else. Halcyon logs in to Pi-hole's own API (`/api/auth`), reads the top sites, the top devices, the summary and the history, and logs out again when Home Assistant stops. Pi-hole 6 is needed; Pi-hole 5 has no such API.
- **Who can ask.** Only a signed-in administrator. The two commands are `halcyon/pihole_top` and `halcyon/pihole_stats`, and the password never reaches your browser.
- **Read only.** It changes nothing on Pi-hole. The pause buttons on the ad blocking page call the Pi-hole integration's own `pi_hole.disable` action through Home Assistant, as any button would.
- **Gentle.** One session, answers kept for a minute, and a pause of ten minutes when Pi-hole says all its sessions are taken.

Without an address in Halcyon's options, or when Pi-hole refuses, the cards show the reason and fall back to the integration's sensors. The code is [pihole.py](../../custom_components/halcyon/pihole.py).

## Trust and custom integrations

Home Assistant doesn't sandbox its integrations. Any custom integration, Halcyon included, runs as Python inside Home Assistant with the same rights as Home Assistant itself: it can read every saved login and it can reach the network. That is true of every custom integration you install, not only this one.

- Install custom integrations only from authors you trust, or whose code you have read. Halcyon's is short and open, see [Check it yourself](#check-it-yourself).
- Give each service its own login. Pi-hole 6 lets you create a separate app password just for Home Assistant, which you can revoke without touching your main one.
- Halcyon uses only the Pi-hole app password you give it in its own options, as described above, and no other integration's login.

## What Halcyon stores in Home Assistant

Everything is in Home Assistant's own `.storage` folder, so it is in your backups. Removing the integration removes the first, second and fourth file below; the themes you made stay, so they are back when Halcyon is. Your `configuration.yaml` and your theme files are never written to.

| File | What is in it | Who can change it |
| --- | --- | --- |
| `.storage/halcyon.health` | What you said you know about on the Health card | Administrators |
| `.storage/halcyon.alerts` | Which offline devices a phone alert was already sent for | Halcyon |
| `.storage/halcyon.themes` | The themes you made or imported in the theme editor | Administrators |
| `.storage/halcyon.wizard` | The setup wizard's answers, which dashboard it made, and the copy from before its last change | Administrators |

Halcyon also reads, and never writes, your own texts in `<config>/halcyon/translations`, see [Languages](languages.md). It adds its themes to Home Assistant in memory, so they come back after **Reload themes**. It also keeps compressed copies of its own scripts next to them, so browsers download less, see [Performance](performance.md).

## What it sends to your phone

Nothing, until you turn on **Tell me when a safety sensor or lock is offline** under [Integration options](integration-options.md). Then it sends a message through the notify actions Home Assistant already has, to the people or phones you picked, and nowhere else. See [Phone alerts](../cards/health.md#phone-alerts).

## What your browser asks other sites

| When | What is asked | Of whom |
| --- | --- | --- |
| A Media card has `lookup: true` (off unless you turn it on) | The title of what is playing, for posters and episode details | TVmaze for a series, Wikipedia and Wikidata for a film, and MetaHub for pictures. Sent without a referrer |
| A player has `artwork` with a link to another site (nothing is set unless you do) | The picture at that link, and nothing else | The site in the link you or your helper gave |
| You play a favourite that is a YouTube playlist on a Chromecast or Roku | The playlist's address, to find a video in it | YouTube (`oembed`) |
| An administrator presses **Show community themes** in the theme editor | The list of themes, and then a theme file if they press **Import** on one. Nothing is sent but the address, with no cookies and no referrer. The files are those of this repository at the tag of the installed version | `raw.githubusercontent.com` (GitHub) |

Nothing else leaves your network. In particular, a camera's picture is fetched from the address Home Assistant gives it, and the theme editor's fonts come from Halcyon's own files.

## What it reads when you print an automation

[Print an automation](print-an-automation.md) asks Home Assistant for that automation, its saved runs and the names of your devices, with the rights of the administrator who pressed the button. The page is made in your browser and nothing is stored or sent. A print holds the names of your devices and people, and whatever is written in the automation, such as a webhook's address, so look it over before you share one.

## What your browser keeps

A few small settings stay in the browser's own storage on that device, and none of them leaves it: the card editor's "show all options" choice, the TV touchpad's mode, the speaker you picked last for a favourite, how long the theme menu waits before it glances at the page, the loading screen's colours, media details found by `lookup`, which parts you print of an automation, which pages needed a card with a file of its own (for a month, so the file is asked for right away the next time), and the switch that turns the styling off (see [Install](../getting-started/install.md)).

## Check it yourself

- The only file in the integration that makes requests to another host is `pihole.py`. In a terminal: `grep -n "aiohttp\|clientsession" custom_components/halcyon/*.py`.
- Every address the cards in your browser can call: `grep -n "https\?://" custom_components/halcyon/frontend/*.js`.
- Your browser's network tab shows the same while you use a card.

If you find something that isn't on this page, please report it. For something private or risky, use the private route in [SECURITY.md](../../SECURITY.md).

## Related

- [Integration options](integration-options.md)
- [Phone alerts](../cards/health.md#phone-alerts)
- [Ready-made setups](../cards/ready-made-setups.md): Ad blocking
- [Report a problem](../help/report-a-problem.md)
