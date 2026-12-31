[Docs](../README.md) › [Cards](README.md) › Devices card

# Devices card

Your devices in one panel: small round buttons or large tiles with readings, with a tab for each room and a search field.

<img src="../screenshots/card-devices.webp" width="560" alt="The Devices card with six large tiles, each with a switch and readings">

## Basic example

```yaml
type: custom:halcyon-devices-card       # empty entities: every light, switch, fan, cover, lock and player
style: large
columns: 3
rows: 2
```

Without `entities` it finds every light, switch, fan, cover, lock and player by itself.

## Build the six-device card

The **All devices** card from the [Home layout](../dashboards/home-layout.md): six large tiles, each with a switch, up to three readings and a line that says what the device is doing.

1. In edit mode, press **Add card** and pick **Halcyon Devices**.
2. Set **Tiles** to **Large tiles with a switch and readings**, **Tiles per row** to 3 and **Rows before Show all** to 2.
3. Pick your six devices under **Devices**.

That already gives you the tiles, switches and the readings Halcyon picks for each kind of device (volume for a TV, battery for a vacuum).

The YAML below goes further. Change the entity names to your own. Everything after `#` is a note and can go.

```yaml
type: custom:halcyon-devices-card
title: All devices
style: large               # large tiles with a switch; compact gives small round buttons
columns: 3                 # tiles per row, 2 to 6
rows: 2                    # rows before "Show all"; 0 shows everything
tabs: phone                # room tabs only on a phone; true everywhere, false never
search: false              # the search field in the header
colors: false              # every tile that's on takes the theme's accent (see below)
entities:
  - entity: climate.living_room_ac
    name: Air conditioner
    icon: mdi:air-conditioner
    room: Living room
    data:
      - { entity: sensor.living_room_temperature, name: Room, unit: "°", precision: 1 }
      - { attribute: temperature, name: Target, unit: "°", precision: 1, when: "on" }
      - { entity: sensor.ac_power, name: Using, unit: " W", precision: 0, when: "on" }
      - { entity: sensor.living_room_humidity, name: Humidity, unit: "%", precision: 0, when: "off" }

  - entity: fan.air_purifier
    name: Air purifier
    icon: mdi:air-purifier
    room: Living room
    data:
      - { entity: sensor.air_purifier_pm25, name: PM2.5, unit: " µg", precision: 0 }
      - entity: sensor.air_purifier_air_quality
        name: Air
        states: { excellent: Great, good: Good, moderate: Fair, poor: Poor }
      - { entity: sensor.air_purifier_filter_life, name: Filter, unit: "%", precision: 0, warn: 15 }

  - entity: media_player.living_room_tv
    name: TV
    icon: mdi:television
    room: Living room
    status: >-
      {% set tv = states.media_player.living_room_tv %}
      {% if tv.state not in ['off', 'unavailable', 'standby'] and tv.attributes.media_title %}
        {{ tv.attributes.media_title }}
      {% endif %}
    data:
      - { attribute: app_name, name: App, when: "on" }
      - { entity: sensor.tv_power, name: Using, unit: " W", precision: 0, when: "on" }

  - entity: vacuum.robot
    name: Robot vacuum
    icon: mdi:robot-vacuum
    room: Whole home
    status: >-
      {% if is_state('vacuum.robot', 'cleaning') %}Cleaning
      {% elif is_state('vacuum.robot', 'returning') %}Going back to the dock
      {% elif is_state('vacuum.robot', 'error') %}Needs help{% endif %}
    data:
      - { entity: sensor.robot_battery, name: Battery, unit: "%", precision: 0, warn: 20 }
      - { entity: sensor.robot_area_cleaned, name: Cleaned, unit: " m²", precision: 0, when: "on" }
      - { entity: sensor.robot_filter_lifespan, name: Filter, unit: "%", precision: 0, warn: 15, when: "off" }

  - entity: switch.camera
    name: Camera
    icon: mdi:cctv
    room: Outdoor
    status: >-
      {% if is_state('switch.camera', 'on') %}
        Recording · alerts {{ 'on' if is_state('switch.camera_motion_alerts', 'on') else 'off' }}
      {% endif %}
    data:
      - entity: select.camera_recording_mode
        name: Recording
        states: { "All Record": "24/7", "Motion Record": Motion, "No Record": "Off" }
      - entity: select.camera_night_vision
        name: Night

  - entity: switch.pi_hole
    name: Ad blocking
    icon: mdi:shield-check-outline
    room: Network
    status: >-
      {% if is_state('switch.pi_hole', 'on') %}Blocking on {{ states('sensor.pi_hole_seen_clients') }} devices
      {% elif states('switch.pi_hole') == 'off' %}Paused · ads get through{% endif %}
    alert: { entity: switch.pi_hole, state: "off" }
    data:
      - { entity: sensor.pi_hole_ads_percentage_blocked, name: Blocked, unit: "%", precision: 0 }
      - { entity: sensor.pi_hole_ads_blocked_today, name: Ads 24 h, precision: 0, short: true }
      - { entity: sensor.pi_hole_seen_clients, name: Devices, precision: 0 }
grid_options:
  columns: full
```

### Shutters as rows

A cover or valve with `controls: true` gets a row of its own under the tiles, with up, stop and down. Up greys out once it is fully open, down once it is closed. In the visual editor, pick them under **Up, stop and down**; it works for the devices you list in **Devices**.

```yaml
type: custom:halcyon-devices-card
title: Shutters
tabs: false
search: false
entities:
  - { entity: cover.living_room_shutter, controls: true }
  - { entity: cover.kitchen_blind, controls: true }
  - light.living_room
```

### Only what's on

`active_filter: true` puts an **Active** button beside the room tabs. Press it and the card shows only the devices that are on, in every room's tab and in the search; press it again for all of them. It starts with every device each time the page loads.

```yaml
type: custom:halcyon-devices-card
active_filter: true
```

<img src="../screenshots/devices-active.webp" width="640" alt="Left: a Devices card with eight devices, three of them on. Right: after a press on Active, only those three are left">

### Lights in their own colour

`lamp_colors: true` gives a light that's on the colour of the lamp, on small and large tiles. The [Room card](room.md#lights-in-their-own-colour) has the details.

```yaml
type: custom:halcyon-devices-card
style: large
lamp_colors: true
entities: [light.living_room, light.shelf_strip, light.kitchen]
```

### Give a device a richer pop-up

A tap on a tile opens the device's pop-up; the switch turns it on or off. Add `popups` for a TV remote with your apps, or a camera with its live picture:

```yaml
popups:
  switch.camera:
    name: Outdoor camera
    camera: camera.outdoor
  media_player.living_room_tv:
    apps:
      - { id: com.google.android.youtube.tv, name: YouTube, icon: mdi:youtube }
```

[Your own pop-ups](../popups/your-own.md) has the rest.

### Hold a tile

`hold_action` runs when you hold a tile for half a second, while a tap keeps opening the device's pop-up. It takes the same actions as Home Assistant's own cards. Here a hold on the coffee machine asks when it should turn on:

<img src="../screenshots/devices-hold.webp" width="560" alt="Left: a Devices card with the coffee machine. Right: after a hold on its tile, a pop-up asks when to turn it on, at 6:30 or 7:30">

```yaml
type: custom:halcyon-devices-card
entities:
  - entity: switch.coffee_machine
    name: Coffee machine
    icon: mdi:coffee-maker
    hold_action:
      action: fire-dom-event
      halcyon_popup: input_datetime.coffee_on_at     # a time helper of your own
      halcyon_popup_options:
        name: Coffee at
        icon: mdi:coffee
        sections: [head, buttons]
        buttons_title: Turn on at
        buttons:
          - name: "6:30"
            lit: {entity: input_datetime.coffee_on_at, state: "06:30:00"}
            tap_action: {action: perform-action, perform_action: input_datetime.set_datetime, data: {time: "06:30:00"}}
          - name: "7:30"
            lit: {entity: input_datetime.coffee_on_at, state: "07:30:00"}
            tap_action: {action: perform-action, perform_action: input_datetime.set_datetime, data: {time: "07:30:00"}}
  - light.kitchen
hold_action: {action: toggle}        # every other tile: a hold turns it on or off
```

- The time helper only keeps the time. An automation with a time trigger on `input_datetime.coffee_on_at` turns the machine on.
- **Open the pop-up on the helper, not on the machine.** `halcyon_popup_options` count for that entity on the whole page, so on the machine they would change what a tap opens too.
- `hold_action` on a device goes before the card's. `{action: none}` leaves the card's out for that device.
- An action without a target works on the device you hold.
- Moving your finger, as when you scroll, calls the hold off. A keyboard has no hold.

### Set its height

The card grows with its tiles. Beside the thermostat in the Home layout, both are seven rows high: open the **Layout** tab and set the height to 7, or add `rows: 7` under `grid_options`.

## All options

### On the card

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | The heading |
| `entities` | list of entities | The devices. Empty: every light, switch, fan, cover, lock and player. [Drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor to change their order |
| `hide` | list of entities | Leaves these out of the list it finds by itself |
| `style` | `compact` or `large` | `large`: tiles with a switch at the top right, readings, the name and a line under it. `compact` (the default): small tiles with a round button |
| `columns` | number, 2 to 6 | Tiles per row |
| `rows` | number | How many rows show before a **Show all** button. `0` shows every tile |
| `tabs` | `true`, `false` or `phone` | A tab for each room. `phone` shows them only on screens up to 640 px wide. Write `false`, not `never` |
| `search` | true/false | A search field in the header |
| `active_filter` | true/false | `true`: an **Active** button beside the room tabs. See [Only what's on](#only-whats-on) |
| `hold_action` | an action | What holding a tile does, for every tile without its own. See [Hold a tile](#hold-a-tile) |
| `lamp_colors` | true/false | `true`: a light that's on takes the lamp's own colour, softer when it's dimmed. Left out, the theme decides (off in the eleven themes). See [Lights in their own colour](#lights-in-their-own-colour) |
| `colors` | true/false | Left out, a tile that's on takes a colour for its kind (teal for climate, green for fans, blue for vacuums). `false` gives every tile the theme's accent, as in the picture |

To pick a colour for a kind of device or for one tile, see [Colours for each kind and each device](../themes/card-style.md#colours-for-each-kind-and-each-device).

It also takes the [options every card shares](shared-options.md).

### On each device

| Option | What it does |
| --- | --- |
| `name`, `icon` | The name under the readings and the icon in the bubble |
| `room` | The place after the state ("Heat · 28° · Living room"). Without it, Halcyon uses the device's area. A room here also makes a room tab |
| `all_rooms` | `true` shows this device in every room's tab, such as a guest mode that belongs to the whole home. It keeps its place in your list and makes no tab of its own |
| `data` | Up to three readings. Without it, Halcyon picks one for you |
| `status` | The line under the name, in place of the state and room: plain words or a template. While it says something, the tile takes the busy colour. When the template gives nothing, the tile goes back to the state and room |
| `color`, `color_ink` | The tile's colour while on, and the text on it |
| `off_color`, `off_color_ink` | The tile's colour while off, and the text on it |
| `busy_color` | The tile's colour while `status` says something, such as `linear-gradient(160deg, #697b90 0%, #3f5a78 100%)`. Left out, a busy tile takes the colour of its kind. Themes with a styled look (Glass, Mono, Tactile and the others) use their own art colour instead |
| `looks` | A list of `{ status, entity, attribute, state, icon, color }`. The first that fits sets the tile's icon and busy colour: `status` matches the start of the status line (such as `Paused`), `state` a state or attribute value (a list works too). For example a pause icon while paused, each app's icon while it plays, or purple while the vacuum goes home |
| `alert` | `{ entity, state }`: while that entity is in that state and `status` says something, the tile takes the warning colour. The ad-blocking tile above turns orange when blocking is paused |
| `hold_action` | What holding this tile does. See [Hold a tile](#hold-a-tile) |
| `popup` | The options of this device's own pop-up. See [Your own pop-ups](../popups/your-own.md) |
| `controls` | `true` on a cover or valve: a row under the tiles with its state and position, and up, stop and down on the right, instead of a tile. Room tabs and search work on the rows too. See [Shutters as rows](#shutters-as-rows) |

A climate device that is on adds its set point to the line by itself, as in "Heat · 28° · Living room".

### On each reading

| Option | What it does |
| --- | --- |
| `entity` | Where the value comes from. Left out, it's the device itself |
| `attribute` | An attribute instead of the state, such as `temperature` or `app_name` |
| `name` | The small word under the value |
| `unit`, `precision` | The unit after the value (put a space in front when you want one: `" W"`) and the number of decimals |
| `when` | `"on"` or `"off"`: show this reading only then. The AC shows its target and power while on, and the humidity while off. Quote it, or YAML reads `on` as true |
| `states` | Your own words for values: `All Record` becomes `24/7` |
| `warn` | Below this number the value turns amber, such as a filter under 15% |
| `short` | `9447` shows as `9.4k` |
| `skip` | Values to leave out, such as `[None]` |

Readings also take `format` and `scale`. See [Readings](readings.md).

## When something doesn't work

- **The room tabs still show with `tabs: never`.** Write `tabs: false`.
- **A reading with `when: on` never shows.** Quote it: `when: "on"`.
- **The status line doesn't change.** Test its template under **Developer tools > Template**. Templates in `status` update by themselves, like any template in Home Assistant.
- **A tile is dimmed and says "Offline".** The device dropped off the network.

The number in the header ("4 of 6 on") counts what's on.

## Related

- [Readings](readings.md)
- [Build the Home layout](../dashboards/home-layout.md)
- [Room card](room.md): one room, with its temperature
