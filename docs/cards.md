# Cards

Halcyon has twenty cards. Each has a visual editor: press **Add card** and type "Halcyon". Every option on this page is in the form, with a line of help under it, and the rarer ones are under **More settings** at the end. [The visual editor](visual-editor.md) shows how the form works: the jump bar, the preview at **Mobile**, **Tablet**, **Desktop** and **Wide** sizes, the **Style** part, and lists you edit as rows. A screen-size rule under **Visibility** shows as ticks when it uses Home Assistant's own sizes.

This page lists what each card shows and the options you'll reach for first, then the options every card shares.

- [All cards](#all-cards)
- [A basic example of each card](#a-basic-example-of-each-card)
- [Ready-made setups](#ready-made-setups)
- [Readings](#readings)
- [Options every card takes](#options-every-card-takes)
- [The remote](#the-remote)
- [Weather videos](#weather-videos)
- [The network page](#the-network-page)
- [Favourites](#favourites)

Related: [The Adaptive card](device-panels.md), [The Favourites card](favorites.md), [The Halcyon pop-up](popup.md), [The six-device card](devices-card.md), [Phones](phones.md).

<details><summary>Energy, security and more, in all ten themes</summary>

<img src="screenshots/cards-desktop-dark.webp" width="640" alt="Energy, security and more in all ten themes">

</details>

## All cards

| Card | What it shows | Main options |
| --- | --- | --- |
| `halcyon-welcome-card` | A greeting with the date or a clock, a summary of your home, chips, and what's playing, on a sky that follows the time of day or on your own picture | `name`, `clock`, `weather`, `message` (templates work), `entities`, `media`, `recent`, `image` (one, or one per part of the day) |
| `halcyon-weather-card` | Today on a looping video of the weather outside (sun, clouds, rain, snow, fog, wind, a clear night), and the next five days or one compact line | `entity`, `forecast`, `video`, `videos`, `image` |
| `halcyon-network-card` | Download and upload now with a line of the last hours, ping, speed test and data used. With `detail: true` it is a whole network page. See [The network page](#the-network-page) | `download`, `upload`, `latency`, `speedtest_download`, `data`, `detail`, `navigation_path` |
| `halcyon-devices-card` | Your devices in one panel, with a tab for each room and a search field | `entities` (each may take `data`, see below), `style`, `tabs`, `search`, `columns`, `rows` |
| `halcyon-room-card` | A room's temperature and humidity, and a button for each device | `name`, `icon`, `temperature`, `humidity`, `entities`, `navigation_path` |
| `halcyon-adaptive-card` | A full panel for any device, worked out from what it has: an AC, heater, fan, purifier, TV, vacuum, ventilation unit or anything else. `halcyon-control-card` is its old name and still works. See [Device panels](device-panels.md) | `device`, `entity`, `entities`, `profile`, `auto`, `name`, `area`, `sections`, `tiles`, `rows`, `buttons`, `bars`, `alerts`, `weather`, `remote` |
| `halcyon-climate-card` | A dial for a thermostat or air conditioner, with its modes. The dial is an arc or a ring of ticks | `entity`, `dial` |
| `halcyon-remote-card` | A TV remote: arrows, back, home, volume and your apps | `entity`, `media`, `apps`, `commands` |
| `halcyon-media-card` | Artwork, title, progress, controls and volume. With `detail: true` it is a whole media page: what you watched last, filters by kind, and Continue watching and Watched, from a sensor's `recent` list | `entity`, `detail`, `recent`, `play`, `actions` |
| `halcyon-favorites-card` | Pictures of your favourite playlists, stations and albums. A tap asks which speaker plays it. See [The Favourites card](favorites.md) | `favorites`, `speakers`, `size` |
| `halcyon-page-card` | A whole page from any card: a header with a title, a status line (a template works) and a button, the card on the left, and a device panel (`side`) with more cards (`more`) on the right. On a phone the card keeps the shape set by `aspect` (such as `16/9`) | `title`, `subtitle`, `status`, `button`, `card`, `flat`, `side`, `more`, `aspect` |
| `halcyon-modes-card` | Big buttons for scenes and scripts, or one for each option of a dropdown helper | `entities`, `entity`, `options`, `title`, `columns` |
| `halcyon-energy-card` | Today or this week, a bar for each hour or day, the cost, and which devices used the most | `entity`, `power`, `devices`, `price`, `cost`, `tariff`, `detail` (a whole energy page) |
| `halcyon-sensor-card` | A value with a line of the last hours | `entity`, `icon`, `hours`, `format`, `precision`, `states` |
| `halcyon-people-card` | Who is home | `entities` |
| `halcyon-security-card` | The alarm with its arm buttons, the doors and locks you watch, and one action button | `alarm`, `entities`, `message`, `action` |
| `halcyon-light-card` | A big brightness slider and colours | `entity` |
| `halcyon-agenda-card` | Your next events | `entities`, `days` |
| `halcyon-vacuum-card` | Status, battery, and clean, dock and find | `entity`, `battery` |
| `halcyon-camera-card` | A still that refreshes every 10 seconds, or the live stream with `live: true`. Tap for the live view | `entity`, `live`, `title`, `subtitle` |

Most cards also take `name`. Lists of entities take plain IDs, or `{entity, name, icon}` to rename a device or change its icon.

## A basic example of each card

The least each card needs, to paste under **Show code editor** and change from there. Swap the entity IDs for your own. Each card's other options are in the table above and in its own guide.

```yaml
type: custom:halcyon-welcome-card       # nothing is required
weather: weather.home
entities: [sensor.living_room_temperature]
```

```yaml
type: custom:halcyon-weather-card
entity: weather.home                    # a weather entity
forecast: false                         # one compact line instead of five days
```

```yaml
type: custom:halcyon-network-card
download: sensor.router_download_speed  # a download speed sensor
upload: sensor.router_upload_speed
```

```yaml
type: custom:halcyon-devices-card       # empty entities: every light, switch, fan, cover, lock and player
style: large
columns: 3
rows: 2
```

```yaml
type: custom:halcyon-room-card
name: Kitchen
temperature: sensor.kitchen_temperature
entities: [light.kitchen, switch.coffee_machine]
```

```yaml
type: custom:halcyon-adaptive-card
entity: climate.bedroom_ac              # any entity of the device, or device: with its ID
```

```yaml
type: custom:halcyon-climate-card
entity: climate.living_room             # a climate entity
dial: ticks
```

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room_tv           # a remote, or an LG webOS media player
media: media_player.living_room_tv
```

```yaml
type: custom:halcyon-media-card
entity: media_player.living_room_tv     # a media player
```

```yaml
type: custom:halcyon-favorites-card
favorites:
  - { name: Morning radio, media_content_id: https://example.com/stream.mp3, media_content_type: music }
speakers: [media_player.kitchen_speaker]
```

```yaml
type: custom:halcyon-page-card
title: Garden
card: { type: custom:halcyon-camera-card, entity: camera.garden }
side: { entity: switch.garden_lights }  # a device panel, with the Adaptive card's options
```

```yaml
type: custom:halcyon-modes-card
entity: input_select.house_mode         # one button per option; or entities: [scene..., script...]
```

```yaml
type: custom:halcyon-energy-card
entity: sensor.total_energy_kwh         # an energy sensor in kWh
devices: [sensor.tv_energy, sensor.dishwasher_energy]
price: 0.25
```

```yaml
type: custom:halcyon-sensor-card
entity: sensor.living_room_co2          # a sensor
hours: 24
```

```yaml
type: custom:halcyon-people-card
entities: [person.ana, person.sam]      # people or device trackers
```

```yaml
type: custom:halcyon-security-card
alarm: alarm_control_panel.home
entities: [lock.front_door, binary_sensor.back_door]
```

```yaml
type: custom:halcyon-light-card
entity: light.living_room               # a light
```

```yaml
type: custom:halcyon-agenda-card
entities: [calendar.family]             # calendars
days: 7
```

```yaml
type: custom:halcyon-vacuum-card
entity: vacuum.robot                    # a vacuum
```

```yaml
type: custom:halcyon-camera-card
entity: camera.garden                   # a camera
live: false
```

## Ready-made setups

The cards on the Home layout and on the example pages are ordinary Halcyon cards with a few settings changed. To add one on its own, search for its name under **Add card**. It fills in what it can from your own devices, and saves as the card in brackets, so you can change anything after.

| Name in Add card | What you get |
| --- | --- |
| Halcyon All devices | The **All devices** section of the Home layout: large tiles, three to a row, no room tabs or search (Devices) |
| Halcyon Home greeting | The Home layout's greeting, with your TVs under **Continue watching** (Welcome) |
| Halcyon Wall clock | A big clock with the date, for a wall tablet (Welcome) |
| Halcyon Compact weather | Today's weather without the next five days (Weather) |
| Halcyon Network totals | Speed now and data used today, this week and this month (Network) |
| Halcyon Network page | A whole page about your network (Network) |
| Halcyon Ad blocking | Pi-hole's numbers, chart and top lists (Adaptive) |
| Halcyon Ad blocking page | The same, as a page with pause buttons and the busiest devices beside it (Page) |
| Halcyon Server | CPU, memory and disk from the System Monitor integration, and updates waiting (Adaptive) |
| Halcyon Server page | The server on the left and your network on the right (Page) |

Data used needs sensors that count bytes and have "today", "week" or "month" in their ID, such as the ones the Utility Meter helper makes. The ad blocking cards need the Pi-hole integration. If a device is missing, the card says what to pick.

## Readings

Readings follow Home Assistant's own display precision and unit. Where a sensor gives a raw number, say how to show it. This works on the sensor card, on device tiles (`data`), and in device panel bars and alerts:

```yaml
format: bytes            # 243092158 shows as 243 MB; duration: seconds as 3 h 20 min; short: 9447 as 9.4k; since: a time as how long ago
scale: 1024              # multiply first, such as a size given in KiB
precision: 1             # decimals
unit: " GB"              # your own unit
states: { 0: OK, 1: Error }   # names for values
```

On large device tiles (`style: large`), `data` picks the readings under each device, instead of the one Halcyon guesses (volume for a TV, speed for a fan):

```yaml
type: custom:halcyon-devices-card
style: large
entities:
  - entity: media_player.living_room_tv
    data:                                  # up to three
      - { attribute: app_name, name: App }
      - { entity: sensor.tv_power, name: Power }
  - entity: switch.camera
    data: [{ entity: select.camera_recording_mode, name: Recording, states: { All Record: 24/7 } }]
```

A device that drops off the network says "Offline".

On a sensor that tells what an app on the TV plays (the welcome card's `now`), `format: remaining` shows the time left in the episode or film, with `now_seek` naming the script that reads its length:

```yaml
- { entity: sensor.tv_now_playing, name: Left, format: remaining, now_seek: script.tv_media_seek, when: "on" }
```

The big numbers on device tiles take the theme's number font and weight (`halcyon-num-font`, `halcyon-num-weight`), so Minimal draws them light and Dot in its dotted face.

To build the six-tile card from the Home layout, with a line under each name and readings that change when a device turns on, follow [The six-device card](devices-card.md).

## Options every card takes

```yaml
color: "#ff8a65"              # this card's accent: tiles that are on, buttons, bars
color_ink: "#1a1a1a"          # text on that accent (left out: dark or light, whichever reads better)
more_info: home-assistant     # open Home Assistant's pop-up instead of Halcyon's
look:                         # this card's own look; every key is optional
  background: "#20304a"       # card background
  tiles: "#2a3b57"            # the tiles, fields and boxes inside it (on a card with on and off: tiles that are off)
  tiles_ink: "#f2f4f8"        # text and icons on those tiles
  text: "#f2f4f8"
  secondary: "#a9b3c4"        # labels, hints and states
  border: "#3a4a66"
  border_width: 1             # px
  corners: 16                 # the card's corners, px
  roundness: 60               # the corners inside it (tiles, buttons, fields), % of the theme's
  padding: 120                # space inside the card, % of the theme's
  spacing: 80                 # space between tiles and rows, % of the theme's
  shadow: soft                # theme, none, soft or lifted
  font: geometric             # theme, system, rounded, geometric, mono or dot
  weight: 100                 # -200 to 200: lighter or bolder than the theme
  scale: 110                  # the whole card, %
  gradients: "on"             # a soft shine on tiles and buttons in colour: theme, "on" or "off" (quote them)
css: |                        # your own styles for this card, no card-mod needed
  .tog { border-radius: 8px; }
```

The Room and Devices cards also take a colour for each kind of device, while on and while off, and a colour for one device:

```yaml
look:
  kind_climate: "#d35400"     # heating and cooling while on; also kind_fan, kind_vacuum, kind_media, kind_lock
  kind_climate_off: "#5a1d1d" # the same kinds while off: kind_fan_off, kind_vacuum_off and so on
entities:
  - entity: switch.camera
    color: "#f97316"          # this tile while on
    busy_color: "#f97316"     # while its status line says something (Devices card; the form sets both)
    off_color: "#1e3a8a"      # this tile while off
    # color_ink and off_color_ink set the text on them; left out, it is picked to stay readable
```

Style > When on and When off set all of these from the form (see [The visual editor](visual-editor.md#colours-for-each-kind-and-each-device)).

You don't need YAML for any of this. Every card's editor has a **Style** part with Colours, Shape and spacing, and Text, which set the same keys. Each setting changes the theme's own values inside that one card, so all of its parts (tiles, bars, buttons, texts) follow. Anything you leave alone keeps following the theme, in light and dark. [The visual editor](visual-editor.md#style) has the details.

## The remote

The remote card works with Android TV, Google TV, Apple TV, Roku, Samsung, Sony BRAVIA and LG webOS. Pick the TV's `remote` entity, and its `media_player` if you want what's playing and the volume. [Set up your TV](tv.md) says which integration to add for what, and the editor's [What this card needs](visual-editor.md#what-this-card-needs) box checks yours. For any other remote, map the keys to your own commands:

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room
commands:
  up: KEY_UP
  ok: KEY_ENTER
  home: { service: script.tv_home }
```

The card fits the space it gets:

- **Narrower than 300px**, such as half a phone's width, the volume moves to a line of its own under back, home and mute. Under 200px everything sits a little closer together.
- **Shorter than 380px**, what's playing and the app buttons are left out.
- The arrow pad stays round at any size, up to 240px.

By default the card takes half a section's width. On a phone, give it the full width in the editor's **Layout** tab for bigger buttons.

## Weather videos

The weather card plays a short silent loop that matches the sky: sun, a few clouds, overcast, rain, snow, fog, wind and a clear night, with night versions after dark. Storms add a lightning flash. While a video loads, or when a phone's battery saver stops videos, you see a still from the same clip. With "reduce motion" turned on in your system settings you only see the still. `video: false` brings back the drawn sky, and `videos` swaps any clip for your own:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
videos:
  rain: /local/my-rain.mp4   # sun, pcloud, cloud, cloudnight, night, rain, snow, fog, wind
```

## The network page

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

## Favourites

The Favourites card has a guide of its own: **[The Favourites card](favorites.md)**. It covers picking music from your media, choosing the speaker, playing on several at once, and every option.
