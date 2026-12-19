[Docs](../README.md) › [Adaptive card](README.md) › What it shows

# What it shows

The Adaptive card gives each entity of the device a place, from what Home Assistant says about it. This page shows where things go by themselves, and how to move, rename or hide them.

## Where each entity goes

```mermaid
flowchart LR
  D["A device in Home Assistant<br>its entities, their kind and device class"] --> M["main<br>the main control"]
  D --> T["tile<br>readings"]
  D --> R["row<br>settings"]
  D --> A["alert<br>problems, while they hold"]
  D --> S["status<br>other on/off states"]
  D --> O["more<br>diagnostics"]
```

| Place | What goes there by itself | How it shows |
| --- | --- | --- |
| `main` | The main entity | Its own controls: the target with − and +, fan speeds, the player, the vacuum's buttons |
| `tile` | Sensors with a reading | Coloured tiles, drawn by what they measure (a thermometer, a ring for humidity, a bolt for power) |
| `row` | Dropdowns, numbers, switches, buttons, scenes and scripts | Rows of buttons, and − and + for a number |
| `alert` | Problem, smoke, gas, leak, tamper and low-battery sensors | A coloured line under the head, only while it's on. A battery level you set to `alert` shows under 15% |
| `status` | Other on/off sensors, such as running, door or connected | Small chips under the head, such as "Door · Open" |
| `more` | Diagnostic and settings entities | A list folded under **More** at the bottom |
| `hidden` | Entities hidden in Home Assistant | Not shown |

**More** also lists anything the card had no room for, such as a seventh tile, so nothing on the device is out of reach.

## Why is it there?

The editor says why under an entity that isn't where you'd expect. These are the rules behind it:

| Where it is | Why | To move it |
| --- | --- | --- |
| Not shown | It's hidden in Home Assistant, or `auto: false` is set and it isn't in your list | Unhide it, or list it under `entities` |
| Under More | It's a diagnostic entity, a sensor marked as a setting, or a time (such as "last cleaned") | `place: tile`, `row` or `status` |
| Under More | It was meant to be a tile, but six tiles are already showing | Hide or move another tile, or list your own `tiles` |
| Under More, or not shown | `sections` leaves out the block it belongs in (`tiles`, `options`, `alert`, `status`) | Add the block to `sections` |
| Under More | Nothing in this kind of panel shows that kind of entity | Give it a `place` |
| An alert | It's an on/off sensor for a problem, smoke, gas, carbon monoxide, a leak, tampering, a low battery, heat or cold | `place: status` for a chip instead |
| A status chip | It's any other on/off sensor | `place: alert` if it's a warning |
| In the main controls | The device's own controls already show it, such as a fan's speed | Nothing: it's still there, as a control |
| Missing from tiles | It's pinned on your picture, so it isn't repeated | Take the pin off, or leave it |

## Change what it picked

List only the entities you want different. Everything else stays automatic.

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a...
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
    title: The door is open     # an alert can have its own words, and its own rule: state, above or below
  - entity: sensor.ventilation_t1
    role: outdoor               # tells a kind of device what this entity is (see below)
auto: false                     # optional: show only the entities listed here
```

- `place` moves an entity to another block, or hides it. `place: main` makes an entity the main one.
- `name` and `icon` change how it's labelled. A tile takes the other tile options too, such as `color`, `art`, `warn` and `foot`.
- The order of `entities` is the order inside each block.
- `auto: false` shows only what you list, in the place each one would get unless you give one. Use it when you want full control.
- An entity from another device can go in the list too. It shows like the device's own.

In the visual editor all of this is under **What it shows**. The device's entities are sorted by where they are now (Tiles, Rows, Alerts, Under More and so on), each with its own **Show as**. When an entity isn't where you'd expect, a line under it says why: a tile with no room left, a block you left out of Blocks, or a reading already pinned on your picture. The groups follow the preview, so they change when you change something.

- **Names and icons** renames an entity or gives it an icon, and for a kind of device it knows, says what each entity is.
- **Add entities** takes entities from other devices, and **Show the rest too** is `auto`.
- **Your own tiles and buttons** replaces the tiles and buttons it picks with the ones you list, in your order.
- Only what you change is saved.

## Related

- [Blocks](blocks.md): choose the blocks and their order
- [Readings](../cards/readings.md): units, decimals and words for a tile's value
- [All options](options.md)
