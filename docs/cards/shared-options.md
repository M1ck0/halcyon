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
| `fluid` | true/false | The card stands up in a narrow space instead of squeezing what is side by side. See [Fluid cards](#fluid-cards) |
| `more_info` | `home-assistant` | A tap opens Home Assistant's pop-up instead of Halcyon's |
| `popups` | options by entity | What the pop-up of each entity shows. See [Your own pop-ups](../popups/your-own.md) |
| `grid_options` | `columns`, `rows` | The card's size. Home Assistant's own, in the **Layout** tab |
| `visibility` | conditions | When the card shows. Home Assistant's own, in the **Visibility** tab |

An item in a card's lists takes `visibility` too. See [Show an item only sometimes](#show-an-item-only-sometimes).

Most cards also take `name`.

Leave colours out and the card follows the theme, in light and dark and in all eleven themes. A fixed colour can look right in one theme and wrong in the others.

## Fluid cards

Some cards put things side by side, which gets tight in a narrow column. With `fluid: true`, or **Fluid layout** in the card's form, they stand up instead once they are narrow, and lie down again when there is room:

```yaml
type: custom:halcyon-media-card
entity: media_player.speaker
fluid: true
grid_options: { columns: 6, rows: 6 }
```

<img src="../screenshots/fluid-cards-without.webp" width="820" alt="Four cards in a narrow space without fluid: the player's title and buttons are cut off, only one mode fits, the alarm's four buttons are squeezed into one row and the weather's five days touch each other">

<img src="../screenshots/fluid-cards-with.webp" width="820" alt="The same four cards with fluid: the player's picture goes above the title, the modes go under each other with their whole names, the alarm's four buttons become two rows and the weather shows three days">

| Card | What changes | When it is narrower than |
| --- | --- | --- |
| Media | The picture goes above the title, as wide as the card, and the buttons go under it | 260 px |
| Welcome, Welcome glass | The chips go under each other | 260 px |
| Weather, Weather backdrop | Three days instead of five, and the icon under the temperature | 230 px |
| Compact weather | The icon goes under the temperature | 200 px |
| Modes | One button to a row, with its icon beside the name | 285 px |
| Energy | Day and Week go under the title | 230 px |
| Energy tips | The power now goes under the title | 230 px |
| Security | The alarm's buttons take two rows, and each lock's state goes under its name | 230 px |
| Network totals | The speed goes under the title, and the totals stay in the card | 230 px |
| Vacuum | The picture goes above the name | 200 px |
| Light | The slider stands up, and you drag it up and down | Its slider is at least three quarters as tall as it is wide |
| Light | The bulb goes above the name, and it can be 3 columns wide instead of 6 | 160 px |

It is the card's own width that counts, not the screen's. A card that stands up is taller, so give it more rows, or `rows: auto`. Leave `fluid` out and the card is drawn as before.

The Canvas card has it too, for each piece: see [Cards that change with their size](canvas.md#cards-that-change-with-their-size). On every other card, `fluid` does nothing: most already move their parts when they get narrow.

## Lists of entities

Wherever a card takes a list of entities, an item can be a plain ID, or an object with a name and an icon of its own:

```yaml
entities:
  - light.kitchen
  - { entity: switch.coffee, name: Coffee, icon: mdi:coffee }
```

An item can also take `popup:`, with the options for its own pop-up. See [Your own pop-ups](../popups/your-own.md).

## Show an item only sometimes

Any item in a card's lists can take `visibility:`, and shows only while its conditions hold. That covers a device on the Room or Devices card, a button on the Modes card, the Adaptive card's buttons, tiles, rows, bars, links and groups, and the same lists under `popups`. The conditions are Home Assistant's own, the ones a whole card takes in its **Visibility** tab. So you write them the same way, and a condition you copy from a card works on an item too.

This shows **Group** while a speaker plays alone, and **Ungroup** while it is in a group:

```yaml
type: custom:halcyon-modes-card
entities:
  - entity: script.group_speakers
    name: Group
    icon: mdi:speaker-multiple
    visibility:
      - condition: numeric_state
        entity: media_player.kitchen
        attribute: group_members
        below: 2
  - entity: script.ungroup_speakers
    name: Ungroup
    icon: mdi:speaker
    visibility:
      - condition: numeric_state
        entity: media_player.kitchen
        attribute: group_members
        above: 1
```

| Condition | Shows the item while | Example |
| --- | --- | --- |
| `state` | an entity, or one of its attributes, is in one of these states (`state`), or in none of them (`state_not`) | `{ condition: state, entity: alarm_control_panel.home, state: disarmed }` |
| `numeric_state` | a reading, or an attribute, is above or below a number. An attribute that is a list, such as `group_members`, counts its items | `{ condition: numeric_state, entity: sensor.outside, below: 5 }` |
| `time` | it is after or before a time, on some weekdays. `after` later than `before` goes past midnight | `{ condition: time, after: "18:00", weekdays: [sat, sun] }` |
| `screen` | the screen matches a media query | `{ condition: screen, media_query: "(min-width: 768px)" }` |
| `user` | one of these people is signed in (their user IDs) | `{ condition: user, users: [8d3c...] }` |
| `location` | the signed-in person is in one of these zones, or away | `{ condition: location, locations: [home] }` |
| `template` | a template is true | `{ condition: template, value_template: "{{ is_state('sun.sun', 'below_horizon') }}" }` |
| `and`, `or`, `not` | all, any or none of the `conditions` under it hold | `{ condition: or, conditions: [...] }` |

- **With more than one condition,** the item shows only while all of them hold.
- **Without `entity`,** `state` and `numeric_state` look at the item's own entity.
- **The times** are those of your profile's time zone setting, as for a whole card.
- **While you edit the dashboard,** the preview shows every item, so you can still click and drag the hidden ones.
- **The Modes card** steps aside while every one of its buttons is hidden. On the Modes card and the Adaptive card's buttons, the shorter `when`, `when_entity`, `after` and `before` still work, and can go beside `visibility`. See [A button only at some times, or in some states](modes.md#a-button-only-at-some-times-or-in-some-states).
- **A whole block of the Adaptive card** takes conditions too: write it as `{ part: buttons, visibility: [...] }` in `sections`. See [Blocks, in order](../adaptive-card/options.md).

## Card sizes

Each card has a default size, which `grid_options` overrides. A section is 12 columns wide; `columns: full` spans the whole section, and `rows: auto` grows with the content. These are the defaults from the code:

| Card | Default `columns` × `rows` | Smallest |
| --- | --- | --- |
| Welcome, Welcome glass | 12 × 4 | 6 × 3 |
| Weather, Weather backdrop | 12 × 4 | 6 × 2 |
| Room | 6 × auto | 6 wide |
| Shutters | 6 × auto | 6 wide |
| Climate | 6 × 5 | 6 × 4 |
| Media | 12 × 3; with `detail`, full × auto | 6 × 3 |
| Favourites | 12 × auto | 4 wide |
| Modes | 12 × 2 | 6 × 2 |
| Energy | 6 × 6; with `detail`, full × auto | 6 × 4 |
| Energy tips | 12 × auto | 6 wide |
| Sensor | 6 × 2 | 3 × 2 |
| Right now | 12 × auto | 6 wide |
| People | 6 × 3; with `detail`, full × auto | 6 × 3 |
| Security | 6 × auto | 6 × 3 |
| Health | 12 × auto | 6 wide |
| Today | 12 × auto | 6 wide |
| Light | 6 × 3 | 6 × 2 |
| Agenda | 6 × 4 | 6 × 3 |
| To-do | 6 × auto | 6 × 2 |
| Vacuum | 6 × 3 | 6 × 2 |
| Devices | full × auto | 6 wide |
| Camera | 12 × 4 | 2 rows |
| Remote | 6 × 7 | 6 × 5 |
| Adaptive | 12 × auto | 6 wide |
| Network | 6 × 4; with `detail`, full × auto | 6 × 3 |
| Page | full × auto | |
| Canvas | 12 × auto | 3 wide |
| Diagram | 12 × auto | 6 wide |

To make two sections side by side end level, give the cards in each the same total of rows, as [Build the Home layout](../dashboards/home-layout.md#rebuild-the-layout-by-hand) does. A card with a `detail: true` page belongs in a view of its own with `type: panel`, or in a section on its own at full width.

## Related

- [Readings](readings.md): units, decimals and words for values
- [Style one card](../themes/card-style.md)
- [Cards](README.md)
