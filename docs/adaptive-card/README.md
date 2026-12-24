[Docs](../README.md) › Adaptive card

# The Adaptive card

One card for any device. Pick a heat pump, a TV, a robot vacuum, a lock or something Halcyon has never seen, and the card builds a full panel for it: the state in plain words, the main control, readings as coloured tiles, settings as rows of buttons, and warnings while they hold. Then change any part of what it picked.

<table>
<tr>
<td width="33%" valign="top"><img src="../screenshots/adaptive-ventilation-dark.webp" width="240" alt="The Adaptive card for a ventilation unit with heat recovery: the air flow round the unit, four temperatures and the fan speed"><br>Built by itself from a ventilation unit</td>
<td width="33%" valign="top"><a href="examples/family-car.md"><img src="../screenshots/showcase-car.webp" width="240" alt="An Adaptive card for an electric car: a night photo with the battery and range pinned on it, a charge bar, tiles and round buttons"></a><br>An electric car, with a photo and its own look</td>
<td width="33%" valign="top"><a href="examples/pool.md"><img src="../screenshots/showcase-pool.webp" width="240" alt="An Adaptive card for a pool: a photo of the pool, the target temperature and gauges for pH, chlorine and the water"></a><br>A pool, with its water as gauges</td>
</tr>
</table>

## Add one

1. In edit mode, press **Add card**, type "Adaptive" and pick **Halcyon Adaptive**. The list doesn't guess a device, so it shows what the card does instead.
2. Choose a device in **Device**. The preview fills in.

That's all most devices need.

<img src="../screenshots/adaptive-picker-modern.webp" width="520" alt="The Adaptive card in the Add card list, in the Modern theme, with a short description and examples of devices it suits">

## Basic example

```yaml
type: custom:halcyon-adaptive-card
entity: climate.bedroom_ac      # any entity of the device, and the card takes its device from it
```

Or name the device itself with `device: 4f1c0e8a...`. With `device` and no `entity`, the card picks the main entity in this order: climate, water heater, humidifier, fan, vacuum, media player, cover, lock, valve, light, switch. A device with none of these, such as a weather station or a meter, gets its name, its maker and model, and its readings.

The name at the top is the device's, unless you give one with `name`. A card without a device works too: list the entities under `entities`.

## Change it

| You want to | Go to |
| --- | --- |
| Move, rename or hide something, or find out why it's there | [What it shows](entities.md) |
| Put your own photo or floor plan on it, with live readings | [Your own picture](picture.md) |
| Add buttons, or change what the round top button does | [Buttons and actions](buttons-and-actions.md) |
| Choose the blocks and their order, or build a panel from nothing | [Blocks](blocks.md), or [drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor |
| See what it does for a ventilation unit, a vacuum, a TV, a room's temperature or an energy meter | [Kinds of device it knows](kinds-of-device.md) |
| Look up an option | [All options](options.md) |
| Copy a finished card | [Thirteen examples](examples/README.md) |
| Change its colours and corners | [Style one card](../themes/card-style.md) |

## In the visual editor

You can do all of this in the form. With **All settings** on you'll find these parts (**Simple** shows the device, Style and any part you've already changed):

<img src="../screenshots/editor-adaptive-tactile.webp" width="550" alt="The Adaptive card's editor in the Tactile theme, with What it shows open">

| Part | What you set there | YAML |
| --- | --- | --- |
| First fields | The device (or one entity), and **Kind of device** for a picture it can draw | `device`, `entity`, `profile` |
| What it shows | Each of the device's entities, grouped by where it shows now, with **Show as** to move or hide it, names and icons, entities from other devices, and your own tiles and buttons | `entities`, `auto`, `tiles`, `rows` |
| Picture | Your own image and the readings pinned on it, with sliders to place each one | `picture`, `picture_alt`, `pins` |
| Top button | What the big button does, while off, while on, in any state you list and by the state of another entity, with its icons and name | `head_action`, `head_action_on`, `head_states`, `head_actions`, `head_icon`, `head_name` |
| Blocks | Which blocks show and in what order | `sections` |
| Your own blocks | Buttons, bars, alerts, links, ranked lists, boxes and updates, each a list of rows | `buttons`, `bars`, `alerts`, `links`, `lists`, `groups`, `updates` |
| Linked devices | A weather entity, a remote and a camera that belong with the device, and the card's icon | `weather`, `remote`, `camera`, `icon` |
| Style | Colours for the card and for its parts when on and when off, shape and spacing, text | `look`, `color`, `color_ink` |
| More settings | Row and status titles, the humidity entity, your own styles, pop-ups | `rows_title`, `status_title`, `css`, `popups` |

Two things make the form easier to use with this card:

- Click any tile, row or button in the preview and the form opens that entity's row under **What it shows**, so you can rename, move or hide it.
- **Now**, **On** and **Off** above the preview show the panel as it looks while the device runs and while it's off.

<img src="../screenshots/adaptive-click-to-find.gif" width="560" alt="Clicking the Filter remaining and Airflow tiles in the preview opens each one's row under What it shows">

The [visual editor guide](../dashboards/visual-editor.md) has the rest: Simple and All settings, the preview sizes and how Style works.

To open a panel from a tap on any card, see [The Halcyon pop-up](../popups/README.md).

## The same panel in a pop-up

Tap a device on any Halcyon card and [the pop-up](../popups/README.md) opens its panel. For most devices that's the same panel this card draws, so the options you give one work in the other.

## The old name

The card used to be called the Control card. `halcyon-control-card` still works and means the same card, so you don't need to change anything you already have. Older posts also call its panel a "device panel".

## When something doesn't work

- **The card says "Pick a device".** It needs a `device`, an `entity` or a list of `entities`.
- **Something is missing or in the wrong place.** [Why is it there?](entities.md#why-is-it-there) has every rule.
- **An alert never shows.** One with a single `entity` needs `state`, `above` or `below`.

## Related

- [The visual editor](../dashboards/visual-editor.md)
- [Canvas card](../cards/canvas.md): choose where everything goes yourself, and use parts of this panel as pieces
- [Page card](../cards/page.md): a large card with this panel beside it
