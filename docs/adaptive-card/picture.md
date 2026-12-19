[Docs](../README.md) › [Adaptive card](README.md) › Your own picture

# Your own picture

Put any image on the card, such as a drawing of your ventilation unit, a boiler or a floor plan, and pin live readings onto it.

<table>
<tr>
<td width="50%" valign="top"><a href="examples/solar-roof.md"><img src="../screenshots/showcase-solar.webp" width="240" alt="Solar roof: an aerial photo with readings pinned on it"></a></td>
<td width="50%" valign="top"><a href="examples/family-car.md"><img src="../screenshots/showcase-car.webp" width="240" alt="Family car: a night photo with the battery and the range pinned on it"></a></td>
</tr>
</table>

## Basic example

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

## In the visual editor

1. Open **Picture** and press **Add picture**. It uploads an image from your phone or computer, or picks one from your media.
2. Fill in **Description**, which is what a screen reader says about the picture. Leave it empty if the picture is only decoration.
3. Press **Add a reading**. It puts a new pin in the middle, ready to move.
4. Move it with the **Across** and **Down** sliders. The preview follows. Clear its entity to take a reading off the picture.

In YAML, `picture` takes a `/local/...` path or a web address too.

## How pins behave

- A tap on a pin opens the entity.
- A pin near an edge stays inside the picture, and pins get smaller with the picture on a phone.
- A reading pinned on the picture isn't repeated as a tile, a row or a status chip. An alert still shows.
- Without a name, `show` is `value`. With a name, it's `both`.
- Pins take `attribute`, `unit` and `precision` like tiles, for example a fan's speed from its `percentage`.
- The picture goes after the alert and status lines. With `sections` set, put `picture` where you want it, and leave out `profile` if your picture replaces the built-in one.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `picture` | an upload, a `/local/...` path or a web address | The image |
| `picture_alt` | text | What a screen reader says about it |
| `pins` | list | The readings on it. Each takes the options below |

Each pin:

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity | The reading |
| `x`, `y` | 0 to 100 | How far in from the left and down from the top, in % |
| `name`, `icon` | text, icon | Its label and icon |
| `show` | `value`, `name`, `both` or `icon` | What the pin shows |
| `attribute`, `unit`, `precision` | | How the value reads. See [Readings](../cards/readings.md) |

## Related

- [Twelve examples](examples/README.md), most of them with a photo
- [Kinds of device it knows](kinds-of-device.md): the built-in picture for a ventilation unit
