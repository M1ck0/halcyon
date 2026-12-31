<img src="custom_components/halcyon/brand/icon@2x.png" alt="The Halcyon icon" width="88">

# Halcyon

[![Latest release](https://img.shields.io/github/v/release/M1ck0/halcyon)](https://github.com/M1ck0/halcyon/releases/latest) [![Home Assistant 2026.6 or newer](https://img.shields.io/badge/Home%20Assistant-2026.6%2B-41BDF5)](#requirements) [![Validate](https://github.com/M1ck0/halcyon/actions/workflows/validate.yml/badge.svg)](https://github.com/M1ck0/halcyon/actions/workflows/validate.yml) [![MIT licence](https://img.shields.io/github/license/M1ck0/halcyon)](LICENSE)

Themes, cards and a pop-up for Home Assistant, plus a matching look for Home Assistant's own pages. Use all of it, or only the parts you like.

<a href="docs/dashboards/example-layouts.md"><img src="docs/screenshots/docs-home.webp" width="820" alt="Halcyon on a tablet and two phones: a heating dial, music and rooms in Glass, a phone's home page in Night, and an electric car charging"></a>

*A [tablet](docs/dashboards/example-layouts.md#an-evening-tablet) and a [phone](docs/dashboards/example-layouts.md#a-phone-app) to copy. The screenshots come from a demo home with made-up devices.*

**[Install](#install)** · [Setup wizard](docs/dashboards/setup-wizard.md) · [Documentation](docs/README.md) · [Build your own card](#build-your-own-card) · [Cards](docs/cards/README.md) · [Themes](#eleven-themes) · [Example dashboards](docs/dashboards/example-layouts.md) · [Something not working?](#something-not-working)

## Let the wizard make your dashboard

<a href="docs/dashboards/setup-wizard.md"><img src="docs/screenshots/setup-wizard.webp" width="600" alt="The setup wizard asking what you have at home, with a button that looks for your devices and tiles for lights, plugs, heating, TV and more"></a>

New to Home Assistant? Answer a few questions and the setup wizard makes a finished dashboard with your own devices on it, without YAML.

- **It finds and connects your devices.** Not sure what you have? It looks for you. When one doesn't connect, it says what to check.
- **You choose how it looks:** up to five layouts and eleven themes, shown with your real devices before you finish.
- **It makes one-tap buttons** such as Movie and Good night. Try each one for ten seconds first.
- **It helps afterwards too,** with a code to open the dashboard on your phone, a few tips, and a question about the room when you add a device later.

After you [install Halcyon](#install), open **Halcyon setup** in the menu on the left. You can run it again at any time.

**[The setup wizard](docs/dashboards/setup-wizard.md)**

## What you get

- **[A setup wizard](docs/dashboards/setup-wizard.md)** that asks what you have, connects it and makes your dashboard. Simple or detailed, and you can run it again at any time.
- **[Eleven themes](docs/themes/README.md)**, each with a light and a dark mode, except Night, which is dark only.
- **[Thirty cards](docs/cards/README.md)**, each with a [visual editor](docs/dashboards/visual-editor.md) that covers nearly every option, colours and spacing included. [Drag](docs/dashboards/visual-editor.md#drag-to-change-the-order) devices, or the parts of a card, to put them in order.
- **[The Canvas card](#build-your-own-card)**, a card you arrange yourself by dragging pieces, with no code.
- **[The Adaptive card](#the-adaptive-card)**, one card for any device. It works out the controls, readings, settings and alerts by itself, then lets you change every part of it.
- **[The Halcyon pop-up](docs/popups/README.md)**, which opens a full panel when you tap a device. Use it from any card, or turn it on everywhere.
- **[Two ready-made dashboards](#ready-made-dashboards)** that build themselves from your areas and devices.
- **[A theme editor](docs/themes/theme-editor.md)**: make your own theme with colour pickers and a live preview, and share it as a file. No YAML.
- **[Home Assistant's own pages](docs/themes/home-assistant-pages.md)** in the same style: the sidebar, Settings, History, dialogs and menus.
- **A theme menu** in the header of Halcyon's own dashboards (every dashboard, if you turn on **Style every dashboard**). Each person picks their own style, and it follows them to every device.
- **[Phones](docs/dashboards/phones.md) and [wall tablets](docs/dashboards/wall-tablets.md)**: tabs at the bottom, an app-like layout, and kiosk mode.

There's nothing else to install. You don't need card-mod or other custom cards, and you don't edit `configuration.yaml`. The themes and the restyled pages apply only while a Halcyon theme is selected. With any other theme, Home Assistant looks stock, and the cards still work.

## Build your own card

<a href="docs/canvas-showcase/README.md"><img src="docs/screenshots/canvas-showcase.webp" width="820" alt="Seven Canvas cards in use: a living room, a car charging, weather on film, a record that turns, a front door that turns red when unlocked, three energy rings, and a sauna"></a>

Drag names, readings, buttons, sliders, graphs, pictures, progress rings, stages, bars by day where you want them, or build a map of your home from rooms, spots and lines. Pick how each one looks, what a tap does and when it shows. Put a camera behind the whole card, design the pop-up a button opens, and give phones their own layout. All of it in one full-screen editor, without YAML.

**[See the editor](docs/canvas-editor/README.md)** · **[The Canvas card](docs/cards/canvas.md)** · **[Copy these cards](docs/canvas-showcase/README.md)** · **[Watch the video](docs/videos/canvas.mp4)**

## Install

You need Home Assistant 2026.6 or newer.

1. Go to **Settings > Marketplace** and select **Add from link**. Paste `https://github.com/M1ck0/halcyon` and select **Add**. The first time, Home Assistant asks you to connect a GitHub account.
2. Open **Halcyon** in the Marketplace and select **Install**, then **Submit** when Home Assistant offers to set it up.
3. Refresh the page, so it gets Halcyon's cards.
4. Pick a Halcyon theme from the theme menu in a dashboard header, or in your profile.

You can also install it with HACS, as a custom repository of the type **Integration**, or by hand from a zip. **[Install Halcyon](docs/getting-started/install.md)** has every way step by step, and how to update it or turn it off.

Next: open **Halcyon setup** in the menu on the left. **[The setup wizard](docs/dashboards/setup-wizard.md)** asks a few questions and makes your dashboard. You can also **[build the Home layout](docs/dashboards/home-layout.md)** yourself, without YAML.

## Find what you need

| I want to | Go to |
| --- | --- |
| Get started from nothing | [Getting started](docs/getting-started/README.md) |
| Have my dashboard made for me, or made again | [The setup wizard](docs/dashboards/setup-wizard.md) |
| Copy a finished dashboard | [Example layouts](docs/dashboards/example-layouts.md) |
| Move, hide and pin things on my own page, without changing anyone else's | [Arrange my home](docs/dashboards/arrange-my-home.md) |
| Print an automation or save it as a PDF, as a flow chart with the path its last run took | [Print an automation](docs/reference/print-an-automation.md) |
| Build my own card by dragging | [Canvas card](docs/cards/canvas.md) |
| See what a card of my own can look like, and copy one | [Canvas cards to copy](docs/canvas-showcase/README.md) |
| See what the card editor can do, in short clips | [The Canvas editor](docs/canvas-editor/README.md) |
| Put pieces anywhere on my own card, also on top of each other | [Place pieces freely](docs/canvas-editor/README.md#place-pieces-freely) |
| Use a piece I made again on another card | [Save pieces](docs/canvas-editor/README.md#save-pieces-to-use-again) |
| Give my card a ready-made style | [Styles](docs/canvas-editor/README.md#pick-a-style) |
| Build a card from shapes, progress rings, loaders, tables and text | [Basic elements](docs/cards/canvas.md#build-a-card-from-basic-elements) |
| Show rain, snow or sun that move with the weather | [Moving weather](docs/cards/canvas.md#moving-weather) |
| Put my own photo, video, GIF or Figma drawing on a card | [Your own file](docs/cards/canvas.md#your-own-file) |
| Show real footage of the weather now | [The weather on video](docs/cards/canvas.md#the-weather-on-video) |
| Turn a shape red, or change a text or picture, when something happens | [Pieces that change with a device](docs/cards/canvas.md#pieces-that-change-with-a-device) |
| Make a piece spin, float or pulse | [Pieces that move](docs/cards/canvas.md#pieces-that-move) |
| Write a text with the value of any device in it | [Text with values](docs/cards/canvas.md#text-with-the-values-of-your-devices) |
| Let a card change its layout when it gets narrow | [Fluid cards](docs/cards/canvas.md#cards-that-change-with-their-size) |
| Make my own plus and minus buttons for a thermostat | [Buttons that go up or down](docs/cards/canvas.md#buttons-that-go-up-or-down) |
| Keep a few pieces of my card in a row, a column or a grid by themselves | [Rows, columns and grids](docs/canvas-editor/README.md#rows-columns-and-grids) |
| Show a timer or progress toward a goal, such as a fast | [Rings and stages](docs/cards/canvas.md#rings-and-stages) |
| Show how long something was on each day, with a goal and a streak | [Days](docs/cards/canvas.md#beside-a-ring-and-the-days-before) |
| Put the weather now, or the next hours or days, on my own card | [Weather on a Canvas card](docs/cards/canvas.md#weather) |
| Show several readings in one graph, energy per day as bars, or each device's power side by side | [Graphs and bars on a Canvas card](docs/cards/canvas.md#graphs-with-several-lines-and-bars) |
| Show a number by day, such as calories eaten, with a goal to stay under | [Days of a number](docs/cards/canvas.md#days-of-a-number) |
| Type a number or words into a helper from a card | [Field](docs/cards/canvas.md#type-in-a-number-or-words) |
| Show a list of rows, such as what was logged today | [List](docs/cards/canvas.md#a-list) |
| Pick a thermostat's mode, a fan's preset or an option with a row of pills | [Choice](docs/cards/canvas.md#pick-a-mode-or-an-option) |
| Copy a page with photos of my rooms and devices | [A page with photos](docs/dashboards/example-layouts.md#a-page-with-photos) |
| Put a photo of my lamp, vacuum or speaker on a card, with labels that point at it | [Cards with photos](docs/cards/canvas.md#cards-with-photos) |
| Go from one lamp or speaker to the next on one card | [One card for several devices](docs/cards/canvas.md#one-card-for-several-devices) |
| Show my rooms as a list, with how many lights are on | [A list of rooms](docs/cards/canvas.md#a-list-of-rooms) |
| Put a gradient behind a card | [A gradient behind the card](docs/cards/canvas.md#a-gradient-behind-the-card) |
| Put cards side by side with different widths | [Cards side by side](docs/cards/page.md#cards-side-by-side) |
| Build a map of my home: rooms that light up, or my network with what is down | [A home map](docs/cards/canvas.md#a-home-map) |
| Draw my network or my house as boxes joined by lines, or as a map to drag and zoom, with what is up and what is down | [Diagram card](docs/cards/diagram.md) |
| Pick a card, or look up an option | [Cards](docs/cards/README.md) |
| Show a window or door contact as a green or orange dot, with a line that says open or closed | [Boxes](docs/adaptive-card/blocks.md#boxes-a-line-and-a-dot-that-follow-an-entity) |
| See only what matters now: a door left open, the washing machine, the lights that are on | [Right now card](docs/cards/right-now.md) |
| Know whether everything still works: devices that are offline, batteries that run low, a backup that failed, repairs | [Health card](docs/cards/health.md) |
| See what happened at home today: who came home, doors that opened, a washing machine that finished | [Today card](docs/cards/today.md) |
| Get a message on my phone when a smoke or leak sensor or a lock is offline | [Phone alerts](docs/cards/health.md#phone-alerts) |
| Control a device that has no card | [The Adaptive card](docs/adaptive-card/README.md) |
| Change what opens when I tap a device | [Your own pop-ups](docs/popups/your-own.md) |
| Change colours, corners and spacing | [Style one card](docs/themes/card-style.md) |
| Show lights in the colour they give, and let the room glow | [Lights in their own colour](docs/cards/room.md#lights-in-their-own-colour) |
| Make my own theme with colour pickers, or share and import one, without YAML | [The theme editor](docs/themes/theme-editor.md) |
| Put a picture or a soft light behind my cards | [A background behind the cards](docs/themes/theme-editor.md#a-background-behind-the-cards) |
| Set up my TV | [Set up your TV](docs/devices/tv.md) |
| Use less energy, or pay less for it | [Energy tips card](docs/cards/energy-tips.md) |
| Show a button or a device only sometimes | [Show an item only sometimes](docs/cards/shared-options.md#show-an-item-only-sometimes) |
| See what each device in a room uses, and the room's total | [Power use](docs/cards/room.md#power-use) |
| Turn the power on before I pause or resume, from one button | [Another entity first](docs/adaptive-card/buttons-and-actions.md#another-entity-first) |
| See how fast it is on an old tablet | [Performance](docs/reference/performance.md) |
| Fix something | [Help](docs/help/README.md) |
| Build a dashboard with an AI agent | [For AI agents](docs/ai-agents/README.md) |

**[All documentation](docs/README.md)** · **[Changelog](CHANGELOG.md)**

## Build the dashboard you want

The cards fit any layout. All six below use only Halcyon cards and Home Assistant's own sections view. [Example layouts](docs/dashboards/example-layouts.md) has the YAML for each.

<table>
<tr>
<td width="50%"><a href="docs/dashboards/example-layouts.md#an-evening-tablet"><img src="docs/screenshots/layout-tablet-evening.webp" alt="Two tablet pages in Glass: the living room with music, and the car with the garage"></a><br><b>An evening tablet</b></td>
<td width="50%"><a href="docs/dashboards/example-layouts.md#a-phone-app"><img src="docs/screenshots/layout-phone-app.webp" alt="Four phone pages in Night: home, heating, music and the car"></a><br><b>A phone app</b></td>
</tr>
<tr>
<td width="50%"><a href="docs/dashboards/example-layouts.md#a-wall-tablet"><img src="docs/screenshots/layout-wall.webp" alt="A wall tablet layout in Tactile light"></a><br><b>A wall tablet</b></td>
<td width="50%"><a href="docs/dashboards/example-layouts.md#a-phone"><img src="docs/screenshots/layout-phones.webp" alt="A phone layout in three themes"></a><br><b>A phone</b></td>
</tr>
<tr>
<td width="50%"><a href="docs/dashboards/example-layouts.md#a-column-per-room"><img src="docs/screenshots/layout-rooms.webp" alt="A column for each room in Modern dark"></a><br><b>A column per room</b></td>
<td width="50%"><a href="docs/dashboards/example-layouts.md#energy-security-and-cameras"><img src="docs/screenshots/layout-control.webp" alt="Energy, security and cameras in Night"></a><br><b>Energy, security and cameras</b></td>
</tr>
</table>

## Eleven themes

<img src="docs/screenshots/home-desktop-dark.webp" width="690" alt="The dashboard in all eleven themes, dark">

Modern, Mono, Mission, Tactile, Dot, Monochrome, Minimal, Condensed, Glass, Porcelain and Night. Each changes colour, type and shape. Minimal shows the least, and Condensed fits the most on a screen. **[See them all, in light, dark and on phones](docs/themes/README.md)**, or [make your own](docs/themes/your-own-theme.md). Three more, Volt, Breeze and Meadow, are [files to import](docs/themes/gallery.md).

## Cards

<img src="docs/screenshots/cards-desktop-dark.webp" width="820" alt="Energy, security and more in all eleven themes">

| For | Cards |
| --- | --- |
| The top of a page | [Welcome](docs/cards/welcome.md), [Welcome glass](docs/cards/welcome-glass.md), [Weather](docs/cards/weather.md), [Weather backdrop](docs/cards/weather-backdrop.md), [Agenda](docs/cards/agenda.md), [People](docs/cards/people.md), [Right now](docs/cards/right-now.md) |
| Devices and rooms | [Devices](docs/cards/devices.md), [Room](docs/cards/room.md), [Light](docs/cards/light.md), [Climate](docs/cards/climate.md), [Shutters](docs/cards/shutters.md), [Vacuum](docs/cards/vacuum.md), [Camera](docs/cards/camera.md), and the [Adaptive card](docs/adaptive-card/README.md) for anything else |
| Music and TV | [Media](docs/cards/media.md), [Favourites](docs/cards/favorites.md), [Remote](docs/cards/remote.md) |
| Keeping an eye on things | [Energy](docs/cards/energy.md), [Energy tips](docs/cards/energy-tips.md), [Network](docs/cards/network.md), [Diagram](docs/cards/diagram.md), [Sensor](docs/cards/sensor.md), [Security](docs/cards/security.md), [Health](docs/cards/health.md), [Today](docs/cards/today.md) |
| The house as a whole | [Modes](docs/cards/modes.md), [To-do](docs/cards/todo.md), [Page](docs/cards/page.md) |
| Your own design | [Canvas](docs/cards/canvas.md) |

The Energy card also shows [how clean your grid power is](docs/cards/energy.md#how-clean-your-grid-power-is), with Electricity Maps.

## The Adaptive card

<table>
<tr>
<td width="25%" valign="top"><img src="docs/screenshots/adaptive-ventilation-dark.webp" alt="The Adaptive card for a ventilation unit, with the air flow and four temperatures"></td>
<td width="25%" valign="top"><a href="docs/adaptive-card/examples/family-car.md"><img src="docs/screenshots/showcase-car.webp" alt="An Adaptive card for an electric car, with a night photo, the battery and range pinned on it, and round buttons"></a></td>
<td width="25%" valign="top"><a href="docs/adaptive-card/examples/living-room.md"><img src="docs/screenshots/showcase-living-room.webp" alt="An Adaptive card for underfloor heating, with the target as a thermostat dial"></a></td>
<td width="25%" valign="top"><a href="docs/adaptive-card/examples/pool.md"><img src="docs/screenshots/showcase-pool.webp" alt="An Adaptive card for a pool, with a photo and the water as gauges"></a></td>
</tr>
</table>

Pick a device and the Adaptive card builds its panel by itself. The main control goes at the top, readings become colour tiles, settings become rows of buttons, and warnings show only while they hold. It works for devices Halcyon has never seen, because it reads what Home Assistant knows about each entity, not a list of brands.

Then it's yours to change, in the visual editor or in YAML: move or hide anything, put your own photo or floor plan on it with live readings, and add buttons that run any action.

**[The Adaptive card](docs/adaptive-card/README.md)** · **[Thirteen examples to copy](docs/adaptive-card/examples/README.md)** · **[Pop-ups](docs/popups/README.md)**

## Favourites

<img src="docs/screenshots/favorites-play-on-dark.webp" alt="Play on: choosing which speaker plays a favourite" width="420">

Your playlists, stations and albums as pictures. A tap asks which speaker plays it, and shows what each one is playing now. It works with Home Assistant's own media browser, so Spotify, Music Assistant, radio and your own files all fit. Fill in the list once: a second card without one shows the same favourites. **[The Favourites card](docs/cards/favorites.md)**

## Ready-made dashboards

Go to **Settings > Dashboards > Add dashboard**. Under **Community dashboards** you'll find **Halcyon Home** and **Halcyon**, with a Room card for each area. Both fill themselves in from your areas and devices, so put your devices in areas first. **[Build the Home layout](docs/dashboards/home-layout.md)** goes through it step by step.

## Fast on slow devices

Chrome slowed down to match a low-end phone (Moto G Power 2022) and a tablet just as slow, opening a demo home:

| | Low-end phone, slow 4G | Low-end tablet, weak Wi-Fi |
| --- | --- | --- |
| A page with 24 cards, first visit | 3.7 s | 3.6 s |
| The same page, after that | 3.7 s | 3.5 s |
| Looking at one change in a home with 4000 extra entities | 0.3 ms | 0.3 ms |

The times include Home Assistant's own start. Halcyon is about 205 KB to download before a page draws, once, or about 165 KB over HTTPS. The Adaptive card, which most pop-ups are made of, follows with about 58 KB once the page is up. A few other cards, such as Canvas, add a little to the pages that have one. **[Performance](docs/reference/performance.md)** has every page we measured, how, and what makes an old tablet faster.

## Requirements

Home Assistant 2026.6 or newer, in a current browser or the Home Assistant app. [What you need](docs/getting-started/install.md#what-you-need) has the details, and [Will it slow down a big home?](docs/help/faq.md#will-it-slow-down-a-big-home) what it costs.

## Something not working?

Start with [Common problems](docs/help/README.md#common-problems). If it isn't there, open the dashboard, open the browser console and run:

```js
Halcyon.report()
```

It copies the versions, your browser and each card's settings and device states, with tokens, keys, addresses, locations and links removed. Paste it into a [new issue](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml). [Report a problem](docs/help/report-a-problem.md) walks you through it.

If something is hard to use with a keyboard, a screen reader, zoom or because of its colours, read [Accessibility](ACCESSIBILITY.md) for what works, what we know is missing, and how to [report a barrier](https://github.com/M1ck0/halcyon/issues/new?template=accessibility.yml).

## Questions, ideas and your dashboards

Use [Discussions](https://github.com/M1ck0/halcyon/discussions): ask in [Q&A](https://github.com/M1ck0/halcyon/discussions/categories/q-a), suggest a card, a theme or a kind of device in [Ideas](https://github.com/M1ck0/halcyon/discussions/categories/ideas), and post a screenshot of what you built in [Show and tell](https://github.com/M1ck0/halcyon/discussions/categories/show-and-tell). Issues are for things that are broken. Want to help build it? Read [Contributing](CONTRIBUTING.md).

## Turn it off

Remove the integration under **Settings > Devices & services**. [Turn it off](docs/getting-started/install.md#turn-it-off) also has how to do that on one browser only, and [After a Home Assistant update](docs/getting-started/install.md#after-a-home-assistant-update) what to expect then.

## How AI is used

Halcyon is made with the help of AI tools, for code as well as styling, research and docs. I decide what gets built and what goes into each release, and the code goes through automated tests before a release. If something doesn't work, please [open an issue](https://github.com/M1ck0/halcyon/issues).

## Licence

[MIT](LICENSE). The bundled fonts (Figtree, Nunito, JetBrains Mono and Doto) are under the SIL Open Font License; each font folder holds its licence. The weather videos come from Pexels and are used under the [Pexels licence](https://www.pexels.com/license/).

The garden in the camera screenshots is a [CC0 photo by Abraham](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg) from Wikimedia Commons.
