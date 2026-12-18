# The six-device card

This guide builds the **All devices** card from the Home layout: six large tiles, each with a switch, up to three readings and a line that says what the device is doing.

<img src="screenshots/hero.webp" width="640" alt="The Home layout, with the devices in the middle row">

You need Halcyon 1.3.0 or newer. Options such as `when`, `status` and `alert` are new in it.

## 1. Add the card

1. Open your dashboard, press the pencil and **Add card**, then pick **Halcyon Devices**.
2. Set **Tiles** to **Large tiles with a switch and readings**, **Tiles per row** to 3 and **Rows before Show all** to 2.
3. Pick your six devices under **Devices**.

That already gives you the tiles, switches and readings Halcyon picks for each kind of device (volume for a TV, battery for a vacuum). The rest of this guide uses YAML, because it's shorter to read. Every option is also in the card's form, most of them under **More settings** (see [The visual editor](visual-editor.md)). To paste the YAML, press the three dots on the card and **Edit in YAML** (or **Show code editor**).

## 2. The whole card

Change the entity names to your own. Everything after `#` is a note and can go.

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

## 3. What each option does

### On the card

| Option | What it does |
| --- | --- |
| `style` | `large`: tiles with a switch at the top right, readings, the name and a line under it. `compact`: small tiles with a round button. |
| `columns`, `rows` | Tiles per row, and how many rows show before a **Show all** button. `rows: 0` shows every tile. |
| `tabs` | A tab for each room. `phone` shows them only on screens up to 640 px wide, so a computer sees all six at once. |
| `search` | A search field in the header. |
| `colors` | Left out, a tile that's on takes a colour for its kind (teal for climate, green for fans, blue for vacuums). `false` gives every tile the theme's accent, as in the picture. To pick your own, use Style > When on > Each kind, or `look: { kind_climate: "#d35400" }` (also `kind_fan`, `kind_vacuum`, `kind_media`, `kind_lock`). |
| `off_color`, `off_color_ink` | On a device entry: its tile's colour while off, and the text on it (readable by itself if left out). Style > When off > Each device sets them. `look: { kind_climate_off: "#5a1d1d" }` (and `kind_fan_off`, `kind_vacuum_off`, `kind_media_off`, `kind_lock_off`) colours a whole kind while off. |

### On each device

| Option | What it does |
| --- | --- |
| `name`, `icon` | The name under the readings and the icon in the bubble. |
| `room` | The place after the state ("Heat · 28° · Living room"). Without it, Halcyon uses the device's area. A room here also makes a room tab. |
| `data` | Up to three readings. Without it, Halcyon picks one for you. |
| `status` | The line under the name, in place of the state and room. It can be plain words or a template. While it says something, the tile takes the busy colour; when the template gives nothing, the tile goes back to the state and room. |
| `busy_color` | The tile's colour while `status` says something, such as `linear-gradient(160deg, #697b90 0%, #3f5a78 100%)`. Left out, a busy tile takes the colour of its kind. Themes with a styled look (Glass, Mono, Tactile and the others) use their own art colour instead. |
| `looks` | A list of `{ status, entity, attribute, state, icon, color }`. The first that fits sets the tile's icon and busy colour: `status` matches the start of the status line (such as `Paused`), `state` a state or attribute value (a list works too). For example a pause icon while paused, each app's icon while it plays, or purple while the vacuum goes home. |
| `alert` | `{ entity, state }`: while that entity is in that state and `status` says something, the tile takes the warning colour instead. The ad-blocking tile turns orange when blocking is paused. |

A climate device that is on adds its set point to the line by itself, as in "Heat · 28° · Living room".

### On each reading

| Option | What it does |
| --- | --- |
| `entity` | Where the value comes from. Left out, it's the device itself. |
| `attribute` | An attribute instead of the state, such as `temperature` or `app_name`. |
| `name` | The small word under the value. |
| `unit`, `precision` | The unit after the value (put a space in front when you want one: `" W"`) and the number of decimals. |
| `when` | `"on"` or `"off"`: show this reading only then. The AC shows its target and power while on, and the humidity while off. Quote it, or YAML reads `on` as true. |
| `states` | Your own words for values: `All Record` becomes `24/7`. |
| `warn` | Below this number the value turns amber, such as a filter under 15%. |
| `short` | `9447` shows as `9.4k`. |
| `skip` | Values to leave out, such as `[None]`. |

Readings also take `format`, `scale` and `states` as described under [Readings](cards.md#readings) in the cards guide.

## 4. Pop-ups

A tap on a tile opens Halcyon's pop-up for that device; the switch turns it on or off. To give a device a richer pop-up, such as a TV remote with your apps or a camera with its live picture, add `popups` to the card. See [Your own pop-ups](popup.md#your-own-pop-ups).

```yaml
popups:
  switch.camera:
    name: Outdoor camera
    camera: camera.outdoor
  media_player.living_room_tv:
    apps:
      - { id: com.google.android.youtube.tv, name: YouTube, icon: mdi:youtube }
```

## 5. Height

The card grows with its tiles. Beside the thermostat in the Home layout, both are seven rows high: open the **Layout** tab and set the height to 7, or add `rows: 7` under `grid_options`.

## Tips

- Templates in `status` update by themselves, like any template in Home Assistant. Test one first under **Developer tools > Template**.
- A device that drops off the network keeps its switch, dimmed, and says "Offline".
- The number in the header ("4 of 6 on") counts what's on.
