# Building dashboards with Halcyon: a guide for AI agents

This page is for AI agents (and the people who run them) that build or change Home Assistant dashboards with Halcyon. It puts everything you need in one place: how a dashboard is put together, every card and its options, which card to pick, the mistakes that are easy to make, and how to check your work. The other guides in [docs/](README.md) have more detail and screenshots; this page links to them where it helps.

Written for Halcyon 1.5.0 and Home Assistant 2026.12. The option tables below were read from the cards' own editors in `halcyon-cards.js`, so they match the code. The same options are in [card-reference.json](card-reference.json), generated from the editors, for tools that want them as data. CI checks that every option there is in the tables here, and that every YAML example in the docs loads in the real cards. If something here disagrees with the code, the code wins, and that is worth an issue (see [Found a problem?](#found-a-problem-open-an-issue-only-for-serious-ones)).

- [Ground rules](#ground-rules)
- [How a Halcyon dashboard is put together](#how-a-halcyon-dashboard-is-put-together)
- [Pick a card](#pick-a-card)
- [When no card fits: use the Adaptive card](#when-no-card-fits-use-the-adaptive-card)
- [Options every card takes](#options-every-card-takes)
- [Every card's options](#every-cards-options)
- [Sizes in a sections view](#sizes-in-a-sections-view)
- [Ready-made dashboards](#ready-made-dashboards)
- [Dashboard-wide settings](#dashboard-wide-settings)
- [A complete example](#a-complete-example)
- [Gotchas](#gotchas)
- [Check your work](#check-your-work)
- [Found a problem? Open an issue, only for serious ones](#found-a-problem-open-an-issue-only-for-serious-ones)

## Ground rules

1. **Use the person's real entity IDs.** Never invent one like `light.living_room` and hope it exists. Read them from Home Assistant (Developer tools > States, the REST API `GET /api/states`, or the person's own list). A card given an ID that Home Assistant doesn't have shows "… is not in Home Assistant" in its place.
2. **Halcyon cards are custom cards.** Every `type` starts with `custom:`, such as `type: custom:halcyon-climate-card`.
3. **Prefer a Halcyon card, then the Adaptive card, then Home Assistant's own cards.** Home Assistant's built-in cards (`heading`, `tile` and the rest) sit fine next to Halcyon cards and take the Halcyon theme. Other custom cards and card-mod are not needed: every Halcyon card takes `look` for colours and spacing and `css` for anything else.
4. **Back up before you overwrite.** If you replace a dashboard's whole configuration, save the old one first, and tell the person where it is.
5. **Keep private data out.** Don't put tokens, passwords, stream addresses or real locations in a card, an issue or a screenshot.
6. **Change only what you were asked to.** A dashboard is something a person uses every day. Don't rearrange the rest of it.

## How a Halcyon dashboard is put together

Halcyon is a Home Assistant integration, installed from the Marketplace or by copying `custom_components/halcyon` into the config folder. It adds three things you work with:

- **Twenty cards**, `custom:halcyon-<name>-card`. They work with any theme and look their best with a Halcyon one.
- **Ten themes**, `Halcyon Modern`, `Halcyon Mono`, `Halcyon Mission`, `Halcyon Tactile`, `Halcyon Dot`, `Halcyon Monochrome`, `Halcyon Minimal`, `Halcyon Condensed`, `Halcyon Glass` and `Halcyon Night`, each light and dark (Night is dark only). Each person picks their own from the theme menu in the dashboard header. You don't set the theme in the dashboard's YAML. To give one dashboard a fixed theme for everyone, the person sets it in the integration's options (`halcyon-home=Halcyon Glass`), see [Install](../README.md#install).
- **Two dashboard strategies** that build a whole dashboard from the person's areas and devices: `custom:halcyon-home` and `custom:halcyon`. See [Ready-made dashboards](#ready-made-dashboards).

Use Home Assistant's **sections** view (`type: sections`). The four [example layouts](layouts.md) all do. A view has `sections`, each section has `cards`, and each card sets its size in `grid_options` (a section is 12 columns wide).

```yaml
views:
  - title: Home
    path: home
    type: sections
    max_columns: 3                 # sections side by side on a wide screen
    sections:
      - type: grid
        column_span: 2             # this section is two columns wide
        cards:
          - type: custom:halcyon-welcome-card
            weather: weather.home
            grid_options: { columns: 12, rows: 5 }
```

### Where the configuration goes

- **In the browser:** open the dashboard, press the pencil, then the three dots, then **Raw configuration editor**, and paste the whole dashboard. One card at a time: **Add card**, then **Show code editor**.
- **Over the API:** a dashboard stored by Home Assistant is read and written over the websocket API with `lovelace/config` and `lovelace/config/save` (with `url_path` for any dashboard but the default one). Read it first, change it, save it whole.
- **In YAML mode:** a dashboard set up with `mode: yaml` lives in a file in the config folder. Edit that file.

After a change, the page needs a refresh. You don't need to restart Home Assistant for dashboard changes.

## Pick a card

| You want | Use | Notes |
| --- | --- | --- |
| A greeting, the date or a big clock, a summary line | `halcyon-welcome-card` | `clock: true` for a wall clock. `media` adds what's playing. |
| The weather | `halcyon-weather-card` | `forecast: false` for one compact line. |
| Many devices at once, with room tabs | `halcyon-devices-card` | `style: large` for big tiles with readings. Empty `entities`: every light, switch, fan, cover, lock and player. |
| One room: temperature, humidity and its devices | `halcyon-room-card` | One per room in a column. |
| A thermostat or air conditioner | `halcyon-climate-card` | `dial: ticks` or `arc`. |
| One light, large | `halcyon-light-card` | Brightness and colours. |
| A media player | `halcyon-media-card` | `detail: true` makes a whole media page. |
| A TV remote | `halcyon-remote-card` | Android TV, Google TV, Apple TV, Roku, Samsung, Sony, LG; `commands` for others. |
| Favourite playlists and stations | `halcyon-favorites-card` | See [The Favourites card](favorites.md). |
| Scenes, scripts or a dropdown of modes | `halcyon-modes-card` | `entity: input_select.house_mode` gives one button per option. |
| Energy today and this week, cost | `halcyon-energy-card` | `detail: true` for a whole energy page. |
| One reading with a line of history | `halcyon-sensor-card` | `format`, `precision`, `states` for raw numbers. |
| Who is home | `halcyon-people-card` | `person` or `device_tracker` entities. |
| The alarm, locks and doors | `halcyon-security-card` | `alarm` and `entities`. |
| Your next events | `halcyon-agenda-card` | `calendar` entities. |
| A robot vacuum | `halcyon-vacuum-card` | For a full panel with rooms, use the Adaptive card. |
| A camera | `halcyon-camera-card` | `live: true` for video in the card. |
| Network speed, ping, data used | `halcyon-network-card` | `detail: true` for a whole page. See [The network page](cards.md#the-network-page). |
| Everything about one device | `halcyon-adaptive-card` | Works for any device. See the next section. |
| A whole page: a big card with a panel beside it | `halcyon-page-card` | `card` on the left, `side` and `more` on the right. |

[Cards](cards.md) has a sentence and the main options for each, and [Ready-made setups](cards.md#ready-made-setups) lists the preset versions under **Add card** (All devices, Wall clock, Network page, Ad blocking, Server and so on), which save as ordinary cards.

## When no card fits: use the Adaptive card

**There is no Halcyon card for your device, or the card that exists doesn't show what you need? Use the Adaptive card, `custom:halcyon-adaptive-card`.** It builds a full panel for any device from what Home Assistant knows about it, so it works for devices Halcyon has never seen: a heat pump, a ventilation unit, a dehumidifier, a garage door, a 3D printer, a server, a solar inverter. Try it before you reach for another custom card or write your own.

Give it a device, and it does the rest:

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a9b7d6c5e4f3a2b1c0d9e8f7a   # a device ID; or
entity: climate.bedroom_ac                  # one entity, and it takes the device from it
```

It puts each of the device's entities in a place: the main control at the top, sensor readings as coloured tiles, dropdowns, numbers, switches and buttons as rows, problem sensors as alerts that show only while they hold, other on/off sensors as small chips, and diagnostic entities under **More**.

Then change what you need. List only the entities you want different:

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a9b7d6c5e4f3a2b1c0d9e8f7a
name: Ventilation
entities:
  - entity: sensor.ventilation_fan_power
    place: tile                 # main, tile, row, alert, status, more or hidden
    name: Power
    icon: mdi:flash
  - entity: sensor.ventilation_battery
    place: hidden
  - entity: binary_sensor.ventilation_door
    place: alert
    title: The door is open
```

`auto: false` shows only what you list. Entities from other devices can go in the list too.

For something that isn't one appliance, build the panel from your own blocks:

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.server_cpu
name: Home server
sections: [head, alert, tiles, bars, buttons, updates]
tiles:
  - { entity: sensor.server_cpu, name: CPU, art: ring, color: blue, precision: 0 }
  - { entity: sensor.server_memory, name: Memory, art: ring, color: teal, precision: 0 }
alerts:
  - { entity: sensor.server_disk, above: 90, title: "The disk is almost full", text: "{value}", icon: mdi:harddisk }
bars_title: Disks
bars:
  - { entity: sensor.server_disk, name: System, max: 100, warn_above: 90 }
buttons:
  - name: Restart
    icon: mdi:restart
    tap_action: { action: perform-action, perform_action: button.press, target: { entity_id: button.server_restart }, confirmation: true }
updates: true
```

What you can build from: tiles (`art: ring`, `battery`, `thermo`, `bars` or `icon`; `color: red`, `orange`, `green`, `blue`, `violet`, `teal`, `pink`, `purple`, `grey` or any CSS colour), rows of buttons, your own `buttons` with any Home Assistant action, `bars`, `alerts`, `links`, ranked `lists`, `groups` of boxes, `updates`, your own picture with live readings pinned on it (`picture`, `pins`), and a round top button with your own actions (`head_action`, `head_states`). [The Adaptive card](device-panels.md) covers each, with examples, and the [option table](#halcyon-adaptive-card) below lists them all.

Put an Adaptive card on the right of a big card with the Page card (`side`), or open it as a pop-up from any card (see [The Halcyon pop-up](popup.md)).

## Options every card takes

```yaml
color: "#ff8a65"              # this card's accent: tiles that are on, buttons, bars
color_ink: "#1a1a1a"          # text on the accent (left out: picked to stay readable)
more_info: home-assistant     # a tap opens Home Assistant's pop-up instead of Halcyon's
popups:                       # pop-up options for entities this card opens (see popup.md)
  climate.bedroom_ac: { name: Bedroom AC }
look:                         # this card's own look; every key is optional
  background: "#20304a"
  tiles: "#2a3b57"            # the boxes inside the card
  tiles_ink: "#f2f4f8"
  text: "#f2f4f8"
  secondary: "#a9b3c4"
  border: "#3a4a66"
  border_width: 1             # px
  corners: 16                 # the card's corners, px
  roundness: 60               # inner corners, % of the theme's
  padding: 120                # % of the theme's
  spacing: 80                 # % of the theme's
  shadow: soft                # theme, none, soft or lifted
  font: geometric             # theme, system, rounded, geometric, mono or dot
  weight: 100                 # -200 to 200
  scale: 110                  # the whole card, %
  gradients: "on"             # theme, on or off
css: |                        # your own styles inside this card
  .tog { border-radius: 8px; }
```

Plus Home Assistant's own `grid_options` and `visibility`. Leave `look` out unless the person asked for a colour or a size: everything left out follows the theme, in light and dark, and in all ten themes. A fixed colour can look right in one theme and wrong in the other nine.

The Room and Devices cards also take a colour for each kind of device, on and off (`look.kind_climate`, `look.kind_climate_off`, also `kind_fan`, `kind_vacuum`, `kind_media`, `kind_lock`), and per device `color`, `off_color` and `busy_color`. See [Options every card takes](cards.md#options-every-card-takes).

### Lists of entities

Wherever a card takes a list of entities, an item can be a plain ID or an object:

```yaml
entities:
  - light.kitchen
  - { entity: switch.coffee, name: Coffee, icon: mdi:coffee }
```

### Readings

The sensor card, device tiles (`data` on the Devices card) and the Adaptive card's tiles, bars, alerts and pins take the same options for how a value reads. Left out, Home Assistant's own precision and unit are used.

```yaml
attribute: app_name          # an attribute instead of the state
format: bytes                # bytes, duration (seconds), short (9.4k), since (a time: how long ago), remaining (a player's time left)
scale: 1024                  # multiply first
precision: 1                 # decimals
unit: " GB"                  # your own unit; put a space in front if you want one
states: { 0: OK, 1: Error }  # words for values
```

## Every card's options

Each table lists the fields of the card's visual editor, so each also has a form in Home Assistant. **required** means the card can't draw without it. "Under More settings" lists the rarer options the card reads: the editor shows them in its last part, **More settings**, and the linked guides explain them. Lists of items with their own keys (such as a Devices card tile's `data`, `status` and `looks`, or a favourite's `target`) are explained in [The six-device card](devices-card.md), [The Favourites card](favorites.md) and [The Adaptive card](device-panels.md).

#### `halcyon-welcome-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `name` | text | Empty: your first name. |
| `clock` | true/false | Show the time |
| `weather` | entity (weather) | Weather |
| `message` | text | Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on. |
| `entities` | list of entities | Small readings along the bottom, such as the inside temperature or the alarm. |
| `media` | list of entities (media_player) | Shown in a panel on the right. |
| `media_title` | text | Empty: Now playing. |
| `recent` | entity (sensor) | What you watched lately, shown when nothing plays. Needs a sensor that keeps that list. |
| `player` | true/false | While one of the players plays, the card becomes its player. |
| `remote` | entity (remote) | Its arrows and OK drive the player. |
| `lookup` | true/false | Posters and episode details from TVmaze and Wikipedia. |
| `now` | entity (sensor) | Only if you have one: a reading with the title that a TV app is playing. |
| `now_seek` | entity (script) | Only if you have one: a script that moves to a point in that app. Most people leave this empty. |
| `image` | text | A link to a picture, such as /local/sky.jpg. Empty: a sky that follows the time of day. |

Under More settings: `commands`, `now_apps`, `locale`, `play`, `phone_head`, `bell`, `phone_now`.

#### `halcyon-weather-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (weather) | Weather |
| `name` | text | Name |
| `forecast` | true/false | Off: one compact line. |
| `video` | true/false | Off: a drawn sky. |
| `image` | text | A link to a picture, shown instead of the moving sky. |

Under More settings: `videos`, `detail`, `close`, `locale`.

#### `halcyon-room-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `name` | text | Name |
| `icon` | icon (`mdi:...`) | Icon |
| `temperature` | entity (sensor) | Temperature |
| `humidity` | entity (sensor) | Humidity |
| `entities` | list of entities | Each gets an on and off switch. |
| `navigation_path` | text | Opens when the name is tapped, such as /dashboard-home/kitchen. |

#### `halcyon-climate-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (climate) | Thermostat or air conditioner |
| `name` | text | Name |
| `dial` | one of `arc`, `ticks` | Dial |

#### `halcyon-media-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (media_player) | Player |
| `name` | text | Name |

Under More settings: `detail`, `recent`, `attribute`, `play`, `actions`, `kinds`, `now`, `now_app`, `lookup`, `subtitle`, `status_on`, `status_off`, `play_where`, `icon`, `locale`.

#### `halcyon-favorites-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `title` | text | Empty: Favourites. |
| `favorites` | YAML object or list | Pick what to play from your media, type a link or ID, or open an app on a TV. What you pick brings its own picture unless you add one. |
| `speakers` | list of entities | Empty: every speaker and player that can play media. |
| `size` | one of `small`, `medium`, `large` | Empty: medium. |
| `group` | true/false | With several speakers, the ones that can be grouped join the first. This changes their grouping until you change it back. |

Under More settings: `enqueue`, `last_first`.

#### `halcyon-modes-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `title` | text | Optional. |
| `entities` | list of entities (scene, script, input_boolean, switch, automation, button, input_button) | Scenes, scripts or switches. |
| `entity` | entity (input_select, select) | One button for each of its options, the current one lit. |
| `style` | one of `panel`, `chips` | Empty: buttons in a panel. |
| `columns` | number | Empty: all in one row. |
| `subtitles` | text | One line per button, in order. |
| `options` | YAML object or list | Such as All Record: 24/7. |

#### `halcyon-energy-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` | entity (sensor) | In kWh. On a whole page, empty: the sum of the devices. |
| `power` | entity (sensor) | Optional. |
| `name` | text | Name |
| `devices` | list of entities (sensor) | Their own energy sensors, listed underneath. On a whole page, empty: the devices in the Energy settings. |
| `price` | number | Optional: shows what it cost. |
| `detail` | true/false | Tiles, tariff, Today, Week and Month, and where it went. |

Under More settings: `statistic`, `cost`, `tariff`, `entities`.

#### `halcyon-sensor-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (sensor) | Reading |
| `name` | text | Name |
| `icon` | icon (`mdi:...`) | Icon |
| `hours` | number | Default 24. |
| `format` | one of `bytes`, `duration` | Show the value as |
| `precision` | number | Decimals |
| `states` | YAML object or list | Such as 0: OK. |

#### `halcyon-page-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `title` | text | Title |
| `subtitle` | text | Line above the title |
| `icon` | icon (`mdi:...`) | Icon |
| `entity` | entity | Optional. |
| `status` | text | Your own words. Empty: what the device is doing now. |
| `card` | YAML object or list | Any card, shown large on the left, in YAML. |
| `side` | YAML object or list | The cards on the right, in YAML. |

Under More settings: `button`, `height`, `flat`, `more`, `aspect`, `long`, `joined`.

#### `halcyon-people-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entities` | list of entities (person, device_tracker) | People |

Under More settings: `detail`, `zones`, `hours_to_show`.

#### `halcyon-security-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `alarm` | entity (alarm_control_panel) | Optional. |
| `entities` | list of entities | Locks, doors, windows, cameras or servers. |
| `message` | text | Optional. |
| `action` | entity (switch, input_boolean, light, script, scene, button, input_button, lock, camera) | Optional. |

#### `halcyon-light-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (light) | Light |
| `name` | text | Name |

#### `halcyon-agenda-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entities` | list of entities (calendar) | Calendars |
| `days` | number | Days ahead (default 7) |

#### `halcyon-devices-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `title` | text | Title |
| `entities` | list of entities | Empty: every light, switch, fan, cover, lock and player. |
| `style` | one of `compact`, `large` | Empty: compact tiles. |
| `tabs` | `true`, `false` or `phone` | A tab for each room. In YAML write `false`, not `never` (see Gotchas). |
| `search` | true/false | Search field |
| `columns` | number | Tiles per row |
| `rows` | number | 0: no limit. |

#### `halcyon-camera-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (camera) | Camera |
| `name` | text | Name |
| `live` | true/false | Needs a camera that streams, and uses more data. |
| `navigation_path` | text | Opens when tapped, such as your camera page. Empty: the camera itself opens. |
| `title` | text | Puts the picture in a frame. |
| `subtitle` | text | Text beside the title |

#### `halcyon-adaptive-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `device` | device ID | The device this card is about. You can also pick just one switch or reading below. |
| `entity` | entity (climate, water_heater, humidifier, fan, media_player, remote, vacuum, cover, valve, lock, switch, input_boolean, light, select, number, sensor, binary_sensor, update, camera) | Empty: picked for you from the device. |
| `name` | text | Name |
| `area` | text | Empty: the room. |
| `profile` | one of `auto`, `none`, `ventilation` | A kind it knows gets a picture of its own, such as the air flow of a ventilation unit. |
| `tiles` | list of entities | Empty: picked from the device. Set: only these, in this order. |
| `rows` | list of entities (select, input_select, number, input_number, switch, input_boolean, light, fan, siren, valve, lock, button, input_button, scene, script) | Dropdowns get a row each, a number gets − and +; switches, lights, locks and scenes share one. A lock locks or unlocks. |
| `picture` | picture | Upload one, or pick it from your media. |
| `picture_alt` | text | Read out by screen readers. Empty: the picture is only decoration. |
| `head_action` | action (like `tap_action`) | What the round top button does. |
| `head_action_on` | action (like `tap_action`) | What it does while the device is on or busy. |
| `head_icon` | icon (`mdi:...`) | Its icon. |
| `head_icon_on` | icon (`mdi:...`) | Its icon while on. |
| `head_states` | YAML object | Per state: `{ <state>: { action..., icon, name } }`, ahead of the two above. |
| `head_name` | text | What a screen reader calls it. |
| `sections` | a list, in order, of any of `head`, `hint`, `alert`, `status`, `profile`, `picture`, `target`, `tiles`, `modes`, `fan`, `swing`, `presets`, `speed`, `suction`, `actions`, `options`, `now`, `apps`, `remote`, `buttons`, `bars`, `links`, `updates`, `lists`, `rooms`, `picks`, `water`, `parts`, `camera`, `scale`, `chart`, `control`, `use`, `usage`, `more` | Empty: the usual ones for this kind of device. |
| `buttons` | list | `{ name, icon, tap_action, when, when_entity }`; older `action` + `data` still work. |
| `buttons_title`, `bars_title`, `links_title`, `groups_title`, `updates_title` | text | A heading over that block. `buttons_title: ""` and `links_title: ""` leave it out. |
| `bars` | list | `{ entity, name, min, max, warn_below, warn_above }`; min and max default to 0 and 100. |
| `bars_sort` | `asc` or `desc` | `asc` puts the lowest first. |
| `bars_style` | `slim` | Thinner bars. |
| `alerts` | list | `{ entity or entities, state, above, below, title, text, icon }`. With one `entity`, an alert needs `state`, `above` or `below`, or it never shows; `{name}`, `{names}`, `{value}`, `{count}` are filled in. |
| `ok` | `{ title, text, icon, color }` | The line shown when no alert holds. |
| `links` | list | A row each that opens a page or app, with a reading and a dot that is green while `ok` holds. |
| `lists` | list | Ranked lists with bars, from a sensor attribute or Pi-hole (`source: pihole`). |
| `groups` | list | A box each, such as a machine with its load as bars and a dot: green on, grey off, red down. |
| `updates` | `true` or a list | Updates waiting to install. |
| `weather` | entity (weather) | For the Outside tile. |
| `remote` | entity (remote) | For a TV. Empty: the one on the same device. |
| `camera` | entity (camera) | A live picture that belongs with the device. |
| `icon` | icon (`mdi:...`) | Icon |

Under More settings: `status`, `card`, `keyboard`, `touchpad`, `rooms`, `rooms_title`, `humidity`, `humidity_off`, `climate`, `climate_name`, `climate_short`, `comfort`, `scale`, `power`, `home`, `tariff`, `price`, `chart_color`, `control`, `control_path`, `control_name`, `control_icon`, `locale`, `apps`, `apps_style`, `app_icons`, `now`, `now_seek`, `now_apps`, `lookup`, `close`, `commands`, `media`, `rows_title`, `entities`, `status_title`, `pins`.

#### `halcyon-remote-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (remote, media_player) | Or an LG webOS TV. |
| `media` | list of entities (media_player) | Optional: for what's playing and the volume. |
| `name` | text | Name |
| `apps` | text | Optional: names from the remote's activity list. |

Under More settings: `commands`, `device`.

#### `halcyon-network-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `download` **required** | entity (sensor) | Download now |
| `upload` | entity (sensor) | Upload now |
| `name` | text | Name |
| `online` | entity (binary_sensor) | Optional. |
| `latency` | entity (sensor) | Optional, in ms. |
| `detail` | true/false | Put it in a panel view. |
| `bytes` | true/false | MB/s instead of Mbit/s. |
| `speedtest_download` | entity (sensor) | Download |
| `speedtest_upload` | entity (sensor) | Upload |
| `speedtest_ping` | entity (sensor) | Ping |
| `data` | list of entities (sensor) | Data used |
| `devices` | list of entities (device_tracker, sensor) | Empty: every device the router tracks. |
| `entities` | list of entities | Such as Pi-hole. |
| `navigation_path` | text | Opens when tapped, such as your network page. |

Under More settings: `hours`, `lead`, `style`, `test_every`, `traffic_title`, `traffic_note`, `entities_title`, `entities_path`.

#### `halcyon-vacuum-card`

| Option | Takes | Notes |
| --- | --- | --- |
| `entity` **required** | entity (vacuum) | Vacuum |
| `battery` | entity (sensor) | Optional: when the battery is a separate reading. |
| `name` | text | Name |

## Sizes in a sections view

Each card has a default size, which `grid_options` overrides. A section is 12 columns wide; `columns: full` spans the whole section, and `rows: auto` grows with the content. These are the defaults from the code:

| Card | Default `columns` × `rows` | Smallest |
| --- | --- | --- |
| Welcome | 12 × 4 | 6 × 3 |
| Weather | 12 × 4 | 6 × 2 |
| Room | 6 × auto | 6 wide |
| Climate | 6 × 5 | 6 × 4 |
| Media | 12 × 3; with `detail`, full × auto | 6 × 3 |
| Favourites | 12 × auto | 4 wide |
| Modes | 12 × 2 | 6 × 2 |
| Energy | 6 × 6; with `detail`, full × auto | 6 × 4 |
| Sensor | 6 × 2 | 3 × 2 |
| People | 6 × 3; with `detail`, full × auto | 6 × 3 |
| Security | 6 × 4 | 6 × 3 |
| Light | 6 × 3 | 6 × 2 |
| Agenda | 6 × 4 | 6 × 3 |
| Vacuum | 6 × 3 | 6 × 2 |
| Devices | full × auto | 6 wide |
| Camera | 12 × 4 | 2 rows |
| Remote | 6 × 7 | 6 × 5 |
| Adaptive | 12 × auto | 6 wide |
| Network | 6 × 4; with `detail`, full × auto | 6 × 3 |
| Page | full × auto | |

To make two sections side by side end level, give the cards in each the same total of rows, as [Build the Home layout](home-layout.md#rebuild-the-layout-by-hand) does. A card with a `detail: true` page belongs in a view of its own with `type: panel`, or in a section on its own at full width.

## Ready-made dashboards

Two strategies build a whole dashboard from the person's areas and devices, and keep it up to date as devices are added:

```yaml
strategy:
  type: custom:halcyon-home      # the Home layout; custom:halcyon is the other one
  title: Home
  columns: 3                     # 2 to 4
  areas: [Living room, Kitchen, Bedroom]   # only these rooms, in this order
  hide: [switch.christmas_lights]          # leave these out
  cards:                         # options for the cards it makes
    welcome: { name: Sam, media: [media_player.living_room_tv], media_title: Continue watching }
    energy: { devices: [sensor.air_conditioner_energy], price: 0.21 }
  sections:                      # your own arrangement (optional)
    - { blocks: [welcome, modes], span: 2 }
    - { heading: Rooms, blocks: [rooms], span: 2 }
  extra:                         # more cards at the end, any kind
    - { type: custom:halcyon-sensor-card, entity: sensor.office_co2 }
```

Blocks: `welcome`, `devices`, `modes`, `rooms` (or `{rooms: {from: 0, to: 2}}`), `weather`, `climate`, `media`, `people`, `security`, `vacuum`, `camera`, `sensors`, `energy`, `agenda`, or any card. A strategy dashboard has no `views` of its own: to move or edit single cards, the person chooses **Take control**, which writes the cards out and stops the automatic updates. Use a strategy when the person wants a dashboard that looks after itself; write `views` when they want full control. [Build the Home layout](home-layout.md#prefer-yaml) has the details.

## Dashboard-wide settings

- **Phones, app-like:** `halcyon: { phone_nav: [home, energy, cameras] }` at the top of the dashboard's configuration (next to `views`, not on a card) hides the top bar on phones and puts those views in a floating bar at the bottom. `true` takes every view with an icon. See [Phones](phones.md).
- **Tabs at the bottom on phones:** give each view an `icon`.
- **A wall tablet:** add `?kiosk` to the dashboard's address to hide the sidebar and the header's buttons.
- **Pop-ups:** any card, Home Assistant's own included, can open the Halcyon pop-up with `tap_action: { action: fire-dom-event, halcyon_popup: climate.bedroom_ac }`. See [The Halcyon pop-up](popup.md).

## A complete example

A phone-first dashboard with a home view and a view per kind of thing. Swap every entity ID for the person's own.

```yaml
halcyon:
  phone_nav: true
views:
  - title: Home
    path: home
    icon: mdi:home
    type: sections
    max_columns: 3
    sections:
      - type: grid
        column_span: 2
        cards:
          - type: custom:halcyon-welcome-card
            weather: weather.home
            entities: [sensor.living_room_temperature, alarm_control_panel.home]
            media: [media_player.living_room_tv]
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-devices-card
            title: Devices
            style: large
            tabs: phone
            search: false
            columns: 3
            rows: 2
      - type: grid
        cards:
          - type: custom:halcyon-weather-card
            entity: weather.home
            forecast: false
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-modes-card
            entity: input_select.house_mode
            columns: 2
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-climate-card
            entity: climate.living_room
            dial: ticks
            grid_options: { columns: 12, rows: 6 }
  - title: Ventilation
    path: ventilation
    icon: mdi:fan
    type: sections
    max_columns: 2
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
            entity: fan.ventilation
            name: Ventilation
          - type: custom:halcyon-sensor-card
            entity: sensor.living_room_co2
            name: CO2
            hours: 24
            grid_options: { columns: 12, rows: 2 }
```

## Gotchas

These are easy to get wrong. Each was checked against the code of 1.5.0.

- **The Style options are `look:`, not `style:`.** `color` and `color_ink` sit at the top level of the card, beside `look`, not inside it. On the Devices and Modes cards `style` is a different option (the kind of tiles, or `chips`).
- **A console line saying a card "doesn't know the option" is real: you have a typo.** (Halcyon 1.5.0 also printed it for `look` on the Welcome, Media, Page and Adaptive cards, and for `colors` on the Devices and Room cards. Those two work on every card; newer versions don't warn about them.)
- **`colors: false` on the Devices or Room card** gives every tile that's on the theme's accent instead of a colour for its kind.
- **The Devices card's `tabs` in YAML is `true`, `false` or `phone`.** The form shows "Never" but saves `false`. Written by hand, `tabs: never` still shows the tabs.
- **Quote `on` and `off`.** `when: "on"` on a reading, `gradients: "on"` in `look`. Unquoted, some YAML readers turn them into true and false, and the option stops matching.
- **The main entity must be the right kind.** A light given to the climate card stops the card with a message saying so. Other entities of an unexpected kind only print a hint in the console, and the card may quietly skip them.
- **An Adaptive alert with one `entity` needs a rule.** Without `state`, `above` or `below` it never shows.
- **`halcyon-control-card` is the Adaptive card's old name.** It still works, but write `halcyon-adaptive-card` in anything new.
- **The themes only style things while a Halcyon theme is selected.** With another theme, Home Assistant looks stock and the cards still work, in a plainer look. If a screenshot looks wrong, check which theme the person has picked.
- **Units need their own space.** `unit: " GB"` reads "243 GB"; `unit: GB` reads "243GB".
- **A strategy dashboard can't be edited card by card** until the person chooses Take control. Change its `strategy:` options instead.
- **Ready-made setups are not card types.** "Halcyon All devices", "Halcyon Wall clock" and the rest save as ordinary cards (`halcyon-devices-card`, `halcyon-welcome-card`) with settings filled in. Write the ordinary card with those settings.
- **The browser may hold an old copy.** After Halcyon is updated a normal refresh is enough, because each file's address changes with its contents. In the phone app: Settings > Companion app > Debugging > Reset frontend cache.

## Check your work

Don't hand over a dashboard you haven't looked at. In order:

1. **It saves.** The raw configuration editor or the API takes it without an error.
2. **Every card draws.** A card that can't draw shows a box saying why ("Pick a weather entity", "… is not in Home Assistant"). Fix every one.
3. **The console is clean.** Open the browser console on the dashboard. Lines starting with `Halcyon:` point at a wrong option name or a wrong kind of entity (on 1.5.0, except the false alarms about `look` and `colors` above). Red errors that mention `halcyon` are bugs.
4. **It looks right.** If you can take screenshots, look at the dashboard on a phone-sized screen (about 390 px wide) and a desktop one, and in at least one light and one dark theme. Text on a coloured tile should be easy to read.
5. **It works.** Tap one device of each kind once, if the person agrees, and see it respond.

`Halcyon.report()` in the console prints every Halcyon card on the page, its settings and what its entities report, with tokens, keys, addresses and locations removed. It is the quickest way to see what a card is being told.

## Found a problem? Open an issue, only for serious ones

You may open an issue on [github.com/M1ck0/halcyon](https://github.com/M1ck0/halcyon/issues) when you find that Halcyon doesn't work as it should, or that it could be improved in a way that matters. The maintainer reads every issue, so the bar is high: **serious problems only, never trivial ones, and only after you have tested and verified it.**

### Open one when

- A card, the pop-up or a strategy is broken: it doesn't draw, shows the wrong value, sends the wrong command, throws an error, or doesn't respond.
- A documented option doesn't do what the docs say.
- Something is unusable: unreadable text in a built-in theme, a control you can't reach with a keyboard, a layout that breaks on a phone.
- A common kind of device or a common dashboard can't be built at all, not even with the Adaptive card, `look` or `css`.
- The docs are wrong in a way that will make the next person (or agent) build something broken.

### Don't open one for

- Taste: a colour, a spacing, a word you'd have chosen differently.
- Anything a documented option, `look`, `css` or the Adaptive card already solves.
- A problem in the person's own setup: a missing entity, a wrong ID, an integration that isn't set up, another custom card or card-mod.
- A one-off you saw once and couldn't make happen again.
- Questions and small ideas. Those go to [Discussions](https://github.com/M1ck0/halcyon/discussions), and only if the person you work for wants to post them.
- Several issues for one cause, or an issue for each card where one issue covers all of them.

### Before you open it

1. **Reproduce it.** Make it happen again on purpose, on the newest Halcyon release, after a refresh that loads the new files. Write down the steps.
2. **Rule out the setup.** Try it with a Halcyon theme and with Home Assistant's default theme, and without other custom cards on the page. If you can, try it with the [demo integration](../CONTRIBUTING.md#set-up-a-test-home-assistant) or a second device of the same kind.
3. **Find the cause, if you can.** Point at the option, the card and, where you found it, the line in `custom_components/halcyon/frontend/halcyon-cards.js`. If you have a fix, test it in a test Home Assistant as [Contributing](../CONTRIBUTING.md) describes, and say so in the issue.
4. **Search first.** Look through [open and closed issues](https://github.com/M1ck0/halcyon/issues?q=is%3Aissue) for the card's name. If one exists, add what's new there as a comment instead of a new issue.
5. **Ask the person you work for.** An issue is public and goes out under their GitHub account. Show them what you'll post and post it only once they agree.

### What to put in it

Follow the [Card or page problem](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml) form (or [Accessibility barrier](https://github.com/M1ck0/halcyon/issues/new?template=accessibility.yml)), and the steps in [When a card doesn't work](reporting-problems.md):

- A short title that names the card and the problem: "Climate card shows 0° while the thermostat is at 21°", not "Bug".
- What you expected and what you saw, and the steps to make it happen.
- The Halcyon and Home Assistant versions, the browser, and the theme.
- The device and its integration, and the card's YAML.
- `Halcyon.report()` output and any red console lines that mention `halcyon`.
- How you verified it (step 1 to 3 above), and the cause or fix if you found one.
- That an AI agent found and wrote it up, so the maintainer knows how it was tested.
- Label `bug`, `accessibility`, `documentation` or `enhancement`.

Never paste tokens, passwords, stream addresses, links with `token=` in them, IP addresses or real locations. `Halcyon.report()` removes them, but read it once anyway. Use generic names like `climate.living_room_ac` where the person's own names say more than you need.

With the GitHub CLI:

```bash
gh issue create --repo M1ck0/halcyon --label bug \
  --title "Climate card shows 0° while the thermostat is at 21°" \
  --body-file issue.md
```

A security problem never goes in a public issue: follow [SECURITY.md](../SECURITY.md).

## Changing Halcyon itself

This page is about building dashboards. To change Halcyon's code, its themes or its docs, read [Contributing](../CONTRIBUTING.md): the house rules (CSS first, no new dependencies, readable in all ten themes), the checks to run, and what a pull request needs. [Make your own](customise.md) shows how to write a card of your own on Halcyon's building blocks, which is rarely needed: try the Adaptive card first.
