[Docs](../README.md) › [Dashboards](README.md) › Build the Home layout

# Build the Home layout

In about five minutes you'll have the dashboard below, filled in with your own devices and without writing any YAML.

<img src="../screenshots/hero.webp" width="460" alt="The Home layout in the Glass theme">

It has three rows: a big greeting with what's playing beside the weather and modes, your devices beside the thermostat, and energy, the camera and security in the last row. Each row has the same height on both sides, so the edges line up.

> [!TIP]
> [The setup wizard](setup-wizard.md) makes a dashboard like this one from a few questions, with the pages and the mode buttons too.

## Before you start

- [Install Halcyon](../getting-started/install.md) and add the integration.
- Give your devices an area under **Settings > Areas, labels & zones**. The device tiles show the room under each name.
- For the Modes card, make a dropdown helper under **Settings > Devices & services > Helpers**, for example "House mode" with Home, Movie, Good night and Away. The layout finds a helper with "mode" in its name and lights up the current option. Without one, it uses your scenes and scripts.

## 1. Add the dashboard

1. Go to **Settings > Dashboards** and press **Add dashboard**.
2. Scroll to **Community dashboards**, or type "Halcyon" in the search field, and pick **Halcyon Home**.
3. Give it a name and an icon, and press **Create**.

<img src="../guide/1-add-dashboard.webp" width="560" alt="Halcyon Home in the Add dashboard dialog">

Open it from the sidebar. Halcyon has already filled it in: six devices of different kinds, your first thermostat, energy meter and camera, and your locks and doors. A device you add later shows up by itself.

> [!NOTE]
> It only adds what you have. A card for something you don't have, such as a thermostat, a camera, an energy meter, a weather entity, or locks and doors, is left out, and the rest of its row fills the space. So your dashboard can look different from the picture without anything being wrong. With no dropdown helper, scenes or scripts, the Modes card is left out too.

## 2. Adjust it

Press the pencil at the top right. You get a short form:

| Setting | What it does |
| --- | --- |
| **Title** | For the browser tab and the sidebar |
| **Columns on a wide screen** | 3 matches the picture, 4 suits a big monitor |
| **Name in the greeting** | If you'd rather it said "Good evening, Sam" than the signed-in user's name |
| **Rooms** | In the order you want the tabs. Drag a room by its handle to move it |
| **Right now at the top** | A line above the layout with only what matters now, from the [Right now card](../cards/right-now.md). Off unless you turn it on |
| **Health check at the top** | A line that says whether everything is working, from the [Health card](../cards/health.md). Off unless you turn it on |
| **Today at home, at the top** | A short list of what happened today, from the [Today card](../cards/today.md). Everyone who opens the dashboard sees it. Off unless you turn it on |
| **Leave out** | The devices you never touch. Or give them the label [`halcyon-hide`](dashboard-options.md#leave-out-a-device-with-or-without-yaml) |

<img src="../guide/3-layout-settings.webp" width="560" alt="The layout's settings">

Press **Save**. If this is all you wanted, you're done, and the dashboard keeps updating itself.

## 3. Take control, to move and change cards

To drag a card somewhere else, change what a card shows or add your own, open the pencil again, press the three dots at the top right of the form, then **Take control**.

<img src="../guide/4-take-control.webp" width="480" alt="Take control in the menu">

Halcyon writes its layout into a normal dashboard, card by card. You now own every card. The dashboard stops updating itself after this, so new devices won't appear on their own.

## 4. Edit any card

In edit mode, pointing at a card lays a light veil over it, so you can see which one you're about to open. Press it to open its settings.

<img src="../screenshots/edit-mode-desktop-light.webp" width="600" alt="Edit mode on a computer, with the pointer over the welcome card">

Every card has a form, with the card itself beside it as you work. [The visual editor](visual-editor.md) goes through it part by part.

<img src="../guide/6-card-editor.webp" width="600" alt="The Devices card's settings">

A few settings worth knowing for this layout:

- **Welcome:** open **Now playing** and pick players under **Players** to list what's playing or paused. **Panel title** renames that panel, for example to "Continue watching". Under **Background**, **Background picture** takes a link to your own photo.
- **Weather:** set **Forecast** to **None** for the compact line. It takes a **Background picture** too.
- **Devices:** pick which devices to show, large or compact tiles, the room tabs, the search field and how many tiles go in a row.
- **Modes:** **Line under each button** takes one line per button, such as "TV on, lights dim".
- **Energy:** add the energy sensors of single devices under **Devices** to list what used the most, and a **Price per kWh** to see the cost.
- **Camera:** **Title above the picture** puts the picture in a frame with a heading.
- **Security:** add what you want to watch under **What to watch**, a **Second line**, and a **Button at the bottom**, such as a switch or a lock.

The **Layout** tab sets the card's width and height. You can also drag cards between columns.

## 5. Add more cards

Press **Add card** in a column and type "Halcyon" in the search field. You'll see all twenty cards with a live preview. Home Assistant's own cards fit in fine next to them.

## Rebuild the layout by hand

Prefer to start from an empty dashboard? Use **Add dashboard > New dashboard from scratch**, then:

1. Open the view's settings (pencil, then the pencil next to the view name) and set **Max sections side by side** to 3.
2. Add a section and set its **Width** to **Double**. Put a **Halcyon Welcome** card and a **Halcyon Devices** card in it. In each card's **Layout** tab, make it full width and 7 rows high. Set the Devices card's tiles to **Large**, 3 per row and 2 rows, with the room tabs and search field off.
3. Add a second section with the **Single** width: **Halcyon Weather** (3 rows high, five days off), **Halcyon Modes** (4 rows high, 2 buttons per row) and **Halcyon Climate** (7 rows high, the **Ring of ticks** dial).
4. Add three more single sections: **Halcyon Energy**, **Halcyon Camera** (with a title) and **Halcyon Security**, each 7 rows high.

Home Assistant puts the first two sections side by side and the last three in a row below them. The heights in step 2 and 3 add up the same on both sides, so the rows stay level. To change the height, open precise mode in the Layout tab.

## When something doesn't work

- **A card you expected is missing.** Halcyon found no device for it. See the note under step 1.
- **Nothing you change is kept.** Choose **Take control** first (step 3).
- **"Timeout waiting for strategy element".** See [Common problems](../help/README.md#common-problems).

## Related

- [Arrange my home](arrange-my-home.md): move, hide and pin things only for yourself
- [Dashboard options](dashboard-options.md): the same dashboard in YAML, and every option
- [Example layouts](example-layouts.md): four more dashboards to copy
- [Devices card](../cards/devices.md): the six device tiles in the middle row, option by option
