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

## When something doesn't work

- **The card says "Pick a light".** `entity` is missing. Pick one in the card's editor.

## Related

- [Room card](room.md): several lights as buttons
- [Devices card](devices.md)
