[Docs](../README.md) › [Cards](README.md) › Energy tips card

# Energy tips card

Your energy use today, over the last seven days and this month, and tips on how to use less or pay less. Each tip comes from your own history by a fixed rule, says the numbers behind it and what to do, and only shows when your data backs it up.

<img src="../screenshots/card-energy-tips.webp" width="730" alt="The Energy tips card: today, the last seven days and this month, then tips for the month ahead, the cheap rate, always-on use and a freezer that uses more than usual">

## Basic example

```yaml
type: custom:halcyon-energy-tips-card
entity: sensor.total_energy_kwh         # the whole home's energy meter, in kWh
tariff:
  day_price: 0.25
  night_price: 0.12
  night_from: "23:00"
  night_to: "07:00"
```

With nothing set, it takes the grid meter and the devices from Home Assistant's **Energy** settings. It works out the tips from Home Assistant's own long-term statistics, so it needs no AI and nothing else to install.

## What the tips look at

Each rule reads up to two months of your history and says nothing when there isn't enough of it. A day without readings never counts as a day with no use.

| Tip | What it says | What it needs |
| --- | --- | --- |
| **This month** | About how much this month will come to, and what it costs: what you used so far, plus a usual day for each day left and each day without readings. Compared with last month when last month has readings for every day | Three days of readings |
| **Use more at the cheap rate** | How much of your use was at the cheap rate, what each kWh moved there saves, and what moving a dishwasher or a wash a day saves in a month | A day and a cheaper night price, and five days of hourly readings |
| **Best time for big jobs** | The three hours to start the dishwasher or washing machine: within the cheap rate, at the time the grid is usually cleanest | A day and a night price, or three days of [grid carbon](energy.md#how-clean-your-grid-power-is) |
| **Your busiest hours** | The three hours you use most, when they are at the day rate or the grid is dirtier then | Five days of hourly readings, and a night price or grid carbon |
| **Always on** | What your home uses even in its quietest hour, and what that costs a year | Three whole days of hourly readings |
| **Yesterday was higher than usual** | Yesterday against a usual day of the last four weeks, and the device that made most of the difference | A week of daily readings |
| **A device uses more than usual** | A device that used half as much again this week as in the three weeks before | Four weeks of the device's readings |
| **Heating or cooling follows the weather** | How much more you use for each degree colder or warmer outside | An outdoor temperature sensor with history, and ten days of readings |
| **Use more of your solar power** | How much of what your panels made you used yourself, and what each kWh used at home instead of sold saves | Solar panels in the Energy settings, and a week of readings |

The month comes first, then the tips worth most in a year. Four show at first, and the rest behind a button. A tip in green is good news, such as most of your use already falling at the cheap rate.

## Tariff

The card takes the same `tariff` as the [Energy card](energy.md#a-day-and-a-night-price): a price, a night price and when the night starts and ends. Each can be a number or a sensor that holds it. Without a price, the tips give kWh and no money.

`cheap_sunday` is a switch that is on on cheap Sundays. Because Home Assistant only knows today's switch, past Sundays don't count in the cheap rate's share, and on a cheap Sunday the tips don't tell you to wait for the night.

## Heating and cooling

With an outdoor temperature sensor that keeps history, the card draws a straight line through a month of days: your use against how far it was below 15 °C (or above 22 °C). It only shows when that line explains the days well. Without `outdoor`, it takes a temperature sensor named outdoor, outside or exterior.

```yaml
type: custom:halcyon-energy-tips-card
entity: sensor.total_energy_kwh
outdoor: sensor.outdoor_temperature
hvac: sensor.heat_pump_energy     # optional: the heating's own meter is clearer than the whole home
heat_base: 16                     # optional: heating below this
```

A weather entity has no history in Home Assistant, so it can't be used here.

## Solar panels

The card finds your panels and what you send to the grid in the **Energy** settings. Add what you are paid for each kWh sent to see the money:

```yaml
type: custom:halcyon-energy-tips-card
entity: sensor.home_consumption_energy
solar:
  export_price: 0.06
```

When you are paid as much for a kWh sent as you pay for one bought, the solar tip doesn't show: there is nothing to win.

## Leave a tip out

```yaml
type: custom:halcyon-energy-tips-card
entity: sensor.total_energy_kwh
hide: [standby, weather]
max: 3
```

The names are `forecast`, `cheap_rate`, `best_time`, `peak`, `standby`, `high_day`, `device_up`, `weather` and `solar`. The visual editor lists them under **Tips to leave out**.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` | entity (sensor) | The whole home's energy, in kWh. Empty: the grid meter in the Energy settings, else the devices added up |
| `power` | entity (sensor) | The power you use now, beside the title |
| `name` | text | Your own title. Empty: Energy tips |
| `devices` | list of entities (sensor) | Their own energy sensors, for the tips about one device. Empty: the devices in the Energy settings |
| `max` | number, 1 to 9 | How many tips show before **More tips**. Empty: 4 |
| `tariff` | `{ day_price, night_price, night_from, night_to, cheap_sunday }` | The prices. See [Tariff](#tariff) |
| `price` | number | One price for every kWh, instead of `tariff` |
| `carbon` | true/false, or `{ entity, energy }` | How clean the grid's power is, for the best time. Empty: the one from Electricity Maps, if you have it. `false`: none |
| `outdoor` | entity (sensor) | The outdoor temperature. See [Heating and cooling](#heating-and-cooling) |
| `hvac` | entity (sensor) | The heating's or cooling's own energy, in kWh |
| `heat_base` | number | Heating counts below this temperature. Empty: 15 °C or 59 °F |
| `cool_base` | number | Cooling counts above this temperature. Empty: 22 °C or 72 °F |
| `solar` | `{ production, export, export_price }`, or false | Solar panels. Empty: the ones in the Energy settings. See [Solar panels](#solar-panels) |
| `hide` | list | Tips to leave out. See [Leave a tip out](#leave-a-tip-out) |
| `statistic` | a statistic's ID | For energy kept as a statistic, not a sensor |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **"Tips need about a week of readings."** The rules read Home Assistant's long-term statistics, which it adds up once an hour. Give it a week; most tips need five days to two weeks.
- **"Pick an energy meter".** Set `entity` to a meter in kWh that only counts up, or add your grid meter or devices in **Settings > Dashboards > Energy**.
- **The tips see only part of your home.** They read the meter you give them. A meter that adds up a few devices, such as one made with Powercalc, leaves out everything else, so the month and the always-on use are lower than your bill.
- **The cost looks off with a price that changes every hour.** The card uses the price now for the whole month. Set `day_price` and `night_price` to your usual prices instead.
- **The cheap hours are wrong.** Set `night_from` and `night_to` to your tariff's times. Empty, they are 23:00 to 07:00.

## Related

- [Energy card](energy.md): the bars for each day or hour, the cost, and a whole energy page
- [How clean your grid power is](energy.md#how-clean-your-grid-power-is): Electricity Maps on the Energy card
- [Sensor card](sensor.md): the power you use now, as a line
