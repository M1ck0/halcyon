[Docs](../README.md) › For AI agents

# For AI agents

Everything an AI agent needs to build or change a Home Assistant dashboard with Halcyon: how a dashboard is put together, which card to pick, the mistakes that are easy to make, and how to check your work. The people who run them can read it too.

Written for Halcyon 1.16.0 and Home Assistant 2026.12. Each card's options are in the **All options** table on its own page, and all of them as data in [card-reference.json](../card-reference.json), generated from the cards' editors. CI checks that every option there is in those tables, and that every YAML example in the docs loads in the real cards. If something here disagrees with the code, the code wins, and that is worth an issue (see [Found a problem?](#found-a-problem-open-an-issue-only-for-serious-ones)).

- [Ground rules](#ground-rules)
- [How a Halcyon dashboard is put together](#how-a-halcyon-dashboard-is-put-together)
- [Pick a card](#pick-a-card)
- [When no card fits: use the Adaptive card](#when-no-card-fits-use-the-adaptive-card)
- [Every card's options](#every-cards-options)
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

Halcyon is a Home Assistant integration, installed from the Marketplace or by copying `custom_components/halcyon` into the config folder. It adds four things you work with:

- **Thirty cards**, `custom:halcyon-<name>-card`. They work with any theme and look their best with a Halcyon one.
- **Eleven themes**, `Halcyon Modern`, `Halcyon Mono`, `Halcyon Mission`, `Halcyon Tactile`, `Halcyon Dot`, `Halcyon Monochrome`, `Halcyon Minimal`, `Halcyon Condensed`, `Halcyon Glass`, `Halcyon Porcelain` and `Halcyon Night`, each light and dark (Night is dark only). Each person picks their own from the theme menu in the dashboard header. You don't set the theme in the dashboard's YAML. To give one dashboard a fixed theme for everyone, the person sets it in the [integration options](../reference/integration-options.md) (`halcyon-home=Halcyon Glass`).
- **A theme editor** at `/halcyon-themes`, for administrators. When someone wants a look of their own, point them there, or give them a [short theme in YAML](../themes/your-own-theme.md) or a theme file to import. The themes in the [gallery](../themes/gallery.md) are made by the community and imported as files, or from the theme editor's **Community themes** tab; say so when you suggest one, and name the maker. A new gallery theme needs an entry in `docs/themes/gallery/index.json` too. A picture or a soft light behind the cards, and the colours of charts and reading tiles, are theme settings too. See [The theme editor](../themes/theme-editor.md).
- **Two dashboard strategies** that build a whole dashboard from the person's areas and devices: `custom:halcyon-home` and `custom:halcyon`. See [Ready-made dashboards](#ready-made-dashboards).

Use Home Assistant's **sections** view (`type: sections`). The [example layouts](../dashboards/example-layouts.md) all do. A view has `sections`, each section has `cards`, and each card sets its size in `grid_options` (a section is 12 columns wide).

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
| A greeting, the date or a big clock, a summary line | `halcyon-welcome-card` | `clock: true` for a wall clock. `media` adds what's playing. `quips: true` adds humorous remarks about the weather and the home, `weather` or `home` one kind; name doors and appliances in `quips_about`. |
| The weather | `halcyon-weather-card` | `forecast: false` for one compact line. `quips: true` puts a humorous remark in place of the word for the weather. |
| Many devices at once, with room tabs | `halcyon-devices-card` | `style: large` for big tiles with readings. Empty `entities`: every light, switch, fan, cover, lock and player. `all_rooms: true` on a device keeps it in every room's tab. |
| One room: temperature, humidity and its devices | `halcyon-room-card` | One per room in a column. A cover or valve with `controls: true` gets a row with up, stop and down (also in the Devices card). `climate`, `shutters` and `windows` add a climate and shade panel. `power` on a device names its power sensor and shows the watts on its button, with the total at the top; `power` on the card is a sensor for the whole room. |
| A thermostat or air conditioner | `halcyon-climate-card` | `dial: ticks`, `arc`, `ring` or `ring-arc`. The last two have a handle to drag. |
| A room's shutters, blinds or curtains together | `halcyon-shutters-card` | `entities` is a list of covers. The same `dial` as the Climate card, or `dial: none` for a compact card without it. |
| One light, large | `halcyon-light-card` | Brightness and colours. |
| A media player | `halcyon-media-card` | `detail: true` makes a whole media page. `artwork` (an entity, a link or a template) replaces a picture that is only an app's logo, such as YouTube on an Apple TV; the picture has to come from Home Assistant, the card looks nothing up. For YouTube, offer [the example automation](../cards/media.md#example-the-picture-of-a-youtube-video): it needs the person's own API key and sends titles to Google. Also on the Remote and Adaptive cards, and on Welcome as `media: [{ entity, artwork }]`. |
| A TV remote | `halcyon-remote-card` | Android TV, Google TV, Apple TV, Roku, Samsung, Sony, LG; `commands` for others. |
| Favourite playlists and stations | `halcyon-favorites-card` | See [The Favourites card](../cards/favorites.md). Write the list on one card only: a card without `favorites` shows the dashboard's list. |
| Scenes, scripts or a dropdown of modes | `halcyon-modes-card` | `entity: input_select.house_mode` gives one button per option. `indicator: automation.x` on a button shows whether something else is on. |
| Solar, battery, grid and home right now | `halcyon-adaptive-card` | `flow: true` with `sections: [head, flow]`. It takes the power sensors from Home Assistant's Energy settings; name your own under `flow` if there are none. See [Power right now](../adaptive-card/blocks.md#power-right-now). |
| Energy today and this week, cost | `halcyon-energy-card` | `detail: true` for a whole energy page. `carbon: true` adds how clean the grid's power is, from Electricity Maps. For only a chart to point at or tap, with 24 hours, 7 days and 30 days, use the Adaptive card on an energy meter with `sections: [usage]`. |
| A card laid out to the person's own design | `halcyon-canvas-card` | `pieces`, each with `at: [column, row, width, height]` on 12 columns. The person can rearrange it by dragging. `layout: free` lets places take decimals and pieces overlap (later in the list on top). `changes` on any piece gives it other looks while conditions hold (`when`), and `motion` makes it move. `type: media` shows a file of the person (`src`: a picture, video or SVG) or footage of the weather (`src: weather`): use their files, and don't draw illustrations yourself. `group` on pieces and `groups` on the card are for the editor: write every `at` yourself. A `ring` piece shows progress toward a goal or a timer since a start; a `stages` piece shows text by stage (`view: now` for just the current one and the next); a `days` piece draws a bar a day of how long an entity was on, or of a number's value (`under_goal: true` for a limit such as calories), from history, with a `goal`; a `field` piece is a box that sets an `input_number` or `input_text` (`clear`, `send`, `enter_action`); a `list` piece shows `words | value` rows from `items`, a `template` or an `attribute`; a `choice` piece is a row of pills for a `select`, `input_select`, a thermostat's modes (`attribute: preset_modes` and so on) or a fan's presets, or your own `options` with a `tap_action` and an `active` condition (`layout: grid` or `dropdown`); a `weather` piece shows a weather entity now, or `show: hours` / `days` with a `count`; a `graph` takes `entities` for several lines, or `style: bars` with `period: hour|day|week|month` and `stat` from long-term statistics; a `bars` piece shows readings as bars across (`sort: desc`, `max`, `count`), or one as a meter. Graphs and bars don't answer to a pointer; a `card` piece holds any other card (`card: { type: ... }`), such as an Adaptive card with a chart that does. A reading or button takes `states: { "on": Camera on }`; `background: chip` makes a small pill. `text_size` fixes a piece's text in pixels. A button's `background` fills it. A reading takes a template `value` and `format: time`; any piece takes `confirm: twice`. For a home map (a floor plan or a network map): a `room` piece with an `area` finds its lights, motion and temperature and lights up (`color_by: temperature` or `state` with an `entity`, `shape` for an L), a `spot` piece marks one device, a `line` piece joins pieces or draws a wall and follows an `entity` (`flow: true`); use `columns: 24` and `rows: compact`. For a card with a photo: a `picture` takes `shape: circle` or `cutout`, `when_off: dim` and `shade: bottom`; a `callout` piece is a label with a line to a `point`; a `player` piece has a progress ring; a `switcher` piece goes through several devices and the whole card follows; a `switch` piece; `look: pill` or `soft_pill` on a button, `look: solid` on a slider, `background: chip_light`; a `room` with `layout: row` for a list of rooms; `gradient` on the card. To build a look from nothing: a `shape` piece (`shape: circle`, `half_circle`, `arc`, `star` and more, or a list of corners; `fill: false` with `outline`), a `progress` piece (`look: bar`, `steps`, `ring`, `half` or `gauge`, following an `entity` or a `value`), a `loader`, and a `table` (`columns`, `rows` as `"a \| b"` where a cell can be an entity ID or a template). `effect` is weather that moves (`entity: weather.x`, or `look: rain`), `drawing` shows your own `svg`, and `edges: true` takes a piece up to the card's edge, so most designs can be rebuilt in layers. A `text` piece shows any entity's value inside its words: `{sensor.x}`, `{climate.x.temperature}` (an attribute), `{sensor.x:1}` (decimals), `{light.x.name}` or `{light.x.last_changed}`; prefer it over a template for a plain value. `tap_action: { action: step }`, with `by: down` or a number, makes a plus or a minus. A `part` piece takes `scale`, `text_size` and `small_size`. Set `fluid: true` on the card so pieces change their layout with their size: use it whenever a button or a slider is taller than it is wide. For rows of cards with different widths, use the Page card's `cards` and `widths`. |
| A map of a network or a house: boxes joined by lines, with what is up and down | `halcyon-diagram-card` | `nodes`, a tree of boxes: each takes `name`, `icon`, `entity` (up, off or down), `info` (readings such as CPU), `children` (the row under it, joined by lines), `inside` (boxes in it, with `columns`), `items` (small tiles such as services, with `url`) or `items_from: { entity, attribute }` (a list such as network devices), `uptime` (how long it has been up: a sensor of when it started or of seconds, or `true`; on the card, for every box and item), `wide`, `url`, `navigation_path`, `tap_action`, and on the canvas `side` and `lanes`. `view: canvas` starts as a map to drag and zoom, `toggle: false` hides the Canvas and List switch. |
| Tips to use less energy or pay less | `halcyon-energy-tips-card` | Fixed rules on the home's own history. Give it the whole home's meter and the `tariff`; it needs a week of history. |
| One reading with a line of history | `halcyon-sensor-card` | `format`, `precision`, `states` for raw numbers. |
| Only what matters at this moment | `halcyon-right-now-card` | Needs no settings; give it `grid_options: { columns: full }`. Appliances with only a number of minutes left go in `entities`. |
| What is offline or has a low battery | `halcyon-health-card` | Needs no settings; give it `grid_options: { columns: full }`. Lamps and players count only with `include: [lights, media]`. |
| What happened at home today | `halcyon-today-card` | Needs no settings; give it `grid_options: { columns: full }`. It shows when people come and go: on a shared screen use `people: false`. |
| A phone message when a safety sensor or lock is offline | Not a card | An administrator turns it on under **Configure** on the Halcyon integration. No automation or blueprint is needed. See [Phone alerts](../cards/health.md#phone-alerts). |
| Who is home | `halcyon-people-card` | `person` or `device_tracker` entities. |
| The alarm, locks and doors | `halcyon-security-card` | `alarm` and `entities`. |
| Your next events | `halcyon-agenda-card` | `calendar` entities. |
| A to-do list or a shopping list | `halcyon-todo-card` | One `todo` entity. Items are ticked, edited and added on the card; `sort: name` or `due`. |
| A robot vacuum | `halcyon-vacuum-card` | For a full panel with rooms, use the Adaptive card. |
| A camera | `halcyon-camera-card` | `live: true` for video in the card. |
| Network speed, ping, data used | `halcyon-network-card` | `detail: true` for a whole page. See [The network page](../cards/network.md#a-whole-network-page). |
| Everything about one device | `halcyon-adaptive-card` | Works for any device. See the next section. |
| A whole page: a big card with a panel beside it | `halcyon-page-card` | `card` on the left, `side` and `more` on the right. |

[Cards](../cards/README.md) has a page for each, and [Ready-made setups](../cards/ready-made-setups.md) lists the preset versions under **Add card** (All devices, Wall clock, Network page, Ad blocking, Server and so on), which save as ordinary cards.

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

What you can build from: tiles (`art: ring`, `battery`, `thermo`, `bars` or `icon`; `color: red`, `orange`, `green`, `blue`, `violet`, `teal`, `pink`, `purple`, `grey` or any CSS colour), rows of buttons, your own `buttons` with any Home Assistant action, `bars`, `alerts`, `links`, ranked `lists`, `groups` of boxes, `updates`, your own picture with live readings pinned on it (`picture`, `pins`), and a round top button with your own actions (`head_action`, `head_states`, and `head_actions` when it depends on another entity). [The Adaptive card](../adaptive-card/README.md) covers each, with examples, and [All options](../adaptive-card/options.md) lists them all.

Put an Adaptive card on the right of a big card with the Page card (`side`), or open it as a pop-up from any card (see [The Halcyon pop-up](../popups/README.md)).

## Every card's options

| Card | Options |
| --- | --- |
| `halcyon-welcome-card` | [Welcome card](../cards/welcome.md#all-options) |
| `halcyon-welcome-glass-card` | [Welcome glass card](../cards/welcome-glass.md#all-options) |
| `halcyon-weather-card` | [Weather card](../cards/weather.md#all-options) |
| `halcyon-weather-backdrop-card` | [Weather backdrop card](../cards/weather-backdrop.md#all-options) |
| `halcyon-room-card` | [Room card](../cards/room.md#all-options) |
| `halcyon-climate-card` | [Climate card](../cards/climate.md#all-options) |
| `halcyon-shutters-card` | [Shutters card](../cards/shutters.md#all-options) |
| `halcyon-media-card` | [Media card](../cards/media.md#all-options) |
| `halcyon-favorites-card` | [Favourites card](../cards/favorites.md#all-options) |
| `halcyon-modes-card` | [Modes card](../cards/modes.md#all-options) |
| `halcyon-energy-card` | [Energy card](../cards/energy.md#all-options) |
| `halcyon-energy-tips-card` | [Energy tips card](../cards/energy-tips.md#all-options) |
| `halcyon-canvas-card` | [Canvas card](../cards/canvas.md#all-options) |
| `halcyon-diagram-card` | [Diagram card](../cards/diagram.md#all-options) |
| `halcyon-sensor-card` | [Sensor card](../cards/sensor.md#all-options) |
| `halcyon-page-card` | [Page card](../cards/page.md#all-options) |
| `halcyon-right-now-card` | [Right now card](../cards/right-now.md#all-options) |
| `halcyon-health-card` | [Health card](../cards/health.md#all-options) |
| `halcyon-today-card` | [Today card](../cards/today.md#all-options) |
| `halcyon-people-card` | [People card](../cards/people.md#all-options) |
| `halcyon-security-card` | [Security card](../cards/security.md#all-options) |
| `halcyon-light-card` | [Light card](../cards/light.md#all-options) |
| `halcyon-agenda-card` | [Agenda card](../cards/agenda.md#all-options) |
| `halcyon-todo-card` | [To-do card](../cards/todo.md#all-options) |
| `halcyon-devices-card` | [Devices card](../cards/devices.md#all-options) |
| `halcyon-camera-card` | [Camera card](../cards/camera.md#all-options) |
| `halcyon-remote-card` | [Remote card](../cards/remote.md#all-options) |
| `halcyon-network-card` | [Network card](../cards/network.md#all-options) |
| `halcyon-vacuum-card` | [Vacuum card](../cards/vacuum.md#all-options) |
| `halcyon-adaptive-card` | [All Adaptive card options](../adaptive-card/options.md) |
| Any card: `color`, `look`, `css`, `popups`, `more_info`, lists of entities, `visibility` on an item | [Options every card shares](../cards/shared-options.md) |
| `look`, key by key | [Style one card](../themes/card-style.md#all-options) |
| How a value reads: `format`, `precision`, `unit`, `states` | [Readings](../cards/readings.md) |
| Default sizes in a sections view | [Card sizes](../cards/shared-options.md#card-sizes) |

Leave `look` out unless the person asked for a colour or a size. Everything left out follows the theme, in light and dark, and in all eleven themes. A fixed colour can look right in one theme and wrong in the other ten.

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

Blocks: `right_now` (only when you list it, or with `right_now: true` above the layout), `health` and `today` (the same, with `health: true` and `today: true`), `welcome`, `devices`, `modes`, `rooms` (or `{rooms: {from: 0, to: 2}}`), `weather`, `climate`, `media`, `people`, `security`, `vacuum`, `camera`, `sensors`, `energy`, `agenda`, or any card. A strategy dashboard has no `views` of its own: to move or edit single cards, the person chooses **Take control**, which writes the cards out and stops the automatic updates. Use a strategy when the person wants a dashboard that looks after itself; write `views` when they want full control. [Dashboard options](../dashboards/dashboard-options.md) has the details.

## Dashboard-wide settings

- **Phones, app-like:** `halcyon: { phone_nav: [home, energy, cameras] }` at the top of the dashboard's configuration (next to `views`, not on a card) hides the top bar on phones and puts those views in a floating bar at the bottom. `true` takes every view with an icon. See [Phones](../dashboards/phones.md).
- **Tabs at the bottom on phones:** give each view an `icon`.
- **A wall tablet:** add `?kiosk` to the dashboard's address to hide the sidebar and the header's buttons. To hide only the buttons, the person picks **Hide the header buttons** in the theme menu, under **More settings**, on that tablet; there's no YAML for it.
- **For family or guests:** the person picks **Simple mode** in the theme menu, under **More settings**, for a device or their account; there's no YAML for it. It hides editing, search and settings, but protects nothing. See [Simple mode](../dashboards/simple-mode.md).
- **Each person's own order:** on any dashboard with a Halcyon card, the person opens **Arrange my home** in the theme menu, under **More settings**, to move and hide blocks, sections and cards and pin devices for their own account; there's no YAML for it, and the dashboard's configuration doesn't show it. Give each section a heading card, so the list has clear names. Cards go by their type and their entity or title, so changing those puts a card back in its usual place for everyone who moved or hid it. See [Arrange my home](../dashboards/arrange-my-home.md).
- **An automation on paper:** the printer button on Home Assistant's automation editor and on its traces makes a page with a flow chart, the steps and the YAML, with the path of a run drawn on it. There's no card, option or YAML for it. When someone wants to document, print or share an automation, point them there. See [Print an automation](../reference/print-an-automation.md).
- **Pop-ups:** any card, Home Assistant's own included, can open the Halcyon pop-up with `tap_action: { action: fire-dom-event, halcyon_popup: climate.bedroom_ac }`. See [The Halcyon pop-up](../popups/README.md).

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

These are easy to get wrong. Each was checked against the code of 1.8.0.

- **The Style options are `look:`, not `style:`.** `color` and `color_ink` sit at the top level of the card, beside `look`, not inside it. On the Devices and Modes cards `style` is a different option (the kind of tiles, or `chips`).
- **A console line saying a card "doesn't know the option" is real: you have a typo.** (Halcyon 1.5.0 also printed it for `look` on the Welcome, Media, Page and Adaptive cards, and for `colors` on the Devices and Room cards. Those two work on every card; newer versions don't warn about them.)
- **`colors: false` on the Devices or Room card** gives every tile that's on the theme's accent instead of a colour for its kind.
- **`lamp_colors: true` on the Devices or Room card** gives a light that's on the lamp's own colour. It's off by default; a `color` on the card or the tile goes first.
- **The Devices card's `tabs` in YAML is `true`, `false` or `phone`.** The form shows "Never" but saves `false`. Written by hand, `tabs: never` still shows the tabs.
- **Quote `on` and `off`.** `when: "on"` on a reading, `gradients: "on"` in `look`. Unquoted, some YAML readers turn them into true and false, and the option stops matching.
- **The main entity must be the right kind.** A light given to the climate card stops the card with a message saying so. Other entities of an unexpected kind only print a hint in the console, and the card may quietly skip them.
- **To show an item only sometimes, use `visibility:` on the item,** with Home Assistant's own conditions, not a conditional card around a copy of the card. The Devices card's `when` on a reading (`data`) is something else: it means on or off. See [Show an item only sometimes](../cards/shared-options.md#show-an-item-only-sometimes).
- **An Adaptive alert with one `entity` needs a rule.** Without `state`, `above` or `below` it never shows.
- **`halcyon-control-card` is the Adaptive card's old name.** It still works, but write `halcyon-adaptive-card` in anything new.
- **The themes only style things while a Halcyon theme is selected.** With another theme, Home Assistant looks stock and the cards still work, in a plainer look. If a screenshot looks wrong, check which theme the person has picked.
- **Units need their own space.** `unit: " GB"` reads "243 GB"; `unit: GB` reads "243GB".
- **A strategy dashboard can't be edited card by card** until the person chooses Take control. Change its `strategy:` options instead.
- **Ready-made setups are not card types.** "Halcyon All devices", "Halcyon Wall clock" and the rest save as ordinary cards (`halcyon-devices-card`, `halcyon-welcome-card`) with settings filled in. Write the ordinary card with those settings.
- **The browser may hold an old copy, or none.** A page that was open before Halcyon was added says "Custom element doesn't exist" until it is [refreshed](../getting-started/install.md#refresh-the-page). After Halcyon is updated a normal refresh is enough, because each file's address changes with its contents. In the phone app: Settings > Companion app > Debugging > Reset frontend cache.

## Check your work

Don't hand over a dashboard you haven't looked at. In order:

1. **It saves.** The raw configuration editor or the API takes it without an error.
2. **Every card draws.** A card that can't draw shows a box saying why ("Pick a weather entity", "… is not in Home Assistant"). Fix every one. Canvas, Diagram, Energy tips, Network, Page and To-do come in files of their own, so the first time they show up a moment after the other cards: give the page a few seconds before you judge it or take a screenshot.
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
2. **Rule out the setup.** Try it with a Halcyon theme and with Home Assistant's default theme, and without other custom cards on the page. If you can, try it with the [demo integration](../../CONTRIBUTING.md#set-up-a-test-home-assistant) or a second device of the same kind.
3. **Find the cause, if you can.** Point at the option, the card and, where you found it, the line in `custom_components/halcyon/frontend/halcyon-cards.js` (the Adaptive card and a few others are in a `halcyon-card-<name>.js` next to it). If you have a fix, test it in a test Home Assistant as [Contributing](../../CONTRIBUTING.md) describes, and say so in the issue.
4. **Search first.** Look through [open and closed issues](https://github.com/M1ck0/halcyon/issues?q=is%3Aissue) for the card's name. If one exists, add what's new there as a comment instead of a new issue.
5. **Ask the person you work for.** An issue is public and goes out under their GitHub account. Show them what you'll post and post it only once they agree.

### What to put in it

Follow the [Card or page problem](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml) form (or [Accessibility barrier](https://github.com/M1ck0/halcyon/issues/new?template=accessibility.yml)), and the steps in [Report a problem](../help/report-a-problem.md):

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

A security problem never goes in a public issue: follow [SECURITY.md](../../SECURITY.md).

## Changing Halcyon itself

This page is about building dashboards. To change Halcyon's code, its themes or its docs, read [Contributing](../../CONTRIBUTING.md): the house rules (CSS first, no new dependencies, readable in all eleven themes, no code built from text, no new web addresses without a line in `tests/check_code_safety.py`, and every setting, name, state and attribute through `esc()` before it goes into HTML), the checks to run, and what a pull request needs. [Build your own card](../reference/build-a-card.md) shows how to write a card of your own on Halcyon's building blocks, which is rarely needed: try the Adaptive card first.

## Related

- [Docs](../README.md): every page
- [llms.txt](../../llms.txt): the same map for tools
