# The Adaptive card

<table>
<tr>
<td width="33%" valign="top"><img src="screenshots/adaptive-ventilation-dark.webp" width="240" alt="The Adaptive card for a ventilation unit with heat recovery: the air flow round the unit, four temperatures and the fan speed"><br>Built by itself from a ventilation unit</td>
<td width="33%" valign="top"><a href="adaptive-examples.md#family-car"><img src="screenshots/showcase-car.webp" width="240" alt="An Adaptive card for an electric car: a night photo with the battery and range pinned on it, a charge bar, tiles and round buttons"></a><br>An electric car, with a photo and its own look</td>
<td width="33%" valign="top"><a href="adaptive-examples.md#pool"><img src="screenshots/showcase-pool.webp" width="240" alt="An Adaptive card for a pool: a photo of the pool, the target temperature and gauges for pH, chlorine and the water"></a><br>A pool, with its water as gauges</td>
</tr>
</table>

The Adaptive card is one card for any device. Pick a heat pump, a TV, a robot vacuum, a lock or something Halcyon has never seen, and the card builds a full panel for it by itself: the state in plain words, the main control, readings as coloured tiles, settings as rows of buttons, and warnings while they hold. Then change any part of what it picked.

A device panel puts everything about one device on one card: its state in plain words, the target temperature, a row of tiles with readings, and buttons for each mode. The Halcyon pop-up uses them for air conditioners, heaters, fans, purifiers, humidifiers, TVs and vacuums, and you can add one to any dashboard as the **Adaptive card**, `halcyon-adaptive-card`.

The Adaptive card works out the panel from what Home Assistant knows about the device, so it suits devices Halcyon has never heard of. You can change any part of what it picked, in the visual editor or in YAML.

For twelve cards built with it, each with its own look and the YAML to copy, see [Adaptive card examples](adaptive-examples.md): an electric car, solar panels, a heat pump, a thermostat dial, a wine cellar, a 3D printer, a sauna and more.

<table>
<tr>
<td width="25%" valign="top"><a href="adaptive-examples.md#solar-roof"><img src="screenshots/showcase-solar.webp" width="180" alt="Solar roof: what the panels make, the battery and the grid as tiles, an aerial photo with readings pinned on it, and bars for where the power goes"></a></td>
<td width="25%" valign="top"><a href="adaptive-examples.md#living-room"><img src="screenshots/showcase-living-room.webp" width="180" alt="Living room heating: the target drawn as a thermostat dial, the state in a sentence and the presets in one row"></a></td>
<td width="25%" valign="top"><a href="adaptive-examples.md#laundry"><img src="screenshots/showcase-laundry.webp" width="180" alt="Laundry: the time left as an LCD display, tiles for the dryer and the dishwasher, and buttons"></a></td>
<td width="25%" valign="top"><a href="adaptive-examples.md#sauna"><img src="screenshots/showcase-sauna.webp" width="180" alt="Sauna: a photo as the whole card, the temperature in huge numbers, and buttons for 60, 75 and 90 degrees"></a></td>
</tr>
</table>

The card used to be called the Control card. `halcyon-control-card` still works and means the same card, so you don't need to change anything you already have.

- [Examples to copy](adaptive-examples.md)
- [Add one](#add-one)
- [Pick a device](#pick-a-device)
- [Where each entity goes](#where-each-entity-goes)
- [Why is it there?](#why-is-it-there)
- [Change what it picked](#change-what-it-picked)
- [Your own picture](#your-own-picture)
- [Kinds of device it knows](#kinds-of-device-it-knows)
- [Build your own panel](#build-your-own-panel)
- [Blocks](#blocks)
- [Panels for things that aren't one appliance](#panels-for-things-that-arent-one-appliance)
- [Your own actions](#your-own-actions)
- [More panel options](#more-panel-options)
- [In the visual editor](#in-the-visual-editor)

## Add one

In edit mode, press **Add card**, type "Adaptive" and pick **Halcyon Adaptive**. The list doesn't guess a device for it, so it shows what the card does instead. Pick it, choose a device in **Device**, and the preview fills in. That's all most devices need.

<img src="screenshots/adaptive-picker-modern.webp" width="520" alt="The Adaptive card in the Add card list, in the Modern theme, with a short description and examples of devices it suits">

## Pick a device

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a...        # a device; or
entity: fan.ventilation    # one entity, and the card takes its device from it
```

With `device` and no `entity`, the card picks the main entity itself, in this order: climate, water heater, humidifier, fan, vacuum, media player, cover, lock, valve, light, switch. A device with none of these, such as a weather station or a meter, gets its name, its maker and model, and its readings. The name at the top is the device's name, unless you give one with `name`.

A card without a device works too: list the entities under `entities` (below) and the card shows them the same way.

## Where each entity goes

Each entity of the device gets a place, from what Home Assistant says about it:

```mermaid
flowchart LR
  D["A device in Home Assistant<br>its entities, their kind and device class"] --> M["main<br>the main control"]
  D --> T["tile<br>readings"]
  D --> R["row<br>settings"]
  D --> A["alert<br>problems, while they hold"]
  D --> S["status<br>other on/off states"]
  D --> O["more<br>diagnostics"]
```


| Place | What goes there by itself | How it shows |
| --- | --- | --- |
| `main` | The main entity | Its own controls: the target with − and +, fan speeds, the player, the vacuum's buttons |
| `tile` | Sensors with a reading | Coloured tiles, drawn by what they measure (a thermometer, a ring for humidity, a bolt for power) |
| `row` | Dropdowns, numbers, switches, buttons, scenes and scripts | Rows of buttons, and − and + for a number |
| `alert` | Problem, smoke, gas, leak, tamper and low-battery sensors | A coloured line under the head, only while it's on. A battery level you set to `alert` shows under 15% |
| `status` | Other on/off sensors, such as running, door or connected | Small chips under the head, such as "Door · Open" |
| `more` | Diagnostic and settings entities | A list folded under **More** at the bottom |
| `hidden` | Entities hidden in Home Assistant | Not shown |

**More** also lists anything the card had no room for, such as a seventh tile, so nothing on the device is out of reach.

### Why is it there?

The editor says why under an entity that isn't where you'd expect. These are the rules behind it:

| Where it is | Why | To move it |
| --- | --- | --- |
| Not shown | It's hidden in Home Assistant, or `auto: false` is set and it isn't in your list | Unhide it, or list it under `entities` |
| Under More | It's a diagnostic entity, a sensor marked as a setting, or a time (such as "last cleaned") | `place: tile`, `row` or `status` |
| Under More | It was meant to be a tile, but six tiles are already showing | Hide or move another tile, or list your own `tiles` |
| Under More, or not shown | `sections` leaves out the block it belongs in (`tiles`, `options`, `alert`, `status`) | Add the block to `sections` |
| Under More | Nothing in this kind of panel shows that kind of entity | Give it a `place` |
| An alert | It's an on/off sensor for a problem, smoke, gas, carbon monoxide, a leak, tampering, a low battery, heat or cold | `place: status` for a chip instead |
| A status chip | It's any other on/off sensor | `place: alert` if it's a warning |
| In the main controls | The device's own controls already show it, such as a fan's speed | Nothing: it's still there, as a control |
| Missing from tiles | It's pinned on your picture, so it isn't repeated | Take the pin off, or leave it |

## Change what it picked

List only the entities you want different. Everything else stays automatic.

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a...
name: Ventilation
entities:
  - entity: sensor.ventilation_fan_power
    place: tile                 # main, tile, row, alert, status, more or hidden
    name: Power
    icon: mdi:flash
  - entity: sensor.ventilation_battery
    place: hidden
  - entity: binary_sensor.ventilation_door
    place: alert
    title: The door is open     # an alert can have its own words, and its own rule: state, above or below
  - entity: sensor.ventilation_t1
    role: outdoor               # tells a kind of device what this entity is (see below)
auto: false                     # optional: show only the entities listed here
```

- `place` moves an entity to another block, or hides it. `place: main` makes an entity the main one.
- `name` and `icon` change how it's labelled. A tile takes the other tile options too, such as `color`, `art`, `warn` and `foot`.
- The order of `entities` is the order inside each block.
- `auto: false` shows only what you list, in the place each one would get unless you give one. Use it when you want full control.
- An entity from another device can go in the list too. It shows like the device's own.

In the visual editor all of this is under **What it shows**. The device's entities are sorted by where they are now (Tiles, Rows, Alerts, Under More and so on), each with its own **Show as**. When an entity isn't where you'd expect, a line under it says why: a tile with no room left, a block you left out of Blocks, or a reading already pinned on your picture. The groups follow the preview, so they change when you change something.

- **Names and icons** renames an entity or gives it an icon, and for a kind of device it knows, says what each entity is.
- **Add entities** takes entities from other devices, and **Show the rest too** is `auto`.
- **Your own tiles and buttons** replaces the tiles and buttons it picks with the ones you list, in your order.
- Only what you change is saved.

## Your own picture

Put any image on the card, such as a drawing of your ventilation unit, a boiler or a floor plan, and pin live readings onto it.

```yaml
type: custom:halcyon-adaptive-card
device: 4f1c0e8a...
picture: /local/rekuperator.png      # or upload one in the visual editor
picture_alt: The ventilation unit in the attic with its four ducts
pins:
  - entity: sensor.ventilation_outdoor_temperature
    x: 20                            # % in from the left
    y: 9                             # % down from the top
    name: Outdoor
    show: both                       # value, name, both or icon
  - entity: fan.ventilation
    x: 50
    y: 21
    attribute: percentage            # pins take the same value options as tiles
    unit: "%"
```

- In the visual editor it's under **Picture**. **Add picture** uploads an image from your phone or computer, or picks one from your media; a `/local/...` path or a web address works too in YAML.
- **Description** is what a screen reader says about the picture. Leave it empty if the picture is only decoration.
- Each reading on the picture has its own group, with **Across** and **Down** sliders at the top. The preview moves the pin as you change them. Clear its entity to take a reading off the picture.
- **Add a reading** puts a new pin in the middle, ready to move.
- A tap on a pin opens the entity. A pin near an edge stays inside the picture, and pins get smaller with the picture on a phone.
- A reading pinned on the picture isn't repeated as a tile, a row or a status chip. An alert still shows.
- Without a name, `show` is `value`. With a name, it's `both`.
- Pins take `attribute`, `unit` and `precision` like tiles, for example a fan's speed from its `percentage`.
- The picture goes after the alert and status lines. With `sections` set, put `picture` where you want it, and leave out `profile` if your picture replaces the built-in one.

## Kinds of device it knows

Some devices are more than their parts: the card can't tell from Home Assistant alone that one temperature is the air coming in and another the air going out. For kinds of device it knows, it looks at the names of the entities, gives some of them a role, and draws a picture of its own.

**Ventilation with heat recovery (MVHR).** When a device has temperatures named for at least three of the four airs (supply, extract, exhaust and outdoor, also in Dutch, German, French, Swedish and Finnish), the card draws the air flow around the unit and works out how much heat it keeps. The filter gets the first tile, and with the bypass open the picture says so.

<img src="screenshots/adaptive-ventilation-dark.webp" width="260" alt="The Adaptive card for a ventilation unit with heat recovery">

- `profile: ventilation` turns it on when the names don't match, and `profile: none` turns it off. In the editor it's **Kind of device**.
- If it picked the wrong entity for an air, give the right one a `role`: `supply`, `extract`, `exhaust` or `outdoor`. `filter` and `bypass` work the same way.
- Heat recovery shows once inside and outside differ by 3° or more, since a smaller difference gives a number that means little.

## Build your own panel

To build your own, choose the blocks and their order with `sections`, and pick your own tiles and buttons:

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
| `actions` | Open, stop and close, or lock and unlock | covers, valves, locks |
| `options` | Your `rows`, or the device's own dropdowns, numbers and switches | all |
| `now`, `apps`, `remote` | What's playing, app buttons, and the remote | TVs and players |
| `alert` | The device's alert entities and your `alerts`: a line for each one that holds now | all |
| `status` | The device's on/off sensors as chips (`status_title` names the row) | all |
| `profile` | The picture for a kind of device it knows, such as the air flow of a ventilation unit | all |
| `picture` | Your own image with readings pinned on it (see [Your own picture](#your-own-picture)) | all |
| `more` | Everything no other block showed, folded under More | all |
| `buttons` | Your `buttons`: any action, with a label, shown in the states you pick | all |
| `bars` | Your `bars`: readings drawn as bars (`bars_sort: asc` puts the lowest first) | all |
| `links` | Your `links`: a row each that opens a page or another app, with a reading and a dot that is green while `ok` holds | all |
| `updates` | The updates waiting to install (`updates: true` for all of them, or a list) | all |
| `lists` | Ranked lists with bars, from a sensor attribute or from Pi-hole (`source: pihole`, `list: blocked`, `domains` or `clients`) | all |
| `groups` | Your `groups`: a box each, such as a machine with its load as bars and a dot: green while on, grey while off, red while it's down (unavailable, or a connectivity sensor that's off) | all |
| `# Any words` | A heading between blocks | all |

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

## Your own actions

<img src="screenshots/adaptive-own-actions-dark.webp" width="360" alt="A vacuum panel with a favourite area on the top button and a button for each room">

A button can do anything Home Assistant's own cards can: run an action, toggle, open the entity, go to a page or open a link. `tap_action` takes the same settings as in Home Assistant, and an action without a target works on the card's entity. `when` shows a button only while the entity is in one of those states.

The top button can run your own action too. `head_action` is what it does, and `head_action_on` what it does while the device is on or busy. `head_states` gives it its own action, icon and name in any state you list, ahead of the other two.

For example, a vacuum that cleans a favourite area from the top button, pauses from the same button while it cleans, and resumes while it's paused:

```yaml
type: custom:halcyon-adaptive-card
entity: vacuum.robot
head_action:
  action: perform-action
  perform_action: script.clean_favourite_area     # a script that sends your vacuum to those rooms
head_action_on:
  action: perform-action
  perform_action: vacuum.pause
head_states:
  paused:                                         # a vacuum that's paused isn't "on", so it gets its own
    action: perform-action
    perform_action: vacuum.start
    icon: mdi:play
    name: Resume
head_icon: mdi:star
head_name: Clean favourite area
buttons:
  - name: Kitchen
    icon: mdi:silverware-fork-knife
    when: [docked, idle]                          # only while it's not cleaning
    tap_action: { action: perform-action, perform_action: script.clean_kitchen }
```

How a vacuum cleans one room depends on its integration, so the script holds that part. Its documentation in Home Assistant names the action to use. To put these buttons in the vacuum's pop-up instead, see [Room buttons for a robot vacuum](popup.md#room-buttons-for-a-robot-vacuum), which also covers the two ways they can go missing.

<img src="screenshots/editor-top-button.webp" width="560" alt="The Top button group in the editor, with Home Assistant's own action picker">

- In the visual editor, the top button is under **Top button**, and buttons under **Your own blocks**. Both use Home Assistant's own action picker, which shows the fields each action needs. **Per state** takes `head_states` in YAML.
- `head_icon` and `head_icon_on` set its icons, and `head_name` what a screen reader calls it (Start and Pause when empty).
- `when_entity` reads the state of another entity in place of the card's.
- `confirmation: true` in a tap action asks before it runs.
- The older `action` and `data` on a button still work.

## More panel options

More you can set on a panel:

- **Alerts over several sensors:** `entities` instead of `entity` gives one line for all that hold, with `{names}` (joined with "and"), `{value}` and `{count}`. `ok` is a line for when none holds.
- **Tiles:** `foot` can hold `{value}` from `foot_entity` (a list is added up). `percent_with` shows the share of two sensors (used and free space), `percent_of` the share of a whole. `count: {domain: update, state: "on"}` counts entities.
- **Rows:** each row can be `{entity, name, icon, options}`. A number gets `-` and `+`. Switches next to each other share one row, named by `rows_title`. Rows keep the order you list them in.

Leave out `sections` to get the usual blocks for that kind of device, with alerts, states and the device's picture under the head, your buttons and bars after the controls, and More at the end. If you set `sections`, add `status`, `profile` and `more` where you want them. The visual editor has all of these: the blocks, tiles and rows, and under "Your own blocks" the buttons, bars, alerts, links, ranked lists and boxes, each a list of rows you add, edit and drag.

## In the visual editor

Everything on this page can be set in the form. Open the card's editor and you'll find these parts (with **All settings** on; **Simple** shows the device and Style, and any part you've already changed):

<img src="screenshots/editor-adaptive-tactile.webp" width="600" alt="The Adaptive card's editor in the Tactile theme, with What it shows open">

| Part | What you set there | YAML |
| --- | --- | --- |
| First fields | The device (or one entity), and **Kind of device** for a picture it can draw | `device`, `entity`, `profile` |
| What it shows | Each of the device's entities, grouped by where it shows now, with **Show as** to move or hide it, names and icons, entities from other devices, and your own tiles and buttons | `entities`, `auto`, `tiles`, `rows` |
| Picture | Your own image and the readings pinned on it, with sliders to place each one | `picture`, `picture_alt`, `pins` |
| Top button | What the big button does, while off, while on and in any state you list, with its icons and name | `head_action`, `head_action_on`, `head_states`, `head_icon`, `head_name` |
| Blocks | Which blocks show and in what order | `sections` |
| Your own blocks | Buttons, bars, alerts, links, ranked lists, boxes and updates, each a list of rows | `buttons`, `bars`, `alerts`, `links`, `lists`, `groups`, `updates` |
| Linked devices | A weather entity, a remote and a camera that belong with the device, and the card's icon | `weather`, `remote`, `camera`, `icon` |
| Style | Colours for the card and for its parts when on and when off, shape and spacing, text | `look`, `color`, `color_ink` |
| More settings | Row and status titles, the humidity entity, your own styles, pop-ups | `rows_title`, `status_title`, `css`, `popups` |

Two things make the form easier to use with this card:

- Click any tile, row or button in the preview and the form opens that entity's row under **What it shows**, so you can rename, move or hide it.
- **Now**, **On** and **Off** above the preview show the panel as it looks while the device runs and while it's off.

<img src="screenshots/adaptive-click-to-find.gif" width="560" alt="Clicking the Filter remaining and Airflow tiles in the preview opens each one's row under What it shows">

The [visual editor guide](visual-editor.md) has the rest: Simple and All settings, the preview sizes and how Style works.

To open a panel from a tap on any card, see [The Halcyon pop-up](popup.md).
