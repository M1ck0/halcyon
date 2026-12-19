[Docs](../README.md) › [Cards](README.md) › Readings

# Readings

How a value shows: its unit, its decimals, and your own words for it. Left out, Home Assistant's own precision and unit are used. The same options work on the [Sensor card](sensor.md), on device tiles (`data` on the [Devices card](devices.md)), and on the [Adaptive card](../adaptive-card/README.md)'s tiles, bars, alerts and pins.

## Basic example

A sensor that counts bytes, shown as a size:

```yaml
type: custom:halcyon-sensor-card
entity: sensor.router_bytes_received
format: bytes            # 243092158 shows as 243 MB
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `attribute` | an attribute's name | Shows an attribute in place of the state, such as `app_name` |
| `format` | `bytes` | 243092158 shows as 243 MB |
| | `duration` | Seconds show as 3 h 20 min |
| | `short` | 9447 shows as 9.4k |
| | `since` | A time shows as how long ago it was |
| | `remaining` | The time left in what a TV app plays (see below) |
| `scale` | number | Multiplies first, such as `1024` for a size given in KiB |
| `precision` | number | Decimals |
| `unit` | text | Your own unit. Put a space in front if you want one: `" GB"` reads "243 GB" |
| `states` | words by value | Names for values, such as `{ 0: OK, 1: Error }` |

## On device tiles

On large device tiles (`style: large`), `data` picks the readings on each tile, in place of the one Halcyon guesses (volume for a TV, speed for a fan):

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

A device that drops off the network says "Offline". [On each reading](devices.md#on-each-reading) lists what else a tile's reading takes.

## Time left in an episode or film

On a sensor that tells what an app on the TV plays (the Welcome card's `now`), `format: remaining` shows the time left, with `now_seek` naming the script that reads its length:

```yaml
- { entity: sensor.tv_now_playing, name: Left, format: remaining, now_seek: script.tv_media_seek, when: "on" }
```

## How the numbers look

The big numbers on device tiles take the theme's number font and weight (`halcyon-num-font`, `halcyon-num-weight`), so Minimal draws them light and Dot in its dotted face. [Make your own theme](../themes/your-own-theme.md) has those settings.

## Related

- [Devices card](devices.md)
- [Tiles, rows and other blocks](../adaptive-card/blocks.md) on the Adaptive card
