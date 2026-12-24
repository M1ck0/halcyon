[Docs](../README.md) › [Cards](README.md) › Canvas card

# Canvas card

Build your own card with no code. Drag names, readings, buttons, sliders, graphs and pictures where you want them, pull a corner to make one bigger, and choose how each one looks and what a tap does.

<img src="../screenshots/card-canvas.webp" width="820" alt="Two Canvas cards. Living room: a name, the time, big temperature and humidity readings, two lamp buttons, a brightness slider and a graph. Garden: a camera picture behind a name, the outside temperature, three buttons that are on and a gate lock">

Both cards above are on this page to copy: [the living room](#a-room) and [the garden](#a-picture-behind-everything). For more, see [seven cards to copy, with a video](../canvas-showcase/README.md).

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

- **On the left** are the pieces you can add, in two lists: **Pieces**, which show and control your home, and **Basic elements**, such as shapes, lines and tables ([Build a card from basic elements](#build-a-card-from-basic-elements)). **Saved** holds [pieces of your own](#save-pieces-to-use-again), and the search finds any piece or device. There is also a list of everything on the card. Select a name in the list to pick that piece.
- **In the middle** is your card with live values. It looks as it will on your dashboard.
- **On the right** are the settings of the piece you picked, in tabs: **Content**, **Look**, **Tap** and **Visibility**. With nothing picked, they are the whole card's: **Look**, **Picture** and **Layout**.
- **At the top** you switch between **Big screens** and **Phones**, choose **Grid** or **Free** ([Place pieces freely](#place-pieces-freely)), undo or redo, and [try the card](#try-the-card-while-you-edit). On a phone, **Grid** and **Free** are under **Whole card**, in **Layout**.

An empty card offers a quick start with a light, a thermostat, a camera or any device, or [a map of your rooms](#start-from-your-rooms). **Whole device** on the left adds a device's name, reading and controls in one go.

Nothing on your dashboard changes until you save. If you close the editor with changes you haven't kept, it asks first.

### Start with a whole card

An empty card offers six that are finished, filled with your own devices: **The weather, on video** (see [The weather on video](#the-weather-on-video)), **A room with its photo**, **A list of rooms**, **A robot vacuum**, **Lamps** and **A speaker**. Pick one, then move, change or remove anything.

### Find a piece or a device

Type in the search on the left, or press **/** first. It finds pieces, your saved ones, and devices by name, room or ID. Tap one to add it, drag it to its place, or press Enter for the first. A device comes as the piece that fits it: a light as a button, a sensor as a reading, a thermostat as its panel. **Change into** in its [menu](#the-menu-of-a-piece) turns it into another kind.

### Try the card while you edit

**Try it** at the top makes the card work as it does on your dashboard: buttons switch, sliders set and pop-ups open. These are your real devices. A button that opens another page only says where it goes, so you don't lose your changes. **Keep editing** or Esc brings the editor back.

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
| Alt while dragging | Drags a copy, the piece itself stays |
| Ctrl while dragging | With **Free**: doesn't line up with other pieces, and stays out of layouts |
| Shift on a corner | With **Free**: keeps the piece's shape |
| Delete | Removes it |
| Enter, or a double-click | Writes its words right on the card |
| Right-click | Opens its menu |
| / | Finds a piece or a device |
| Ctrl + D | Makes a copy |
| Ctrl + Alt + C, Ctrl + Alt + V | Copies its look, gives that look to the pieces you picked |
| Ctrl + C, Ctrl + X, Ctrl + V | Copy, cut and paste, also into another card until you load the page again |
| Shift + tap | Picks several pieces. So does dragging a box around them |
| Ctrl + A | Picks everything that isn't locked |
| Ctrl + G, Ctrl + Shift + G | Makes a group, takes it apart |
| ] and [ | With **Free**: puts it to the front or the back |
| Ctrl + scroll, Ctrl + 0 | Zooms, back to actual size |
| Space + drag | Moves around the page |
| Ctrl + Z, Ctrl + Shift + Z | Undo and redo |
| Esc | Lets go of the piece, then closes the editor |
| ? | Shows these keys |

On a Mac, use ⌘ for Ctrl.

### The menu of a piece

<img src="../screenshots/canvas-menu.webp" width="820" alt="The menu of a button on the card, with Write its words, Change into, Copy its look and Save to use again">

Right-click a piece, on the card or in the list, or select the three dots in the small bar above it. On a phone, use the three dots.

- **Write its words** opens a box right on the card. Enter keeps what you wrote, Esc leaves it as it was. An empty name is the device's own name again.
- **Change into** turns it into another kind of piece for the same device, such as a button into a slider. It keeps its place, name and colours.
- **Copy its look** takes its colours, background, corners, text and shadow. Pick one or more other pieces and choose **Give it the copied look**. Their words and devices stay. What only one kind has, such as a button's style, goes only to pieces of that kind.
- **Pick all of this kind** picks every button, or every reading, to change them together.

With several pieces picked, the **Look** tab on the right changes the colour, background, size, font, corners and shadow of all of them at once.

### Save pieces to use again

Choose **Save to use again** in the menu of one piece, or of several, and give it a name. It is then under **Saved** on the left, on every card you edit, with its look, its devices and its pop-up. Home Assistant keeps saved pieces with your user, so you have them on your phone too, and other people in your home don't see them. The cross forgets one. Cards that use it stay as they are.

### Place pieces freely

On the **Grid**, pieces take whole cells and make room for each other. Choose **Free** at the top of the editor and they go exactly where you drop them, also on top of each other.

<img src="../screenshots/canvas-free.webp" width="820" alt="The Canvas editor with Free chosen: a humidity ring, a big temperature, a tilted sofa icon, and a purple Shelf button dragged over an orange Lamp button, with pink lines where it meets the edges of other pieces">

- **Move** a piece anywhere, up to the card's edge. It catches lightly when it lines up with another piece, and a pink line shows where. Hold **Ctrl** to place it without that. Between other pieces it also catches where the space is the same on both sides, and shows how much.
- **Turn** it with the round handle under it. It catches at every 45°. Hold **Shift** for steps of 15°.
- **What is on top:** a tap picks the piece on top. The small bar puts the picked one to the front or the back, or drag it up or down in the list on the left, where the top one comes first. In YAML, a piece later in the list lies on top.
- **On a phone** the whole arrangement keeps its shape, only smaller, until you make a phone layout of your own.
- **Exact numbers** for a piece's place and size are in its **Look** tab.
- **Back to Grid** rounds every place to whole cells and makes room where pieces covered each other, so the free arrangement is lost. The editor asks first. **Undo** brings it back while the editor is open.

A free card looks the same at every width. Sizes in pixels, such as **Exact text size**, corners and the thickness of a bar, are the sizes on a card 560 pixels wide, which is how wide the editor draws it. On a narrower or wider card they shrink and grow with everything else. Small text stops shrinking at 10 pixels, so it can still be read on a phone.

In YAML this is `layout: free`. Places are counted the same way as on the grid, and take parts of a cell:

```yaml
type: custom:halcyon-canvas-card
layout: free
gradient: { colors: [orange, purple], direction: diagonal, strength: 35 }
pieces:
  - { type: ring, entity: sensor.living_room_humidity, goal: 100, name: Humidity, at: [-0.2, -0.1, 4.6, 5] }
  - { type: reading, entity: sensor.living_room_temperature, name: Living room, size: xl, at: [5, 0, 5, 2.3] }
  - { type: icon, icon: "mdi:sofa", color: purple, rotate: -12, at: [9.6, 0.2, 2.2, 2.2] }
  - { type: button, entity: light.floor_lamp, name: Lamp, color: orange, at: [4.9, 2.5, 4.2, 1.7] }
  - { type: button, entity: light.shelf, name: Shelf, color: purple, at: [7.4, 3.4, 4.2, 1.7] }
```

### Several pieces at once

Drag a box around pieces, or hold **Shift** and tap them. On a phone, hold a piece until it is picked, then tap the others. You can then:

- **Move** them together, on the grid too.
- **Copy, lock or remove** them with the small bar.
- **Resize** them together by a corner of the outline around them, with **Free**. **Shift** keeps their shape.
- **Line up** their edges or middles, or give them the same space, width or height, on the right, with **Free**.

**Make a group** keeps pieces together: a tap picks the whole group, and a second tap picks the one piece in it. **Take apart** ends it.

### Rows, columns and grids that keep in line

With **Free**, pick a few pieces and choose **Row**, **Column** or **Grid** under **Layout**. They become a group that keeps itself in line, while the rest of the card stays free.

<img src="../screenshots/canvas-groups.webp" width="820" alt="The Canvas editor with a row of three lamp buttons named Lamps: the Sofa button is dragged between Desk and Shelf, which have made room, and the list on the left shows the three under Lamps">

- **Drag** a piece in it to change the order. The others make room.
- **Drag one out** to take it away, or **drop another in** to add it. Hold **Ctrl** to put a piece over a layout without joining it.
- **Resize, copy or remove** one and the others close up.
- **Space between**, how they line up and the number of columns are on the right.

A row that gets wider than the card makes its pieces narrower, so they fit.

In YAML, pieces say which group they are in, and `groups` on the card says how each is laid out. The editor works out the places and writes them in `at`, so the card draws what `at` says. If you change `groups` by hand, the places follow at the next change in the editor. A piece hidden by its [visibility](#show-a-piece-only-sometimes) leaves its space empty.

```yaml
type: custom:halcyon-canvas-card
layout: free
groups:
  a: { name: Lamps, layout: row, gap: 12 }
pieces:
  - { type: name, text: Evening, at: [0, 0, 6, 1] }
  - { type: button, entity: light.sofa, name: Sofa, group: a, at: [0, 2.3, 3, 1.8] }
  - { type: button, entity: light.desk, name: Desk, group: a, at: [3.09, 2.3, 3, 1.8] }
  - { type: button, entity: light.shelf, name: Shelf, group: a, at: [6.18, 2.3, 3, 1.8] }
```

## The pieces

| Piece | `type` | What it shows |
| --- | --- | --- |
| **Name** | `name` | A title, or a device's name |
| **Reading** | `reading` | A number or a state, such as a temperature |
| **Button** | `button` | A device you can switch, or anything else a tap can do |
| **Slider** | `slider` | Brightness, volume, a fan's speed, how far a blind is open, a target temperature or humidity, or a number helper |
| **Icon** | `icon` | Just an icon, in the device's colour |
| **Graph** | `graph` | A reading over the last hours or days, several readings as lines in one graph, or bars by hour, day, week or month. See [Graphs with several lines, and bars](#graphs-with-several-lines-and-bars) |
| **Bars** | `bars` | Readings side by side as bars across, such as the power of each device, or one meter such as a CPU at 45%. See [Graphs with several lines, and bars](#graphs-with-several-lines-and-bars) |
| **Text** | `text` | Your own words, with the value of any device in them. See [Text with the values of your devices](#text-with-the-values-of-your-devices). [Templates](https://www.home-assistant.io/docs/configuration/templating/) work too |
| **Picture** | `picture` | A camera, a person, what a player plays, or your own picture |
| **Clock** | `clock` | The time, the date or both |
| **Weather** | `weather` | The weather now with today's high and low, or the next hours or days, beside or under each other. See [Weather](#weather) |
| **Ring** | `ring` | Progress toward a goal: a number, or a timer since something started. See [Rings and stages](#rings-and-stages) |
| **Stages** | `stages` | Words that change as a number or a timer moves on, with a bar of all the stages. See [Rings and stages](#rings-and-stages) |
| **Days** | `days` | A bar a day of how long something was on, or of a number such as calories eaten, with a goal line, streak, average and longest. See [Beside a ring, and the days before](#beside-a-ring-and-the-days-before) |
| **Timeline** | `timeline` | A row for each day with a 24 hour track, and every stretch of time something was on drawn from its start to its end, such as a fast, the heating, a charger or a sleep, carrying on in the next row when it crosses midnight. See [A timeline of stretches of time](#a-timeline-of-stretches-of-time) |
| **Field** | `field` | A box to type a number or words into, which sets a number or text helper. See [Type in a number or words](#type-in-a-number-or-words) |
| **List** | `list` | Rows of words with a value on the right, from your own rows, a template or an attribute. See [A list](#a-list) |
| **Choice** | `choice` | A row of pills to pick a thermostat's mode, a fan's preset or a select's option, or pills of your own that each do something. See [Pick a mode or an option](#pick-a-mode-or-an-option) |
| **Switch** | `switch` | A name with a switch beside it. See [A switch](#a-switch) |
| **Player** | `player` | What a player plays, in a circle with a ring for how far it is. See [A player with a ring](#a-player-with-a-ring) |
| **Device switcher** | `switcher` | Arrows and a drop-down to go from one device to the next. The whole card follows. See [One card for several devices](#one-card-for-several-devices) |
| **Callout** | `callout` | A label with a line to a point, such as a part of a photo. See [Labels that point at something](#labels-that-point-at-something) |
| **Device panel** | `part` | One ready-made block of a device's panel, such as a thermostat's dial or a player's controls |
| **Room** | `room` | A room on a home map: a shape lit by its lights, or coloured by its temperature or a device, with motion. See [A home map](#a-home-map) |
| **Spot** | `spot` | One device on a home map: a round marker that lights up while on and turns red when down. See [A home map](#a-home-map) |
| **Line** | `line` | A line that joins pieces or draws a wall, and can follow a device. See [A home map](#a-home-map) |

These are the **Basic elements**, to build a card from nothing. See [Build a card from basic elements](#build-a-card-from-basic-elements):

| Element | `type` | What it shows |
| --- | --- | --- |
| **Shape** | `shape` | A rectangle, circle, half circle, quarter circle, ring, arc, triangle, diamond, pentagon, hexagon, octagon, star or arrow, or an outline of your own |
| **Progress** | `progress` | How far a number is, as a bar, steps, a ring, a half circle or a gauge |
| **Loader** | `loader` | Something that moves: a spinner, dots, bars, a pulse or a line, always or while a device is on |
| **Table** | `table` | Rows and columns of words, readings and templates |
| **Moving weather** | `effect` | Rain, snow, clouds, sun, stars, lightning or fog that move, and can follow your weather. See [Moving weather](#moving-weather) |
| **Your own file** | `media` | A picture, an animation, a video or a drawing of yours, or footage of the weather. See [Your own file](#your-own-file) |

**Text** and **Line** from the table above are under **Basic elements** in the editor too.

In YAML there is one more, `card`, which holds a whole card of any kind. See [Another card as a piece](#another-card-as-a-piece).

## Build a card from basic elements

Every element is a piece like the others: it has its own place, size, colours, tap and visibility. Put a few together and you have a card nobody else has.

<img src="../screenshots/canvas-elements.webp" width="820" alt="A Canvas card made of basic elements: a gauge for the humidity, a target temperature with round minus and plus buttons on a soft box, a row of shapes, a spinner, bars and dots that move, a bar in steps, and a table of rooms with their temperature">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: shape, color: accent, fill_strength: 10, corners: 24, at: [0, 0, 12, 4] }
  - { type: progress, look: gauge, entity: sensor.living_room_humidity, at: [0, 0, 4, 4] }
  - { type: text, text: Living room, bold: true, at: [4, 0, 8, 1] }
  - { type: icon, icon: "mdi:minus", circle: true, entity: climate.living_room, name: Colder, tap_action: { action: step, by: down }, at: [4, 1, 2, 2] }
  - { type: reading, entity: climate.living_room, attribute: temperature, unit: "°", label: false, align: center, at: [6, 1, 4, 2] }
  - { type: icon, icon: "mdi:plus", circle: true, entity: climate.living_room, name: Warmer, tap_action: { action: step }, at: [10, 1, 2, 2] }
  - type: table
    columns: [Room, Now]
    rows:
      - Living room | sensor.living_room_temperature
      - Bedroom | sensor.bedroom_temperature
    at: [0, 4, 12, 3]
```

A shape, a progress piece, moving weather and your own file can have others on them: drop a text or a reading on one and it stays there, on the grid too.

### Text with the values of your devices

A text can say what any device, sensor or helper in your home says, in the middle of your own words. In the editor, pick a **Text**, select **Add a value** and choose the device. Its value goes where your cursor is. Then choose what to show of it: its state, any of its details, its name or when it last changed, and how many decimals.

<img src="../screenshots/canvas-text-values.webp" width="820" alt="The Canvas editor with a text picked that says: It is 21.6 degrees in the living room, set to 22.0. On the right are the text, a button to add a value, and for each value in it what to show and how many decimals">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: text, text: "It is {sensor.living_room_temperature:0} inside, set to {climate.living_room.temperature:1}", at: [0, 0, 12, 1] }
  - { type: text, text: "{light.chandelier.name} is at {light.chandelier.brightness}", at: [0, 1, 12, 1] }
  - { type: text, text: "{sensor.phone_battery}", size: xl, bold: true, align: center, at: [0, 2, 12, 2] }
```

| Write | It shows |
| --- | --- |
| `{sensor.phone_battery}` | The state, with its unit |
| `{climate.living_room.temperature}` | One of its details (an attribute) |
| `{sensor.phone_battery.name}` | Its name |
| `{light.chandelier.last_changed}` | When it last changed |
| `{sensor.living_room_temperature:1}` | A number with that many decimals, 0 to 9. After a detail it works too: `{climate.living_room.temperature:1}` |

The text follows the devices, and every setting in **Look** works on it: size, colour, font, weight, a box or a pill. Something in braces that isn't a device stays as you wrote it. For sums or "if this, then that", use a [template](https://www.home-assistant.io/docs/configuration/templating/) in double braces, also in the same text.

### Shapes

```yaml
type: custom:halcyon-canvas-card
layout: free
pieces:
  - { type: shape, shape: circle, color: orange, color_2: red, at: [0, 0, 3, 3] }
  - { type: shape, shape: half_circle, direction: up, color: blue, at: [3.5, 0, 4, 2] }
  - { type: shape, shape: hexagon, fill: false, outline: 3, outline_style: dashed, color: green, at: [8, 0, 3, 3] }
  - { type: shape, shape: arc, from: -120, to: 120, thickness: 8, color: purple, at: [0, 3.5, 3, 3] }
  - { type: shape, shape: [[0, 100], [30, 0], [70, 0], [100, 100]], color: teal, at: [4, 3.5, 4, 2] }
```

- **Filled** or only an outline, solid, dashed or dotted. **Second colour** makes a gradient.
- A circle, half circle, quarter circle, ring, arc and star keep their shape. The others stretch with their space. `stretch` changes that.
- **Follow a device** and the shape has its colour while the device is on, and `color_off` while it is off. With a sensor, `colors` picks the colour by its number.
- `shape` can be a list of corners in percent of its space, `[left, top]` each.

### Progress

It follows a sensor, a light's brightness, how far a blind is open, a player's volume or a fan's speed, by itself. `attribute` follows a detail of the device, and `value` takes a number or a template of your own.

In the editor you pick instead of type. **What it follows** lists the numbers of your device with what each one says now: its details, such as how much of a filter is left, and its other sensors. Under **Empty at** and **Full at** are the lowest and highest the device gives, a tap away. [Reading](#the-pieces), callout, graph and ring have the same list.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: progress, look: ring, entity: sensor.phone_battery, colors: [{ from: 0, color: red }, { from: 20, color: orange }, { from: 50, color: green }], at: [0, 0, 4, 4] }
  - { type: progress, look: half, entity: sensor.living_room_humidity, label: true, at: [4, 0, 4, 4] }
  - { type: progress, look: steps, steps: 12, entity: light.chandelier, at: [0, 4, 12, 1] }
  - { type: progress, direction: up, value: "{{ now().hour }}", max: 24, unit: h, at: [9, 0, 2, 4] }
```

For a goal, a countdown, or a timer that knows when it started, use a [ring](#rings-and-stages).

### Loaders

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: loader, at: [0, 0, 2, 2] }
  - { type: loader, look: bars, speed: slow, color: blue, at: [2, 0, 2, 2] }
  - { type: loader, look: line, entity: switch.washing_machine, when_off: hide, at: [0, 2, 12, 1] }
```

With an `entity` it moves only while that device is on, or a vacuum cleans, and then stands still or goes away. A person who has reduced motion turned on sees it standing still.

### Tables

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: table
    columns: [Room, Temperature, Lights]
    stripes: true
    widths: [2, 1, 1]
    rows:
      - Living room | sensor.living_room_temperature | light.living_room
      - Bedroom | sensor.bedroom_temperature | {{ states('light.bedroom') | upper }}
      - [Garage, { entity: sensor.garage_temperature, icon: mdi:garage, colors: [{ from: 0, color: blue }, { from: 5, color: green }] }, "No lights"]
    at: [0, 0, 12, 4]
```

- **A row** is one line with `|` between its cells, or a list of cells.
- **A cell** is words, a template, or a device's ID, which shows its state. A cell can also be an object with `entity` or `text`, and any of `attribute`, `precision`, `unit`, `icon`, `color` and `colors`.
- **Add a row for a device** in the editor writes the row for you.
- **`template`** makes the rows from a template instead: a line for each row, or a JSON list of rows.
- A table with more rows than its space scrolls.

### Your own file

Put anything of yours on a card: a photo, an animated GIF, a video, a logo or a drawing from Figma. Other pieces can lie on it.

- **Drop** it on the card in the editor, from your computer.
- **Paste** it with Ctrl + V (⌘ + V on a Mac): a picture you copied, the web address of one, or what you copied in Figma with **Copy as SVG**.
- **Pick a file** in the settings of a **Your own file** element, under **Basic elements**. That works on a phone too.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: media, src: /local/garden.mp4, fit: fill, dim: 20, edges: true, at: [0, 0, 12, 6] }
  - { type: text, text: "Garden, {sensor.garden_temperature}", color: white, bold: true, at: [0, 5, 12, 1] }
```

- **A file for each state:** a device in the address becomes what that device says. `src: /local/sky/{weather.home}.jpg` shows `rainy.jpg` while it rains and `sunny.jpg` when the sun is out. A [template](https://www.home-assistant.io/docs/configuration/templating/) works too. `src: "{media_player.den.entity_picture}"` shows the cover of what is playing. To swap a file you uploaded, see [Pieces that change with a device](#pieces-that-change-with-a-device).
- **Videos** play without sound, over and over. They stand still when your device asks for less motion.
- **Drawings** (SVG) keep their own colours, or take one of yours from **Look**. Animations inside them play. Scripts in them never run, and they can't load anything from elsewhere.
- **Where files go:** photos go to Home Assistant's own pictures, up to 10 MB. Videos and other pictures go to its media folder, up to 20 MB. Only an administrator can upload. Drawings are kept in the card.
- To cut a photo to a circle, zoom in on it or show a camera, use a [Picture](#pictures).

### The weather on video

`src: weather` plays real footage of the weather now, by day and by night. On an empty card, pick **The weather, on video** for a whole one:

<img src="../screenshots/canvas-weather-video.webp" width="820" alt="The same Canvas card in three kinds of weather, each over real footage: rain on a street, a blue sky with clouds, and falling snow. Each has the weather in words, the temperature, and the next three days under each other with icons in colour">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: media, src: weather, entity: weather.home, fit: fill, dim: 20, edges: true, at: [0, 0, 12, 9] }
  - { type: text, text: "{weather.home}", color: white, bold: true, align: center, at: [0, 1, 12, 2] }
  - { type: reading, entity: weather.home, attribute: temperature, precision: 0, unit: "°", label: false, color: white, size: xl, bold: true, align: center, at: [3, 3, 6, 4] }
  - { type: weather, entity: weather.home, show: days, layout: rows, icons: color, count: 3, at: [0, 9, 12, 5] }
```

### Moving weather

Rain, snow, clouds, sun, stars, lightning and fog that move over whatever is under them, such as your own photo. Give it your `weather` entity and it shows what the weather is now.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: media, src: /local/house.jpg, fit: fill, edges: true, at: [0, 0, 12, 6] }
  - { type: effect, entity: weather.home, edges: true, at: [0, 0, 12, 6] }
```

- **Show** picks what moves yourself, one or several together, such as `look: [clouds, snow]`.
- **With a rain sensor** or anything else that turns on and off, it shows only while that is on. It is rain unless you pick another.
- **How much** and **Speed** are under **Look**, and a colour there paints all of it.
- **Reach the card's edges** (`edges: true`) takes it over the empty border of the card. Shapes, pictures, your own files and whole cards have it too.

It takes no taps, so what is under it still works. It stands still when your device asks for less motion.

### Pieces that change with a device

Any piece can look different when something happens: a shape turns red while a door is open, a text says something else, a picture changes with the weather. In the piece's **Look** tab, open **Change it with a device** and choose **Add a change**. Pick when, then only what should be different. **Try it** shows it in the editor right away, whatever the device says now.

<img src="../screenshots/canvas-changes.webp" width="820" alt="Four Canvas cards: a green one that says All locked, the same card in red saying Front door is open, a fan icon that turns while the fan is on, and a washing machine with how far it is">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: shape
    color: green
    color_2: teal
    edges: true
    at: [0, 0, 12, 6]
    changes:
      - when: [{ condition: state, entity: lock.front_door, state: unlocked }]
        color: "#e5484d"
        color_2: "#8f1d33"
  - type: icon
    icon: mdi:shield-check
    color: white
    at: [4, 0, 4, 3]
    changes:
      - when: [{ condition: state, entity: lock.front_door, state: unlocked }]
        icon: mdi:lock-open-alert
        motion: shake
  - type: text
    text: All locked
    color: white
    align: center
    at: [0, 3, 12, 2]
    changes:
      - when: [{ condition: state, entity: lock.front_door, state: unlocked }]
        text: "{lock.front_door.name} is open"
```

- **When** takes the same conditions as [Show a piece only sometimes](#show-a-piece-only-sometimes).
- **Several changes** can hold at once. The later one in the list wins where they set the same thing.
- **In YAML** a change can hold any option of the piece's looks. Its type, device, place, visibility and what a tap does stay the same. For those, use two pieces that take turns with **Visibility**.

### Pieces that move

In the **Look** tab, under **Movement**, a piece can spin, swing, float, slide, pulse, shake now and then or fade in and out. A piece with a device can move only while that is on, so a fan turns while the real one runs:

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: icon
    icon: mdi:fan
    entity: fan.bedroom
    motion: spin
    motion_speed: fast
    motion_while: "on"
    align: center
    at: [0, 0, 12, 4]
```

Nothing moves for someone who asked their device for less movement.

### Buttons that go up or down

**Step up or down** under **Tap** turns any piece into a plus or a minus. It moves what a slider would: a thermostat's target, a light's brightness, a player's volume, a fan's speed, a blind or a number helper. Leave **By how much** empty for the device's own step up, or type `0.5`, `10` or `-0.5`. Quick taps add up.

### Take a device panel apart

A **Device panel** piece has its own text sizes and colours in the **Look** tab: the size of everything in it, of the big and the small text, the main colour, the colour of its buttons and boxes, the font and the weight.

To change more than that in the **target temperature** or humidity, select **Take it apart** in the **Content** tab. It becomes five pieces in the same place: a soft box, a minus, the number, the word "Target" and a plus. They are a group, so they still move together. Tap one again to change, move or remove just that one.

## Cards that change with their size

A light's button with its icon beside its name looks right when it is wide, and squeezed when it is narrow and tall. Turn on **Fluid** and each piece picks the layout that fits its own space:

<img src="../screenshots/canvas-fluid.webp" width="820" alt="The same seven pieces twice, in tall narrow spaces. Without fluid, names are cut off and sliders lie down. With fluid, buttons have the icon above the name, sliders stand up and the forecast is a list">

| Piece | In a tall space | In a wide, low space | In a very small space |
| --- | --- | --- | --- |
| Button | The icon above the name | The icon beside the name | Only the icon |
| Switch | The name above the switch | Side by side | Only the switch |
| Slider | Stands up | Lies down | Only its value |
| Reading, clock | The number above its name, which can take two lines | The name on the left, the number on the right | As in a tall space, smaller |
| Weather now | The icon above the temperature | Side by side | |
| Weather, hours or days | A list, with a row for each | Side by side | Only the first one |
| Choice | The pills under each other | Side by side | |
| Progress, bar and steps | Stands up | Lies down | |
| Player | The picture above the title | Side by side | Only the picture |
| Device switcher | The arrows under the name | The arrows at both ends | Only the name |
| Name, text | Can take more lines | One line for a name | |

- **For the whole card:** with nothing picked, open **Layout** and turn on **Fluid**. In YAML it is `fluid: true` on the card. New cards from the card picker have it on. Cards you made before stay as they are until you turn it on.
- **For one piece:** pick it, open **Look** and set **Change layout with its size** to **Yes**, **No** or as the card. In YAML it is `fluid: true` or `fluid: false` on the piece.
- **What you choose yourself wins:** a button with `layout: stack` or the round or pill look, a slider or a progress bar with a `direction`, and chips stay as they are.
- **It is the piece's own space that counts**, not the screen. So it also changes while you pull a corner in the editor, and when a dashboard gives the card another width.

With **Grid**, pieces get narrower as the card does while the rows keep their height, so they change by themselves. With **Free**, the whole arrangement grows and shrinks in proportion, so a piece changes when you resize it. A card 480 pixels wide or narrower uses its [phone layout](#on-a-phone).

```yaml
type: custom:halcyon-canvas-card
fluid: true
pieces:
  - { type: button, entity: light.chandelier, at: [0, 0, 3, 4] }
  - { type: slider, entity: light.chandelier, at: [3, 0, 2, 4] }
  - { type: weather, entity: weather.home, show: days, at: [5, 0, 7, 4] }
  - { type: button, entity: light.floor_lamp, fluid: false, at: [0, 4, 12, 1] }
```

Other Halcyon cards have the same switch. See [Fluid cards](shared-options.md#fluid-cards).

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

### A timeline of stretches of time

Something that begins one evening and ends the next day doesn't fit a bar for each day. A **Timeline** piece draws a row for each day, each row a 24 hour track, and every stretch of time something was on as a bar from its start to its end. One that crosses midnight carries on in the next row. The one that is running is striped, with a line where it is now. Under it are the average and the longest of the stretches that ended. Use it for a fast, the heating, a charger, a night's sleep, a pump, or anything else with a start and an end.

<img src="../screenshots/canvas-timeline.webp" width="820" alt="A Canvas card named Your fasts: a row for each of the last seven days, with a bar over a 24 hour track for each fast, such as from 7 PM to 11 AM the next day split over two rows, the one running now striped with a line for now, and the average and longest under it">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Your fasts, at: [0, 0, 12, 1] }
  - type: timeline
    entity: input_boolean.fasting
    since: input_datetime.fast_started
    goal: input_number.fasting_goal
    stage_colors: true
    at: [0, 1, 12, 6]
```

With `entity` the bars come from the history of a switch, a helper, a binary sensor or any device with an on and an off. `since` is for a timer you can move, such as the start of a fast: a date and time helper that says when the one running now began, as on the ring, so a start you moved counts. Leave it out for anything else.

```yaml
- type: timeline
  entity: switch.boiler
  color: orange
  days: 14
  at: [0, 0, 12, 7]
```

To draw your own list, give it a `template` that answers a JSON list with `start` and `end` as a time in seconds since 1970, or as a date and time. One with no `end` is running now. This one draws the last fasts of a log that holds `end:minutes:goal`, with the end in minutes since 1970:

```yaml
- type: timeline
  template: >-
    {% set ns = namespace(r=[]) %}
    {% for e in states('input_text.fasting_log').split() %}
    {% set p = e.split(':') %}
    {% set ns.r = ns.r + [{'start': (p[0] | int - p[1] | int) * 60, 'end': p[0] | int * 60}] %}
    {% endfor %}
    {{ ns.r | tojson }}
  days: 14
  at: [0, 0, 12, 7]
```

With `stage_colors: true` each bar takes the `color` of the stage its hours reached, from the card's Stages piece, or give a list of `{ from, color }` of your own. The mouse pointer on a bar shows when it began and ended, and how long it was.

### Days of a number

Give a **Days** piece a number instead, such as a sensor, a number helper or a counter, and each bar is that day's last value, from its history: the calories eaten that day, the steps walked, a weight. `per_day: max` takes the day's highest instead, and `per_day: min` its lowest. Today's bar is the value now. With a `goal` in the number's own unit it draws a line at the goal; a day reaches it at or over the goal, or with `under_goal: true` at or under it (and above 0), as for calories. Under the bars are the streak, the average and the highest.

```yaml
- type: days
  entity: sensor.calories_today
  goal: input_number.calorie_goal
  under_goal: true
  at: [0, 0, 12, 4]
```

## Type in a number or words

A **Field** is a box to type into. It sets a number helper (`input_number`), a text helper (`input_text`), or a `number` or `text` entity when you press Enter or leave the box. A number stays inside the helper's lowest and highest. What you type isn't lost when the card draws again, and Escape puts back what the helper says.

With `clear: true` the box is empty again once it is set, ready for the next one. `send: true` adds a button that sets it, for a phone where Enter is hard to find. `enter_action` runs an action right after it is set, such as a script that adds the number to a total.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: field
    entity: input_number.amount_to_add
    name: Add
    placeholder: "250"
    clear: true
    send: mdi:plus
    enter_action:
      action: perform-action
      perform_action: script.add_amount
    at: [0, 0, 6, 2]
  - { type: field, entity: input_text.note, name: Note, placeholder: "What was it?", at: [6, 0, 6, 2] }
```

## A list

A **List** shows rows of words, with a value on the right, and scrolls when there are more than fit. The rows come from one of three places:

- `items`: your own rows. Each is a line such as `Oats | 350`, where the part after ` | ` is the value, or `{ text: Oats, value: 350, icon: mdi:bowl }`. A template works in each.
- `template`: a template whose answer has a row a line, in the same `words | value` form, or is a JSON list.
- `entity` and `attribute`: an attribute that holds a list, of words or of objects with a `name` (or `text` or `title`) and a `value` (or `state`). An attribute with words split by `;` works too.

`reverse: true` puts the last row on top, `max` shows only that many rows, `icon` puts the same icon on every row, and `empty` is what it says when there are none.

```yaml
- type: list
  template: >-
    {% for e in states('input_text.food_log').split(';') if e %}{{ e.split(':')[0] }} | {{ e.split(':')[1] }} kcal
    {% endfor %}
  reverse: true
  max: 6
  empty: Nothing eaten yet today
  at: [0, 0, 12, 4]
```

## Pick a mode or an option

A **Choice** is a row of pills, one for each option a device has. The one it is on now is lit in the piece's colour, and a tap picks another.

<img src="../screenshots/canvas-choice.webp" width="820" alt="A Canvas card with Choice pieces: a row of an air conditioner's modes with Cool lit, its fan speeds under a name, its presets as a grid of four with Eco lit in green, a drop-down for the house mode, a row of three pills of your own, and a chip that says Camera on">

- A **select** or a **dropdown helper** (`input_select`): its options.
- A **thermostat**: its modes (Off, Heat, Cool and so on). `attribute` picks another of its lists: `fan_modes`, `swing_modes` or `preset_modes`.
- A **fan**: its presets. A **humidifier**: its modes. A **water heater**: its operation modes.

`hide` leaves options out, `names` and `icons` give an option your own name or icon, and `layout` makes it a `grid` or a `dropdown` instead of a row. A narrow pill shows only its name, and a very narrow one only its icon.

```yaml
- type: choice
  entity: climate.living_room_ac
  hide: [heat_cool]
  names: { fan_only: Fan }
  at: [0, 0, 12, 1]
- type: choice
  entity: climate.living_room_ac
  attribute: preset_modes
  layout: grid
  columns: 2
  color: green
  at: [0, 1, 6, 2]
- type: choice
  entity: input_select.house_mode
  layout: dropdown
  label: true
  at: [6, 1, 6, 2]
```

With `options` instead, the pills are your own. Each has a `name` and an `icon`, a `tap_action`, and an `active` condition that lights it while it holds, in the same form as [`visibility`](#show-a-piece-only-sometimes). With a device, an option can instead pick one of its values with `option`.

```yaml
- type: choice
  options:
    - name: Movie
      icon: mdi:movie-open-outline
      tap_action: { action: perform-action, perform_action: scene.turn_on, target: { entity_id: scene.movie } }
      active: { condition: state, entity: input_boolean.movie_mode, state: "on" }
    - name: Dinner
      icon: mdi:silverware-fork-knife
      tap_action: { action: perform-action, perform_action: scene.turn_on, target: { entity_id: scene.dinner } }
  at: [0, 3, 12, 1]
```

### Pills made from a template

With `options_template` the pills are made by a template, so they can follow your data. It answers a JSON list, each pill with a `name`, an `icon` and `data`. A tap runs the piece's one `tap_action` with the pill's `data` added, so one script call serves every pill. This one turns the foods logged today into buttons that add the same food again:

```yaml
- type: choice
  options_template: >-
    {% set ns = namespace(r=[]) %}
    {% for e in states('input_text.food_log').split() | reverse %}
    {% set p = e.split(':') %}
    {% if p[0] not in ns.r | map(attribute='name') | list %}
    {% set ns.r = ns.r + [{'name': p[0], 'data': {'food': p[0], 'amount': p[1] | int}}] %}
    {% endif %}
    {% endfor %}
    {{ ns.r[:6] | tojson }}
  layout: grid
  columns: 3
  tap_action: { action: perform-action, perform_action: script.add_food }
  at: [0, 0, 12, 2]
```

### Your own words for a state, and chips

A reading and a button take `states`, your own word for each state: `states: { "on": Camera on, "off": Camera off }`. A word can be a template. `background: chip` makes a name, text, reading, clock or button a small, fully rounded pill, as wide as what it says.

```yaml
- type: reading
  entity: switch.garden_camera
  states: { "on": Camera on, "off": Camera off }
  label: false
  with_icon: true
  background: chip
  align: right
  at: [6, 0, 6, 1]
```

In the editor, the words are under **Content**, and the chip is under **Look** > **Background**.

## Cards with photos

These pieces are made for cards with a photo of the room or the device. To copy a whole page of them, see [A page with photos](../dashboards/example-layouts.md#a-page-with-photos).

<img src="../screenshots/canvas-photos.webp" width="820" alt="Three Canvas cards: a robot vacuum with two labels that point at it and three pill buttons, a lamp on a photo with a switcher, a switch and a solid slider, and a speaker with its picture in a circle and a ring for the progress">

### Pictures in a circle or cut out

A **Picture** can take another shape with `shape`:

- `circle` crops it to a circle.
- `cutout` is for a picture with a see-through background, such as a PNG of your vacuum. It has no box around it and gets a soft shadow.
- A list of corners cuts a normal photo along your own outline, in percent of the photo: `[[10, 50], [50, 10], [90, 50], [50, 90]]`.

`when_off: dim` makes a picture dark and grey while its device is off. `shade: bottom` puts a dark fade on one side, so text on it stays readable. Both work on the picture behind the whole card too.

### Labels that point at something

A **Callout** is a small label with a line to a point. The label sits in one of nine spots of the piece (`place`), and `point` says where the line ends, in percent from the left and the top of the piece:

```yaml
type: custom:halcyon-canvas-card
rows: compact
pieces:
  - { type: picture, entity: vacuum.robot, image: /local/vacuum.png, shape: cutout, at: [0, 0, 12, 6] }
  - { type: callout, entity: vacuum.robot, name: Status, place: top left, point: [88, 86], at: [0, 0, 6, 3] }
  - { type: callout, entity: vacuum.robot, attribute: fan_speed, name: Suction, place: bottom right, point: [14, 14], at: [6, 3, 6, 3] }
```

A card with a callout keeps its arrangement on a phone, so the lines still point at the right spot.

### A player with a ring

A **Player** shows the artwork in a circle, with a ring for how far the song is, the times and what plays. `controls: true` adds previous, play and next.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: player, entity: media_player.living_room, controls: true, at: [0, 0, 12, 7] }
```

### One card for several devices

Build the card for one device, then add a **Device switcher** with that device first. The arrows and the drop-down go through the list, and every piece about the first device shows the picked one instead: its name, slider, picture, buttons and conditions. Give a device its own `name` and `image` if you like.

```yaml
type: custom:halcyon-canvas-card
rows: compact
pieces:
  - { type: picture, entity: light.pendants, image: /local/pendants.jpg, card_background: true, when_off: dim, shade: bottom }
  - type: switcher
    at: [0, 0, 12, 1]
    phone: [0, 0, 12, 1]
    entities:
      - { entity: light.pendants, name: Pendants, image: /local/pendants.jpg }
      - { entity: light.floor_lamp, name: Floor lamp, image: /local/floor-lamp.jpg }
  - { type: switch, entity: light.pendants, name: Power, at: [0, 7, 12, 1], phone: [0, 7, 12, 1] }
  - { type: slider, entity: light.pendants, look: solid, at: [0, 8, 12, 2], phone: [0, 8, 12, 2] }
```

What you pick is only for the screen you are on, until the page loads again.

### A switch

A **Switch** is the device's name with a switch at the end. `state: true` adds a second line with its state, and `label: false` leaves only the switch.

### Pills, light chips and a solid slider

- A **Button** with `look: pill` is fully round, in the theme's main colour. For a device it takes that colour while it is on. `soft_pill` is the quiet one for the buttons beside it.
- `background: chip_light` is a solid light pill for a reading or a text on a photo. It is light in every theme, also in dark.
- A **Slider** with `look: solid` is one filled bar with an icon and its value inside.

## A list of rooms

Give a **Room** `layout: row` and it becomes a row for a list: an icon, the name and how many lights are on. The row lights up while a light is on, and a tap opens the room.

```yaml
type: custom:halcyon-canvas-card
rows: compact
gradient: { colors: [accent, card, cyan], strength: 30 }
pieces:
  - { type: name, text: Rooms, at: [0, 0, 12, 1] }
  - { type: room, layout: row, area: kitchen, icon: mdi:silverware-fork-knife, at: [0, 1, 12, 2] }
  - { type: room, layout: row, area: bedroom, icon: mdi:bed-outline, at: [0, 3, 12, 2] }
  - { type: button, look: pill, name: All rooms, icon: mdi:plus, tap_action: { action: navigate, navigation_path: /dashboard-home/rooms }, at: [0, 5, 12, 2] }
```

## A style in one tap

With nothing picked, **Look** starts with ten styles for the whole card. **Glow**, **Ocean**, **Forest**, **Berry** and **Sunset** use your theme's own colours, so they fit every theme, light and dark. **Night**, **Dusk** and **Paper** look the same in every theme, and the words on them stay readable. **Glass** lets the page show through. A style only sets the background, gradient, `see_through` and `glass`, so you can change any of it after.

Colours of your own that are on the card already are next to the theme's wherever you pick a colour.

## A gradient behind the card

`gradient` gives the card two or three colours that run into each other. In the editor it is under the whole card's **Look** tab.

```yaml
type: custom:halcyon-canvas-card
gradient:
  colors: [accent, card, blue]
  direction: down
  strength: 25
pieces:
  - { type: name, text: Good evening }
```

Colours by name follow the theme, in light and dark, and are mixed softly into the card's own colour. `strength` says how much. `card` is the card's own colour. A colour of your own, such as `"#ffd6a5"`, is used as it is, and the text turns dark or light when that reads better. Every other Halcyon card takes the same under `look`: see [Style one card](../themes/card-style.md).

## A home map

Three pieces build a map of your home: a floor plan with rooms that light up, or a map of your network with what is up and what is down.

<img src="../screenshots/canvas-home-map.webp" width="820" alt="Two Canvas cards. A floor plan: the living room and kitchen lit yellow by their lights, the bedroom green and the L-shaped office orange by their temperature, and spots for lamps, motion, a lock and a temperature. A network map: the internet and the router joined by a moving line, a NAS that is down in red with a red dashed line to it, and a phone at home on the Wi-Fi">

- A **Room** is a box (or a circle, or any shape) with its name, its temperature and how many lights are on. Give it an `area` and it finds its own lights, motion sensors and temperature. It lights up in yellow while its lights are on, stronger the more are on, and gets a coloured outline while there is motion. A tap opens a pop-up with the room's readings and a button for each light and device in it.
- A **Spot** is one device on the map, as a round marker. It fills with colour while the device is on, pulses while a motion sensor sees something, shows a sensor's number inside, and turns red when the device is down.
- A **Line** goes across its space, down it or corner to corner. Make it thick for a wall. With a device, it is coloured while the device is on, dashed while it is off and red while it is down, and with `flow` it moves, like data or power going along it.

Pieces on a room belong to it, as they do on a picture: they move with the room in the editor, and rooms, lines and pictures can lie over other pieces without pushing them away.

On the grid, rooms make room for each other. Make one larger and the room next to it gets smaller, as if you moved the wall between them. When less than half of it would be left, it goes below instead. Move a room onto another and the two trade places if they fit, otherwise the other goes below. A room that already lies inside a larger one stays there, and a room with its own `shape` may reach into another. To overlap rooms on purpose, choose [Free](#place-pieces-freely).

A card with a room or a line keeps its shape on a phone, only smaller, until you arrange it for phones yourself.

### Start from your rooms

On an empty card, select **A map of my rooms**. The editor puts a room for each of your areas on the card, on 24 columns with small rows, so they are easy to place. Drag each one to where it is in your home and pull its corners to its size. Then add a **Spot** for a lamp, a lock or a sensor, and drop it on its room.

To trace a drawing of your home, put it behind everything (the whole card's **Picture** tab) and lay the rooms on it.

### A floor plan

```yaml
type: custom:halcyon-canvas-card
columns: 24
rows: compact
pieces:
  - { type: room, area: living_room, corners: 6, at: [0, 0, 11, 8] }
  - { type: room, area: kitchen, corners: 6, at: [11, 0, 7, 5] }
  - { type: room, area: hall, corners: 6, at: [11, 5, 7, 3] }
  - { type: room, area: bedroom, color_by: temperature, corners: 6, at: [18, 0, 6, 8] }
  - type: room
    area: office
    color_by: temperature
    shape: [[0, 0], [100, 0], [100, 100], [45, 100], [45, 55], [0, 55]]   # an L, in percent of its space
    at: [0, 8, 14, 6]
  - { type: room, area: bathroom, corners: 6, at: [14, 8, 10, 6] }
  - { type: spot, entity: light.sofa_lamp, at: [2, 4, 2, 2] }
  - { type: spot, entity: binary_sensor.living_room_motion, icon: mdi:motion-sensor, at: [8, 1, 2, 2] }
  - { type: spot, entity: lock.front_door, at: [15, 6, 2, 2] }
  - { type: spot, entity: sensor.office_temperature, at: [10, 11, 3, 3] }
```

Without an `area`, give a room its own `lights`, `motion` and `temperature`. `color_by: temperature` colours it blue below 18 °C, green up to 25 °C, then orange and red (`cold` and `warm` move those). `shape` takes `round`, or a list of corners in percent for a room that isn't a box.

### A network map

A room with a device, such as a connectivity sensor from your router or a ping sensor, is coloured while the device is on and turns red when it is down.

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: room, entity: binary_sensor.internet, name: Internet, icon: mdi:web, at: [4, 0, 4, 2] }
  - { type: spot, entity: sensor.internet_ping, show: value, at: [8, 0, 2, 2] }
  - { type: line, entity: binary_sensor.internet, direction: down, flow: true, at: [5, 2, 2, 1] }
  - { type: room, entity: binary_sensor.router, name: Router, icon: mdi:router-wireless, at: [4, 3, 4, 2] }
  - { type: line, entity: binary_sensor.nas, direction: diagonal_up, at: [2, 5, 3, 1] }
  - { type: line, entity: binary_sensor.home_server, direction: down, at: [5, 5, 2, 1] }
  - { type: line, entity: binary_sensor.access_point, direction: diagonal, at: [7, 5, 3, 1] }
  - { type: room, entity: binary_sensor.nas, name: NAS, icon: mdi:nas, at: [0, 6, 4, 2] }
  - { type: room, entity: binary_sensor.home_server, name: Home server, icon: mdi:server, at: [4, 6, 4, 4] }
  - { type: room, entity: binary_sensor.access_point, name: Wi-Fi, icon: mdi:wifi, at: [8, 6, 4, 4] }
  - { type: spot, entity: device_tracker.phone, icon: mdi:cellphone, label: true, at: [8, 8, 2, 2] }
  - { type: spot, entity: device_tracker.laptop, icon: mdi:laptop, label: true, at: [10, 8, 2, 2] }
```

A device counts as down when it is unavailable, when a connectivity sensor is off, or when a problem sensor is on.

## Graphs with several lines, and bars

Give a **Graph** piece `entities` instead of an `entity` and it draws a line for each, on one scale over the same hours, with each one's name, colour and value now on top. Each can be an entity ID or `{ entity, name, color }`; a line without a colour takes the next one in turn.

With `style: bars` a graph draws a bar for each hour, day, week or month (`period`) from Home Assistant's long-term statistics, `count` of them, the one now last. For a meter that counts up, such as energy, a bar is how much it went up in that period; for anything else it is the average. `stat: sum`, `mean` or `max` chooses for you. Several entities stand side by side in each period. An hour is an hour as Home Assistant keeps them, which is half past to half past where the clock is half an hour off, such as in India.

A **Bars** piece shows readings as bars across, each with its name and value, against the largest of them (or 100 for percentages, or your own `max`: a number or an entity). `sort: desc` puts the largest first and `count` keeps that many. With one entity it is a single meter, such as a CPU at 45%.

<img src="../screenshots/canvas-graphs.webp" width="820" alt="A Canvas card: three temperature lines named Living room, Bedroom and Outdoors with their values on top; bars of grid and solar energy for each of the last seven days; four devices' power as bars across, largest first; and a CPU meter at 45%">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: graph
    entities: [sensor.living_room_temperature, sensor.bedroom_temperature, { entity: sensor.outside_temperature, name: Outdoors }]
    at: [0, 0, 12, 4]
  - type: graph
    entities: [sensor.grid_energy, { entity: sensor.solar_energy, color: yellow }]
    style: bars
    period: day
    at: [0, 4, 12, 4]
  - { type: bars, entities: [sensor.tv_power, sensor.fridge_power, sensor.desk_power, sensor.washer_power], sort: desc, at: [0, 8, 8, 4] }
  - { type: bars, entity: sensor.cpu_usage, at: [8, 8, 4, 2] }
```

Bars by period need the sensor in long-term statistics: it needs a `state_class`. In the editor, **Style** switches a graph between a line and bars, and **More lines** adds a reading to it.

## Weather

A **Weather** piece shows a weather entity. On its own it is the sky's icon, the temperature now and the sky in words, with today's high and low. With `show: hours` or `show: days` it is a strip of the next hours or days from Home Assistant's forecast instead, `count` of them, with the same icons as the [Weather card](weather.md), each day's low, and the chance of rain where it is 30% or more.

<img src="../screenshots/canvas-weather.webp" width="820" alt="A Canvas card named Outside: a rain cloud with 12° and Rain, H 14°, L 8°, a strip of the next six hours with their icons, temperatures and chance of rain, and under it a strip of the next seven days with highs and lows">

```yaml
type: custom:halcyon-canvas-card
pieces:
  - { type: name, text: Outside, at: [0, 0, 6, 1] }
  - { type: weather, entity: weather.home, at: [0, 1, 6, 3] }
  - { type: weather, entity: weather.home, show: hours, count: 6, label: true, name: Next hours, at: [6, 0, 6, 4] }
  - { type: weather, entity: weather.home, show: days, count: 7, at: [0, 4, 12, 3] }
```

With `layout: rows` (**Under each other** in the editor) the hours or days are a list instead of a strip, with the whole name of the day. `icons: color` gives the icons colours: blue for rain, yellow for sun.

A tap shows more about the weather. Not every weather integration has a forecast by the hour; when it has none, the strip says so.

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
| Step up or down | `{ action: step }` for up, `{ action: step, by: down }` for down, or your own step such as `by: 0.5` or `by: -10`. See [Buttons that go up or down](#buttons-that-go-up-or-down) |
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

The **Visibility** tab shows a piece always, only while a device is on or off, only while a reading is above or below a number, only while a device says one of a few things, or only on phones or bigger screens. While a piece is hidden, the editor draws it faint so you can still change it.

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

**Only while a device says…** is for anything with more than on and off: an umbrella only while it rains, a picture for each mode of your home, a note while the washing machine is done. Pick the device, then everything it may say:

```yaml
type: custom:halcyon-canvas-card
pieces:
  - type: text
    text: Take an umbrella
    at: [0, 0, 12, 1]
    visibility:
      - { condition: state, entity: weather.home, state: [rainy, pouring, lightning-rainy] }
```

## On a phone

On a narrow card, the pieces stack by themselves in reading order: small ones two to a row, the rest at full width. Pieces on a picture stay on it. A [home map](#a-home-map), a card with a room or a line, keeps its shape instead, only smaller. So does a card with [pieces placed freely](#place-pieces-freely).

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
| `layout` | `free` | Pieces go anywhere, also on top of each other, and the arrangement grows and shrinks with the card. Empty: they take whole cells. See [Place pieces freely](#place-pieces-freely) |
| `fluid` | true/false | Pieces change their layout with their size. See [Cards that change with their size](#cards-that-change-with-their-size) |
| `groups` | a name for each group, with `name`, `layout`, `gap`, `align`, `columns` | How the editor lays out the pieces of a group. `layout`: `row`, `column` or `grid`, with `layout: free`. `gap`: pixels between them, empty is 8. `align`: `center`, `end` or `stretch`, empty is the top or left. `columns`: 1 to 6 for a grid, empty is 2. See [Rows, columns and grids that keep in line](#rows-columns-and-grids-that-keep-in-line) |
| `columns` | 4 to 24 | How many columns the card is divided into. Empty: 12 |
| `rows` | `compact`, `normal`, `roomy` | How tall a row is: 32, 40 or 52 pixels. Empty: normal |
| `row_height` | 20 to 120 | Your own row height in pixels, when `rows` isn't set |
| `min_rows` | number, up to 60 | The card is at least this many rows tall. Empty: as tall as its pieces |
| `background` | a colour, or `none` | The card's colour. `none`: no card, only the pieces |
| `gradient` | `colors`, `direction`, `strength`, or just a list of colours | Two or three colours behind the card. `direction`: `down`, `up`, `right`, `left`, `diagonal`, `diagonal_up` or degrees. `strength`: 5 to 100, empty is 25. See [A gradient behind the card](#a-gradient-behind-the-card) |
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
| `at` | `[column, row, width, height]` | Where it goes, counted in columns and rows from 0. With `layout: free`, parts of a cell work too, such as `2.5`. Empty: the first free spot |
| `phone` | `[column, row, width, height]` | Where it goes on a narrow card. Empty: it stacks by itself |
| `entity` | entity | The device or reading it shows |
| `name` | text | Your own name. Empty: the device's |
| `tap_action` | action | What a tap does. See [What a tap does](#what-a-tap-does) |
| `popup` | options and `pieces` | The pop-up for `tap_action: { action: popup }` |
| `visibility` | conditions | When it shows. See [Show a piece only sometimes](#show-a-piece-only-sometimes) |
| `group` | text | The group it belongs to, moved and picked as one in the editor. See [Several pieces at once](#several-pieces-at-once) |
| `locked` | true/false | The editor won't move it |
| `confirm` | `twice` | The first tap only asks; a second within 4 seconds does it. `confirm_text` changes what it asks. For a pop-up question instead, see `confirmation` in [What a tap does](#what-a-tap-does) |
| `size` | `s`, `m`, `l`, `xl` | Size of the text and icon. Empty: l |
| `text_size` | 6 to 200 | The text's size in pixels, the same however big the piece is. Empty: the text grows and shrinks with the piece. With `layout: free` it is the size on a card 560 pixels wide, as in the editor, and it grows and shrinks with the card |
| `label_size` | 6 to 100 | The size of the small text under a reading, clock, weather or progress, in pixels. Empty: it grows and shrinks with the piece |
| `align` | `left`, `center`, `right` | Where the text goes in its space |
| `color` | a colour | The text's colour, or the colour of a button and a slider when on, and of a ring's or stages' progress |
| `background` | `tile`, `chip`, `chip_light`, or a colour | A soft box, a small fully rounded pill (name, text, reading, clock and button), a pill that is light in every theme for on a photo, or a colour behind it. On a button a colour fills the button while it is off, with text that reads on it from a strength of 60 |
| `background_strength` | 5 to 100 | How strong that colour is. Empty: 22 |
| `corners` | 0 to 200 | Round corners, in pixels |
| `padding` | 0 to 60 | Space inside, in pixels. With `layout: free`, this, `corners`, `letter_spacing`, borders and thickness grow and shrink with the card too |
| `opacity` | 5 to 100 | 100 is solid |
| `border`, `border_color` | `thin`, `medium`, `thick`; a colour | A border |
| `shadow` | `soft`, `strong` | A shadow |
| `font` | `rounded`, `serif`, `mono`, `narrow`, `hand` | Another font. Empty: the theme's |
| `bold`, `italic`, `caps` | true/false | Heavier (`bold: false` is lighter), slanted, or all capitals |
| `weight` | 100 to 900 | An exact weight for the text, instead of `bold` |
| `letter_spacing` | -5 to 30 | Space between letters, in pixels |
| `fluid` | true/false | Changes its layout with its size, or never does, whatever the card says. See [Cards that change with their size](#cards-that-change-with-their-size) |
| `rotate` | -180 to 180 | Turns it, in degrees |
| `edges` | true/false | A piece along a side of the card reaches over the empty border, up to the card's own edge. For shapes, pictures, moving weather, your own files and whole cards |
| `changes` | list | Other looks while something holds. Each has `when`, a list of conditions, and any looks of the piece. See [Pieces that change with a device](#pieces-that-change-with-a-device) |
| `motion` | `spin`, `swing`, `float`, `slide`, `pulse`, `shake` or `blink` | How it moves. In a change, `none` stops it. See [Pieces that move](#pieces-that-move) |
| `motion_speed` | `slow` or `fast` | Empty: normal |
| `motion_while` | `"on"` | Moves only while its `entity` is on |

### Options for one kind of piece

| Piece | Option | What it does |
| --- | --- | --- |
| Name, text | `text` | What it says. A text piece can hold a template, and the value of any device as `{sensor.x}`, `{sensor.x.attribute}` or `{sensor.x:1}` for decimals. See [Text with the values of your devices](#text-with-the-values-of-your-devices) |
| Reading | `attribute` | Shows an attribute instead of the state |
| Reading | `precision` | Decimals |
| Reading | `unit` | `false` hides the unit; a text replaces it |
| Reading | `label`, `label_on_top` | `label: false` hides the name; `label_on_top: true` puts it above |
| Reading | `with_icon` | An icon in front |
| Reading | `value` | A template to show instead of the device's state |
| Reading | `format` | `time` says a date and time as "9:00 PM", "Tomorrow 1:00 PM" or the weekday |
| Reading | `label_icon` | A small icon after the name, such as `mdi:pencil-outline` to say a tap edits it |
| Reading, button | `states` | Your own word for each state, such as `{ "on": Camera on, "off": Camera off }`. A template works |
| Button, icon, reading | `icon` | Your own icon, such as `mdi:lamp` |
| Button | `look` | `filled`, `outline`, `plain`, `round`, `pill` (fully round, in the main colour) or `soft_pill` (fully round and quiet) |
| Button | `layout` | `stack` puts the icon above the name |
| Button | `state`, `show_icon` | `false` hides the state, or the icon |
| Icon | `circle` | Puts it in a circle |
| Slider | `direction` | `up` makes it stand |
| Slider | `thin`, `values` | A thinner bar; `values: false` hides the name and value |
| Slider | `look` | `solid`: one filled bar with an icon and the value inside |
| Slider | `icon`, `show_icon` | With `look: solid`: its own icon, or `false` for none |
| Switch | `entity`, `name` | What it switches, and its name |
| Switch | `label`, `state` | `label: false` leaves only the switch; `state: true` adds a line with its state |
| Switch | `with_icon`, `icon` | An icon in front, and your own icon |
| Player | `entity`, `image` | The player, and a picture for when nothing has one |
| Player | `label`, `times`, `controls` | `false` hides what plays, or the times; `controls: true` adds previous, play and next |
| Player | `color` | The ring's colour. Empty: the accent |
| Device switcher | `entities` | The devices, the first one being the one the card is built for: entity IDs, or `{ entity, name, image }` each |
| Device switcher | `arrows` | `false` leaves only the drop-down |
| Callout | `entity`, `attribute` | The device or reading it shows, or one of its attributes |
| Callout | `text`, `value` | Your own words, or a template, instead of a device |
| Callout | `label`, `unit` | `false` hides the name under it, or the unit |
| Callout | `place` | Where the label sits: `top left`, `top`, `top right`, `left`, `center`, `right`, `bottom left`, `bottom` or `bottom right` |
| Callout | `point` | Where the line ends: `[left, top]` in percent of the piece |
| Graph | `hours` | How far back it goes. Empty: 24 |
| Graph, Bars | `entities` | Several readings: entity IDs, or `{ entity, name, color }` each. A graph draws a line for each |
| Graph | `style` | `bars`: a bar for each `period` from long-term statistics |
| Graph | `period` | With bars: `hour`, `day`, `week` or `month`. Empty: `day` |
| Graph | `count` | With bars: how many periods (2 to 60). Empty: 24 hours, 7 days, 8 weeks or 12 months |
| Graph | `stat` | With bars: `sum` (how much a total went up), `mean` or `max`. Empty: `sum` for a meter that counts up, else `mean` |
| Graph | `labels` | With bars: `false` leaves out the times under them |
| Graph | `fill`, `label` | `false` takes away the fill, or the name and value on top |
| Graph | `line` | `s`, `m` or `l`: how thick the line is |
| Clock | `show` | `time` or `date`. Empty: both |
| Bars | `sort` | `desc` (largest first) or `asc`. Empty: as listed |
| Bars | `max` | What a full bar is: a number or an entity. Empty: the largest, 100 for %, or for one number helper its own maximum |
| Bars | `count` | How many rows at most |
| Bars | `label` | `false` leaves out the names |
| Moving weather | `entity` | A `weather` entity to follow, or anything that turns on and off, to show it only while that is on |
| Moving weather | `look` | `rain`, `snow`, `clouds`, `sun`, `stars`, `lightning` or `fog`, or a list of them. Empty: what the weather is, or rain without a weather entity |
| Moving weather | `amount` | `light` or `heavy`. Empty: normal |
| Moving weather | `speed` | `slow` or `fast`. Empty: normal |
| Your own file | `src` | A web address, `/local/` and a file name, an upload, or `weather` for footage of the weather of its `entity`. `{sensor.x}` in it becomes what that device says |
| Your own file | `svg` | The code of an SVG drawing, in place of `src`. It can hold a template |
| Your own file | `fit` | `fill` fills the space and may cut off its sides. Empty: shown whole |
| Your own file | `dim` | 0 to 80. Darkens it, so words on it read better |
| Weather | `entity` | A `weather` entity |
| Weather | `show` | `hours` or `days`: a strip of the forecast. Empty: the weather now |
| Weather | `layout` | `rows`: the hours or days under each other. Empty: beside each other |
| Weather | `icons` | `color`: icons in colour. Empty: the theme's |
| Weather | `count` | How many hours (2 to 24) or days (2 to 10). Empty: 6 hours, 5 days |
| Weather | `high_low` | `false` leaves today's high and low out of the weather now |
| Weather | `rain` | `false` leaves out the chance of rain |
| Weather | `label`, `precision` | `true` puts the name above it; decimals of the temperatures |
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
| Ring | `stage_colors` | `true` colours the ring with the `color` of the stage it is in, taken from the card's Stages piece. Or a list of `{ from, color }` of its own, or `{ percent, color }` for a percent of the goal, such as green, then orange from 80 and red from 100. It stays the `color_done` colour once it reaches the goal |
| Stages | `stages` | The list. Each has `from` (where it starts, in hours with `since`), and any of `name`, `icon`, `text`, `url` (a source, `https://` only), `source` (the link's name) and `color` (the stage's colour on the bar, and for its icon and "Now" line, such as `cyan` or `#ff8800`; empty: the piece's colour) |
| Stages | `note` | A line under the bar, such as where the facts come from |
| Stages | `view` | `now` shows only the stage it is in and when the next one starts |
| Days | `entity` | What was on: a switch, a helper, a binary sensor. Or a number: a sensor, a number helper, a counter |
| Days | `days` | How many days, 3 to 31. Empty: 7 |
| Days | `per_day` | `total` adds up all the time on in a day. Empty: the longest stretch that ended that day. For a number: `max` or `min`. Empty: the day's last value |
| Days | `goal` | Hours, or for a number its own unit: a number or a number entity. Draws a line, fills the bars that reach it and counts a streak |
| Days | `under_goal` | For a number: `true` counts a day at or under the goal, as for calories |
| Days | `unit`, `precision` | For a number: your own unit, and decimals |
| Days | `stats` | `false` hides the streak, average and longest (highest, for a number) |
| Days | `stage_colors` | `true` colours each bar with the `color` of the stage its hours reached, from the card's Stages piece. Or a list of `{ from, color }` of its own, or `{ percent, color }` for a percent of the goal, which also colours the bars of a number such as calories |
| Timeline | `entity` | What was on: a switch, a helper, a binary sensor or any device with an on and an off. Its history gives the bars |
| Timeline | `since` | A date and time helper: when the one running now began, for a timer you can move. Empty: when it was turned on |
| Timeline | `template` | Your own list instead: a JSON list of `{ start, end }`, where one without `end` is running |
| Timeline | `days` | How many rows, 3 to 31. Empty: 7 |
| Timeline | `goal` | Hours, a number or a number entity. For stage colours given as a percent of it |
| Timeline | `stage_colors` | `true` colours each bar with the `color` of the stage its hours reached, from the card's Stages piece. Or a list of `{ from, color }` |
| Timeline | `stats` | `false` hides the average and the longest |
| Field | `entity` | An `input_number`, `input_text`, `number` or `text` |
| Field | `placeholder` | A hint in the empty box. A template works |
| Field | `label`, `unit` | `false` hides the name above the box, or a number's unit |
| Field | `clear` | `true` empties the box once it is set |
| Field | `send` | `true`, or an icon such as `mdi:plus`: a button that sets it |
| Field | `enter_action` | An action to run right after it is set |
| List | `items` | Your own rows: `words \| value` lines, or `{ text, value, icon }` |
| List | `template` | A template with a row a line, or a JSON list |
| List | `entity`, `attribute` | An attribute that holds a list |
| List | `reverse`, `max` | The last row on top; only this many rows |
| List | `icon`, `empty`, `dividers` | An icon on every row; what it says when there are none; `false` takes away the lines between rows |
| Choice | `entity` | A `select`, `input_select`, `climate`, `fan`, `humidifier` or `water_heater` |
| Choice | `attribute` | Which list of a thermostat: `hvac_modes`, `fan_modes`, `swing_modes` or `preset_modes`. Empty: its modes |
| Choice | `options` | Pills of your own instead: each with `name`, `icon`, `tap_action` and `active` (a condition that lights it), or `option` (a value of the device's list to pick) |
| Choice | `options_template` | Pills from a template that answers a JSON list of `{ name, icon, data }`. A tap runs the piece's `tap_action`, with each pill's `data` added to its `data`. For pills that come from your own history, such as foods you eat often |
| Choice | `hide` | Options of the device to leave out, such as `[heat_cool]` |
| Choice | `names`, `icons` | Your own name or icon for an option, such as `{ fan_only: Fan }` |
| Choice | `layout` | `row`, `grid` or `dropdown`. Empty: row |
| Choice | `columns` | With `layout: grid`: how many pills to a row. Empty: up to 3 |
| Choice | `label` | `true` puts the name above the pills |
| Choice | `show_icon`, `show_names` | `false` hides the icons, or the names (a pill with an icon only) |
| Device panel | `part` | The block: `head`, `target`, `tiles`, `modes`, `presets`, `speed`, `actions`, `now`, `remote`, `apps`, `speakers`, `chart`, `options`, `alert`, `status` or `hint`. See [Blocks](../adaptive-card/blocks.md#all-blocks) |
| Device panel | `scale` | The size of everything in it, 50 to 200 percent |
| Device panel | `text_size`, `small_size` | The size of the big text, such as the target temperature, and of the small text, in pixels |
| Device panel | `color`, `box_color` | The main colour, and the colour of its buttons and boxes |
| Device panel | `look`, `css` | Everything else [a card's look](../themes/card-style.md) can change, and your own styles inside it |
| Shape | `shape` | `box`, `circle`, `half_circle`, `quarter_circle`, `ring`, `arc`, `triangle`, `diamond`, `pentagon`, `hexagon`, `octagon`, `star` or `arrow`, or a list of corners in percent of its space. Empty: box |
| Shape | `direction` | Where a half circle, quarter circle, triangle or arrow points: `up`, `right`, `down` or `left` |
| Shape | `fill`, `fill_strength` | `false` leaves only the outline; how strong the fill is, 0 to 100 |
| Shape | `color_2`, `gradient_angle` | A second colour for a gradient, and how far it is turned, in degrees. Empty: downwards |
| Shape | `outline`, `outline_style`, `outline_color` | Pixels (up to 40); `solid`, `dashed` or `dotted`; its colour. Empty: no outline |
| Shape | `thickness`, `from`, `to`, `rounded` | Ring and arc: how thick, 1 to 50. Arc: where it starts and ends, in degrees clockwise from the top (empty: -90 to 90), and `false` for square ends |
| Shape | `stretch` | `true` fills its space, `false` keeps its shape |
| Shape, loader | `entity`, `color_off` | A device it follows, and the colour while that is off |
| Shape, progress | `colors` | The colour by its number: a list of `{ from, color }` |
| Progress | `look` | `bar`, `steps`, `ring`, `half` or `gauge`. Empty: bar |
| Progress | `entity`, `attribute`, `value` | The device it follows, one of its attributes, or a number or a template instead |
| Progress | `min`, `max` | Where it is empty and full: a number, or a device that holds one, such as `input_number.goal`. Empty: the device's own, or 0 and 100 |
| Progress | `show_value`, `label` | `true` shows the number (a ring, half circle and gauge do unless it is `false`), and the name |
| Progress | `unit`, `precision` | Your own unit, or `false` for none; decimals |
| Progress | `direction`, `steps` | `up` makes a bar stand, `across` keeps it lying in a fluid card; how many steps, 2 to 60 |
| Progress | `thickness`, `rounded` | Pixels for a bar, 1 to 50 for the round ones; `false` for square ends |
| Progress | `color_2`, `track` | A second colour for a gradient; the colour of the empty part, or `false` for none |
| Loader | `look` | `spinner`, `dots`, `bars`, `pulse` or `line`. Empty: spinner |
| Loader | `speed`, `thickness` | `slow` or `fast`; how thick a spinner is, 2 to 40 |
| Loader | `when_off` | `hide`: it goes away while its device is off. Empty: it stands still |
| Table | `columns` | The names on top: a list, or `"Room \| Now"`. Empty: none |
| Table | `rows` | The rows. See [Tables](#tables) |
| Table | `template` | A template that makes the rows |
| Table | `lines`, `stripes` | `none` or `grid`, empty is lines between rows; `true` shades every other row |
| Table | `widths`, `column_align` | A share of the width for each column, such as `[2, 1, 1]`; `left`, `center` or `right` for each |
| Card | `card` | The whole card's configuration |
| Picture | `image` | The address of your own picture, instead of `entity` |
| Picture | `fit` | `whole`, `stretch` or `actual`. Empty: fills the space |
| Picture | `focus` | What stays in view: `top left`, `top`, `top right`, `left`, `center`, `right`, `bottom left`, `bottom` or `bottom right` |
| Picture | `zoom`, `dim`, `blur`, `gray` | Zoom (100 to 400), darker (0 to 90), blurred (pixels, up to 30), black and white |
| Picture | `shape` | `circle`, `cutout` (a see-through picture, with no box around it), or your own outline: a list of corners in percent of the picture |
| Picture | `when_off` | `dim` makes it dark and grey while its device is off |
| Picture | `shade` | A dark fade on one side, for text on it: `bottom`, `top`, `left` or `right` |
| Picture | `card_background` | `true` puts it behind the whole card |
| Background picture | `fade` | Fades it into the card: `bottom`, `top`, `left`, `right` or `edges` |
| Background picture | `tint`, `blend` | A colour over it, and how it mixes: `multiply`, `screen`, `overlay`, `soft-light` or `luminosity` |
| Room | `area` | An area, by its ID or name. The room finds its lights, motion sensors and temperature in it, and takes its name |
| Room | `layout` | `row`: a row for a list, with an icon, the name and how many lights are on |
| Room | `lights`, `motion`, `temperature` | Its own lights and motion sensors (lists), and temperature sensor, instead of the area's |
| Room | `entity` | A device that colours it while on and turns it red while down, such as a connectivity sensor |
| Room | `color_by` | `lights`, `temperature`, `state` (its `entity`) or `none`. Empty: its lights if it has any, else its `entity` |
| Room | `color`, `fill_strength` | The colour while lit or on (empty: yellow for lights, the accent for a device), and how strong, 5 to 100 |
| Room | `cold`, `warm` | With `color_by: temperature`: blue below `cold`, orange and red above `warm`. Empty: 18 and 25 °C (64 and 77 °F) |
| Room | `motion_color` | The outline's colour while there is motion. Empty: the accent |
| Room | `show` | What it says, a list of `name`, `temperature`, `lights` and `motion`. Empty: all four |
| Room | `shape` | `round`, or a list of corners in percent of its space, such as `[[0, 0], [100, 0], [100, 100], [0, 60]]`. Empty: a box |
| Room | `icon` | An icon before its name, such as `mdi:router-wireless` |
| Room | `outline`, `precision` | `false` takes away the outline; decimals of the temperature |
| Room | `tap_action` | Empty: a pop-up with its readings and a button for each light and device in it |
| Spot | `show` | `icon`, `value` (a number inside) or `dot`. Empty: a sensor's number, else its icon |
| Spot | `label` | `true` puts its name under it |
| Spot | `pulse` | `true` pulses while it is on. Empty: only a motion, occupancy or presence sensor |
| Spot | `color`, `icon`, `precision` | The colour while on (empty: yellow for a light, else the accent), its own icon, and decimals |
| Line | `direction` | `across`, `down`, `diagonal` (top left to bottom right) or `diagonal_up` (bottom left to top right). Empty: across |
| Line | `thickness` | `thin`, `medium`, `thick` (a wall), or pixels. Empty: 3 |
| Line | `style` | `solid`, `dashed` or `dotted`. Empty: solid, or dashed while its device is off |
| Line | `entity`, `color` | A device it follows: coloured while on, dashed while off, red while down; the colour while on |
| Line | `flow` | `true` moves along it while on, `reverse` the other way |

## When something doesn't work

- **A slider doesn't move.** It works with lights, covers, valves, players, fans, thermostats, water heaters, humidifiers and number helpers. With any other device it stays still.
- **A graph says "No history yet".** Home Assistant has no recorded numbers for that sensor in the time it covers. Check that the recorder keeps it.
- **A device panel is empty.** That device has nothing for the part you picked. Pick another one under **Which part**.
- **The card is taller than its pieces.** Open the whole card's **Layout** tab and select **Remove empty rows**, or turn **At least this tall** back to **As needed**.
- **On a phone it isn't the layout you made.** A phone has its own arrangement. Select **Phones** at the top of the editor to change it.
- **A room doesn't light up or has no temperature.** With an `area`, it only finds lights, motion sensors and temperature sensors that are in that area, or on a device in it, and not hidden. Check the area in Settings > Areas, or list them in `lights`, `motion` and `temperature`.
- **A button, slider or forecast is squeezed.** Turn on **Fluid** in the whole card's **Layout** tab. See [Cards that change with their size](#cards-that-change-with-their-size).
- **A fluid piece doesn't change.** It has a layout of its own (`layout: stack`, a round or pill look, or a `direction`), or **Change layout with its size** is set to **No** in its **Look** tab. With **Free**, a piece changes when you resize it, not when the card gets narrower.
- **A plus or minus does nothing.** **Step up or down** needs a device a slider could move. A thermostat that is off, or keeps a range, has no one target to change.
- **A Spot stays grey.** Only a device that can be on lights it up, such as a light, a switch, a motion sensor or a person at home. A sensor shows its number instead.

## Related

- [The Adaptive card](../adaptive-card/README.md): a whole panel for one device that builds itself
- [Your own pop-ups](../popups/your-own.md): change what opens from every other card
- [Your own picture](../adaptive-card/picture.md): readings pinned on a picture, such as a floor plan, on the Adaptive card
- [Example layouts](../dashboards/example-layouts.md): whole dashboards to copy
- [The visual editor](../dashboards/visual-editor.md): how the other cards are edited
