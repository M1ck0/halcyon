[Docs](../README.md) › [Cards](README.md) › Room card

# Room card

One room: its temperature and humidity, and a button for each device.

<img src="../screenshots/card-room.webp" width="420" alt="The Room card with a room's temperature, humidity and device buttons">

## Basic example

```yaml
type: custom:halcyon-room-card
name: Kitchen
temperature: sensor.kitchen_temperature
entities: [light.kitchen, switch.coffee_machine]
```

## Colours for each kind and each device

A tile that's on takes a colour for its kind. You can set a colour for a kind, or for one device, while on and while off. See [Colours for each kind and each device](../themes/card-style.md#colours-for-each-kind-and-each-device).

## Common setups

### Open the room's own page

A tap on the name opens the page in `navigation_path`:

```yaml
type: custom:halcyon-room-card
name: Kitchen
icon: mdi:countertop-outline
temperature: sensor.kitchen_temperature
humidity: sensor.kitchen_humidity
entities:
  - light.kitchen
  - { entity: switch.coffee_machine, name: Coffee, icon: mdi:coffee }
navigation_path: /dashboard-home/kitchen
```

### Shutters and valves with up, stop and down

Give a cover or a valve `controls: true` and it becomes a row under the tiles: its icon, its name and its state with the position ("Open · 70%") on the left, and up, stop and down on the right. Up greys out once it is fully open, down once it is closed. A cover that can't stop gets no stop button. A tap on the name opens its pop-up.

<img src="../screenshots/card-room-shutters.webp" width="420" alt="The Room card with a light, a fan and the heating as tiles, and two shutters as rows with up, stop and down buttons">

```yaml
type: custom:halcyon-room-card
name: Living room
temperature: sensor.living_room_temperature
entities:
  - light.living_room
  - fan.living_room
  - { entity: cover.living_room_shutter, name: Shutter, controls: true }
  - { entity: cover.living_room_blind, name: Blind, controls: true }
```

In the visual editor, pick them under **Up, stop and down**.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The room's name |
| `icon` | icon (`mdi:...`) | The room's icon |
| `temperature` | entity (sensor) | The room's temperature |
| `humidity` | entity (sensor) | The room's humidity |
| `entities` | list of entities | The room's devices. Each gets an on and off switch. [Drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor to change their order |
| `navigation_path` | a page's address | Opens when the name is tapped, such as /dashboard-home/kitchen |
| `colors` | true/false | `false` gives every tile that's on the theme's accent, in place of a colour for its kind |

Each device in `entities` can be a plain entity, or `{ entity, name, icon, color, color_ink, controls }`:

| Option | What it does |
| --- | --- |
| `name`, `icon` | The device's name and icon on this card |
| `color`, `color_ink` | The tile's colour while on, and the text on it |
| `controls` | `true` on a cover or valve: a row with up, stop and down instead of a tile. See [Shutters and valves](#shutters-and-valves-with-up-stop-and-down) |

It also takes the [options every card shares](shared-options.md).

## Related

- [A column per room](../dashboards/example-layouts.md#a-column-per-room): a whole dashboard of Room cards
- [Devices card](devices.md): every room in one card, with tabs
