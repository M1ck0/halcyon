[Docs](../README.md) › [Cards](README.md) › Options every card shares

# Options every card shares

Every Halcyon card takes the options on this page, next to its own. All of them are in the card's form too, under **Style** and **More settings**.

## Basic example

```yaml
type: custom:halcyon-climate-card
entity: climate.living_room
color: "#ff8a65"                        # this card's accent
look: { corners: 16 }                   # this card's own look
grid_options: { columns: 12, rows: 6 }  # its size
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `color` | any CSS colour | This card's accent: tiles that are on, buttons, bars. Empty: the theme's accent |
| `color_ink` | any CSS colour | The text on that accent. Empty: dark or light, whichever reads better |
| `look` | options of its own | This card's own colours, corners, spacing and text. See [Style one card](../themes/card-style.md) |
| `css` | CSS | Your own styles inside this card, no card-mod needed |
| `more_info` | `home-assistant` | A tap opens Home Assistant's pop-up instead of Halcyon's |
| `popups` | options by entity | What the pop-up of each entity shows. See [Your own pop-ups](../popups/your-own.md) |
| `grid_options` | `columns`, `rows` | The card's size. Home Assistant's own, in the **Layout** tab |
| `visibility` | conditions | When the card shows. Home Assistant's own, in the **Visibility** tab |

Most cards also take `name`.

Leave colours out and the card follows the theme, in light and dark and in all ten themes. A fixed colour can look right in one theme and wrong in the others.

## Lists of entities

Wherever a card takes a list of entities, an item can be a plain ID, or an object with a name and an icon of its own:

```yaml
entities:
  - light.kitchen
  - { entity: switch.coffee, name: Coffee, icon: mdi:coffee }
```

An item can also take `popup:`, with the options for its own pop-up. See [Your own pop-ups](../popups/your-own.md).

## Card sizes

Each card has a default size, which `grid_options` overrides. A section is 12 columns wide; `columns: full` spans the whole section, and `rows: auto` grows with the content. These are the defaults from the code:

| Card | Default `columns` × `rows` | Smallest |
| --- | --- | --- |
| Welcome | 12 × 4 | 6 × 3 |
| Weather | 12 × 4 | 6 × 2 |
| Room | 6 × auto | 6 wide |
| Climate | 6 × 5 | 6 × 4 |
| Media | 12 × 3; with `detail`, full × auto | 6 × 3 |
| Favourites | 12 × auto | 4 wide |
| Modes | 12 × 2 | 6 × 2 |
| Energy | 6 × 6; with `detail`, full × auto | 6 × 4 |
| Sensor | 6 × 2 | 3 × 2 |
| People | 6 × 3; with `detail`, full × auto | 6 × 3 |
| Security | 6 × auto | 6 × 3 |
| Light | 6 × 3 | 6 × 2 |
| Agenda | 6 × 4 | 6 × 3 |
| Vacuum | 6 × 3 | 6 × 2 |
| Devices | full × auto | 6 wide |
| Camera | 12 × 4 | 2 rows |
| Remote | 6 × 7 | 6 × 5 |
| Adaptive | 12 × auto | 6 wide |
| Network | 6 × 4; with `detail`, full × auto | 6 × 3 |
| Page | full × auto | |

To make two sections side by side end level, give the cards in each the same total of rows, as [Build the Home layout](../dashboards/home-layout.md#rebuild-the-layout-by-hand) does. A card with a `detail: true` page belongs in a view of its own with `type: panel`, or in a section on its own at full width.

## Related

- [Readings](readings.md): units, decimals and words for values
- [Style one card](../themes/card-style.md)
- [Cards](README.md)
