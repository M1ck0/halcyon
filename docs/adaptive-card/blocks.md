[Docs](../README.md) › [Adaptive card](README.md) › Blocks

# Blocks

An Adaptive card is made of blocks: the head, the target, tiles, rows of buttons and so on. Choose which ones show and in what order, or build a panel from your own.

## Basic example

`sections` lists the blocks in order. `tiles` and `rows` replace what the card picks:

```yaml
type: custom:halcyon-adaptive-card
entity: climate.bedroom_ac
sections: [head, hint, target, tiles, modes, fan]
tiles:
  - sensor.bedroom_temperature          # a plain ID works
  - entity: sensor.bedroom_humidity
    name: Humidity
    color: blue                         # red, orange, green, blue, violet, teal, pink, purple, grey, or any CSS colour
    art: ring                           # ring or battery (a percentage), thermo (a temperature), bars (0 to 5), or icon
  - entity: sensor.ac_power
    color: orange
    icon: mdi:flash
    foot: Right now                     # a small line at the bottom
rows:
  - select.ac_light                     # each dropdown gets its own row of buttons
  - switch.ac_sleep                     # switches, lights, locks, buttons and scenes share one row
```

Leave out `sections` to get the usual blocks for that kind of device, with alerts, states and the device's picture under the head, your buttons and bars after the controls, and More at the end. If you set it, add `status`, `profile` and `more` where you want them.

In the visual editor you can also [drag the blocks in the preview](../dashboards/visual-editor.md#drag-to-change-the-order) to put them in order. That writes `sections` for you, with every block the card uses at that moment.

## All blocks

| Block | What it is | For |
| --- | --- | --- |
| `head` | Room, name, power button | all |
| `hint` | The state in a sentence, such as "Cooling, 1° to go" | all |
| `target` | The target with − and + | climate, water heaters, humidifiers |
| `tiles` | Coloured tiles with readings | all |
| `modes`, `fan`, `swing`, `presets` | A row of buttons for each | climate, humidifiers |
| `speed` | Fan speed | fans and purifiers |
| `actions`, `suction` | Clean, pause, dock, find, and the suction power | vacuums |
| `actions` | Open, stop and close, or lock and unlock. With `actions_inline: true`, up, stop and down sit in the head instead | covers, valves, locks |
| `options` | Your `rows`, or the device's own dropdowns, numbers and switches | all |
| `now`, `apps`, `remote` | What's playing, app buttons, and the remote | TVs and players |
| `speakers` | The speakers that can play in step with this one. See [Group speakers](../popups/tv.md#group-speakers) | players that can be grouped |
| `alert` | The device's alert entities and your `alerts`: a line for each one that holds now | all |
| `status` | The device's on/off sensors as chips (`status_title` names the row) | all |
| `profile` | The picture for a kind of device it knows, such as the air flow of a ventilation unit | all |
| `picture` | Your own image with readings pinned on it (see [Your own picture](picture.md)) | all |
| `more` | Everything no other block showed, folded under More | all |
| `buttons` | Your `buttons`: any action, with a label, shown in the states you pick | all |
| `bars` | Your `bars`: readings drawn as bars (`bars_sort: asc` puts the lowest first) | all |
| `flow` | Power right now: solar, battery, grid and home, with a bar of where the home's power comes from (`flow: true`). See [Power right now](#power-right-now) | all |
| `links` | Your `links`: a row each that opens a page or another app, with a reading and a dot that is green while `ok` holds | all |
| `updates` | The updates waiting to install (`updates: true` for all of them, or a list) | all |
| `lists` | Ranked lists with bars, from a sensor attribute or from Pi-hole (`source: pihole`, `list: blocked`, `domains` or `clients`) | all |
| `favorites` | Your `favorites`: playlists and stations that play on this player with one tap (see [Favourites under a player](../popups/your-own.md#favourites-under-a-player)) | TVs and players |
| `groups` | Your `groups`: a box each, such as a machine with its load as bars and a dot: green while on, grey while off, red while it's down (unavailable, or a connectivity sensor that's off) | all |
| `# Any words` | A heading between blocks | all |

A vacuum, a TV, a room's temperature and an energy meter have a few blocks of their own. See [Kinds of device it knows](kinds-of-device.md).


## Up, stop and down in the head

For a shutter, a blind or a valve, `actions_inline: true` puts up, stop and down on the right of the name, where the power button would be, and the line under the name says the state and the position ("Open · 70%"). With only the head, the card is one row, to put beside a room or in a stack:

<img src="../screenshots/adaptive-cover-row.webp" width="420" alt="The Adaptive card as one row: a shutter's icon, its name, Open · 70%, and up, stop and down buttons">

```yaml
type: custom:halcyon-adaptive-card
entity: cover.living_room_shutter
name: Shutter
actions_inline: true
sections: [head]
```

Up greys out once it is fully open, down once it is closed, and a cover that can't stop gets no stop button. The Room and Devices cards can show a cover the same way, as a row among the other devices: see [Shutters and valves](../cards/room.md#shutters-and-valves-with-up-stop-and-down).
## Panels for things that aren't one appliance

Your own blocks make a panel for things that are not one appliance, such as a server or ad blocking:

```yaml
type: custom:halcyon-adaptive-card
entity: switch.pi_hole
alerts:                                # shown under the head while they hold; {name} and {value} are filled in
  - { entity: sensor.wifi_signal_bedroom, below: -75, title: "Weak Wi-Fi in the bedroom", text: "{value}", icon: mdi:wifi-alert }
buttons:
  - { name: Pause 5 min, icon: mdi:pause, action: pi_hole.disable, data: { duration: "00:05:00" } }
  - { name: Update lists, icon: mdi:refresh, action: button.press, entity: button.pi_hole_update_gravity }
bars_title: Wi-Fi by room
bars:                                  # min and max set the ends of the bar (0 and 100 when not given)
  - { entity: sensor.wifi_signal_kitchen, name: Kitchen, min: -90, max: -30, warn_below: -75 }
```

### Ad blocking with Pi-hole

Pick the Pi-hole as the device (or its switch as the main control) and the **Blocks** list in the editor offers the ad blocking blocks, next to the usual ones. Add the ones you want and put them in order. In YAML they go under `sections`:

| Block | What it shows |
| --- | --- |
| `pi_head` | Status and today's numbers in the head |
| `pi_hint` | A note while blocking is paused |
| `pi_tiles` | Queries, ads blocked, share blocked, cached and domains on the list |
| `pi_chart` | Queries by hour, over the last 24 hours |
| `pi_lists` | The sites blocked most and asked for most |
| `pi_devices` | The busiest devices, and the ones blocked most |
| `pi_answers` | Where answers came from |
| `pi_types` | The kinds of lookups made |

```yaml
type: custom:halcyon-adaptive-card
entity: switch.pi_hole
sections: [pi_hint, pi_tiles, pi_chart, pi_lists]
```

The lists need Pi-hole 6. Halcyon reads them from your Pi-hole with the address and app password you enter in Halcyon's options, under **Pi-hole**: see [what Halcyon reads from Pi-hole](../reference/privacy-and-data.md#pi-hole-the-lists-the-integration-doesnt-have). If you only want the top lists in a panel of your own blocks, use the `lists` block above with `source: pihole`.

A home server, with its load, its disks and a button that asks before it restarts:

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.server_cpu
name: Home server
sections: [head, alert, tiles, bars, buttons, updates]
tiles:
  - { entity: sensor.server_cpu, name: CPU, art: ring, color: blue, precision: 0 }
  - { entity: sensor.server_memory, name: Memory, art: ring, color: teal, precision: 0 }
alerts:
  - { entity: sensor.server_disk, above: 90, title: "The disk is almost full", text: "{value}", icon: mdi:harddisk }
bars_title: Disks
bars:
  - { entity: sensor.server_disk, name: System, max: 100, warn_above: 90 }
buttons:
  - name: Restart
    icon: mdi:restart
    tap_action: { action: perform-action, perform_action: button.press, target: { entity_id: button.server_restart }, confirmation: true }
updates: true
```

## Power right now

What the panels make, what the battery does, what you buy or sell and what the home uses, at this moment. Under them, a bar shows where the home's power comes from now.

<img src="../screenshots/adaptive-power-now.webp" width="380" alt="A Home energy card with Power right now: solar 1.80 kW, battery 42% in use at 800 W, 400 W from the grid, home 3.00 kW, and a bar that says solar 60%, battery 27%, grid 13%">

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.house_power
name: Home energy
sections: [head, flow]
flow: true
```

`flow: true` takes the sensors from Home Assistant's own Energy settings (**Settings > Dashboards > Energy**): the power sensor of your solar panels, your battery and your grid connection, and the battery's charge. If you have filled those in for the Energy dashboard, there's nothing more to do. A home without solar or a battery shows only what it has.

To use other sensors, name them. Each takes one sensor or a list, which is added up. What you leave out still comes from the Energy settings, and `false` leaves a part out:

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.house_power
flow:
  solar: [sensor.solar_east_string, sensor.solar_west_string]
  grid: sensor.grid_power
  battery: sensor.battery_power
  battery_level: sensor.home_battery
  home: false
flow_title: Right now
```

- **Which way a sensor counts.** The grid is positive while you buy and negative while you sell. A battery is positive while the home uses it and negative while it charges. If a sensor of yours counts the other way, add `grid_invert: true` or `battery_invert: true`. The sensors from the Energy settings are already the right way round.
- **Home.** Without a `home` sensor it is worked out: solar, plus what you buy, plus what the battery gives, minus what you sell and what the battery takes.
- **The bar.** The sun counts first, then the battery, and the grid covers the rest. It's left out when there is neither solar nor a battery, because then everything comes from the grid.
- Watts, kilowatts and megawatts are all read. A reading under 5 W counts as nothing. A tile opens its sensor.

## More on each block

- **Tiles** take the options on [Readings](../cards/readings.md), and:
  - `color`: red, orange, green, blue, violet, teal, pink, purple, grey, or any CSS colour.
  - `art`: `ring` or `battery` for a percentage, `thermo` for a temperature, `bars` for 0 to 5, or `icon`.
  - `foot`: a small line at the bottom. It can hold `{value}` from `foot_entity` (a list is added up).
  - `percent_with` shows the share of two sensors (used and free space), and `percent_of` the share of a whole.
  - `count: {domain: update, state: "on"}` counts entities.
- **Rows** can each be `{entity, name, icon, options}`. A number gets `-` and `+`. Switches next to each other share one row, named by `rows_title`. Rows keep the order you list them in.
- **Alerts** with one `entity` need a rule: `state`, `above` or `below`. With `entities` you get one line for all that hold, with `{names}` (joined with "and"), `{value}` and `{count}`. `ok` is a line for when none holds.
- **Bars** run from `min` to `max` (0 and 100 when not given), and change colour at `warn_below` and `warn_above`.

- **Boxes** (`groups`) each take `{ name, icon, entity, text, text_entity, text_format, off_text, color_on, color_off, color_down, bars }`. The `entity` drives the dot and the line under the name. See [Boxes](#boxes-a-line-and-a-dot-that-follow-an-entity).

Every option for every block is in [All options](options.md).

## Boxes: a line and a dot that follow an entity

A box's `entity` decides whether it is on, off or down. `text` is the line under the name while it is on, and `off_text` the line while it is off or down. Both can be templates, so one box can say "Window open" or "Window closed". Without them the line is the entity's state.

The dot is green while on, grey while off and red while down. To pick your own colours, give the box `color_on`, `color_off` and `color_down`, each a colour name or any CSS colour (`orange`, `#f5a524`, `var(--warning-color)`). A colour you set also tints the box's icon; a state without one keeps the default.

A window contact is `on` while the window is open, so closed is the box's `off` state. To look like the [Security card](../cards/security.md), green while closed and orange while open:

```yaml
type: custom:halcyon-adaptive-card
entity: climate.bathroom
sections: [head, groups]
groups:
  - name: Bathroom
    icon: mdi:shower
    entity: binary_sensor.bathroom_window
    text: Window open
    off_text: Window closed
    color_on: orange
    color_off: "#3ec46d"
    bars:
      - { entity: sensor.bathroom_temperature, name: Temperature, min: 10, max: 30 }
      - { entity: sensor.bathroom_humidity, name: Humidity }
```

## In the visual editor

The blocks are under **Blocks**. Buttons, bars, alerts, links, ranked lists and boxes are under **Your own blocks**, each a list of rows you add, edit and drag.

## Related

- [Buttons and actions](buttons-and-actions.md)
- [Ready-made setups](../cards/ready-made-setups.md): Server and Ad blocking, filled in for you
- [Thirteen examples](examples/README.md)
