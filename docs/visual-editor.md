# The visual editor

Every Halcyon card comes with a form, so you can set up a whole dashboard, colours and spacing included, without writing any YAML. The form uses plain words, starts with only the settings most people need, and shows the real card next to it as you work.

<img src="screenshots/editor-modern-light.webp" width="640" alt="The Welcome card's settings in the Modern theme: the form on the left with Simple and All settings at the top, and the card on the right under a tip">

- [Opening it](#opening-it)
- [How the editor is laid out](#how-the-editor-is-laid-out)
- [Simple and All settings](#simple-and-all-settings)
- [The preview](#the-preview)
- [Click the card to find a setting](#click-the-card-to-find-a-setting)
- [See a part in each state](#see-a-part-in-each-state)
- [Style](#style)
- [Lists and groups](#lists-and-groups)
- [More settings](#more-settings)
- [What each card's editor has](#what-each-cards-editor-has)
- [On a phone or tablet](#on-a-phone-or-tablet)
- [Keyboard and screen readers](#keyboard-and-screen-readers)
- [When you still need YAML](#when-you-still-need-yaml)

## Opening it

Press the pencil at the top right of a dashboard to switch to edit mode. Then press a card, or press its three dots and choose **Edit**.

To add a new card, press **Add card** and type "Halcyon". Every Halcyon card shows in the list with a short preview, and the Adaptive card explains what it does there, since it builds itself from whatever device you pick (see [The Adaptive card](device-panels.md)).

If your dashboard was made from a Halcyon layout, choose **Take control** first (see [Build the Home layout](home-layout.md#3-take-control-to-move-and-change-cards)). Until you do, Halcyon draws the cards itself and they can't be edited one by one.

## How the editor is laid out

The window has two halves.

On the left is the form. Home Assistant's own tabs sit at the top: **Config** holds the card's settings, **Visibility** decides when the card shows, and **Layout** sets its size on the page. Under them is a rounded bar with **Simple** and **All settings** on the left and the names of the form's parts after them, such as **Basics**, **Now playing**, **Style** and **More settings**. Press a name to jump to that part. The bar stays at the top while you scroll, so you can always get to another part.

On the right is the card itself, drawn from your real devices. Above it are the screen sizes, a tip, and for some cards the **Now**, **On** and **Off** buttons.

At the bottom, **Show code editor** switches to YAML and back, and **Save** keeps your changes. **Cancel** throws them away.

The editor takes its colours, corners and font from your Halcyon theme, so it looks at home in each one. The pictures on this page show it in Modern (light), Tactile and Mission.

## What this card needs

Some cards only do everything when something else is set up: an integration, a setting on the TV, or a permission on a phone. Those cards show a **What this card needs** box above the form. It checks your own devices, so it only lists what matters for the ones you picked:

- A tick: it's there.
- A warning sign: it's missing. The text says what to do. Where an integration would fix it, an admin gets a link that adds it in a new tab, and the box checks again when you come back.
- An "i": good to know, or something Halcyon can't see from here, such as a permission on a phone, so check it yourself.

The box is open while something is missing, and closed otherwise. What's missing doesn't stop you from saving: the rest of the card still works.

| Card | What it checks |
| --- | --- |
| Remote, and the Adaptive card for a TV | A remote whose keys Halcyon knows (or your own `commands`), a media player for what's playing, and whether the TV answers when it works [over ADB](adb.md). On an Android TV added another way, it says that ADB can stay off. The Remote card also says when app buttons can't work; the Adaptive card says what typing needs. |
| Adaptive card with Pi-hole parts | The Pi-hole integration. |
| Welcome and Media, with a `now` sensor | That the sensor is there, and that ADB answers when the TV has it, since such a sensor is often read over ADB. |
| People | A phone for each person, and location set to *Always* on it. |
| Camera with live video | That the camera streams. |
| Any card that asks for one kind of device | That Home Assistant has one at all. |

[Set up your TV](tv.md) explains the TV lines one by one. The Favourites card has its own notes, about [what each player can do](favorites.md#what-the-editor-tells-you).

## Simple and All settings

The editor opens in **Simple**. It shows the settings most people need, Style, and any part where you've already set something, so a new card asks for very little. Press **All settings** in the bar, or **Show all settings** under the form, to see everything the card can do. The editor remembers your choice in this browser.

A part that's folded shows how many of its settings you've changed, for example "Now playing · 6 set", so you can tell at a glance where your changes are. The same number shows next to its name in the bar.

Each setting has a short name and a line of help under it. When a setting is empty, the help says what the card does then, such as "Empty: your first name".

## The preview

The preview is the real card, drawn at the width it will have on your page and scaled to fit. If a card shows three tiles a row on the page, the preview shows three as well.

The switch above it shows the card at Home Assistant's own screen sizes, the same ones the **Screen** condition uses:

| Size | Screens | Shown at |
| --- | --- | --- |
| Mobile | under 768 px | 390 px |
| Tablet | 768 to 1023 px | 820 px |
| Desktop | 1024 to 1279 px | 1200 px |
| Wide | 1280 px and up | 1600 px |

When the size matches the screen you're on, the preview uses your own screen's width instead. The tooltip on each button says which. Your choice is remembered for the next card.

<img src="screenshots/editor-preview-mobile.webp" width="380" alt="The preview at Mobile size, with the Now, On and Off buttons beside the sizes">

Cards with things that turn on and off (Room, Devices, Light, Climate, Media, Modes, Adaptive, Remote, Vacuum and Security) have three more buttons beside the sizes:

- **Now** shows your devices as they are.
- **On** shows the card as if every device in it were on.
- **Off** shows it as if every one were off. A tile with a status line ("Recording 24/7") shows as off too.

<img src="screenshots/editor-now-on-off.gif" width="560" alt="The Devices card in the Mission theme, switched between Off, On and Now">

So you can style both looks without touching a switch.

> [!NOTE]
> Only the preview pretends. Nothing is sent to your devices, and you can't tap the preview while it shows On or Off.

The choice stays put while you change settings, so you can drag a colour and watch it land.

## Click the card to find a setting

The banner above the preview is a reminder that the card itself is a way into the form. Click a device, a reading or the card's title, and the form opens the part with that setting, scrolls to it and outlines it for a moment. In Simple, the editor switches to All settings first when the setting is hidden there. Anything you can click shows an outline when you point at it.

This is the quickest way to answer "where do I change that?": click the thing you want to change.

<img src="screenshots/editor-click-to-find.gif" width="560" alt="Clicking the outside temperature in the preview opens Small readings and outlines it; clicking a show in the Continue watching panel opens Now playing">

## See a part in each state

Some parts of a card only show at certain times. The Welcome card's **Now playing** panel, for example, looks different when nothing plays, when something plays, and when the card turns into the player.

When you open a part like that in the form, the preview outlines it, and the banner changes to offer each state:

- **As now**: your devices as they are.
- **Nothing playing**: as if every player were off.
- **Playing**: as if every player were playing. Only the players change; your lights and alarm stay as they are.
- **As the player**: the card as it looks when **Turn into the player** is on. This one shows even while that setting is off, so you can see what it would do before you turn it on.

<img src="screenshots/editor-part-states.gif" width="560" alt="Opening Now playing in the Tactile theme, then switching the preview between Nothing playing, Playing, As the player and As now">

As with **On** and **Off**, only the preview pretends. Close the part, or pick **As now**, to go back to your real devices.

## Style

Each card's **Style** part changes how that one card looks, without touching the theme or any other card.

<img src="screenshots/editor-style-mission.webp" width="600" alt="The Devices card's Style part in the Mission theme, with the preview set to Off">

- **Start from** sets a few fields at once: Compact, Airy, Flat, Outlined, Soft and round, or Bold. It's a starting point, so change anything after.
- **Colours**: the accent, the text on the accent, the card background, the tiles and fields inside it and the text on them, text, secondary text and the border, and **Gradients**: a soft shine on the buttons and tiles in colour, on or off for this card, or as picked in the theme menu. On a card with things that turn on and off, these come in three groups instead:
  - the card's own colours: background, text, secondary text and border;
  - **When on**: the background and the text of a tile or button that is on, and **Gradients**, since the shine only shows on tiles that are on;
  - **When off**: the same for one that is off.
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

<img src="screenshots/editor-style.webp" width="600" alt="The Style part with When on open, its Each kind and Each device groups, and When off below">

### Colours for each kind and each device

On the Room and Devices cards, **When on** and **When off** each have two more groups:

- **Each kind**: a colour for heating and cooling, fans and air, vacuums and mowers, TV and media, and locks and doors. Under **When on** these start at Halcyon's own colours for each kind. They show while **A colour for each kind** is on (it is, unless you turn it off in **More settings**). Under **When off** they start at the theme's tile colour.
- **Each device** (Room and Devices cards): a colour for one device's tile, such as a camera or a Pi-hole switch. It wins over its kind.

So a tile can have one colour while on and another while off. A tile with a status line ("Recording 24/7") uses the **When on** colours while it shows one. The text on each tile is picked to stay readable, dark on a light colour and white on a dark one.

<img src="screenshots/editor-off-colours.webp" width="600" alt="When off with Each device open: the TV dark and the bed light pale yellow in the Off preview">

A field that shows **Theme** has no colour of its own and follows the card. Pick a colour and it shows **Use theme**; press that to take the colour off again.

Each group (Colours, Shape and spacing, Text) has a switch at the end that takes just that group back to the theme. **Back to the theme's look** clears the whole Style part.

## Lists and groups

Settings that hold a list show as rows. The Adaptive card's own blocks are a good example: buttons, bars, alerts, links, ranked lists and boxes are all lists.

<img src="screenshots/editor-rows.webp" width="600" alt="Buttons and bars of a device panel as rows">

- **Add** puts a new row at the end.
- The pencil opens the row in a small dialog with its own fields.
- Drag the handle on the left to change the order.
- The bin removes the row.

Settings that hold a few values together, such as an energy tariff, a header button or a remote's keys, open as a group of fields instead.

Some values can hold more than their fields show, for example a remote key that runs a script instead of sending a command. Those keep a small YAML box, so editing in the form never drops anything.

## More settings

The last part of every form, **More settings**, has every other option the card reads: pop-ups, **Your own styles (CSS)**, titles, and the rarer options. Nearly every option in the [cards reference](cards.md) and the [Adaptive card guide](device-panels.md) is in the form too.

A switch shows what the card does when it's left out. **Weather video** is on by default, so its switch starts on. Turning it back on removes it from the YAML again.

## What each card's editor has

Every card has **Style** and **More settings**. This is what else you'll find, with All settings on. The first fields, before any part, are the ones you need to get going.

| Card | First fields | Parts |
| --- | --- | --- |
| Welcome, Home greeting, Wall clock | Name, the time, weather, your own message, small readings | Now playing, Apps on the TV, Background |
| Weather, Compact weather | Weather entity, name, picture | More settings has a picture for each kind of weather |
| Room | Devices, the page it opens | |
| Devices, All devices | Title, devices, look, tabs, search | |
| Light, Climate, Media, Vacuum | The device and its name (the dial for Climate, the battery for Vacuum) | Media's More settings has the list of what you watched and how a tap plays |
| Modes | Title, modes, look, columns | Text on the buttons |
| Energy | Name, devices | More settings has the tariff and the day and night prices |
| Sensor | The sensor, hours of history | How the value reads |
| People | People | More settings has zones and how far back the map goes |
| Security | Alarm, sensors, message, its button's action | |
| Agenda | Calendars, days | |
| Camera | Camera, name, live view, the page it opens | Frame (title and subtitle) |
| Favourites | Title, favourites, speakers, size, playing on several at once | |
| Remote | The TV, its player, name, app buttons | More settings has the keys |
| Network, Network totals, Network page | Name, the page it opens | Speed test, More rows |
| Page cards (Server page, Ad blocking page) | Icon, the device, its status | Main card, Side panel, and the header button under More settings |
| Adaptive, Server, Ad blocking | Device, kind of device | What it shows, Picture, Top button, Blocks, Your own blocks, Linked devices |

The Adaptive card has the most to set, and has [its own page](device-panels.md#in-the-visual-editor).

## On a phone or tablet

On a phone the preview sits above the form, a little under half the screen tall, with the whole card scaled into it, so you see the card before you scroll down to the fields. The size switch shows icons only. Each one has a name that a screen reader reads out.

<img src="screenshots/editor-phone-mission.webp" width="300" alt="The Welcome card's settings on a phone, in the Mission theme: the whole card in the preview at the top, the form under it">

On a tablet the form and the preview sit side by side. When the preview is too narrow for the size names, the switch shows icons only there too.

<img src="screenshots/editor-tablet-light.webp" width="480" alt="The Welcome card's settings on a tablet">

## Keyboard and screen readers

Every part of the form can be reached with Tab. The focused field, button or card shows a ring in the theme's accent. The size switch, the state buttons and the colour fields have names that screen readers read out, such as "Accent, hex code" and "Accent: quick colours".

## When you still need YAML

Only a few things don't have a field:

- whole cards placed inside a page card (`card`, `side` and `more`), since they're cards of their own;
- a few rarely used internal options of the Adaptive card.

For those, press **Show code editor** at the bottom of the form. You can switch back to the form at any time, and what you wrote in YAML stays.

## Something looks wrong?

If a field doesn't save or the preview doesn't match the page, see [When a card doesn't work](reporting-problems.md).
