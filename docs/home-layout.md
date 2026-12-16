# Build the Halcyon Home layout

The Home layout has three rows. The first has a big greeting with what's playing, and weather and modes beside it. The second has your devices beside the thermostat. Energy, the camera and security share the last row. Each row has the same height on both sides, so the edges line up.

![The Home layout in the Glass theme](screenshots/hero.webp)

You can build it without writing any YAML. It takes about five minutes.

## Before you start

- Install Halcyon and add the integration (see the [readme](../README.md#install)).
- Give your devices an area under **Settings > Areas, labels & zones**. The device tiles show the room under each name.
- For the Modes card, make a dropdown helper under **Settings > Devices & services > Helpers**, for example "House mode" with Home, Movie, Good night and Away. The layout finds a helper with "mode" in its name and lights up the current option. Without one, it uses your scenes and scripts.

## 1. Add the dashboard

Go to **Settings > Dashboards** and press **Add dashboard**. Scroll to **Community dashboards** and pick **Halcyon Home**. Give it a name and an icon, then press **Create**.

![Halcyon Home in the Add dashboard dialog](guide/1-add-dashboard.webp)

Open the new dashboard from the sidebar. Halcyon has already filled it in from your areas and devices: six devices of different kinds, your first thermostat, energy meter and camera, and your locks and doors.

## 2. Adjust it

Press the pencil at the top right. You get a short form:

- **Title** for the browser tab and the sidebar
- **Columns on a wide screen**: 3 matches the screenshots, 4 suits a big monitor
- **Name in the greeting**, if you'd rather it said "Good evening, Sam" than the signed-in user's name
- **Rooms to show**, in the order you want the tabs
- **Leave out these devices** for the ones you never touch

![The layout's settings](guide/3-layout-settings.webp)

Press **Save** and you're done, if this is all you wanted. The dashboard keeps updating itself.

## 3. Take control, to move and change cards

You want to drag a card somewhere else, change what a card shows or add your own? Open the pencil again, press the three dots at the top right of the form, then **Take control**.

![Take control in the menu](guide/4-take-control.webp)

Halcyon writes its layout into a normal dashboard, card by card. It stops updating itself after this, so new devices won't appear on their own. You now own every card.

## 4. Edit any card

In edit mode, press a card to open its settings. Every Halcyon card has a form, so you don't need YAML here either. The Devices card, for example, lets you pick which devices to show, choose large or compact tiles, turn the room tabs and the search field on or off, and choose how many tiles go in a row.

A few settings worth knowing for this layout:

- **Welcome**: pick players under **Players for the panel on the right** to list what's playing or paused, and rename the panel, for example to "Continue watching". **Background picture** takes a link to your own photo.
- **Weather**: turn off **Show the next five days** for the compact line. It takes a background picture too.
- **Modes**: **A line under each button** takes one line per button, such as "TV on, lights dim".
- **Energy**: add the energy sensors of single devices to list what used the most, and a price per kWh to see the cost.
- **Camera**: a **Title** puts the picture in a frame with a heading.
- **Security**: add what you want to watch, a second line, and one button for the bottom, such as a switch or a lock.

![The Devices card's settings](guide/6-card-editor.webp)

The **Layout** tab sets the card's width and height. You can also drag cards between columns.

Every card also has **Show code editor** at the bottom, which gives you three extra settings:

```yaml
color: "#ff8a65"            # this card's own highlight colour
more_info: home-assistant   # open Home Assistant's pop-up instead of Halcyon's
css: |                      # your own styles for this card
  .tog { border-radius: 8px; }
```

## 5. Add more cards

Press **Add card** in a column and type "Halcyon" in the search field. You'll see all eighteen cards with a live preview. Home Assistant's own cards fit in fine next to them.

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

The [readme](../README.md#the-halcyon-dashboard) lists the other blocks you can use under `sections`.
