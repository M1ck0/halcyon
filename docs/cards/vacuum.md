[Docs](../README.md) › [Cards](README.md) › Vacuum card

# Vacuum card

A robot vacuum's status and battery, with clean, dock and find.

<img src="../screenshots/card-vacuum.webp" width="420" alt="The Vacuum card with its status, battery and buttons">

## Basic example

```yaml
type: custom:halcyon-vacuum-card
entity: vacuum.robot                    # a vacuum
```

## Reset buttons for its parts

In the vacuum's pop-up, each part (filter, brushes) gets a reset button when the vacuum has one: a button with `reset_` in its name, such as `button.robot_reset_filter_life` for `sensor.robot_filter_life`. Or name it with `reset:` on the part. It asks before it resets the counter to 100%. See [Vacuums](../adaptive-card/kinds-of-device.md#vacuums).

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (vacuum) | The vacuum |
| `battery` | entity (sensor) | The battery, when it's a separate sensor |
| `name` | text | Your own name for the card. Empty: the device's |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a vacuum".** `entity` is missing. Pick one in the card's editor.
- **The battery is missing.** Some vacuums have it as a separate sensor. Name it with `battery`.

## Related

- [Room buttons for a robot vacuum](../popups/your-own.md#room-buttons-for-a-robot-vacuum)
- [Start a favourite area from the top button](../adaptive-card/buttons-and-actions.md), on an Adaptive card
