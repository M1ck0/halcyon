[Docs](../README.md) › [Cards](README.md) › Climate card

# Climate card

A dial for a thermostat or an air conditioner, with its modes. The dial is an arc, a ring of ticks, or either of them with a handle.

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
| `dial` | one of `arc`, `ticks`, `ring`, `ring-arc` | The dial as an arc, as a ring of ticks, or as a [ring of ticks or an arc with a handle](#the-ring-with-a-handle) |

It also takes the [options every card shares](shared-options.md).

## The ring with a handle

```yaml
type: custom:halcyon-climate-card
entity: climate.living_room
dial: ring
```

`dial: ring-arc` is the same with one arc in place of the ticks.

<img src="../screenshots/card-climate-ring.webp" width="640" alt="The Climate card with a ring of ticks and with an arc, each with a handle at 22° and a dot at the room's 19.5°">

The handle is at the temperature it is set to, and the dot is the temperature in the room: when the two are the same, the dot fills the handle. Both numbers are in the middle.

- **Drag the handle, or press the ring anywhere,** to set the temperature. It is sent when you let go. On a touch screen a swipe across the ring, away from the handle, scrolls the page.
- **Plus and minus** show the new temperature at once and send it a moment after your last tap.
- **With a keyboard,** move to the ring and use the arrow keys.
- **With a range,** such as 19.5 to 23.5°, there are two handles. Plus and minus move both.
- **On a card as wide as its section and four rows high** the ring is at the left, and its buttons are beside it. On a narrow card the modes are icons, and the room is left out where it doesn't fit beside the name.

<img src="../screenshots/card-climate-ring-sizes.webp" width="700" alt="The ring four rows high with its buttons beside it, half as wide, and on a phone, in light and dark">

## When something doesn't work

- **The card says "Pick a climate entity".** `entity` is missing, or it's another kind of device. A light given to this card stops it with a message saying so.

## Related

- [Shutters card](shutters.md): the same dial for a room's shutters
- [Adaptive card](../adaptive-card/README.md): a full panel for the same device, with fan, swing, presets and readings
- [Living room](../adaptive-card/examples/living-room.md): a thermostat dial on an Adaptive card
