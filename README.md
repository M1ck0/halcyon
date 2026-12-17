<img src="custom_components/halcyon/brand/icon@2x.png" alt="The Halcyon icon" width="88">

# Halcyon

Themes, cards and a pop-up for Home Assistant, plus a matching look for Home Assistant's own pages. Use all of it, or only the parts you like.

![The Halcyon Home dashboard in the Glass theme](docs/screenshots/hero.webp)

*Halcyon Glass, dark. The screenshots come from a demo home with made-up devices.*

## Build the dashboard you want

The cards fit any layout: a wall tablet with no scrolling, a phone, a column per room, a page for energy and cameras. All four below use the same cards, in four different themes.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/layout-wall.webp" alt="A wall tablet layout in Tactile light"><br><b>Wall tablet</b>, Tactile light</td>
<td width="50%"><img src="docs/screenshots/layout-phones.webp" alt="A phone layout in three themes"><br><b>Phone</b>, Tactile, Glass and Night</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/layout-rooms.webp" alt="A column for each room in Modern dark"><br><b>A column per room</b>, Modern dark</td>
<td width="50%"><img src="docs/screenshots/layout-control.webp" alt="Energy, security and cameras in Night"><br><b>Energy, security and cameras</b>, Night</td>
</tr>
</table>

The YAML for each one is in **[Example layouts](docs/layouts.md)**. Copy it and swap in your own devices.

## What you get

- **Ten themes**, each with a light and a dark mode: Modern, Mono, Mission, Tactile, Dot, Monochrome, Minimal, Condensed, Glass and Night.
- **Nineteen cards**, each with a [visual editor](docs/visual-editor.md) that covers nearly every option, colours and spacing included. You'll find them under **Add card**, along with [ready-made setups](docs/cards.md#ready-made-setups) such as the Home layout's All devices section.
- **Device panels** for air conditioners, heaters, fans, purifiers, TVs and vacuums, with the controls each device has. You can build your own from blocks.
- **The Halcyon pop-up**, which opens those panels when you tap a device. Use it from any card, or turn it on everywhere.
- **Two ready-made dashboards** that build themselves from your areas and devices.
- **Home Assistant's own pages** in the same style: the sidebar, Settings, lists, History, Activity, dialogs and menus.
- **A theme menu** in every dashboard's header. Each person picks their own style and light or dark, and nobody else's changes. Home Assistant keeps the choice on their account, so it follows them to every device they sign in on. A shared screen like a wall tablet gets its own look by signing in as its own user.
- **Kiosk mode** for wall panels: add `?kiosk` to any dashboard's address.

There's nothing else to install. You don't need card-mod or other custom cards, and you don't edit `configuration.yaml`.

The themes and the restyled pages apply only while a Halcyon theme is selected. With any other theme, Home Assistant looks stock, and the cards still work.

## Install

From the Marketplace (Home Assistant 2026.12 or newer):

1. Go to **Settings > Marketplace** and select **Add from link**. Paste `https://github.com/M1ck0/halcyon` and select **Add**. The first time, Home Assistant asks you to connect a GitHub account. Halcyon is waiting to join the Marketplace catalog; once it's in, you can search for it there and you won't need GitHub.
2. Open **Halcyon** in the Marketplace and select **Install**. Home Assistant then offers to set it up: select **Submit**. If it doesn't, go to **Settings > Devices & services > Add integration > Halcyon**.
3. Pick a Halcyon theme from the theme menu in a dashboard header, or in your profile.

In the integration's options (**Settings > Devices & services > Halcyon > Configure**) you can also:

- give a dashboard a theme of its own (`halcyon-home=Halcyon Glass`), shown to everyone whatever theme they picked, in their own light or dark,
- or let a dashboard follow each person's style (`halcyon-home=match`): their Halcyon theme, or the Halcyon theme with the same style name as a theme from another set,
- use Halcyon pop-ups on every card.

To install without a GitHub account, download the zip from the [latest release](https://github.com/M1ck0/halcyon/releases/latest), copy its `custom_components/halcyon` folder into the `custom_components` folder of your config, restart Home Assistant, then add the integration under **Settings > Devices & services > Add integration > Halcyon** and follow step 3.

## Guides

| Guide | What's in it |
| --- | --- |
| [Build the Home layout](docs/home-layout.md) | The dashboard at the top of this page, step by step, without YAML |
| [Example layouts](docs/layouts.md) | Four dashboards to copy: a wall tablet, a phone, a column per room, energy and cameras |
| [The visual editor](docs/visual-editor.md) | Every card's form: the preview sizes, Style, and lists you edit as rows |
| [Cards](docs/cards.md) | All nineteen cards and their options |
| [The six-device card](docs/devices-card.md) | The All devices card from the Home layout, option by option |
| [Device panels](docs/device-panels.md) | The full panel for one device, and how to build your own |
| [The Halcyon pop-up](docs/popup.md) | Turning it on, and pop-ups of your own |
| [Phones](docs/phones.md) | Tabs at the bottom, an app-like layout without the top bar, and the welcome card's phone header |
| [Make your own](docs/customise.md) | Your own theme, your own card, and changing Halcyon itself |
| [When a card doesn't work](docs/reporting-problems.md) | What to collect before you open an issue |
| [Changelog](CHANGELOG.md) | What changed in each release |

## Ten themes

![The dashboard in all ten themes, dark](docs/screenshots/home-desktop-dark.webp)

Most themes change colour, type and shape. Two also change how much you see:

- **Condensed** fits the most on a screen. It has the least padding, the smallest gaps and nearly square corners, and smaller badges.
- **Minimal** shows the least. Tiles and buttons drop their icons, descriptions and extra numbers, so you see each name and its state.

<details><summary>The same in light mode</summary>

![The dashboard in all ten themes, light](docs/screenshots/home-desktop-light.webp)

</details>

<details><summary>On phones</summary>

![The dashboard on phones in all ten themes, dark](docs/screenshots/home-phone-dark.webp)
![The dashboard on phones in all ten themes, light](docs/screenshots/home-phone-light.webp)

</details>

## Cards

![Energy, security and more in all ten themes](docs/screenshots/cards-desktop-dark.webp)

Nineteen cards, each with a visual editor: a greeting, weather, devices, rooms, climate, a TV remote, media, modes, energy, network, sensors, people, security, lights, an agenda, a vacuum, a camera, and a page card that puts any of them next to a device panel. Every card takes your own accent colour and your own CSS, so you don't need card-mod.

**[See every card and its options](docs/cards.md)**

## Device panels and the pop-up

![The device panel for an air conditioner in all ten themes](docs/screenshots/popup-phone-dark.webp)

A device panel puts everything about one device on one card: its state in plain words, the target temperature, tiles with readings, and buttons for each mode. It fills itself in from what Home Assistant knows about the device, so it works with most brands without setup.

Tap a device on a Halcyon card and the Halcyon pop-up opens its panel. Lights get a brightness slider and colours, sensors a chart, and alarms their arm buttons. You can use the pop-up from Home Assistant's own cards too, or turn it on everywhere.

**[Device panels](docs/device-panels.md)** · **[The Halcyon pop-up](docs/popup.md)**

## Ready-made dashboards

Go to **Settings > Dashboards > Add dashboard**. Under **Community dashboards** you'll find two Halcyon layouts:

- **Halcyon Home**, the one at the top of this page. The greeting and what's playing sit beside the weather and modes. Your devices sit beside the thermostat. Energy, the camera and security share the last row.
- **Halcyon**: a greeting, your scenes and a Room card for each area, then climate, media, people, security, vacuum, energy and your calendar.

Both fill themselves in from your areas and devices, and they update when you add a device. Press the pencil to change the title, the number of columns, which rooms appear and which devices to leave out. When you want to move or edit single cards, choose **Take control** from that form's menu.

**[Step by step: build the Home layout without YAML](docs/home-layout.md)**. Its last section lists every option for YAML.

## Home Assistant's own pages

![Settings on phones in all ten themes](docs/screenshots/settings-phone-light.webp)

<details><summary>Settings, Entities and Devices & services on a computer</summary>

![Settings in all ten themes](docs/screenshots/settings-desktop-dark.webp)
![Entities in all ten themes, light](docs/screenshots/entities-desktop-light.webp)
![Devices and services in all ten themes](docs/screenshots/integrations-desktop-dark.webp)

</details>

## Make your own

Write a theme in a few lines that starts from a Halcyon theme and changes only what you want, or build your own card on Halcyon's building blocks. **[Make your own](docs/customise.md)** shows both.

## Requirements

Home Assistant 2026.12 or newer, in a browser that runs Home Assistant's current frontend: Chrome, Edge, Firefox and Safari from the last few years, and the Home Assistant apps. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

Halcyon loads as three small scripts and a style sheet, compressed, that your browser keeps until they change. A card only redraws when one of its own devices changes, so large homes stay fast.

## Something not working?

Open the dashboard, open the browser console and run `Halcyon.report()`. It copies the versions, your browser and each card's settings and device states, with tokens, keys, addresses, locations and links removed. Paste it into a [new issue](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml). [When a card doesn't work](docs/reporting-problems.md) walks you through it.

If something is hard to use with a keyboard, a screen reader, zoom or because of its colours, read [Accessibility](ACCESSIBILITY.md) for what works, what we know is missing, and how to [report a barrier](https://github.com/M1ck0/halcyon/issues/new?template=accessibility.yml).

## Questions, ideas and your dashboards

Use [Discussions](https://github.com/M1ck0/halcyon/discussions): ask in [Q&A](https://github.com/M1ck0/halcyon/discussions/categories/q-a), suggest a card, theme or device panel in [Ideas](https://github.com/M1ck0/halcyon/discussions/categories/ideas), and post a screenshot of what you built in [Show and tell](https://github.com/M1ck0/halcyon/discussions/categories/show-and-tell). Issues are for things that are broken. Want to help build it? Read [Contributing](CONTRIBUTING.md).

## Turning it off

- **For everyone**: remove the integration under **Settings > Devices & services**.
- **On one browser**: open the browser console, run `localStorage.setItem("halcyon-ui-off", "1")` and reload. Remove that entry to turn it back on.

## After a Home Assistant update

Halcyon styles Home Assistant's own pages from the outside and doesn't change any of its files. A new Home Assistant version can still move things, and then a page may look stock until the next Halcyon release. Your devices, automations and dashboards keep working either way.

Once a week, a test installs Halcyon into a fresh copy of the current Home Assistant and of the beta, so I usually see those changes before you do.

## Licence

MIT. The bundled fonts (Figtree, Nunito, JetBrains Mono and Doto) are under the SIL Open Font License; each font folder holds its licence. The weather videos come from Pexels and are used under the [Pexels licence](https://www.pexels.com/license/).

The garden in the camera screenshots is a [CC0 photo by Abraham](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg) from Wikimedia Commons.
