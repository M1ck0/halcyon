[Docs](../README.md) › [Cards](README.md) › Canvas card

# Canvas card

Build your own card with no code. Drag names, readings, buttons, sliders, graphs and pictures where you want them, pull a corner to make one bigger, and choose how each one looks and what a tap does.

<img src="../screenshots/card-canvas.webp" width="820" alt="Two Canvas cards. Living room: a name, the time, big temperature and humidity readings, two lamp buttons, a brightness slider and a graph. Garden: a camera picture behind a name, the outside temperature, three buttons that are on and a gate lock">

Both cards above are on this page to copy: [the living room](#a-room) and [the garden](#a-picture-behind-everything).

## Basic example

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Living room }
  - { type: reading, entity: sensor.living_room_temperature }
  - { type: button, entity: light.chandelier }
  - { type: slider, entity: light.chandelier }
```

You rarely write this by hand. The [editor](#open-the-editor) does it for you, and a piece without a place (`at`) goes in the first free spot.

## Open the editor

1. Edit your dashboard, select **Add card** and type "Canvas". Pick **Halcyon Canvas**.
2. Select **Arrange the card**. The editor fills the screen. You can also tap a piece in the preview.
3. Arrange your card, select **Done**, then **Save**.

<img src="../screenshots/canvas-editor.webp" width="820" alt="The Canvas editor: pieces to add and a list of what is on the card on the left, the card in the middle with a lamp button picked, and the button's settings in four tabs on the right">

- **On the left** are the pieces you can add, and a list of everything on the card. Select a name in the list to pick that piece.
- **In the middle** is your card with live values. It looks as it will on your dashboard.
- **On the right** are the settings of the piece you picked, in tabs: **Content**, **Look**, **Tap** and **Visibility**. With nothing picked, they are the whole card's: **Look**, **Picture** and **Size**.
- **At the top** you switch between **Big screens** and **Phones**, and undo or redo.

An empty card offers a quick start with a light, a thermostat, a camera or any device. **Whole device** on the left adds a device's name, reading and controls in one go.

Nothing on your dashboard changes until you save. If you close the editor with changes you haven't kept, it asks first.

## Move and resize

<img src="../screenshots/canvas-drag.gif" width="820" alt="Dragging a graph up the card so the buttons make room, then making a button narrower by its corner and giving it another colour">

- **Add** a piece with a tap, or drag it from the left to where you want it.
- **Move** it by dragging. The others make room, and lines show when edges meet.
- **Resize** it with the round corners.
- **The small bar** above a picked piece copies, locks or removes it. A locked piece stays where it is. When two pieces overlap, the bar also puts one to the front or the back.
- **Undo** anything with the arrow at the top. Removing a piece also offers **Undo** right away.

| Key | What it does |
| --- | --- |
| Arrows | Moves the picked piece |
| Shift + arrows | Makes it bigger or smaller |
| Delete | Removes it |
| Ctrl + D | Makes a copy |
| Ctrl + Z, Ctrl + Shift + Z | Undo and redo |
| Esc | Lets go of the piece, then closes the editor |
| ? | Shows these keys |

On a Mac, use ⌘ for Ctrl.

## The pieces

| Piece | `type` | What it shows |
| --- | --- | --- |
| **Name** | `name` | A title, or a device's name |
| **Reading** | `reading` | A number or a state, such as a temperature |
| **Button** | `button` | A device you can switch, or anything else a tap can do |
| **Slider** | `slider` | Brightness, volume, a fan's speed, how far a blind is open, a target temperature or humidity, or a number helper |
| **Icon** | `icon` | Just an icon, in the device's colour |
| **Graph** | `graph` | A reading over the last hours or days |
| **Text** | `text` | Your own words. [Templates](https://www.home-assistant.io/docs/configuration/templating/) work too |
| **Picture** | `picture` | A camera, a person, what a player plays, or your own picture |
| **Clock** | `clock` | The time, the date or both |
| **Ring** | `ring` | Progress toward a goal: a number, or a timer since something started. See [Rings and stages](#rings-and-stages) |
| **Stages** | `stages` | Words that change as a number or a timer moves on, with a bar of all the stages. See [Rings and stages](#rings-and-stages) |
| **Days** | `days` | A bar a day of how long something was on, with a goal line, streak, average and longest. See [Beside a ring, and the days before](#beside-a-ring-and-the-days-before) |
| **Device panel** | `part` | One ready-made block of a device's panel, such as a thermostat's dial or a player's controls |

In YAML there is one more, `card`, which holds a whole card of any kind. See [Another card as a piece](#another-card-as-a-piece).

## A room

This is the living room card from the top of the page. `phone` gives each piece its place on a phone.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Living room, at: [0, 0, 8, 1], phone: [0, 0, 7, 1] }
  - { type: clock, show: time, align: right, size: m, at: [8, 0, 4, 1], phone: [7, 0, 5, 1] }
  - { type: reading, entity: sensor.living_room_temperature, name: Temperature, size: xl, at: [0, 1, 6, 2], phone: [0, 1, 6, 2] }
  - { type: reading, entity: sensor.living_room_humidity, name: Humidity, size: xl, at: [6, 1, 6, 2], phone: [6, 1, 6, 2] }
  - { type: button, entity: light.chandelier, size: m, at: [0, 3, 6, 2], phone: [0, 3, 6, 2] }
  - { type: button, entity: light.floor_lamp, size: m, at: [6, 3, 6, 2], phone: [6, 3, 6, 2] }
  - { type: slider, entity: light.chandelier, name: Brightness, at: [0, 5, 12, 1], phone: [0, 5, 12, 1] }
  - { type: graph, entity: sensor.living_room_temperature, name: Last 24 hours, at: [0, 6, 12, 3], phone: [0, 6, 12, 3] }
```

## Rings and stages

A **Ring** fills toward a goal. A **Stages** piece shows what the stage you are in says, under a bar of all the stages that fills as you go. Tap a stage on the bar to read it, and **Back to now** to return. Both count one of two things:

- **A number**, such as a battery, a tank or a counter. Pick it as the piece's device. The ring is full at the goal, or at the device's highest value with no goal.
- **The time since something started.** Pick the start under **Started at**: a date and time helper, a timestamp sensor, or anything that turns on, such as a switch, which counts from when it last changed. Under **Only while this is on** you can pick a switch that says whether it is running. The goal is in hours.

A ring that counts time shows hours and minutes, with seconds, and how long is left. Choose **Down to the goal** to count down instead. Once it reaches the goal it turns green (**Colour once it reaches the goal** in the **Look** tab) and says how far past the goal it is. **Marks on the ring** are small dots at the hours or values you give, filled once they are passed.

### A fasting timer

A fast that starts when a switch turns on, with a goal you set with a number helper, and what happens in the body as it goes. A start button and the goal's slider go next to it.

<img src="../screenshots/canvas-ring-stages.webp" width="820" alt="A Canvas card with a ring counting a fast, 13:36 with 2 h 24 min to go and two marks on it, next to the stage it is in, Fat burning starts, over a bar of four stages, with a Fast button and a Goal slider">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: ring
    name: Fasting
    since: input_datetime.fast_started   # when it started
    running: input_boolean.fasting       # counts only while this is on
    goal: input_number.fasting_goal      # hours, a number or a helper
    marks: [{ at: 12, icon: mdi:fire }, { at: 4, icon: mdi:battery-arrow-down }]
    at: [0, 0, 5, 6]
  - type: stages
    since: input_datetime.fast_started
    running: input_boolean.fasting
    note: Typical times, not medical advice.
    at: [5, 0, 7, 5]
    stages:
      - { from: 0, name: Digesting your last meal, icon: mdi:silverware-fork-knife, text: Your body runs on the food you just ate. }
      - { from: 4, name: Using stored sugar, icon: mdi:battery-arrow-down, text: Insulin falls and the liver releases stored sugar. }
      - { from: 12, name: Fat burning starts, icon: mdi:fire, text: Your body turns more to fat for energy., url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5783752/" }
      - { from: 16, name: Ketosis, icon: mdi:lightning-bolt, text: Ketones become a bigger share of your energy. }
  - { type: button, entity: input_boolean.fasting, name: Fast, at: [5, 5, 7, 1] }
  - { type: slider, entity: input_number.fasting_goal, name: Goal, at: [0, 6, 12, 1] }
```

### A battery

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: ring, entity: sensor.phone_battery, name: Phone, at: [0, 0, 4, 4] }
  - type: stages
    entity: sensor.phone_battery
    at: [4, 0, 8, 4]
    stages:
      - { from: 0, name: Empty, icon: mdi:battery-alert, text: Charge it now. }
      - { from: 20, name: Low, icon: mdi:battery-20, text: Charge it soon. }
      - { from: 50, name: Fine, icon: mdi:battery-60, text: Enough for the day. }
```

### Beside a ring, and the days before

A Stages piece with `view: now` shows only the stage you are in and when the next one starts, such as "Next, from about 4 h: using stored sugar." A reading with `format: time` says a moment the way you would, such as "9:00 PM" or "Tomorrow 1:00 PM", from a date and time helper or from a template in `value`. A button with `confirm: twice` asks "Tap again to be sure" on the first tap and only acts on the second.

A **Days** piece draws a bar for each of the last 7 days (or `days: 14` or `30`) of how long something was on, from its history: the longest stretch that ended that day, so a fast over midnight counts for the day it ended, or with `per_day: total` all the time it was on that day. With a `goal` in hours, it draws a line at the goal, fills the bars that reach it and counts a streak; under the bars are the average and the longest. Today's bar is striped while it is still on.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: ring
    name: Fasting
    name_done: Goal reached
    since: input_datetime.fast_started
    running: input_boolean.fasting
    goal: input_number.fasting_goal
    at: [0, 0, 6, 8]
  - type: stages
    view: now
    since: input_datetime.fast_started
    running: input_boolean.fasting
    at: [6, 2, 6, 2]
    stages:
      - { from: 0, name: Digesting }
      - { from: 4, name: Using stored sugar }
      - { from: 12, name: Fat burning starts }
  - { type: reading, entity: input_datetime.fast_started, name: Started, format: time, label_on_top: true, background: tile, size: s, at: [6, 4, 3, 2] }
  - type: reading
    name: Goal at
    format: time
    value: "{{ as_timestamp(states('input_datetime.fast_started')) + states('input_number.fasting_goal') | float(16) * 3600 }}"
    label_on_top: true
    background: tile
    size: s
    at: [9, 4, 3, 2]
  - { type: button, entity: input_boolean.fasting, name: End fast, icon: mdi:stop, state: false, confirm: twice, at: [6, 6, 6, 1] }
  - { type: days, entity: input_boolean.fasting, goal: input_number.fasting_goal, at: [0, 8, 12, 4] }
```

## Pictures

### A picture behind everything

With nothing picked, open the **Picture** tab and select **Put a picture behind everything**. Choose a camera, upload a picture or paste its address. A picture already on the card has a switch for it too: **Use it as the card's background**.

The background takes no room, so your pieces can go anywhere on it. Text turns white and boxes turn to dark glass, so both stay readable.

<img src="../screenshots/canvas-picture.webp" width="820" alt="The editor in dark mode with a garden camera behind the whole card, and the Picture tab with the fit, the focus point, zoom, darken and blur">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: picture, entity: camera.back_gate, card_background: true, dim: 20 }
  - { type: name, text: Garden, size: xl, at: [0, 0, 8, 1] }
  - { type: reading, entity: sensor.outside_temperature, name: Outside, size: xl, at: [0, 1, 5, 2] }
  - { type: button, entity: light.garden_path, at: [0, 5, 6, 2] }
  - { type: button, entity: light.tree_uplights, at: [6, 5, 6, 2] }
  - { type: button, entity: switch.fountain, at: [0, 7, 6, 2] }
  - { type: button, entity: lock.gate_lock, at: [6, 7, 6, 2], tap_action: { action: more-info } }
```

A background picture can also fade into the card, be fainter, or take a colour that mixes with it (**Tint it with a colour**).

### Pieces on a picture

Drop any piece on a picture and it stays there. Move or resize the picture and its pieces go with it, also on a phone. Drag a piece off the picture to free it.

### Blend with the page

By default the card is solid. **Blend with the page behind**, in the whole card's **Look** tab, changes that: **See-through**, **Frosted glass**, or **No card at all**, where only the pieces show.

```yaml
type: custom:halcyon-canvas-card
glass: light          # or strong
see_through: 40       # how much of the page shows through, in percent
outline: false        # no outline and no shadow
pieces:
  - { type: clock, size: xl, align: center, at: [0, 0, 12, 3] }
```

## What a tap does

By default a button switches its device, and a reading, icon, graph, name or picture opens more about it. Choose something else in the **Tap** tab:

| Choice | `tap_action` |
| --- | --- |
| Do nothing | `{ action: none }` |
| Switch it on or off | `{ action: toggle }` |
| Show more about it | `{ action: more-info }` |
| Open a pop-up you design | `{ action: popup }`, with the pop-up under `popup` |
| Open another page | `{ action: navigate, navigation_path: /dashboard-home/lights }` |
| Open a website | `{ action: url, url_path: "https://example.com" }` |
| Do something else… | `{ action: perform-action, perform_action: scene.turn_on, target: { entity_id: scene.dinner } }` |

**Do something else…** lists every action your Home Assistant has, with a search field. The ones for the piece's own kind of device come first.

### A pop-up you design

Choose **Open a pop-up you design**, then **Design the pop-up**. You arrange it in the same editor, with the same pieces. It starts with what fits the piece's device. The back button at the top returns you to the card.

<img src="../screenshots/canvas-popup.webp" width="560" alt="A pop-up called Living room lights, with three brightness sliders, two lamp buttons and a Movie night button">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: button
    entity: light.chandelier
    name: Living room lights
    tap_action: { action: popup }
    popup:
      title: Living room lights
      pieces:
        - { type: slider, entity: light.chandelier, at: [0, 0, 12, 1] }
        - { type: slider, entity: light.shelf_strip, at: [0, 1, 12, 1] }
        - { type: slider, entity: light.fireplace_glow, at: [0, 2, 12, 1] }
        - { type: button, entity: light.wall_lights, at: [0, 3, 6, 2] }
        - { type: button, entity: light.floor_lamp, at: [6, 3, 6, 2] }
        - { type: button, entity: scene.movie_night, look: outline, state: false, at: [0, 5, 12, 1] }
```

A piece in a pop-up can open a pop-up of its own.

## Show a piece only sometimes

The **Visibility** tab shows a piece always, only while a device is on or off, only while a reading is above or below a number, or only on phones or bigger screens. While a piece is hidden, the editor draws it faint so you can still change it.

In YAML, a piece takes the same `visibility` conditions as [any other item](shared-options.md#show-an-item-only-sometimes), such as a time, a person or a template. The editor keeps a rule it has no words for.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Garage, at: [0, 0, 12, 1] }
  - type: text
    text: The door is open
    color: red
    bold: true
    at: [0, 1, 12, 1]
    visibility:
      - { condition: state, entity: cover.garage_door, state: open }
```

## On a phone

On a narrow card, the pieces stack by themselves in reading order: small ones two to a row, the rest at full width. Pieces on a picture stay on it.

To arrange it yourself, select **Phones** at the top of the editor and move a piece. From then on the phone has its own layout, and the big screen keeps the other. **Let pieces stack by themselves** goes back.

<img src="../screenshots/canvas-phone.webp" width="620" alt="On a phone: the finished living room card, the editor with a lamp button picked, and the button's settings in a sheet at the bottom">

You can edit on the phone too. Tap a piece to pick it, and tap it again (or select **Edit**) for its settings. **Add** has the pieces, and **Whole card** the card's own settings.

## Another card as a piece

In YAML, a piece of the type `card` holds any card, from Halcyon or Home Assistant. You can then move and resize it in the editor like the rest.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Today, at: [0, 0, 12, 1] }
  - { type: card, at: [0, 1, 12, 5], card: { type: "custom:halcyon-weather-card", entity: weather.home } }
```

## All options

| Option | Values | What it does |
| --- | --- | --- |
| `pieces` | list of pieces | What is on the card. See [Options for every piece](#options-for-every-piece) |
| `columns` | 4 to 24 | How many columns the card is divided into. Empty: 12 |
| `rows` | `compact`, `normal`, `roomy` | How tall a row is: 32, 40 or 52 pixels. Empty: normal |
| `row_height` | 20 to 120 | Your own row height in pixels, when `rows` isn't set |
| `min_rows` | number, up to 60 | The card is at least this many rows tall. Empty: as tall as its pieces |
| `background` | a colour, or `none` | The card's colour. `none`: no card, only the pieces |
| `see_through` | 0 to 95 | How much of the page shows through the card, in percent |
| `glass` | `light`, `strong` | Frosts what shows through |
| `outline` | true/false | `false` takes the outline and the shadow away |
| `accent` | a colour | The colour of buttons that are on, and of sliders |

A colour is `accent`, `blue`, `cyan`, `teal`, `green`, `yellow`, `orange`, `red` or `purple`, which follow the theme, or any CSS colour such as `"#ff8800"`.

It also takes the [options every card shares](shared-options.md). A pop-up under `popup` takes the options above, plus `title`, `icon` and `width: wide`.

### Options for every piece

| Option | Values | What it does |
| --- | --- | --- |
| `type` | see [The pieces](#the-pieces) | What the piece is |
| `at` | `[column, row, width, height]` | Where it goes, counted in columns and rows from 0. Empty: the first free spot |
| `phone` | `[column, row, width, height]` | Where it goes on a narrow card. Empty: it stacks by itself |
| `entity` | entity | The device or reading it shows |
| `name` | text | Your own name. Empty: the device's |
| `tap_action` | action | What a tap does. See [What a tap does](#what-a-tap-does) |
| `popup` | options and `pieces` | The pop-up for `tap_action: { action: popup }` |
| `visibility` | conditions | When it shows. See [Show a piece only sometimes](#show-a-piece-only-sometimes) |
| `locked` | true/false | The editor won't move it |
| `confirm` | `twice` | The first tap only asks; a second within 4 seconds does it. `confirm_text` changes what it asks. For a pop-up question instead, see `confirmation` in [What a tap does](#what-a-tap-does) |
| `size` | `s`, `m`, `l`, `xl` | Size of the text and icon. Empty: l |
| `align` | `left`, `center`, `right` | Where the text goes in its space |
| `color` | a colour | The text's colour, or the colour of a button and a slider when on, and of a ring's or stages' progress |
| `background` | `tile`, or a colour | A soft box, or a colour behind it |
| `background_strength` | 5 to 100 | How strong that colour is. Empty: 22 |
| `corners` | 0 to 200 | Round corners, in pixels |
| `padding` | 0 to 60 | Space inside, in pixels |
| `opacity` | 5 to 100 | 100 is solid |
| `border`, `border_color` | `thin`, `medium`, `thick`; a colour | A border |
| `shadow` | `soft`, `strong` | A shadow |
| `font` | `rounded`, `serif`, `mono`, `narrow`, `hand` | Another font. Empty: the theme's |
| `bold`, `italic`, `caps` | true/false | Heavier (`bold: false` is lighter), slanted, or all capitals |
| `rotate` | -180 to 180 | Turns it, in degrees |

### Options for one kind of piece

| Piece | Option | What it does |
| --- | --- | --- |
| Name, text | `text` | What it says. A text piece can hold a template |
| Reading | `attribute` | Shows an attribute instead of the state |
| Reading | `precision` | Decimals |
| Reading | `unit` | `false` hides the unit; a text replaces it |
| Reading | `label`, `label_on_top` | `label: false` hides the name; `label_on_top: true` puts it above |
| Reading | `with_icon` | An icon in front |
| Reading | `value` | A template to show instead of the device's state |
| Reading | `format` | `time` says a date and time as "9:00 PM", "Tomorrow 1:00 PM" or the weekday |
| Reading | `label_icon` | A small icon after the name, such as `mdi:pencil-outline` to say a tap edits it |
| Button, icon, reading | `icon` | Your own icon, such as `mdi:lamp` |
| Button | `look` | `filled`, `outline`, `plain` or `round` |
| Button | `layout` | `stack` puts the icon above the name |
| Button | `state`, `show_icon` | `false` hides the state, or the icon |
| Icon | `circle` | Puts it in a circle |
| Slider | `direction` | `up` makes it stand |
| Slider | `thin`, `values` | A thinner bar; `values: false` hides the name and value |
| Graph | `hours` | How far back it goes. Empty: 24 |
| Graph | `fill`, `label` | `false` takes away the fill, or the name and value on top |
| Graph | `line` | `s`, `m` or `l`: how thick the line is |
| Clock | `show` | `time` or `date`. Empty: both |
| Clock | `hours24` | `true` for 24 hours, `false` for 12. Empty: as your system |
| Ring, stages | `since` | Counts the hours since this entity's time: a date and time helper, a timestamp sensor, or when anything else last changed. Instead of `entity` |
| Ring, stages | `running` | With `since`: counts only while this entity is on |
| Ring | `goal` | Where the ring is full: a number, or a number entity such as `input_number.goal`. Hours with `since`. Empty: the device's highest, or 16 hours |
| Ring | `min` | With a number: where the ring starts. Empty: the device's lowest, or 0 |
| Ring | `count` | With `since`: `down` counts down to the goal |
| Ring | `seconds` | `false` hides the seconds |
| Ring | `text` | The line under the number, in place of how long is left. A template works |
| Ring | `marks` | Dots on the ring, such as `[12, 16]`, or `{ at: 12, icon: mdi:fire, name: Fat burning }` |
| Ring | `color_done` | Its colour once it reaches the goal. Empty: green |
| Ring | `name_done`, `name_idle` | The name once it reaches the goal, and while it isn't running. A template works |
| Ring | `idle_text` | The line under the number while it isn't running |
| Ring | `gradient` | `false` draws the line in one colour instead of two |
| Ring | `precision` | With a number: decimals |
| Stages | `stages` | The list. Each has `from` (where it starts, in hours with `since`), and any of `name`, `icon`, `text`, `url` (a source, `https://` only) and `source` (the link's name) |
| Stages | `note` | A line under the bar, such as where the facts come from |
| Stages | `view` | `now` shows only the stage it is in and when the next one starts |
| Days | `entity` | What was on: a switch, a helper, a binary sensor |
| Days | `days` | How many days, 3 to 31. Empty: 7 |
| Days | `per_day` | `total` adds up all the time on in a day. Empty: the longest stretch that ended that day |
| Days | `goal` | Hours: a number or a number entity. Draws a line, fills the bars that reach it and counts a streak |
| Days | `stats` | `false` hides the streak, average and longest |
| Device panel | `part` | The block: `head`, `target`, `tiles`, `modes`, `presets`, `speed`, `actions`, `now`, `remote`, `apps`, `speakers`, `chart`, `options`, `alert`, `status` or `hint`. See [Blocks](../adaptive-card/blocks.md#all-blocks) |
| Card | `card` | The whole card's configuration |
| Picture | `image` | The address of your own picture, instead of `entity` |
| Picture | `fit` | `whole`, `stretch` or `actual`. Empty: fills the space |
| Picture | `focus` | What stays in view: `top left`, `top`, `top right`, `left`, `center`, `right`, `bottom left`, `bottom` or `bottom right` |
| Picture | `zoom`, `dim`, `blur`, `gray` | Zoom (100 to 400), darker (0 to 90), blurred (pixels, up to 30), black and white |
| Picture | `card_background` | `true` puts it behind the whole card |
| Background picture | `fade` | Fades it into the card: `bottom`, `top`, `left`, `right` or `edges` |
| Background picture | `tint`, `blend` | A colour over it, and how it mixes: `multiply`, `screen`, `overlay`, `soft-light` or `luminosity` |

## When something doesn't work

- **A slider doesn't move.** It works with lights, covers, valves, players, fans, thermostats, water heaters, humidifiers and number helpers. With any other device it stays still.
- **A graph says "No history yet".** Home Assistant has no recorded numbers for that sensor in the time it covers. Check that the recorder keeps it.
- **A device panel is empty.** That device has nothing for the part you picked. Pick another one under **Which part**.
- **The card is taller than its pieces.** Open the whole card's **Size** tab and select **Remove empty rows**, or turn **At least this tall** back to **As needed**.
- **On a phone it isn't the layout you made.** A phone has its own arrangement. Select **Phones** at the top of the editor to change it.

## Related

- [The Adaptive card](../adaptive-card/README.md): a whole panel for one device that builds itself
- [Your own pop-ups](../popups/your-own.md): change what opens from every other card
- [Example layouts](../dashboards/example-layouts.md): whole dashboards to copy
- [The visual editor](../dashboards/visual-editor.md): how the other cards are edited
