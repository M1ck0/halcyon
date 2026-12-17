# Device panels

![The device panel for an air conditioner in all ten themes](screenshots/popup-phone-dark.webp)

A device panel puts everything about one device on one card: its state in plain words, the target temperature, a row of tiles with readings, and buttons for each mode. The Halcyon pop-up uses them for air conditioners, heaters, fans, purifiers, humidifiers, TVs and vacuums, and you can add one to any dashboard as `halcyon-control-card`.

A panel fills itself in from what Home Assistant knows about the device. The tiles come from the other sensors of the same device, and the buttons from its modes, fan speeds and swing settings. That's why it works with most brands without setup.

- [Build your own panel](#build-your-own-panel)
- [Blocks](#blocks)
- [Panels for things that aren't one appliance](#panels-for-things-that-arent-one-appliance)
- [More panel options](#more-panel-options)

## Build your own panel

To build your own, choose the blocks and their order with `sections`, and pick your own tiles and buttons:

```yaml
type: custom:halcyon-control-card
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
  - switch.ac_sleep                     # switches, buttons and scenes share one row
```

## Blocks

| Block | What it is | For |
| --- | --- | --- |
| `head` | Room, name, power button | all |
| `hint` | The state in a sentence, such as "Cooling, 1° to go" | all |
| `target` | The target with − and + | climate, water heaters, humidifiers |
| `tiles` | Coloured tiles with readings | all |
| `modes`, `fan`, `swing`, `presets` | A row of buttons for each | climate, humidifiers |
| `speed` | Fan speed | fans and purifiers |
| `actions`, `suction` | Clean, pause, dock, find, and the suction power | vacuums |
| `options` | Your `rows`, or the device's own dropdowns and switches | all |
| `now`, `apps`, `remote` | What's playing, app buttons, and the remote | TVs and players |
| `alert` | Your `alerts`: a line for each one that holds now | all |
| `buttons` | Your `buttons`: any action, with a label | all |
| `bars` | Your `bars`: readings drawn as bars (`bars_sort: asc` puts the lowest first) | all |
| `links` | Your `links`: a row each that opens a page or another app, with a reading and a dot that is green while `ok` holds | all |
| `updates` | The updates waiting to install (`updates: true` for all of them, or a list) | all |
| `lists` | Ranked lists with bars, from a sensor attribute or from Pi-hole (`source: pihole`, `list: blocked`, `domains` or `clients`) | all |
| `groups` | Your `groups`: a box each, such as a machine with its load as bars and a dot for whether it is up | all |
| `# Any words` | A heading between blocks | all |

## Panels for things that aren't one appliance

Your own blocks make a panel for things that are not one appliance, such as a server or ad blocking:

```yaml
type: custom:halcyon-control-card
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

## More panel options

More you can set on a panel:

- **Alerts over several sensors:** `entities` instead of `entity` gives one line for all that hold, with `{names}` (joined with "and"), `{value}` and `{count}`. `ok` is a line for when none holds.
- **Tiles:** `foot` can hold `{value}` from `foot_entity` (a list is added up). `percent_with` shows the share of two sensors (used and free space), `percent_of` the share of a whole. `count: {domain: update, state: "on"}` counts entities.
- **Rows:** each row can be `{entity, name, icon, options}`. A number gets `-` and `+`. Switches next to each other share one row, named by `rows_title`. Rows keep the order you list them in.

Leave out `sections` to get the usual blocks for that kind of device, with an alert under the head and your buttons and bars at the end. The visual editor has all of these: the blocks, tiles and rows, and under "Your own blocks" the buttons, bars, alerts, links, ranked lists and boxes, each a list of rows you add, edit and drag.

To open a panel from a tap on any card, see [The Halcyon pop-up](popup.md).
