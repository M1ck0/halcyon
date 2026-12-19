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

### A row of pills for a phone

`style: chips` makes one sideways row of pills without a panel:

```yaml
type: custom:halcyon-modes-card
entity: input_select.house_mode
style: chips
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | The heading |
| `entities` | list of entities (scene, script, input_boolean, switch, automation, button, input_button) | Scenes, scripts or switches, a button for each. An item takes `name`, `icon` and `secondary`, its own line under the button |
| `entity` | entity (input_select, select) | A dropdown: one button for each of its options, the current one lit |
| `style` | one of `panel`, `chips` | `chips`: one row of pills without a panel. Empty: buttons in a panel |
| `columns` | number | Buttons per row. Empty: all in one row |
| `subtitles` | text, one line per button | A line under each button: one line per button, in order. An item's `secondary` wins over its line here |
| `options` | words by option | Your own words for a dropdown's options, such as `{ All Record: 24/7 }` |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The names aren't the ones you want.** `options` gives each option of the dropdown your own words, such as `{ All Record: 24/7 }`.

## Related

- [Build the Home layout](../dashboards/home-layout.md#before-you-start): how to make the dropdown helper
- [Phones](../dashboards/phones.md)
