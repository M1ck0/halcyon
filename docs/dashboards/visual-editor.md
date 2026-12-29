[Docs](../README.md) › [Dashboards](README.md) › The visual editor

# The visual editor

Every Halcyon card has a form, so you can set up a whole dashboard, colours and spacing included, without YAML. It starts with only the settings most people need, and shows the real card next to it as you work.

<img src="../screenshots/editor-modern-light.webp" width="550" alt="The Welcome card's settings in the Modern theme: the form on the left with Simple and All settings at the top, and the card on the right under a tip">

## Open it

- **To change a card:** press the pencil at the top right of the dashboard, then press the card.
- **To add a card:** press **Add card** and type "Halcyon". Every card shows with a short preview.

If your dashboard was made from a Halcyon layout, choose [**Take control**](home-layout.md#3-take-control-to-move-and-change-cards) first. Until you do, Halcyon draws the cards itself and they can't be edited one by one.

## Find your way around

| Part | What it does |
| --- | --- |
| **Config**, **Visibility** and **Layout** tabs | Home Assistant's own: the card's settings, when it shows, and its size on the page |
| **Simple** and **All settings** | How much of the form you see |
| The bar of names beside them, such as **Basics**, **Now playing** and **Style** | Jumps to that part. It stays in view while you scroll |
| The card on the right | Your real card and devices. Click a part of it to find its setting |
| **Show code editor** | Switches to YAML and back |
| **Save** and **Cancel** | Keeps your changes, or throws them away |

The editor takes its colours, corners and font from your Halcyon theme, so it looks at home in each one.

## Click the card to find a setting

The banner above the preview is a reminder that the card itself is a way into the form. Click a device, a reading or the card's title, and the form opens the part with that setting, scrolls to it and outlines it for a moment. In Simple, the editor switches to All settings first when the setting is hidden there. Anything you can click shows an outline when you point at it.

This is the quickest way to answer "where do I change that?": click the thing you want to change.

<img src="../screenshots/editor-click-to-find.gif" width="560" alt="Clicking the outside temperature in the preview opens Small readings and outlines it; clicking a show in the Continue watching panel opens Now playing">

## Simple and All settings

The editor opens in **Simple**. It shows the settings most people need, Style, and any part where you've already set something, so a new card asks for very little. Press **All settings** in the bar, or **Show all settings** under the form, to see everything the card can do. The editor remembers your choice in this browser.

A part that's folded shows how many of its settings you've changed, for example "Now playing · 6 set", so you can tell at a glance where your changes are. The same number shows next to its name in the bar.

Each setting has a short name and a line of help under it. When a setting is empty, the help says what the card does then, such as "Empty: your first name".

## What this card needs

Some cards only do everything when something else is set up: an integration, a setting on the TV, or a permission on a phone. Those cards show a **What this card needs** box above the form. It checks your own devices, so it only lists what matters for the ones you picked:

- A tick: it's there.
- A warning sign: it's missing. The text says what to do. Where an integration would fix it, an admin gets a link that adds it in a new tab, and the box checks again when you come back.
- An "i": good to know, or something Halcyon can't see from here, such as a permission on a phone, so check it yourself.

The box is open while something is missing, and closed otherwise. What's missing doesn't stop you from saving: the rest of the card still works.

| Card | What it checks |
| --- | --- |
| Remote, and the Adaptive card for a TV | A remote whose keys Halcyon knows (or your own `commands`), a media player for what's playing, and whether the TV answers when it works [over ADB](../devices/android-tv-adb.md). On an Android TV added another way, it says that ADB can stay off. The Remote card also says when app buttons can't work; the Adaptive card says what typing needs. |
| Adaptive card with Pi-hole parts | The Pi-hole integration. It also says in a **Good to know** line that the top lists are read from your Pi-hole with the address and app password you enter in Halcyon's options, under **Pi-hole**. A Page card with Pi-hole parts says the same. |
| Media, Welcome or Adaptive card with `lookup` on | A **Good to know** line: while it is on, the browser sends the title of what plays to TVmaze, Wikipedia and Wikidata, and gets pictures from MetaHub. |
| Welcome and Media, with a `now` sensor | That the sensor is there, and that ADB answers when the TV has it, since such a sensor is often read over ADB. |
| People | A phone for each person, and location set to *Always* on it. |
| Camera with live video | That the camera streams. |
| Any card that asks for one kind of device | That Home Assistant has one at all. |

[Set up your TV](../devices/tv.md) explains the TV lines one by one. The Favourites card has its own notes, about [what each player can do](../cards/favorites.md#what-the-editor-tells-you).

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

<img src="../screenshots/editor-preview-mobile.webp" width="380" alt="The preview at Mobile size, with the Now, On and Off buttons beside the sizes">

Cards with things that turn on and off (Room, Devices, Light, Climate, Media, Modes, Adaptive, Remote, Vacuum and Security) have three more buttons beside the sizes:

- **Now** shows your devices as they are.
- **On** shows the card as if every device in it were on.
- **Off** shows it as if every one were off. A tile with a status line ("Recording 24/7") shows as off too.

<img src="../screenshots/editor-now-on-off.gif" width="560" alt="The Devices card in the Mission theme, switched between Off, On and Now">

So you can style both looks without touching a switch.

> [!NOTE]
> Only the preview pretends. Nothing is sent to your devices, and you can't tap the preview while it shows On or Off.

The choice stays put while you change settings, so you can drag a colour and watch it land.

## Drag to change the order

Where a card shows a list of devices, such as the Room, Devices, Modes, Security and People cards, drag a device in the preview onto another one. It takes that one's place, and the form and the YAML follow. Anything you set for the device, such as its name or colour, moves with it.

- **With a mouse:** press a device or a part and move it. The place it will go is outlined.
- **On a phone or tablet:** hold it for a moment, then drag. A quick swipe still scrolls.
- **To stop:** press Escape, or let go outside the card. Nothing moves.

On the **Adaptive card**, drag whole parts up or down too: the head, the target, the tiles, the modes and so on. The new order is saved in **Blocks, in order** (`sections`). From then on the card shows exactly the blocks listed there, so if you later add buttons or a picture, add their block to the list as well. Clear the list to go back to the usual order. A block with [conditions of its own](../cards/shared-options.md#show-an-item-only-sometimes) keeps them when you drag. Sliders and the touchpad keep their own drag, so take hold of a part beside them.

The tip above the preview says what you can drag on the card you are editing. If it doesn't mention dragging, the card has nothing to reorder.

Only the order changes: dragging never switches a device on or off, and the click that ends a drag doesn't open its setting.

Each list of devices in the form also has a handle on the left of every row, to drag it up or down. Use it for a device the card doesn't show, such as one on a later page of the Devices card.

## See a part in each state

Some parts of a card only show at certain times. The Welcome card's **Now playing** panel, for example, looks different when nothing plays, when something plays, and when the card turns into the player.

When you open a part like that in the form, the preview outlines it, and the banner changes to offer each state:

- **As now**: your devices as they are.
- **Nothing playing**: as if every player were off.
- **Playing**: as if every player were playing. Only the players change; your lights and alarm stay as they are.
- **As the player**: the card as it looks when **Turn into the player** is on. This one shows even while that setting is off, so you can see what it would do before you turn it on.

<img src="../screenshots/editor-part-states.gif" width="560" alt="Opening Now playing in the Tactile theme, then switching the preview between Nothing playing, Playing, As the player and As now">

As with **On** and **Off**, only the preview pretends. Close the part, or pick **As now**, to go back to your real devices.

## Colours, spacing and text

Each card's **Style** part changes how that one card looks, without touching the theme or any other card. [Style one card](../themes/card-style.md) goes through it.

<img src="../screenshots/editor-style-mission.webp" width="550" alt="The Devices card's Style part in the Mission theme, with the preview set to Off">

## Lists and groups

Settings that hold a list show as rows. The Adaptive card's own blocks are a good example: buttons, bars, alerts, links, ranked lists and boxes are all lists.

<img src="../screenshots/editor-rows.webp" width="600" alt="Buttons and bars of a device panel as rows">

- **Add** puts a new row at the end.
- The pencil opens the row in a small dialog with its own fields.
- Drag the handle on the left to change the order. Lists of devices have the same handle, and you can also [drag the devices in the preview](#drag-to-change-the-order).
- The bin removes the row.

Settings that hold a few values together, such as an energy tariff, a header button or a remote's keys, open as a group of fields instead.

Some values can hold more than their fields show, for example a remote key that runs a script instead of sending a command. Those keep a small YAML box, so editing in the form never drops anything.

## More settings

The last part of every form, **More settings**, has every other option the card reads: pop-ups, **Your own styles (CSS)**, titles, and the rarer options. Nearly every option in the [cards reference](../cards/README.md) and the [Adaptive card guide](../adaptive-card/README.md) is in the form too.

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
| Energy | Name, devices | Grid carbon. More settings has the tariff and the day and night prices |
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

The Adaptive card has the most to set, and has [its own page](../adaptive-card/README.md#in-the-visual-editor).

## On a phone or tablet

On a phone the preview sits above the form, a little under half the screen tall, with the whole card scaled into it, so you see the card before you scroll down to the fields. The size switch shows icons only. Each one has a name that a screen reader reads out.

<img src="../screenshots/editor-phone-mission.webp" width="250" alt="The Welcome card's settings on a phone, in the Mission theme: the whole card in the preview at the top, the form under it">

On a tablet the form and the preview sit side by side. When the preview is too narrow for the size names, the switch shows icons only there too.

<img src="../screenshots/editor-tablet-light.webp" width="480" alt="The Welcome card's settings on a tablet">

## Keyboard and screen readers

Every part of the form can be reached with Tab. The focused field, button or card shows a ring in the theme's accent. The size switch, the state buttons and the colour fields have names that screen readers read out, such as "Accent, hex code" and "Accent: quick colours".

## When you still need YAML

Only a few things don't have a field:

- whole cards placed inside a page card (`card`, `side` and `more`), since they're cards of their own;
- a few rarely used internal options of the Adaptive card.

For those, press **Show code editor** at the bottom of the form. You can switch back to the form at any time, and what you wrote in YAML stays.

## Related

- [Canvas card](../cards/canvas.md): the card you arrange yourself, with a full-screen editor of its own
- [Style one card](../themes/card-style.md)
- [Options every card shares](../cards/shared-options.md)
- If a field doesn't save or the preview doesn't match the page, see [Help](../help/README.md)
