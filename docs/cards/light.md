[Docs](../README.md) › [Cards](README.md) › Light card

# Light card

One light, large: a big brightness slider and its colours.

<img src="../screenshots/card-light.webp" width="420" alt="The Light card with a brightness slider and colours">

## Basic example

```yaml
type: custom:halcyon-light-card
entity: light.living_room               # a light
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (light) | The light |
| `name` | text | Your own name for the card. Empty: the device's |

It also takes the [options every card shares](shared-options.md).

On a touch screen, tap the brightness slider or drag sideways to set the light. A swipe up or down scrolls the dashboard instead.

## With the keyboard

Tab to the brightness bar, then:

| Key | What it does |
| --- | --- |
| Arrow keys | 5% brighter or dimmer |
| Page Up, Page Down | 20% brighter or dimmer |
| End | Full brightness |
| Home | Turns the light off |

The light follows when you stop pressing. It works the same in the pop-up for a light.

## When something doesn't work

- **The card says "Pick a light".** `entity` is missing. Pick one in the card's editor.

## Related

- [Room card](room.md): several lights as buttons
- [Devices card](devices.md)
