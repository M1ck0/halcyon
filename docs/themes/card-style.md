[Docs](../README.md) › [Themes](README.md) › Style one card

# Style one card

Change how one card looks without touching the theme or any other card. Use the **Style** part of the card's form, or `look` in YAML. You don't need card-mod.

## Basic example

```yaml
type: custom:halcyon-climate-card
entity: climate.living_room
color: "#ff8a65"
look:
  background: "#20304a"
  text: "#f2f4f8"
  corners: 16
```

Only set what you want to change. Anything you leave out keeps following the theme, in light and dark and in all eleven themes.

## In the visual editor

<img src="../screenshots/editor-style-mission.webp" width="550" alt="The Devices card's Style part in the Mission theme, with the preview set to Off">

- **Start from** sets a few fields at once: Compact, Airy, Flat, Outlined, Soft and round, or Bold. It's a starting point, so change anything after.
- **Colours**: the accent, the text on the accent, the card background, the tiles and fields inside it and the text on them, text, secondary text and the border, and **Gradients**: a soft shine on the buttons and tiles in colour, on or off for this card, or as picked in the theme menu. On a card with things that turn on and off, these come in three groups instead:
  - the card's own colours: background, text, secondary text and border;
  - **When on**: the background and the text of a tile or button that is on, and **Gradients**, since the shine only shows on tiles that are on;
  - **When off**: the same for one that is off.
- **Gradient**: two colours behind the card that run into each other, and the way they go.
- **Shape and spacing**: the card's corners, the corners inside it, padding, spacing between tiles, border width and shadow.
- **Text**: font, weight and the size of the whole card.

Every colour field has a swatch that opens your system's colour picker, a box for the hex code (type it or paste it), and a row of quick colours. The quick colours start with the theme's own, so a card can match the rest of the dashboard in one click. **Use theme** puts the theme's colour back.

The fields start at what the card shows now, so you always edit from the current look. Only what you change is saved. Anything you leave alone keeps following the theme, in light and dark mode.

A card only lists what it can show. A colour that would change nothing on that card isn't offered:

- **Weather** and **Welcome** draw white text on the sky, with no accent, so they have no Accent, Text on the accent or Text. The whole forecast (the weather pop-up) does take Text. The Welcome card's phone header does use all three.
- **Camera**: the picture fills the card, so only Card background and Border are left.
- **Media**: the player sits on its artwork in white, so it has no Text, Secondary text or Text on tiles. The media page (`detail: true`) has them, but no Text on the accent.
- **People** has no tiles and no text on the accent. Its whole page (`detail: true`) has tiles.
- **Page**: its boxes are the cards inside it, which keep their own Style, so it has no tile colours.
- **Sensor** and **Agenda** have no text on the accent.

A colour you already set stays in the list, so you can take it off again.

<img src="../screenshots/editor-style.webp" width="600" alt="The Style part with When on open, its Each kind and Each device groups, and When off below">

## Colours for each kind and each device

On the Room and Devices cards, **When on** and **When off** each have two more groups:

- **Each kind**: a colour for heating and cooling, fans and air, vacuums and mowers, TV and media, and locks and doors. Under **When on** these start at Halcyon's own colours for each kind. They show while **A colour for each kind** is on (it is, unless you turn it off in **More settings**). Under **When off** they start at the theme's tile colour.
- **Each device** (Room and Devices cards): a colour for one device's tile, such as a camera or a Pi-hole switch. It wins over its kind.

So a tile can have one colour while on and another while off. A tile with a status line ("Recording 24/7") uses the **When on** colours while it shows one. The text on each tile is picked to stay readable, dark on a light colour and white on a dark one.

<img src="../screenshots/editor-off-colours.webp" width="600" alt="When off with Each device open: the TV dark and the bed light pale yellow in the Off preview">

Lights can also take the colour the lamp gives: see [Lights in their own colour](../cards/room.md#lights-in-their-own-colour).

A field that shows **Theme** has no colour of its own and follows the card. Pick a colour and it shows **Use theme**; press that to take the colour off again.

Each group (Colours, Shape and spacing, Text) has a switch at the end that takes just that group back to the theme. **Back to the theme's look** clears the whole Style part.

In YAML, a kind's colours are in `look`, and a device's on the device:

```yaml
look:
  kind_climate: "#d35400"     # heating and cooling while on; also kind_fan, kind_vacuum, kind_media, kind_lock
  kind_climate_off: "#5a1d1d" # the same kinds while off: kind_fan_off, kind_vacuum_off and so on
entities:
  - entity: switch.camera
    color: "#f97316"          # this tile while on
    busy_color: "#f97316"     # while its status line says something (Devices card; the form sets both)
    off_color: "#1e3a8a"      # this tile while off
    # color_ink and off_color_ink set the text on them; left out, it is picked to stay readable
```

## All options

`color` and `color_ink` sit on the card itself. Everything else goes under `look`:

| Option | Takes | What it does |
| --- | --- | --- |
| `background` | any CSS colour | The card |
| `gradient` | `colors`, `direction`, `strength`, or just a list of colours | Two or three colours behind the card, in place of one. The same as on the [Canvas card](../cards/canvas.md#a-gradient-behind-the-card). Not on a camera |
| `tiles`, `tiles_ink` | any CSS colour | The boxes inside the card, and the text on them |
| `text`, `secondary` | any CSS colour | Text, and the quieter text |
| `border`, `border_width` | colour, px | The card's border |
| `corners` | px | The card's corners |
| `roundness` | % | The corners inside the card, against the theme's |
| `padding`, `spacing` | % | The space inside the card and between its tiles, against the theme's |
| `shadow` | `theme`, `none`, `soft` or `lifted` | The card's shadow |
| `font` | `theme`, `system`, `rounded`, `geometric`, `mono` or `dot` | The card's font |
| `weight` | -200 to 200 | Lighter or bolder text |
| `scale` | % | The size of the whole card |
| `gradients` | `theme`, `"on"` or `"off"` | The soft shine on buttons and tiles in colour. Quote it |
| `kind_climate`, `kind_fan`, `kind_vacuum`, `kind_media`, `kind_lock` | any CSS colour | Room and Devices cards: a colour for each kind while on |
| `kind_climate_off` and the same for the others | any CSS colour | And while off |

The same in YAML, to copy. Keep the lines you need:

```yaml
color: "#ff8a65"              # this card's accent: tiles that are on, buttons, bars
color_ink: "#1a1a1a"          # text on that accent (left out: dark or light, whichever reads better)
more_info: home-assistant     # open Home Assistant's pop-up instead of Halcyon's
look:                         # this card's own look; every key is optional
  background: "#20304a"       # card background
  gradient: { colors: [accent, card, blue], direction: down, strength: 25 } # instead of background
  tiles: "#2a3b57"            # the tiles, fields and boxes inside it (on a card with on and off: tiles that are off)
  tiles_ink: "#f2f4f8"        # text and icons on those tiles
  text: "#f2f4f8"
  secondary: "#a9b3c4"        # labels, hints and states
  border: "#3a4a66"
  border_width: 1             # px
  corners: 16                 # the card's corners, px
  roundness: 60               # the corners inside it (tiles, buttons, fields), % of the theme's
  padding: 120                # space inside the card, % of the theme's
  spacing: 80                 # space between tiles and rows, % of the theme's
  shadow: soft                # theme, none, soft or lifted
  font: geometric             # theme, system, rounded, geometric, mono or dot
  weight: 100                 # -200 to 200: lighter or bolder than the theme
  scale: 110                  # the whole card, %
  gradients: "on"             # a soft shine on tiles and buttons in colour: theme, "on" or "off" (quote them)
css: |                        # your own styles for this card, no card-mod needed
  .tog { border-radius: 8px; }
```

## Your own CSS

For anything else, `css` adds your own styles inside this card only:

```yaml
type: custom:halcyon-devices-card
css: |
  .tog { border-radius: 8px; }
```

## When something doesn't work

- **A colour isn't offered in the form.** It would change nothing on that card. The list above says which cards leave what out.
- **`style:` does nothing.** The option is `look:`. On the Devices and Modes cards, `style` is the kind of tiles.
- **It looks right in one theme only.** A fixed colour doesn't follow the theme. Take it off with **Use theme**, or check it in the themes you use.

## Related

- [Options every card shares](../cards/shared-options.md)
- [Make your own theme](your-own-theme.md): the same for every card at once
