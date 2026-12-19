<img src="custom_components/halcyon/brand/icon@2x.png" alt="The Halcyon icon" width="88">

# Halcyon

[![Latest release](https://img.shields.io/github/v/release/M1ck0/halcyon)](https://github.com/M1ck0/halcyon/releases/latest) [![Home Assistant 2026.12 or newer](https://img.shields.io/badge/Home%20Assistant-2026.12%2B-41BDF5)](#requirements) [![Validate](https://github.com/M1ck0/halcyon/actions/workflows/validate.yml/badge.svg)](https://github.com/M1ck0/halcyon/actions/workflows/validate.yml) [![MIT licence](https://img.shields.io/github/license/M1ck0/halcyon)](LICENSE)

Themes, cards and a pop-up for Home Assistant, plus a matching look for Home Assistant's own pages. Use all of it, or only the parts you like.

<img src="docs/screenshots/hero.webp" width="600" alt="The Halcyon Home dashboard in the Glass theme">

*Halcyon Glass, dark. The screenshots come from a demo home with made-up devices.*

**[Install](#install)** · [Themes](#ten-themes) · [Cards](#cards) · [The Adaptive card](#the-adaptive-card) · [Ready-made dashboards](#ready-made-dashboards) · [Guides](#guides) · [Requirements](#requirements) · [Something not working?](#something-not-working)

## Build the dashboard you want

The cards fit any layout: a wall tablet that fits one screen, a phone, a column per room, a page for energy and cameras. All four below use the same cards, in four different themes.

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

- **Ten themes**: Modern, Mono, Mission, Tactile, Dot, Monochrome, Minimal, Condensed and Glass, each with a light and a dark mode, and Night, which is dark only.
- **Twenty cards**, each with a [visual editor](docs/visual-editor.md) that covers nearly every option, colours and spacing included. You'll find them under **Add card**, along with [ready-made setups](docs/cards.md#ready-made-setups) such as the Home layout's All devices section.
- **[The Adaptive card](#the-adaptive-card)**, one card for any device. Pick a device and it works out the controls, readings, settings and alerts by itself, then lets you change every part of it.
- **[The Favourites card](docs/favorites.md)**: your favourite music as pictures. Tap one and pick the speaker, or play it on several at once.
- **The Halcyon pop-up**, which opens those panels when you tap a device. Use it from any card, or turn it on everywhere.
- **Two ready-made dashboards** that build themselves from your areas and devices.
- **Home Assistant's own pages** in the same style: the sidebar, Settings, lists, History, Activity, dialogs and menus.
- **A theme menu** in every dashboard's header. Each person picks their own style, light or dark, and gradients on or off, and nobody else's changes. Home Assistant keeps the choice on their account, so it follows them to every device they sign in on. A shared screen like a wall tablet gets its own look by signing in as its own user.
- **Kiosk mode** for wall panels: add `?kiosk` to any dashboard's address.

There's nothing else to install. You don't need card-mod or other custom cards, and you don't edit `configuration.yaml`.

The themes and the restyled pages apply only while a Halcyon theme is selected. With any other theme, Home Assistant looks stock, and the cards still work.

## Install

Halcyon is an integration for Home Assistant 2026.12 or newer. You install it once, and there's no YAML to edit.

There are three ways to install it.

### From the Marketplace (recommended)

1. Go to **Settings > Marketplace** and select **Add from link**. Paste `https://github.com/M1ck0/halcyon` and select **Add**. The first time, Home Assistant asks you to connect a GitHub account. Halcyon is waiting to join the Marketplace catalog; once it's in, you can search for it there and you won't need GitHub.
2. Open **Halcyon** in the Marketplace and select **Install**. Home Assistant then offers to set it up: select **Submit**. If it doesn't, go to **Settings > Devices & services > Add integration > Halcyon**.
3. Pick a Halcyon theme from the theme menu in a dashboard header, or in your profile.

### With HACS

Add `https://github.com/M1ck0/halcyon` as a custom repository of the type **Integration**, install **Halcyon**, restart Home Assistant, then add the integration under **Settings > Devices & services** and pick a Halcyon theme, as in step 3 above.

### By hand

Without a GitHub account: download the zip from the [latest release](https://github.com/M1ck0/halcyon/releases/latest), copy its `custom_components/halcyon` folder into the `custom_components` folder of your config, restart Home Assistant, then add the integration under **Settings > Devices & services > Add integration > Halcyon** and follow step 3.

### Options

In the integration's options (**Settings > Devices & services > Halcyon > Configure**) you can also:

- give a dashboard a theme of its own (`halcyon-home=Halcyon Glass`), shown to everyone whatever theme they picked, in their own light or dark,
- or let a dashboard follow each person's style (`halcyon-home=match`): their Halcyon theme, or the Halcyon theme with the same style name as a theme from another set,
- use Halcyon pop-ups on every card.

## Guides

Start here:

| Guide | What's in it |
| --- | --- |
| [Build the Home layout](docs/home-layout.md) | The dashboard at the top of this page, step by step, without YAML |
| [Example layouts](docs/layouts.md) | Four dashboards to copy: a wall tablet, a phone, a column per room, energy and cameras |
| [Cards](docs/cards.md) | All twenty cards and their options |
| [Questions people ask](docs/faq.md) | Themes, card-mod, YAML, other cards, updates, browsers and speed, in short answers |
| [When a card doesn't work](docs/reporting-problems.md) | Common problems, and what to collect before you open an issue |

Reference and making it your own:

| Guide | What's in it |
| --- | --- |
| [The visual editor](docs/visual-editor.md) | Every card's form: Simple and All settings, what a card needs, click the card to find a setting, preview states, Style, and what each card has |
| [The six-device card](docs/devices-card.md) | The All devices card from the Home layout, option by option |
| [The Adaptive card](docs/device-panels.md) | One card for any device: what it picks, how to change it, your own picture, your own actions, and its editor |
| [The Favourites card](docs/favorites.md) | Your favourite music as pictures, played on the speaker you pick |
| [Set up your TV](docs/tv.md) | Which integration to add for the arrows, apps, typing and what's playing, and when you need ADB |
| [The Halcyon pop-up](docs/popup.md) | Turning it on, and pop-ups of your own |
| [Phones](docs/phones.md) | Tabs at the bottom, an app-like layout without the top bar, and the welcome card's phone header |
| [Make your own](docs/customise.md) | Your own theme, your own card, and changing Halcyon itself |
| [For AI agents](docs/ai-agents.md) | Everything an AI agent needs to build a Halcyon dashboard: every card's options, gotchas, checks, and when to open an issue |
| [Changelog](CHANGELOG.md) | What changed in each release |

## Ten themes

<img src="docs/screenshots/home-desktop-dark.webp" width="640" alt="The dashboard in all ten themes, dark">

Each theme changes colour, type and shape. Condensed and Minimal also change how much you see:

- **Modern**: the original Halcyon look.
- **Mono**: off-white and black, a butter-yellow accent, flat, in the Figtree font.
- **Mission**: near-black panels with hairline frames and lime, every letter in JetBrains Mono.
- **Tactile**: soft raised surfaces and pressed-in wells, orange, in the Nunito font.
- **Dot**: white cards and coral red, every letter in the Doto dot-matrix font, with dotted bars.
- **Monochrome**: black, white and greys only, with no accent colour.
- **Minimal** shows the least. Tiles and buttons drop their icons, descriptions and extra numbers, so you see each name and its state.
- **Condensed** fits the most on a screen. It has the least padding, the smallest gaps and nearly square corners, and smaller badges.
- **Glass**: frosted panels over a soft coloured light.
- **Night**: pure black and dimmer, dark only, for the night or a wall tablet.

<details><summary>The same in light mode</summary>

<img src="docs/screenshots/home-desktop-light.webp" width="640" alt="The dashboard in all ten themes, light">

</details>

<details><summary>On phones</summary>

<img src="docs/screenshots/home-phone-dark.webp" width="640" alt="The dashboard on phones in all ten themes, dark">
<img src="docs/screenshots/home-phone-light.webp" width="640" alt="The dashboard on phones in all ten themes, light">

</details>

## Cards

<img src="docs/screenshots/cards-desktop-dark.webp" width="640" alt="Energy, security and more in all ten themes">

Twenty cards, each with a visual editor. Every card takes your own accent colour and your own CSS, so you don't need card-mod.

| For | Cards |
| --- | --- |
| The top of a page | Welcome (a greeting, the time and a few readings), Weather, Agenda, People |
| Devices and rooms | Devices, Room, Light, Climate, Vacuum, Camera, and the [Adaptive card](#the-adaptive-card) for anything else |
| Music and TV | Media, [Favourites](#favourites), Remote |
| Keeping an eye on things | Energy, Network, Sensor, Security |
| The house as a whole | Modes (scenes and house modes), Page (any card next to a device panel) |

**[See every card and its options](docs/cards.md)**

## The Adaptive card

<table>
<tr>
<td width="25%" valign="top"><img src="docs/screenshots/adaptive-ventilation-dark.webp" alt="The Adaptive card for a ventilation unit, with the air flow and four temperatures"></td>
<td width="25%" valign="top"><a href="docs/adaptive-examples.md#family-car"><img src="docs/screenshots/showcase-car.webp" alt="An Adaptive card for an electric car, with a night photo, the battery and range pinned on it, and round buttons"></a></td>
<td width="25%" valign="top"><a href="docs/adaptive-examples.md#living-room"><img src="docs/screenshots/showcase-living-room.webp" alt="An Adaptive card for underfloor heating, with the target as a thermostat dial"></a></td>
<td width="25%" valign="top"><a href="docs/adaptive-examples.md#pool"><img src="docs/screenshots/showcase-pool.webp" alt="An Adaptive card for a pool, with a photo and the water as gauges"></a></td>
</tr>
</table>

Pick a device and the Adaptive card builds its panel by itself. The main control goes at the top, readings become colour tiles, settings become rows of buttons, and warnings show only while they hold. It gives you a working panel even for devices Halcyon has never seen, because it reads what Home Assistant knows about each entity, not a list of brands. Anything it places where you wouldn't, you move.

It knows some kinds of device well. A ventilation unit gets a picture of the air flow with all four temperatures, and air conditioners, heaters, TVs and vacuums get controls made for them.

Then it's yours to change, in the visual editor or in YAML:

- **Move anything.** Each entity has a **Show as** choice: tile, row, alert, status chip, under More, or hidden. The editor sorts them by where they are now, and says why when one landed somewhere you didn't expect.
- **Your own picture.** Upload a photo or a drawing of the device, a floor plan or a cross-section of the house, and pin live readings onto it with sliders.
- **Your own actions.** Buttons run any Home Assistant action, and show only in the states you pick. The round top button can start a favourite cleaning area, then pause, then resume.
- **Choose the blocks** and their order, or turn off the automatic part and list only what you want.

Tap a device on any Halcyon card and the Halcyon pop-up opens its panel. For most devices that's the same panel the Adaptive card draws, so the options you give one work in the other. Lights, sensors, alarms, weather and calendars get their own: a brightness slider and colours, a chart, arm buttons, the full forecast, upcoming events. You can use the pop-up from Home Assistant's own cards too, or turn it on everywhere.

**[The Adaptive card](docs/device-panels.md)** · **[Twelve examples to copy](docs/adaptive-examples.md)** · **[The Halcyon pop-up](docs/popup.md)**

## Favourites

<img src="docs/screenshots/favorites-play-on-dark.webp" alt="Play on: choosing which speaker plays a favourite" width="420">

The Favourites card puts your playlists, stations and albums on the dashboard as pictures. A tap asks which speaker plays it, and shows what each one is playing now. Pick several speakers, or play it everywhere. Favourites come from Home Assistant's own media browser, so Spotify, Music Assistant, radio and your own files all work.

**[The Favourites card](docs/favorites.md)**

## Ready-made dashboards

Go to **Settings > Dashboards > Add dashboard**. Under **Community dashboards** you'll find two Halcyon layouts:

- **Halcyon Home**, the one at the top of this page. The greeting and what's playing sit beside the weather and modes. Your devices sit beside the thermostat. Energy, the camera and security share the last row.
- **Halcyon**: a greeting, your scenes and a Room card for each area, then climate, media, people, security, vacuum, energy and your calendar.

Both fill themselves in from your areas and devices, and they update when you add a device. Put your devices in areas first: each area becomes a room. Without areas they're grouped by kind, and a card for something you don't have is left out, so yours can look different from the pictures. Press the pencil to change the title, the number of columns, which rooms appear and which devices to leave out. When you want to move or edit single cards, choose **Take control** from that form's menu.

**[Step by step: build the Home layout without YAML](docs/home-layout.md)**. Its last section lists every option for YAML.

## Home Assistant's own pages

With a Halcyon theme selected, Home Assistant's own pages take the same look: the sidebar, Settings, the lists of entities and devices, History, Activity, dialogs and menus. Halcyon styles them from the outside and doesn't change Home Assistant's files.

<img src="docs/screenshots/settings-phone-light.webp" width="640" alt="Settings on phones in all ten themes">

<details><summary>Settings, Entities and Devices & services on a computer</summary>

<img src="docs/screenshots/settings-desktop-dark.webp" width="640" alt="Settings in all ten themes">
<img src="docs/screenshots/entities-desktop-light.webp" width="640" alt="Entities in all ten themes, light">
<img src="docs/screenshots/integrations-desktop-dark.webp" width="640" alt="Devices and services in all ten themes">

</details>

## Make your own

Write a theme in a few lines that starts from a Halcyon theme and changes only what you want, or build your own card on Halcyon's building blocks. **[Make your own](docs/customise.md)** shows both.

## Requirements

Home Assistant 2026.12 or newer, in a browser that runs Home Assistant's current frontend: Chrome, Edge, Firefox and Safari from the last few years, and the Home Assistant apps. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

Halcyon loads as three small scripts and a style sheet, compressed, that your browser keeps until they change. A card only redraws when one of its own devices changes, not on every change in the house. How fast a page feels still depends on the device showing it and how much is on the page.

## Something not working?

Open the dashboard, open the browser console and run:

```js
Halcyon.report()
```

It copies the versions, your browser and each card's settings and device states, with tokens, keys, addresses, locations and links removed. Paste it into a [new issue](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml). [When a card doesn't work](docs/reporting-problems.md) walks you through it.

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

[MIT](LICENSE). The bundled fonts (Figtree, Nunito, JetBrains Mono and Doto) are under the SIL Open Font License; each font folder holds its licence. The weather videos come from Pexels and are used under the [Pexels licence](https://www.pexels.com/license/).

The garden in the camera screenshots is a [CC0 photo by Abraham](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg) from Wikimedia Commons.
