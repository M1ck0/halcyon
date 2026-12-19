[Docs](../README.md) › [Cards](README.md) › Energy card

# Energy card

Energy today or this week, with a bar for each hour or day, what it costs, and which devices used the most.

<img src="../screenshots/card-energy.webp" width="420" alt="The Energy card with a bar for each day of the week, the cost and the devices that used the most">

## Basic example

```yaml
type: custom:halcyon-energy-card
entity: sensor.total_energy_kwh         # an energy sensor in kWh
devices: [sensor.tv_energy, sensor.dishwasher_energy]
price: 0.25
```

## A day and a night price

```yaml
type: custom:halcyon-energy-card
entity: sensor.total_energy_kwh
tariff:
  day_price: 0.25        # a price, or a sensor that holds it
  night_price: 0.12      # left out: one price all day
  night_from: "23:00"
  night_to: "07:00"
  cheap_sunday: input_boolean.cheap_sunday   # optional: a switch that is on on cheap Sundays
```

## A whole energy page

`detail: true` adds tiles, the tariff, Today, Week and Month, and where it went. Put it in a view of its own. Without `entity` it adds up the devices, and without `devices` it takes the ones in Home Assistant's Energy settings:

```yaml
type: custom:halcyon-energy-card
detail: true
power: sensor.power_consumption
price: 0.25
```

## A device's own pop-up

A tap on a device opens its energy panel: today and its share of the home, what it costs to run right now, a curve over 24 hours, 7 days or 30 days, and the week, month, typical day and peak. The card hands it your tariff, the device's power sensor and its colour. It finds that power sensor by name (`sensor.tv_power` beside `sensor.tv_energy`) when you don't give one.

Add a button to the device itself, or to a page, under `popups`:

```yaml
type: custom:halcyon-energy-card
entity: sensor.total_energy_kwh
devices: [sensor.heating_energy, sensor.vacuum_energy]
popups:
  sensor.heating_energy: { control: climate.living_room }         # opens that device's pop-up
  sensor.vacuum_energy:
    control_path: /my-dashboard/vacuum                            # opens a page
    control_name: Robot vacuum
    control_icon: mdi:robot-vacuum
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` | entity (sensor) | The home's energy, in kWh. On a whole page, empty: the sum of the devices |
| `power` | entity (sensor) | The power you use now |
| `name` | text | Your own name for the card. Empty: the device's |
| `devices` | list of entities (sensor) | Their own energy sensors, listed underneath. On a whole page, empty: the devices in the Energy settings |
| `price` | number | The price of a kWh, to show what it cost |
| `detail` | true/false | A whole page: tiles, tariff, Today, Week and Month, and where it went |
| `tariff` | `{ day_price, night_price, night_from, night_to, cheap_sunday }` | A day and a night price. See [A day and a night price](#a-day-and-a-night-price) |
| `cost` | `{ today, week, month }` | Your own sensors with what it cost |
| `statistic` | a statistic's ID | For energy kept as a statistic, not a sensor |
| `top` | number, 1 to 12 | How many of the biggest users are listed. Empty: 4 |
| `entities` | list of entities | More devices and readings |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick an energy sensor".** It needs an `entity` in kWh, a `statistic` or some `devices`.
- **There's no cost.** Set `price`, `tariff` or `cost`.

## Related

- [Sensor card](sensor.md): the power you use now, as a line
- [Energy, security and cameras](../dashboards/example-layouts.md#energy-security-and-cameras)
- [Solar roof](../adaptive-card/examples/solar-roof.md): solar panels on an Adaptive card
