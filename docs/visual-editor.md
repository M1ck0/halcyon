# The visual editor

Every Halcyon card has a form. You can build a whole dashboard, colours and spacing included, without opening the code editor. This page shows how the form is laid out and what each part does.

![The Devices card's settings, with the jump bar at the top and the preview on the right](guide/6-card-editor.webp)

## Opening it

Press the pencil at the top right of a dashboard to switch to edit mode. Point at a card and press it, or press its three dots and **Edit**. For a new card, press **Add card** and type "Halcyon" to see all nineteen.

If your dashboard was made from a Halcyon layout, choose **Take control** first (see [Build the Home layout](home-layout.md#3-take-control-to-move-and-change-cards)). Until then Halcyon draws the cards itself and they can't be edited one by one.

## Finding your way

A long form is split into parts, such as **Basics**, **Now playing**, **Style** and **More settings**. The bar at the top of the form lists them. Press one to jump there. The bar stays at the top while you scroll.

A part that's folded shows how many of its settings you've changed, for example "Now playing · 6 set", so you can tell at a glance where your changes are. The same number shows next to its name in the bar.

Each setting has a short name and a line of help under it. When a setting is empty the help says what the card does then, such as "Empty: your first name".

## The preview

The preview on the right is the real card, drawn at the width it will have on your page and scaled to fit. If a card shows three tiles a row on the page, the preview shows three as well.

![The preview at Mobile size, with the Now, On and Off buttons beside the sizes](screenshots/editor-preview-mobile.webp)

The switch above it shows the card at Home Assistant's own screen sizes, the same ones the **Screen** condition uses:

| Size | Screens | Shown at |
| --- | --- | --- |
| Mobile | under 768 px | 390 px |
| Tablet | 768 to 1023 px | 820 px |
| Desktop | 1024 to 1279 px | 1200 px |
| Wide | 1280 px and up | 1600 px |

When the size matches the screen you're on, the preview uses your own screen's width instead. The tooltip on each button says which. Your choice is remembered for the next card.

Cards with things that turn on and off (Room, Devices, Light, Climate, Media, Modes, Control, Remote, Vacuum and Security) have three more buttons beside the sizes: **Now**, **On** and **Off**. **On** shows the card as if every device in it were on, and **Off** as if every one were off, so you can style both without touching a switch. In **Off**, a tile with a status line ("Recording 24/7") shows as off too. Only the preview pretends: you can't tap it while it does, and nothing is sent to your devices. The choice stays put while you change settings, so you can drag a colour and watch it land.

## Style

Each card's **Style** part changes how that one card looks, without touching the theme or any other card.

![The Style part with When on open, its Each kind and Each device groups, and When off below](screenshots/editor-style.webp)

- **Start from** sets a few fields at once: Compact, Airy, Flat, Outlined, Soft and round, or Bold. It's a starting point, so change anything after.
- **Colours**: the accent, the text on the accent, the card background, the tiles and fields inside it and the text on them, text, secondary text and the border. On a card with things that turn on and off, these come in three groups instead:
  - the card's own colours: background, text, secondary text and border;
  - **When on**: the background and the text of a tile or button that is on;
  - **When off**: the same for one that is off.
- **Shape and spacing**: the card's corners, the corners inside it, padding, spacing between tiles, border width and shadow.
- **Text**: font, weight and the size of the whole card.

Every colour field has a swatch that opens your system's colour picker, a box for the hex code (type it or paste it), and a row of quick colours. The quick colours start with the theme's own, so a card can match the rest of the dashboard in one click. **Use theme** puts the theme's colour back.

The fields start at what the card shows now, so you always edit from the current look. Only what you change is saved. Anything you leave alone keeps following the theme, in light and dark mode.

A card only lists what it can show. The Camera card has no tiles, for example, so it has no tile colours.

### Colours for each kind and each device

On the Room and Devices cards, **When on** and **When off** each have two more groups:

- **Each kind**: a colour for heating and cooling, fans and air, vacuums and mowers, TV and media, and locks and doors. Under **When on** these start at Halcyon's own colours for each kind. They show while **A colour for each kind** is on (it is, unless you turn it off in **More settings**). Under **When off** they start at the theme's tile colour.
- **Each device**: a colour for one device's tile, such as a camera or a Pi-hole switch. It wins over its kind.

So a tile can have one colour while on and another while off. A tile with a status line ("Recording 24/7") uses the **When on** colours while it shows one. The text on each tile is picked to stay readable, dark on a light colour and white on a dark one.

![When off with Each device open: the TV dark and the bed light pale yellow in the Off preview](screenshots/editor-off-colours.webp)

A field that shows **Theme** has no colour of its own and follows the card. Pick a colour and it shows **Use theme**; press that to take the colour off again.

Each group (Colours, Shape and spacing, Text) has a switch at the end that takes just that group back to the theme. **Back to the theme's look** clears the whole Style part.

## Lists and groups

Settings that hold a list show as rows. Device panels are a good example: buttons, bars, alerts, links, ranked lists and boxes are all lists.

![Buttons and bars of a device panel as rows](screenshots/editor-rows.webp)

- **Add** puts a new row at the end.
- The pencil opens the row in a small dialog with its own fields.
- Drag the handle on the left to change the order.
- The bin removes the row.

Settings that hold a few values together, such as an energy tariff, a header button or a remote's keys, open as a group of fields instead.

Some values can hold more than their fields show, for example a remote key that runs a script instead of sending a command. Those keep a small YAML box, so editing in the form never drops anything.

## More settings

The last part of every form, **More settings**, has every other option the card reads: pop-ups, custom CSS, titles, and the rarer options. Nearly every option in the [cards reference](cards.md) and the [device panels guide](device-panels.md) is in the form too.

A switch shows what the card does when it's left out. **Weather video** is on by default, so its switch starts on. Turning it back on removes it from the YAML again.

## On a phone or tablet

On a phone the preview sits above the form, a little under half the screen tall, with the whole card scaled into it, so you see the full card before you scroll down to the fields.

On a tablet the form and the preview sit side by side. When the preview is too narrow for the size names, the switch shows icons only. Point at one to see its name.

![The Welcome card's settings on a tablet](screenshots/editor-tablet-light.webp)

## Keyboard and screen readers

Every part of the form can be reached with Tab. The focused field, button or card shows a ring in the theme's accent. The size switch and the colour fields have names that screen readers read out, such as "Accent, hex code" and "Accent: quick colours".

## When you still need YAML

Only a few things don't have a field:

- whole cards placed inside a page card (`card`, `side` and `more`), since they're cards of their own;
- a few rarely used internal options of device panels.

For those, press **Show code editor** at the bottom of the form. You can switch back to the form at any time, and what you wrote in YAML stays.

## Something looks wrong?

If a field doesn't save or the preview doesn't match the page, see [When a card doesn't work](reporting-problems.md).
