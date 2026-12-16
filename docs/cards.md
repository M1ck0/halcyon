# Cards

Halcyon has nineteen cards. Each has a visual editor: press **Add card** and type "Halcyon". [Edit any card](home-layout.md#4-edit-any-card) shows what the editor looks like. In the editor each option has a line of help under it, and the less used ones fold away in groups. A setting the form can't show as a field, such as a background for each part of the day, opens as a small YAML box, so editing never loses it. This page lists what each card shows and the options you'll reach for first, then the options every card shares.

- [All cards](#all-cards)
- [Readings](#readings)
- [Options every card takes](#options-every-card-takes)
- [The remote](#the-remote)
- [Weather videos](#weather-videos)
- [The network page](#the-network-page)

Related: [Device panels](device-panels.md), [The Halcyon pop-up](popup.md), [The six-device card](devices-card.md), [Phones](phones.md).

<details><summary>Energy, security and more, in all ten themes</summary>

![Energy, security and more in all ten themes](screenshots/cards-desktop-dark.webp)

</details>

## All cards

| Card | What it shows | Main options |
| --- | --- | --- |
| `halcyon-welcome-card` | A greeting with the date or a clock, a summary of your home, chips, and what's playing, on a sky that follows the time of day or on your own picture | `name`, `clock`, `weather`, `message` (templates work), `entities`, `media`, `recent`, `image` (one, or one per part of the day) |
| `halcyon-weather-card` | Today on a looping video of the weather outside (sun, clouds, rain, snow, fog, wind, a clear night), and the next five days or one compact line | `entity`, `forecast`, `video`, `videos`, `image` |
| `halcyon-network-card` | Download and upload now with a line of the last hours, ping, speed test and data used. With `detail: true` it is a whole network page. See [The network page](#the-network-page) | `download`, `upload`, `latency`, `speedtest_download`, `data`, `detail`, `navigation_path` |
| `halcyon-devices-card` | Your devices in one panel, with a tab for each room and a search field | `entities` (each may take `data`, see below), `style`, `tabs`, `search`, `columns`, `rows` |
| `halcyon-room-card` | A room's temperature and humidity, and a button for each device | `name`, `icon`, `temperature`, `humidity`, `entities`, `navigation_path` |
| `halcyon-control-card` | A full panel for one device: an AC, heater, fan, purifier, humidifier, TV or vacuum. See [Device panels](device-panels.md) | `entity`, `name`, `area`, `sections`, `tiles`, `rows`, `buttons`, `bars`, `alerts`, `weather`, `remote` |
| `halcyon-climate-card` | A dial for a thermostat or air conditioner, with its modes. The dial is an arc or a ring of ticks | `entity`, `dial` |
| `halcyon-remote-card` | A TV remote: arrows, back, home, volume and your apps | `entity`, `media`, `apps`, `commands` |
| `halcyon-media-card` | Artwork, title, progress, controls and volume. With `detail: true` it is a whole media page: what you watched last, filters by kind, and Continue watching and Watched, from a sensor's `recent` list | `entity`, `detail`, `recent`, `play`, `actions` |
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

## Readings

Readings follow Home Assistant's own display precision and unit. Where a sensor gives a raw number, say how to show it. This works on the sensor card, on device tiles (`data`), and in device panel bars and alerts:

```yaml
format: bytes            # 243092158 shows as 243 MB; or duration: seconds as 3 h 20 min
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
color_ink: "#1a1a1a"          # text on that accent
more_info: home-assistant     # open Home Assistant's pop-up instead of Halcyon's
css: |                        # your own styles for this card, no card-mod needed
  .tog { border-radius: 8px; }
```

## The remote

The remote card works with Android TV, Google TV, Apple TV, Roku, Samsung, Sony BRAVIA and LG webOS. Pick the TV's `remote` entity, and its `media_player` if you want what's playing and the volume. For any other remote, map the keys to your own commands:

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room
commands:
  up: KEY_UP
  ok: KEY_ENTER
  home: { service: script.tv_home }
```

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
