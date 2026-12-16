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
- **Eighteen cards**, each with a visual editor. You'll find them under **Add card**.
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
2. Open **Halcyon** in the Marketplace and download it.
3. Restart Home Assistant.
4. Go to **Settings > Devices & services > Add integration > Halcyon**.
5. Pick a Halcyon theme from the theme menu in a dashboard header, or in your profile.

To install without a GitHub account, download the zip from the [latest release](https://github.com/M1ck0/halcyon/releases/latest), copy its `custom_components/halcyon` folder into the `custom_components` folder of your config, restart, then follow steps 4 and 5.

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

<details><summary>Energy, security and more, in all ten themes</summary>

![Energy, security and more in all ten themes](docs/screenshots/cards-desktop-dark.webp)

</details>

| Card | What it shows | Main options |
| --- | --- | --- |
| `halcyon-welcome-card` | A greeting with the date or a clock, a summary of your home, chips, and what's playing, on a sky that follows the time of day or on your own picture | `name`, `clock`, `weather`, `message`, `entities`, `media`, `image` |
| `halcyon-weather-card` | Today on a looping video of the weather outside (sun, clouds, rain, snow, fog, wind, a clear night), and the next five days or one compact line | `entity`, `forecast`, `video`, `videos`, `image` |
| `halcyon-network-card` | Download and upload now with a line of the last hours, ping, speed test and data used. With `detail: true` it is a whole network page. See [The network page](#the-network-page) | `download`, `upload`, `latency`, `speedtest_download`, `data`, `detail`, `navigation_path` |
| `halcyon-devices-card` | Your devices in one panel, with a tab for each room and a search field | `entities`, `style`, `tabs`, `search`, `columns`, `rows` |
| `halcyon-room-card` | A room's temperature and humidity, and a button for each device | `name`, `icon`, `temperature`, `humidity`, `entities`, `navigation_path` |
| `halcyon-control-card` | A full panel for one device: an AC, heater, fan, purifier, humidifier, TV or vacuum. See [Device panels](#device-panels) | `entity`, `sections`, `tiles`, `rows` |
| `halcyon-climate-card` | A dial for a thermostat or air conditioner, with its modes. The dial is an arc or a ring of ticks | `entity`, `dial` |
| `halcyon-remote-card` | A TV remote: arrows, back, home, volume and your apps | `entity`, `media`, `apps`, `commands` |
| `halcyon-media-card` | Artwork, title, progress, controls and volume | `entity` |
| `halcyon-modes-card` | Big buttons for scenes and scripts, or one for each option of a dropdown helper | `entities`, `entity`, `title`, `columns` |
| `halcyon-energy-card` | Today or this week, a bar for each hour or day, the cost, and which devices used the most | `entity`, `power`, `devices`, `price` |
| `halcyon-sensor-card` | A value with a line of the last hours | `entity`, `icon`, `hours` |
| `halcyon-people-card` | Who is home | `entities` |
| `halcyon-security-card` | The alarm with its arm buttons, the doors and locks you watch, and one action button | `alarm`, `entities`, `message`, `action` |
| `halcyon-light-card` | A big brightness slider and colours | `entity` |
| `halcyon-agenda-card` | Your next events | `entities`, `days` |
| `halcyon-vacuum-card` | Status, battery, and clean, dock and find | `entity`, `battery` |
| `halcyon-camera-card` | A still that refreshes every 10 seconds, or the live stream with `live: true`. Tap for the live view | `entity`, `live`, `title`, `subtitle` |

Most cards also take `name`. Lists of entities take plain IDs, or `{entity, name, icon}` to rename a device or change its icon.

Every Halcyon card also takes:

```yaml
color: "#ff8a65"              # this card's accent: tiles that are on, buttons, bars
color_ink: "#1a1a1a"          # text on that accent
more_info: home-assistant     # open Home Assistant's pop-up instead of Halcyon's
css: |                        # your own styles for this card, no card-mod needed
  .tog { border-radius: 8px; }
```

### The remote

The remote card works with Android TV, Google TV, Apple TV, Roku, Samsung, Sony BRAVIA and LG webOS. Pick the TV's `remote` entity, and its `media_player` if you want what's playing and the volume. For any other remote, map the keys to your own commands:

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room
commands:
  up: KEY_UP
  ok: KEY_ENTER
  home: { service: script.tv_home }
```

### Weather videos

The weather card plays a short silent loop that matches the sky: sun, a few clouds, overcast, rain, snow, fog, wind and a clear night, with night versions after dark. Storms add a lightning flash. While a video loads, or when a phone's battery saver stops videos, you see a still from the same clip. With "reduce motion" turned on in your system settings you only see the still. `video: false` brings back the drawn sky, and `videos` swaps any clip for your own:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
videos:
  rain: /local/my-rain.mp4   # sun, pcloud, cloud, cloudnight, night, rain, snow, fog, wind
```

### The network page

The network card takes any speed sensors: System Monitor's network throughput, a router integration (FRITZ!Box, UniFi, UPnP/IGD, OpenWrt and others) or a derivative of a data counter. A speed test (the Speedtest.net integration) and a ping sensor are optional. Put a small card on your main dashboard, and a big one with `detail: true` on a page of its own:

```yaml
# on the main dashboard: tap it to open the network page
type: custom:halcyon-network-card
download: sensor.router_download_speed
upload: sensor.router_upload_speed
latency: sensor.ping_average
navigation_path: /dashboard-home/network

# a view of its own: path network, view type "Panel (single card)"
type: custom:halcyon-network-card
detail: true
download: sensor.router_download_speed
upload: sensor.router_upload_speed
latency: sensor.ping_average
online: binary_sensor.internet
speedtest_download: sensor.speedtest_download
speedtest_upload: sensor.speedtest_upload
speedtest_ping: sensor.speedtest_ping
data: [sensor.data_used_today, sensor.data_used_this_month]
entities: [sensor.pi_hole_ads_blocked_today, sensor.pi_hole_dns_queries_today]
```

The page shows the speeds now with the peak and average, a line of the last hour, day or week, the last speed test with a button to run a new one, the data used, any extra rows you add, and the devices your router sees as home. `devices` picks your own list or a sensor that counts them. Speeds show in bits (Mbit/s); `bytes: true` shows MB/s.

## Device panels

![The device panel for an air conditioner in all ten themes](docs/screenshots/popup-phone-dark.webp)

A device panel puts everything about one device on one card: its state in plain words, the target temperature, a row of tiles with readings, and buttons for each mode. The Halcyon pop-up uses them for air conditioners, heaters, fans, purifiers, humidifiers, TVs and vacuums, and you can add one to any dashboard as `halcyon-control-card`.

A panel fills itself in from what Home Assistant knows about the device. The tiles come from the other sensors of the same device, and the buttons from its modes, fan speeds and swing settings. That's why it works with most brands without setup.

To build your own, choose the blocks and their order with `sections`, and pick your own tiles and buttons:

```yaml
type: custom:halcyon-control-card
entity: climate.bedroom_ac
sections: [head, hint, target, tiles, modes, fan]
tiles:
  - sensor.bedroom_temperature          # a plain ID works
  - entity: sensor.bedroom_humidity
    name: Humidity
    color: blue                         # red, orange, green, blue, violet, teal, pink, purple, grey, or any CSS colour
    art: ring                           # ring or battery (a percentage), thermo (a temperature), bars (0 to 5), or icon
  - entity: sensor.ac_power
    color: orange
    icon: mdi:flash
    foot: Right now                     # a small line at the bottom
rows:
  - select.ac_light                     # each dropdown gets its own row of buttons
  - switch.ac_sleep                     # switches, buttons and scenes share one row
```

| Block | What it is | For |
| --- | --- | --- |
| `head` | Room, name, power button | all |
| `hint` | The state in a sentence, such as "Cooling, 1° to go" | all |
| `target` | The target with − and + | climate, water heaters, humidifiers |
| `tiles` | Coloured tiles with readings | all |
| `modes`, `fan`, `swing`, `presets` | A row of buttons for each | climate, humidifiers |
| `speed` | Fan speed | fans and purifiers |
| `actions`, `suction` | Clean, pause, dock, find, and the suction power | vacuums |
| `options` | Your `rows`, or the device's own dropdowns and switches | all |
| `now`, `apps`, `remote` | What's playing, app buttons, and the remote | TVs and players |

Leave out `sections` to get the usual blocks for that kind of device. The visual editor has all of this too, so you don't need YAML.

## The Halcyon pop-up

<details><summary>The pop-up on a computer</summary>

![The Halcyon pop-up in all ten themes, light](docs/screenshots/popup-desktop-light.webp)

</details>

Halcyon cards open it when you tap a device. Air conditioners, TVs and the other devices above get their device panel. Lights get a brightness slider and colours, sensors a chart, and alarms their arm buttons. On a phone it slides up from the bottom. **History and settings** at the bottom opens Home Assistant's own pop-up.

- **From any card**, including Home Assistant's own:
  ```yaml
  tap_action:
    action: fire-dom-event
    halcyon_popup: climate.bedroom_ac
  ```
- **Everywhere**: under **Settings > Devices & services > Halcyon > Configure**, turn on **Use Halcyon pop-ups everywhere**, then refresh your browser.
- **From your own code**: `Halcyon.popup("climate.bedroom_ac")`.

## Ready-made dashboards

Go to **Settings > Dashboards > Add dashboard**. Under **Community dashboards** you'll find two Halcyon layouts:

- **Halcyon Home**, the one at the top of this page. The greeting and what's playing sit beside the weather and modes. Your devices sit beside the thermostat. Energy, the camera and security share the last row.
- **Halcyon**: a greeting, your scenes and a Room card for each area, then climate, media, people, security, vacuum, energy and your calendar.

Both fill themselves in from your areas and devices, and they update when you add a device. Press the pencil to change the title, the number of columns, which rooms appear and which devices to leave out. When you want to move or edit single cards, choose **Take control** from that form's menu.

**[Step-by-step: build the Home layout without YAML](docs/home-layout.md)**

<details><summary>The same in YAML</summary>

`custom:halcyon-home` gives you the Home layout and `custom:halcyon` the other one. Both take the same options:

```yaml
strategy:
  type: custom:halcyon
  title: Home
  columns: 3                   # 2 to 4
  areas: [Living room, Kitchen, Bedroom]   # only these rooms, in this order
  hide: [light.hallway_night]  # leave these out
  cards:                       # options for the cards it makes
    welcome: { clock: true, name: Sam }
    rooms: { color: "#7cc4ff" }
  sections:                    # your own arrangement
    - { blocks: [welcome, modes], span: 2 }
    - { blocks: [weather, { climate: { count: 2 } }] }
    - { heading: Rooms, blocks: [rooms], span: 2 }
    - { blocks: [media, { type: tile, entity: switch.coffee }] }   # any card fits in
  extra:                       # more cards at the end, any kind
    - type: custom:halcyon-sensor-card
      entity: sensor.office_co2
```

The blocks are `welcome`, `devices`, `modes`, `rooms` (or `{rooms: {from: 0, to: 2}}`), `weather`, `climate`, `media`, `people`, `security`, `vacuum`, `camera`, `sensors`, `energy` and `agenda`. A normal card works as a block too.

</details>

## Home Assistant's own pages

![Settings on phones in all ten themes](docs/screenshots/settings-phone-light.webp)

<details><summary>Settings, Entities and Devices & services on a computer</summary>

![Settings in all ten themes](docs/screenshots/settings-desktop-dark.webp)
![Entities in all ten themes, light](docs/screenshots/entities-desktop-light.webp)
![Devices and services in all ten themes](docs/screenshots/integrations-desktop-dark.webp)

</details>

## Make your own

**A theme.** Every Halcyon look comes from the same named settings, called tokens. A theme of your own names a Halcyon theme to start from and sets only what it changes. Add it to your themes, the same way as any Home Assistant theme:

```yaml
Halcyon Sunset:
  halcyon-extends: Modern        # any Halcyon theme, including one of your own
  halcyon-accent: "#ff7a59"      # applies in light and dark
  halcyon-round: "0.6"
  modes:
    light:
      halcyon-bg: "#fff4ee"      # light only
```

Halcyon fills in everything else from the theme it extends, in light and dark. Home Assistant's own colours that copy a token, such as `primary-color` from the accent, follow your change. Name it "Halcyon " and something, and it shows up in the theme menu after the ten built-in themes, and Halcyon styles Home Assistant's pages with it. After you edit it, run **Reload themes** in Developer tools. The main tokens:

| Tokens | What they set |
| --- | --- |
| `halcyon-bg`, `halcyon-surface`, `halcyon-surface-2` | page, panels, tiles |
| `halcyon-text`, `halcyon-text-2`, `halcyon-muted`, `halcyon-strong` | text, from quietest to loudest |
| `halcyon-accent`, `halcyon-ink` | graphics and links, and text on them |
| `halcyon-on`, `halcyon-on-ink`, `halcyon-on-shadow` | things that are on: tiles, chips, main buttons |
| `halcyon-warn` | doors left open and other warnings |
| `halcyon-round`, `halcyon-line-width`, `halcyon-blur` | corner roundness, hairlines, glass |
| `halcyon-pad`, `halcyon-gap` | space inside and between cards |
| `halcyon-font`, `halcyon-font-display`, `halcyon-label-case` | type |

The full list, with notes, is at the top of `halcyon.yaml`.

**A card.** The building blocks are on `window.Halcyon`:

```js
class MyCard extends Halcyon.Card {
  _deps() { return [this._c.entity]; }            // redraw only when these change
  _html() {
    const s = this._s(this._c.entity);
    return `<button class="wrap" data-act="more" data-e="${Halcyon.esc(this._c.entity)}">
      <b class="disp">${Halcyon.esc(this._state(s))}</b></button>`;
  }
}
MyCard.css = `.wrap { padding: 16px; } b { font-size: 32px; }`;
customElements.define("my-card", MyCard);
```

`data-act` can be `more` (the pop-up), `toggle`, `nav` (with `data-path`) or `call` (with `data-svc`), so most cards need no event code. Your card gets the shared look (`.bubble`, `.muted`, `.disp`, `.glass`), the skies (`Halcyon.SKY`), and the `color`, `css` and `more_info` options.

**Changing Halcyon itself.** Edit the files in `custom_components/halcyon/frontend`, then reload Halcyon (Settings > Devices & services > Halcyon > ⋮ > Reload) and refresh the page. Each script's address changes with its contents, so there's no restart and no hard refresh. Edits to `halcyon-ui.css` show after a refresh alone. If a card can't draw, it says why in its place instead of staying blank, and the browser console warns about option names that are one or two letters off.

## Requirements

Home Assistant 2026.12 or newer, in a browser that runs Home Assistant's current frontend: Chrome, Edge, Firefox and Safari from the last few years, and the Home Assistant apps. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

Halcyon loads as two small files, compressed, that your browser keeps until the next update. A card only redraws when one of its own devices changes, so large homes stay fast.

## Something not working?

Open the dashboard, open the browser console and run `Halcyon.report()`. It copies the versions, your browser and each card's settings and device states, with tokens, keys and locations removed. Paste it into a [new issue](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml). [When a card doesn't work](docs/reporting-problems.md) walks you through it.

## Questions, ideas and your dashboards

Use [Discussions](https://github.com/M1ck0/halcyon/discussions): ask in [Q&A](https://github.com/M1ck0/halcyon/discussions/categories/q-a), suggest a card, theme or device panel in [Ideas](https://github.com/M1ck0/halcyon/discussions/categories/ideas), and post a screenshot of what you built in [Show and tell](https://github.com/M1ck0/halcyon/discussions/categories/show-and-tell). Issues are for things that are broken.

## Turning it off

- **For everyone**: remove the integration under **Settings > Devices & services**.
- **On one browser**: open the browser console, run `localStorage.setItem("halcyon-ui-off", "1")` and reload. Remove that entry to turn it back on.

## After a Home Assistant update

Halcyon styles Home Assistant's own pages from the outside and doesn't change any of its files. A new Home Assistant version can still move things, and then a page may look stock until the next Halcyon release. Your devices, automations and dashboards keep working either way.

Once a week, a test installs Halcyon into a fresh copy of the current Home Assistant and of the beta, so I usually see those changes before you do.

## Licence

MIT. The bundled fonts (Figtree, Nunito, JetBrains Mono and Doto) are under the SIL Open Font License; each font folder holds its licence. The weather videos come from Pexels and are used under the [Pexels licence](https://www.pexels.com/license/).

The garden in the camera screenshots is a [CC0 photo by Abraham](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg) from Wikimedia Commons.
