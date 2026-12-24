[Docs](../README.md) › [Cards](README.md) › Energy card

# Energy card

Energy today or this week, with a bar for each hour or day, what it costs, and which devices used the most. It can also show how clean your grid's power is.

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

## How clean your grid power is

`carbon` shows how much CO₂ each kWh from the grid stands for, the share that is low-carbon, and about how much your home's use adds up to today. The colour and the word say if that is clean, mixed or dirty.

<img src="../screenshots/card-energy-carbon.webp" width="380" alt="Grid carbon on the energy page: 174 g/kWh, mixed, 59% low-carbon, on a bar from green to red, with about 959 g of CO₂ from the home today">

The numbers come from Home Assistant's [Electricity Maps](https://www.home-assistant.io/integrations/co2signal/) integration. Add it under **Settings > Devices & services**.

- **On a whole page** (`detail: true`) it shows by itself, above **Right now**, once you have Electricity Maps, unless its sensor is already in the page's `entities`. Take it out of there to get this one instead. `carbon: false` hides it.
- **On the small card**, turn it on with `carbon: true`, or pick the sensor in the visual editor under **Grid carbon**.

```yaml
type: custom:halcyon-energy-card
entity: sensor.total_energy_kwh
carbon: true
```

Any other sensor in g/kWh or kg/kWh works too. With every setting:

```yaml
type: custom:halcyon-energy-card
detail: true
entity: sensor.total_energy_kwh
carbon:
  entity: sensor.electricity_maps_co2_intensity
  fossil: sensor.electricity_maps_grid_fossil_fuel_percentage
  energy: sensor.grid_import_energy   # with solar panels: what you take from the grid
  clean_below: 150                    # g/kWh, green below this
  dirty_above: 400                    # g/kWh, red above this
```

| Under `carbon` | Takes | What it does |
| --- | --- | --- |
| `entity` | entity (sensor) | The carbon intensity. Empty: the one from Electricity Maps |
| `fossil` | entity (sensor) | The share of fossil fuels, in %. Empty: the one from the same device. The rest, renewables and nuclear, counts as low-carbon |
| `energy` | entity (sensor) | The energy you take from the grid, in kWh. Empty: the card's `entity`, or its devices added up |
| `clean_below` | number | Below this many g/kWh it is clean. Empty: 150 |
| `dirty_above` | number | Above this many g/kWh it is dirty. Empty: 400 |

**A tap** opens its pop-up: whether the power is cleaner than usual right now, a curve over 24 hours, 7 days or 30 days in the same colours, your home's CO₂ today and over 30 days, the average, and the time of day that is usually cleanest.

**How the CO₂ is worked out:** the kWh of each hour, times the average carbon intensity of that same hour, added up. An hour without a reading, such as from before you added Electricity Maps, takes the nearest hour that has one. It is an estimate for the whole grid, not for your own contract, and gas or petrol isn't in it.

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
| `carbon` | true/false, or `{ entity, fossil, energy, clean_below, dirty_above }` | How clean the grid's power is. See [How clean your grid power is](#how-clean-your-grid-power-is) |
| `statistic` | a statistic's ID | For energy kept as a statistic, not a sensor |
| `top` | number, 1 to 12 | How many of the biggest users are listed. Empty: 4 |
| `entities` | list of entities | More devices and readings |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick an energy sensor".** It needs an `entity` in kWh, a `statistic` or some `devices`.
- **There's no cost.** Set `price`, `tariff` or `cost`.
- **Grid carbon doesn't show.** Check that the Electricity Maps sensor has a value under **Developer tools > States**. If it's in the page's `entities`, take it out of there, or set `carbon: true`.
- **The CO₂ is too high with solar panels.** Set `energy` under `carbon` to the meter for what you take from the grid.

## Related

- [Energy tips card](energy-tips.md): tips to use less or pay less, worked out from the same history
- [Sensor card](sensor.md): the power you use now, as a line
- [Energy, security and cameras](../dashboards/example-layouts.md#energy-security-and-cameras)
- [Power right now](../adaptive-card/blocks.md#power-right-now): solar, battery, grid and home at this moment, on an Adaptive card
- [Solar roof](../adaptive-card/examples/solar-roof.md): solar panels on an Adaptive card
