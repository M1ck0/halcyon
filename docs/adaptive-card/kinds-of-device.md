[Docs](../README.md) › [Adaptive card](README.md) › Kinds of device it knows

# Kinds of device it knows

The Adaptive card works with any device. For some kinds it does more: a picture of the air flow, buttons for rooms, a remote, or a comfort scale. This page lists what you get and the options that go with each.

## Ventilation units

**Ventilation with heat recovery (MVHR).** When a device has temperatures named for at least three of the four airs (supply, extract, exhaust and outdoor, also in Dutch, German, French, Swedish and Finnish), the card draws the air flow around the unit and works out how much heat it keeps. The filter gets the first tile, and with the bypass open the picture says so.

<img src="../screenshots/adaptive-ventilation-dark.webp" width="260" alt="The Adaptive card for a ventilation unit with heat recovery">

- `profile: ventilation` turns it on when the names don't match, and `profile: none` turns it off. In the editor it's **Kind of device**.
- If it picked the wrong entity for an air, give the right one a `role`: `supply`, `extract`, `exhaust` or `outdoor`. `filter` and `bypass` work the same way.
- Heat recovery shows once inside and outside differ by 3° or more, since a smaller difference gives a number that means little.

## Vacuums

The panel has Clean, Pause, Dock and Find, the battery, the suction power, and the parts with how much life is left.

| Option | Takes | What it does |
| --- | --- | --- |
| `rooms`, `rooms_title` | list of `{ script, name, icon, done }`, text | A button for each room. One tap runs that room's script. Add `rooms` to `sections` to show them. `done` puts [a check](buttons-and-actions.md#a-check-for-whats-done) on it, such as when it was cleaned today |
| `parts` | list of `{ entity, name, reset }` | The filter, brushes and so on. Empty: the device's % sensors. `reset` names the button that resets the part's counter |
| `picks`, `picks_run`, `picks_title` | list of `{ entity, name, icon, done }`, entity, text | Helpers to pick rooms with (`input_boolean`), the script that cleans the picked rooms in one run, and the heading over them. `done` works here too. Add `picks` to `sections` to show them |
| `water` | entity (select) | The mop's water setting |
| `mop` | entity (binary_sensor) | On while the mop is attached |
| `room`, `duration` | entity | The room it's in now, and how long the last clean took |
| `suction_names` | words by level | Your own words for the suction levels, such as `{ max: Strong }` |

A part gets a reset button by itself when the vacuum has one: a button with `reset_` in its name, such as `button.robot_reset_filter_life` for `sensor.robot_filter_life`. It asks before it resets the counter to 100%.

## TVs and players

What's playing, app tiles, the remote with a touchpad and a keyboard, and the volume. [The TV pop-up](../popups/tv.md) explains each part and its options, and [Set up your TV](../devices/tv.md) which integration you need.

## A room's temperature

A temperature sensor on its own becomes a room panel: how warm it is on a comfort scale, what to do about it, the high and low of the day, and the last 24 hours.

| Option | Takes | What it does |
| --- | --- | --- |
| `climate` | entity (climate) | The room's heater or air conditioner: its target, and a button to its pop-up |
| `climate_name`, `climate_short` | text | Your own words for it |
| `comfort` | `[low, high]` | The band that counts as comfortable |
| `scale` | `[lowest, highest]` | The ends of the bar |
| `humidity`, `humidity_off` | entity, text | A humidity sensor, and the words shown while it's away |

[A temperature that opens its room](../popups/your-own.md#a-temperature-that-opens-its-room) has an example.

## An energy meter

An energy sensor becomes an energy panel: today and its share of the home, what it costs right now, a curve for 24 hours, 7 days or 30 days, and the week, month, typical day and peak.

| Option | Takes | What it does |
| --- | --- | --- |
| `power` | entity (sensor) | The device's power now |
| `home` | entity (sensor) | The home's energy, for the share |
| `tariff`, `price` | | As on the [Energy card](../cards/energy.md#a-day-and-a-night-price) |
| `chart_color` | any CSS colour | The curve's colour |
| `control` | entity | A button that opens this entity's pop-up |
| `control_path` | a page's address | Or a button that opens a page |
| `control_name`, `control_icon` | text, icon | What's on that button |

## Related

- [All options](options.md)
- [What it shows](entities.md)
