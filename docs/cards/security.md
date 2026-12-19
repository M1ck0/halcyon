[Docs](../README.md) › [Cards](README.md) › Security card

# Security card

The alarm with its arm buttons, the doors and locks you watch, and one button of your own.

<img src="../screenshots/card-security.webp" width="420" alt="The Security card with the alarm, its arm buttons, locks and doors">

## Basic example

```yaml
type: custom:halcyon-security-card
alarm: alarm_control_panel.home
entities: [lock.front_door, binary_sensor.back_door]
```

## Common setups

### Doors and locks without an alarm

```yaml
type: custom:halcyon-security-card
entities: [lock.front_door, binary_sensor.back_door, cover.garage_door]
message: Everyone is home
action: lock.front_door
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `alarm` | entity (alarm_control_panel) | The alarm, with its arm buttons |
| `entities` | list of entities | Locks, doors, windows, cameras or servers to watch |
| `message` | text | Your own line of text |
| `action` | entity (switch, input_boolean, light, script, scene, button, input_button, lock, camera) | The card's one button: what it switches or runs |

It also takes the [options every card shares](shared-options.md).

## Related

- [People card](people.md)
- [Garage & gate](../adaptive-card/examples/garage-and-gate.md): a garage on an Adaptive card
- [Energy, security and cameras](../dashboards/example-layouts.md#energy-security-and-cameras)
