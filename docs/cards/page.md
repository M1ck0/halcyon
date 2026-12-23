[Docs](../README.md) › [Cards](README.md) › Page card

# Page card

A whole page from any card: a header with a title, a status and a button, your card large on the left, and an Adaptive card's panel with more cards on the right.

<img src="../screenshots/card-page.webp" width="640" alt="The Page card with a camera on the left and a panel beside it">

## Basic example

```yaml
type: custom:halcyon-page-card
title: Garden
card: { type: custom:halcyon-camera-card, entity: camera.garden }
side: { entity: switch.garden_lights }  # a device panel, with the Adaptive card's options
```

## Common setups

### A camera page

`side` takes every [Adaptive card option](../adaptive-card/options.md). `status` takes plain words or a template:

```yaml
type: custom:halcyon-page-card
title: Garden
subtitle: Outdoor camera
icon: mdi:cctv
status: "{{ 'Recording' if is_state('switch.camera', 'on') else 'Off' }}"
button: { entity: switch.camera, name: Turn on, name_on: Turn off }
aspect: 16/9
card: { type: custom:halcyon-camera-card, entity: camera.garden, live: true }
side: { entity: switch.camera, sections: [head, tiles, options] }
more:
  - { type: custom:halcyon-sensor-card, entity: sensor.outside_temperature }
```

On a phone the main card keeps the shape set by `aspect`. Without it, a picture takes 62% of the screen's height. A named button moves under the title.

### Cards side by side

`cards` puts whole cards next to each other, and `widths` says how wide each one is against the others. They get the same height. On a narrower screen they go two to a line, and on a phone they stack.

```yaml
type: custom:halcyon-page-card
widths: 2, 1, 1   # the first is as wide as the other two together
cards:
  - { type: custom:halcyon-camera-card, entity: camera.garden }
  - { type: custom:halcyon-climate-card, entity: climate.living_room }
  - { type: custom:halcyon-media-card, entity: media_player.living_room }
grid_options: { columns: full, rows: auto }
```

A `title` puts a header above them. Leave it out and there are only the cards. For a whole page made this way, see [A page with photos](../dashboards/example-layouts.md#a-page-with-photos).

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | The page's title |
| `subtitle` | text | The line above the title |
| `icon` | icon (`mdi:...`) | The icon in the header |
| `entity` | entity | The device the header's status is about |
| `status` | text or a template | Your own words or a template in the header. Empty: what the device is doing now |
| `card` | a card | Any card, shown large on the left |
| `cards` | list of cards | Cards side by side, instead of `card` and `side`. See [Cards side by side](#cards-side-by-side) |
| `widths` | such as `2, 1, 1` | How wide each of `cards` is against the others. Empty: all the same |
| `side` | options | The panel on the right, with the Adaptive card's options |
| `button` | `{ entity, name, name_on, icon, action, data, path, style }` | The button in the header: switches a device, runs an action or opens a page. `style: pill` shows it as a pill |
| `more` | list of cards | More cards under the side panel |
| `aspect` | such as `16/9` | The shape of the main card: width / height |
| `height` | such as `420px` or `60vh` | The main card's height |
| `flat` | true/false | The main card sits on the page without its own background |
| `joined` | true/false | The main card and the side panel as one |
| `long` | true/false | The side panel scrolls with the page instead of inside itself |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **`card`, `cards`, `side` and `more` have no fields in the editor.** They're cards of their own, so they take YAML.

## Related

- [Adaptive card](../adaptive-card/README.md): what goes in `side`
- [Ready-made setups](ready-made-setups.md): Server page and Ad blocking page
