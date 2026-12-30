[Docs](../README.md) › Cards

# Cards

Halcyon has thirty cards. Add one from **Add card** by typing "Halcyon", and set it up in [the visual editor](../dashboards/visual-editor.md) or in YAML. To change the order of a card's devices, [drag them in the editor's preview](../dashboards/visual-editor.md#drag-to-change-the-order). This page helps you pick one; each card's own page has an example to copy and every option.

## Pick a card

| You want | Card | What it shows |
| --- | --- | --- |
| **The top of a page** | | |
| A greeting or a big clock | [Welcome](welcome.md) | A greeting with the date or a clock, a summary of your home, small readings, and what's playing |
| A greeting that goes with a glass theme | [Welcome glass](welcome-glass.md) | The Welcome card with a glass edge and a lighter sky if you like, and small readings only while something is going on |
| The weather | [Weather](weather.md) | Today on a looping video of the weather outside, and the next five days, the next hours or both, or one compact line |
| The weather behind the whole page | [Weather backdrop](weather-backdrop.md) | The weather without a box, on a film that runs behind the top of the dashboard |
| Your next events | [Agenda](agenda.md) | What's coming up on your calendars |
| Who is home | [People](people.md) | Each person and where they are |
| Only what matters now | [Right now](right-now.md) | A door left open, the washing machine, the lights that are on, what plays; one calm line when nothing does |
| **Devices and rooms** | | |
| Many devices at once | [Devices](devices.md) | All your devices in one panel, with a tab for each room and a search field |
| One room | [Room](room.md) | A room's temperature and humidity, and a button for each device |
| One light | [Light](light.md) | A big brightness slider and colours |
| A thermostat or air conditioner | [Climate](climate.md) | A dial, with the device's modes |
| A room's shutters, blinds or curtains | [Shutters](shutters.md) | The Climate card's dial for all of them together (or `dial: none` for a compact card), up, stop and down, and a row for each |
| A robot vacuum | [Vacuum](vacuum.md) | Status, battery, and clean, dock and find |
| A camera | [Camera](camera.md) | A still that refreshes by itself, or live video |
| **Any other device** | **[Adaptive](../adaptive-card/README.md)** | A full panel for any device, worked out from what it has |
| **Your own design** | **[Canvas](canvas.md)** | A card you arrange yourself: drag readings, buttons, sliders, graphs, pictures, progress rings, stages, bars by day, boxes to type in, lists, tables, shapes and loaders where you want them |
| **Music and TV** | | |
| A player | [Media](media.md) | Artwork, title, progress, controls and volume |
| Your favourite music | [Favourites](favorites.md) | Playlists, stations and albums as pictures. A tap asks which speaker plays it |
| A TV remote | [Remote](remote.md) | Arrows, back, home, volume and your apps |
| **Keeping an eye on things** | | |
| Energy and what it costs | [Energy](energy.md) | Today or this week, the cost, which devices used the most, and how clean the grid's power is |
| How to use less energy, or pay less | [Energy tips](energy-tips.md) | Your use today, this week and this month, and tips from your own history: the cheap rate, always-on use, a device using more than usual |
| One reading over time | [Sensor](sensor.md) | A value with a line of the last hours |
| The alarm, locks and doors | [Security](security.md) | The alarm with its arm buttons, and the doors and locks you watch |
| Whether everything still works | [Health](health.md) | Devices that are offline, batteries that run low, a backup that failed and Home Assistant's repairs, with what to try; one calm line when all is well |
| What happened today | [Today](today.md) | Who came home, doors that opened, the alarm, a washing machine that finished; one calm line when there is nothing to tell |
| Network speed and data used | [Network](network.md) | Download and upload now, ping, speed test and data used |
| A map of your network or your house | [Diagram](diagram.md) | Boxes in a tree joined by lines: what is up and what is down, readings, and lists such as services and devices |
| **The house as a whole** | | |
| Scenes and house modes | [Modes](modes.md) | Big buttons for scenes and scripts, or one for each option of a dropdown helper |
| A to-do list or a shopping list | [To-do](todo.md) | The items left, with a tap to tick one off, a field to add one, and the done ones behind a tap |
| A whole page around one card | [Page](page.md) | Any card, large, with a header and a device panel beside it |

No card for your device? Use [the Adaptive card](../adaptive-card/README.md). It works for devices Halcyon has never seen. Want to choose where everything goes? Build it with [the Canvas card](canvas.md).

<details><summary>Energy, security and more, in all eleven themes</summary>

<img src="../screenshots/cards-desktop-dark.webp" width="820" alt="Energy, security and more in all eleven themes">

</details>

## For every card

| Page | What it answers |
| --- | --- |
| [Options every card shares](shared-options.md) | How do I set a card's colour, size, pop-up or own CSS? How do I show a button or a device only sometimes? |
| [Readings](readings.md) | How do I change a value's unit, decimals or words? |
| [Ready-made setups](ready-made-setups.md) | What are "Halcyon All devices", "Halcyon Wall clock" and the others under **Add card**? |

## Related

- [Style one card](../themes/card-style.md): colours, corners and spacing, without YAML
- [Pop-ups](../popups/README.md): what opens when you tap a device
- [All options as data](../card-reference.json), for tools
