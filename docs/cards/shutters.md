[Docs](../README.md) › [Cards](README.md) › Shutters card

# Shutters card

All the shutters, blinds or curtains of a room on one dial, in the look of the [Climate card](climate.md): up, stop and down for all of them, Open, Shade and Close, and a row for each one.

<img src="../screenshots/card-shutters.webp" width="480" alt="The Shutters card for a living room: a dial at 27%, up, stop and down, Open, Shade and Close, and a row for each of three shutters. The terrace door is open, so its shutter stays up">

## Basic example

```yaml
type: custom:halcyon-shutters-card
name: Living room
entities:
  - cover.living_room_left
  - cover.living_room_right
```

## What it shows

- **The dial** is how far open they are on average, with 100% all the way up. One that can't tell its position counts as 0% while closed and 100% while open. With none that can, the dial shows how many are open.
- **Up, stop and down** move all of them at once. Up greys out once all are open, down once all are closed.
- **Open, Shade and Close** show when a shutter can go to a position. Shade goes to `shade_position`.
- **A row for each** has its own up, stop and down. A tap on the card's name hides the rows and shows them again.
- **One that is offline** doesn't count.

## Common setups

### Beside the Climate card

On a phone, two cards in a row are about 175 px wide each. The number in the dial and the word under it shrink with the dial, so they stay inside it, and the buttons get smaller and stay round.

Give both the same `dial`, and leave the rows behind a tap with `list: false`:

<img src="../screenshots/shutters-beside-climate.webp" width="560" alt="The Climate card and the Shutters card side by side, each with an arc">

```yaml
type: custom:halcyon-shutters-card
name: Living room
dial: arc            # or ticks
list: false
entities:
  - { entity: cover.living_room_left, name: Left window }
  - { entity: cover.living_room_right, name: Right window }
```

### A compact card without the dial

`dial: none` leaves the dial out. The position (or how many are open) shows beside the name, with up, stop and down, the presets and the rows below it:

```yaml
type: custom:halcyon-shutters-card
name: Living room
dial: none
list: false
entities:
  - cover.living_room_left
  - cover.living_room_right
```

### A door that keeps its shutter up

An open window or door in `windows` shows under the name. With `cover`, it also keeps the shutter in front of it up while it is open, so it can't close onto an open terrace door:

```yaml
type: custom:halcyon-shutters-card
name: Living room
entities:
  - cover.living_room_left
  - cover.terrace_door_shutter
windows:
  - { entity: binary_sensor.terrace_door, name: Terrace door, cover: cover.terrace_door_shutter }
```

### Your own presets

```yaml
type: custom:halcyon-shutters-card
entities: [cover.living_room_left, cover.living_room_right]
shutter_presets:
  - { name: Morning, position: 60, icon: mdi:weather-sunset-up }
  - { name: Evening, position: 20, icon: mdi:weather-sunset }
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The heading, such as the room. Empty: Shutters |
| `entities` **required** | list of covers | The shutters, blinds or curtains. Each can be `{ entity, name, icon }` |
| `dial` | one of `arc`, `ticks`, `none` | The dial as an arc, or as a ring of ticks. `none`: no dial, a compact card with the position beside the name |
| `list` | true or false | A row for each one. `false`: the rows show after a tap on the name |
| `windows` | list of entities (binary_sensor, input_boolean) | Contacts. An open one shows on the card. Each can be `{ entity, name, cover }`; `cover` keeps that shutter up while it is open |
| `shade_position` | number (0 to 100) | Where Shade moves the shutters. Empty: 30 |
| `shutter_presets` | list of `{ name, position, icon }` | Your own buttons in place of Open, Shade and Close. `[]` for none |

It also takes the [options every card shares](shared-options.md).

## Related

- [Climate card](climate.md): the same dial for a thermostat
- [Room card](room.md#climate-and-shade): the shutters as one line, beside a room's other devices
- [Adaptive card](../adaptive-card/README.md): a full panel for one shutter
