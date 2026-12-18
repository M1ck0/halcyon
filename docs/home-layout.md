# Build the Halcyon Home layout

The Home layout has three rows. The first has a big greeting with what's playing, and weather and modes beside it. The second has your devices beside the thermostat. Energy, the camera and security share the last row. Each row has the same height on both sides, so the edges line up.

<img src="screenshots/hero.webp" width="640" alt="The Home layout in the Glass theme">

You can build it without writing any YAML. It takes about five minutes once your devices are in areas.

## Before you start

- Install Halcyon and add the integration (see [Install](../README.md#install) in the readme).
- Give your devices an area under **Settings > Areas, labels & zones**. The device tiles show the room under each name.
- For the Modes card, make a dropdown helper under **Settings > Devices & services > Helpers**, for example "House mode" with Home, Movie, Good night and Away. The layout finds a helper with "mode" in its name and lights up the current option. Without one, it uses your scenes and scripts.

## 1. Add the dashboard

Go to **Settings > Dashboards** and press **Add dashboard**. Scroll to **Community dashboards**, or type "Halcyon" in the search field, and pick **Halcyon Home**. Give it a name and an icon, then press **Create**.

<img src="guide/1-add-dashboard.webp" width="560" alt="Halcyon Home in the Add dashboard dialog">

Open the new dashboard from the sidebar. Halcyon has already filled it in from your areas and devices: six devices of different kinds, your first thermostat, energy meter and camera, and your locks and doors.

It only adds what you have. A card for something you don't have, such as a thermostat, a camera, an energy meter, a weather entity, or locks and doors, is left out, and the rest of its row fills the space, so your dashboard can look different from the screenshots without anything being wrong. With no dropdown helper for modes, the Modes card uses your scenes and scripts; with none of those, it's left out too. A device you add later shows up by itself.

## 2. Adjust it

Press the pencil at the top right. You get a short form:

- **Title** for the browser tab and the sidebar
- **Columns on a wide screen**: 3 matches the screenshots, 4 suits a big monitor
- **Name in the greeting**, if you'd rather it said "Good evening, Sam" than the signed-in user's name
- **Rooms**, in the order you want the tabs
- **Leave out** for the devices you never touch

<img src="guide/3-layout-settings.webp" width="560" alt="The layout's settings">

Press **Save** and you're done, if this is all you wanted. The dashboard keeps updating itself.

## 3. Take control, to move and change cards

You want to drag a card somewhere else, change what a card shows or add your own? Open the pencil again, press the three dots at the top right of the form, then **Take control**.

<img src="guide/4-take-control.webp" width="480" alt="Take control in the menu">

Halcyon writes its layout into a normal dashboard, card by card. It stops updating itself after this, so new devices won't appear on their own. You now own every card.

## 4. Edit any card

In edit mode, pointing at a card lays a light veil over it, so you can see which one you're about to open. Press a card to open its settings.

<img src="screenshots/edit-mode-desktop-light.webp" width="600" alt="Edit mode on a computer, with the pointer over the welcome card">

Every Halcyon card has a form, so you don't need YAML here either. Each option has a short name with a line of help under it, and options that belong together fold away in groups, such as **Now playing** on the Welcome card. The bar at the top jumps to any group. The preview on the right shows the card at its real width, and the switch above it shows it on a mobile, tablet, desktop or wide screen. The Devices card, for example, lets you pick which devices to show, choose large or compact tiles, turn the room tabs and the search field on or off, and choose how many tiles go in a row.

[The visual editor](visual-editor.md) goes through the form part by part, including **Style** for colours and spacing.

<img src="guide/6-card-editor.webp" width="600" alt="The Devices card's settings">

A few settings worth knowing for this layout:

- **Welcome**: open **Now playing** and pick players under **Players** to list what's playing or paused. **Panel title** renames that panel, for example to "Continue watching". Under **Background**, **Background picture** takes a link to your own photo.
- **Weather**: turn off **Next five days** for the compact line. It takes a **Background picture** too.
- **Modes**: **Line under each button** takes one line per button, such as "TV on, lights dim".
- **Energy**: add the energy sensors of single devices under **Devices** to list what used the most, and a **Price per kWh** to see the cost.
- **Camera**: **Title above the picture** puts the picture in a frame with a heading.
- **Security**: add what you want to watch under **What to watch**, a **Second line**, and a **Button at the bottom**, such as a switch or a lock.

On a tablet the form and the live preview sit side by side, and the preview stays in view while you scroll.

<details><summary>The Welcome card's settings on a tablet</summary>

<img src="screenshots/editor-tablet-light.webp" width="480" alt="The Welcome card's settings on a tablet, with the form beside the preview">

</details>

The **Layout** tab sets the card's width and height. You can also drag cards between columns.

If you'd rather write YAML, every card also has **Show code editor** at the bottom. These three, for example, do the same as **Style > Colours > Accent**, **More settings > Pop-up** and **More settings > Custom CSS** in the form:

```yaml
color: "#ff8a65"            # this card's own highlight colour
more_info: home-assistant   # open Home Assistant's pop-up instead of Halcyon's
css: |                      # your own styles for this card
  .tog { border-radius: 8px; }
```

## 5. Add more cards

Press **Add card** in a column and type "Halcyon" in the search field. You'll see all twenty cards with a live preview. Home Assistant's own cards fit in fine next to them.

## Rebuild the layout by hand

Prefer to start from an empty dashboard? Use **Add dashboard > New dashboard from scratch**, then:

1. Open the view's settings (pencil, then the pencil next to the view name) and set **Max sections side by side** to 3.
2. Add a section and set its **Width** to **Double**. Put a **Halcyon Welcome** card and a **Halcyon Devices** card in it. In each card's **Layout** tab, make it full width and 7 rows high. Set the Devices card's tiles to **Large**, 3 per row and 2 rows, with the room tabs and search field off.
3. Add a second section with the **Single** width: **Halcyon Weather** (3 rows high, five days off), **Halcyon Modes** (4 rows high, 2 buttons per row) and **Halcyon Climate** (7 rows high, the **Ring of ticks** dial).
4. Add three more single sections: **Halcyon Energy**, **Halcyon Camera** (with a title) and **Halcyon Security**, each 7 rows high.

Home Assistant puts the first two sections side by side and the last three in a row below them. The heights in step 2 and 3 add up the same on both sides, so the rows stay level. To change the height, open precise mode in the Layout tab.

## Prefer YAML?

This gives you the same dashboard, with every setting from the form above:

```yaml
strategy:
  type: custom:halcyon-home
  title: Home
  columns: 3
  areas: [Living room, Kitchen, Bedroom, Garden]
  hide: [switch.christmas_lights]
  cards:
    welcome: { name: Sam, media: [media_player.living_room_tv], media_title: Continue watching }
    modes: { subtitles: "Warm lights on\nTV on, lights dim\nAll off, doors locked\nAlarm on" }
    energy: { devices: [sensor.air_conditioner_energy, sensor.tv_energy], price: 0.21 }
    camera: { subtitle: Recording around the clock }
    security: { message: Everyone is home, action: lock.front_door }
```

### Every option

`custom:halcyon-home` gives you the Home layout and `custom:halcyon` the other one. Both take the same options:

```yaml
strategy:
  type: custom:halcyon
  title: Home
  columns: 3                   # 2 to 4
  areas: [Living room, Kitchen, Bedroom]   # only these rooms, in this order
  hide: [light.hallway_night]  # leave these out
  cards:                       # options for the cards it makes
    welcome: { clock: true, name: Sam }
    rooms: { color: "#7cc4ff" }
  sections:                    # your own arrangement
    - { blocks: [welcome, modes], span: 2 }
    - { blocks: [weather, { climate: { count: 2 } }] }
    - { heading: Rooms, blocks: [rooms], span: 2 }
    - { blocks: [media, { type: tile, entity: switch.coffee }] }   # any card fits in
  extra:                       # more cards at the end, any kind
    - type: custom:halcyon-sensor-card
      entity: sensor.office_co2
```

The blocks are `welcome`, `devices`, `modes`, `rooms` (or `{rooms: {from: 0, to: 2}}`), `weather`, `climate`, `media`, `people`, `security`, `vacuum`, `camera`, `sensors`, `energy` and `agenda`. A normal card works as a block too.
