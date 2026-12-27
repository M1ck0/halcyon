[Docs](../README.md) › [Cards](README.md) › Modes card

# Modes card

Big buttons for scenes and scripts, or one for each option of a dropdown helper with the current one lit.

<img src="../screenshots/card-modes.webp" width="480" alt="The Modes card with a button for each house mode">

## Basic example

```yaml
type: custom:halcyon-modes-card
entity: input_select.house_mode         # one button per option; or entities: [scene..., script...]
```

## Common setups

### House modes with a line under each

```yaml
type: custom:halcyon-modes-card
title: House mode
entity: input_select.house_mode
columns: 2
subtitles: |
  Warm lights on
  TV on, lights dim
  All off, doors locked
```

### Scenes and scripts

```yaml
type: custom:halcyon-modes-card
entities:
  - { entity: scene.movie_night, name: Movie, icon: mdi:movie-open }
  - { entity: script.good_night, name: Good night, icon: mdi:weather-night }
```

Or give each scene or script its own line with `secondary`:

```yaml
type: custom:halcyon-modes-card
entities:
  - { entity: scene.movie_night, name: Movie, secondary: "TV on, lights dim" }
  - { entity: script.good_night, name: Good night, secondary: "All off, doors locked" }
```

### A button only at some times, or in some states

`before` and `after` show a button at some times of the day, and `when` while something is in a state:

<img src="../screenshots/modes-when.webp" width="640" alt="The same card twice: at 8:30 with Open all shutters and Arm the alarm, at 20:00 with Movie and Arm the alarm">

```yaml
type: custom:halcyon-modes-card
entities:
  - { entity: script.open_all_shutters, name: Open all shutters, icon: mdi:window-shutter-open, before: "09:00" }
  - { entity: scene.movie_night, name: Movie, after: "18:00", before: "01:00" }
  - { entity: script.arm_alarm, name: Arm the alarm, when: disarmed, when_entity: alarm_control_panel.home }
```

- **`before: "09:00"`** shows it from midnight to 9:00. **`after` later than `before`** goes past midnight, so Movie shows from 18:00 to 1:00. The times are the ones on the device you look at.
- **`when`** takes a state or a list, such as `[docked, idle]`, of `when_entity`. Without `when_entity` it looks at the button's own entity. A scene has no state to look at, so it needs `when_entity`.
- **With more than one,** a button shows only while all of them hold.
- **With every button hidden,** the whole card is gone until one is due. It shows while you edit the dashboard.
- **For anything else,** such as a reading above a number, a weekday or who is signed in, give the button `visibility:` with Home Assistant's own conditions. See [Show an item only sometimes](shared-options.md#show-an-item-only-sometimes), which also has a Group and an Ungroup button for speakers.

### Icons, and a small icon that shows whether something is on

Each button takes an `icon`, and `icon_on` for while it is on. A script has no "on" of its own, so a button that runs one can watch something else with `indicator`, such as the automation the script turns on and off. A small icon on the button then shows whether that is on:

<img src="../screenshots/modes-indicator.webp" width="480" alt="A row of pills: Night lights with a tick, Vacation with an empty circle, and Movie without a small icon">

```yaml
type: custom:halcyon-modes-card
style: chips
entities:
  - entity: script.toggle_night_lights
    name: Night lights
    icon: mdi:lightbulb-off-outline
    icon_on: mdi:lightbulb-night            # while the automation is on
    indicator: automation.night_lights      # a tick while on, an empty circle while off
  - entity: script.toggle_vacation
    name: Vacation
    indicator: automation.vacation
    indicator_icon: mdi:robot               # your own small icons
    indicator_icon_off: mdi:robot-off-outline
  - { entity: scene.movie_night, name: Movie }
```

- **In the visual editor** they are under **All settings > Icons**, with a part for each button.
- **It works in every style,** and on the options of a dropdown: `options: { Night: { icon: mdi:bed, indicator: automation.night_lights } }`.
- **A tap still does what the button does.** The small icon only shows a state.
- **You may not need the script.** With the automation itself as the button (`entity: automation.night_lights`), a tap turns it on or off and the whole button is lit while it is on.

### A row of pills for a phone

`style: chips` makes one sideways row of pills without a panel:

```yaml
type: custom:halcyon-modes-card
entity: input_select.house_mode
style: chips
```

There is no panel, so the pills are the whole card. [`look`](../themes/card-style.md#all-options) shapes them: `corners` is the radius of each pill in px, and `roundness` scales it, against the theme's. A pill is 38 px tall, so its ends are fully round at 19 px and above, and a value above that changes nothing. Lower values square the pills off:

```yaml
type: custom:halcyon-modes-card
entity: input_select.house_mode
style: chips
look:
  corners: 8        # px; 19 or more is a full pill, 0 is square
  roundness: 100    # scales the corners; 50 halves them
```

### Slim buttons for a phone

`style: compact` keeps the panel and the title and makes the buttons slim, with the icon beside the name:

<img src="../screenshots/modes-compact.webp" width="360" alt="Slim buttons on a phone, two in a row: Clean the living area, Bedroom and Everything">

```yaml
type: custom:halcyon-modes-card
title: Clean
style: compact
entities:
  - { entity: script.clean_living_area, name: Clean the living area, icon: mdi:robot-vacuum, secondary: "Kitchen, dining and living room" }
  - { entity: script.clean_bedroom, name: Bedroom, icon: mdi:bed }
  - { entity: script.clean_everything, name: Everything, icon: mdi:home }
```

- **On a phone** there are at most two buttons in a row, and the card is as tall as its buttons, even with a height set for a computer. `columns: 1` puts each button on its own row.
- **On a wider card** as many fit in a row as there is room for, or as many as `columns` says.
- **A button alone** takes the whole row.
- **The line under a name** stays on one line. A long name takes two lines, in place of that line.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | The heading |
| `entities` | list of entities (scene, script, input_boolean, switch, automation, button, input_button) | Scenes, scripts or switches, a button for each. An item takes `name`, `icon` and `secondary`, its own line under the button, `icon_on`, `indicator`, `indicator_icon` and `indicator_icon_off` for [its icons](#icons-and-a-small-icon-that-shows-whether-something-is-on), and `when`, `when_entity`, `after` and `before`, which [show it only at some times or in some states](#a-button-only-at-some-times-or-in-some-states), and `visibility`, Home Assistant's own [conditions](shared-options.md#show-an-item-only-sometimes). [Drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor to change their order |
| `entity` | entity (input_select, select) | A dropdown: one button for each of its options, the current one lit |
| `style` | one of `panel`, `compact`, `chips` | `compact`: slim buttons in a panel. `chips`: one row of pills without a panel, whose [shape](#a-row-of-pills-for-a-phone) `look.corners` and `look.roundness` set. Empty: buttons in a panel |
| `columns` | number | Buttons per row. Empty: all in one row, or as many as fit with `compact` |
| `subtitles` | text, one line per button | A line under each button: one line per button, in order. An item's `secondary` wins over its line here |
| `options` | words by option | Your own words for a dropdown's options, such as `{ All Record: 24/7 }`. An option can also take `{ name, icon }` and the other [icon settings](#icons-and-a-small-icon-that-shows-whether-something-is-on) |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **A button does nothing, and you don't know why.** A button that Home Assistant refuses shows its reason in the message bar at the bottom, such as "Couldn't run Good night: Service not found". A script, scene or button that ran shows "Ran Good night". A script that starts fine and then fails in the middle is not a refusal: Home Assistant starts it and carries on, so look at its **Traces** (Settings > Automations & scenes > Scripts) or the log.
- **The names aren't the ones you want.** `options` gives each option of the dropdown your own words, such as `{ All Record: 24/7 }`.
- **A button is missing, or the whole card.** Its `when`, `after` or `before` hides it now. Quote the states on and off: `when: "on"`.

## Related

- [Build the Home layout](../dashboards/home-layout.md#before-you-start): how to make the dropdown helper
- [Phones](../dashboards/phones.md)
