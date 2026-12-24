[Docs](../README.md) › [Cards](README.md) › Climate card

# Climate card

A dial for a thermostat or an air conditioner, with its modes. The dial is an arc or a ring of ticks.

<img src="../screenshots/card-climate.webp" width="320" alt="The Climate card with a ring of ticks and the device's modes">

## Basic example

```yaml
type: custom:halcyon-climate-card
entity: climate.living_room             # a climate entity
dial: ticks
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (climate) | The thermostat or air conditioner |
| `name` | text | Your own name for the card. Empty: the device's |
| `dial` | one of `arc`, `ticks` | The dial as an arc, or as a ring of ticks |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a climate entity".** `entity` is missing, or it's another kind of device. A light given to this card stops it with a message saying so.

## Related

- [Shutters card](shutters.md): the same dial for a room's shutters
- [Adaptive card](../adaptive-card/README.md): a full panel for the same device, with fan, swing, presets and readings
- [Living room](../adaptive-card/examples/living-room.md): a thermostat dial on an Adaptive card
