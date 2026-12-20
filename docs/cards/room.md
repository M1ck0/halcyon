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

It also takes the [options every card shares](shared-options.md).

## Related

- [A column per room](../dashboards/example-layouts.md#a-column-per-room): a whole dashboard of Room cards
- [Devices card](devices.md): every room in one card, with tabs
