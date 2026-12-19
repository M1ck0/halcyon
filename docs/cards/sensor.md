[Docs](../README.md) › [Cards](README.md) › Sensor card

# Sensor card

One value with a line of the last hours.

<img src="../screenshots/card-sensor.webp" width="420" alt="The Sensor card with a value and a line of the last 24 hours">

## Basic example

```yaml
type: custom:halcyon-sensor-card
entity: sensor.living_room_co2          # a sensor
hours: 24
```

## Common setups

### A value in your own words or unit

```yaml
type: custom:halcyon-sensor-card
entity: sensor.living_room_co2
name: Air
hours: 48
precision: 0
```

[Readings](readings.md) has every way to show a value: `format`, `scale`, `unit`, `states` and more.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (sensor) | The reading |
| `name` | text | Your own name for the card. Empty: the device's |
| `icon` | icon (`mdi:...`) | The card's icon |
| `hours` | number | Hours of history in the line. Empty: 24 |
| `format` | one of `bytes`, `duration` | Shows a raw number as a size or a time. See [Readings](readings.md) |
| `precision` | number | Decimals |
| `states` | words by value | Your own words for values, such as `{ 0: OK }` |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a sensor".** `entity` is missing. Pick one in the card's editor.
- **The number is far too big or has too many decimals.** Use `format`, `scale` or `precision`. See [Readings](readings.md).

## Related

- [Readings](readings.md)
- [Energy card](energy.md)
