[Docs](../README.md) › [Cards](README.md) › Room card

# Room card

One room: its temperature and humidity, and a button for each device.

<img src="../screenshots/card-room.webp" width="420" alt="The Room card with a room's temperature, humidity and device buttons">

## Basic example

```yaml
type: custom:halcyon-room-card
name: Kitchen
temperature: sensor.kitchen_temperature
entities: [light.kitchen, switch.coffee_machine]
```

## Colours for each kind and each device

A tile that's on takes a colour for its kind. You can set a colour for a kind, or for one device, while on and while off. See [Colours for each kind and each device](../themes/card-style.md#colours-for-each-kind-and-each-device).

## Lights in their own colour

With `lamp_colors: true`, a light that's on takes the colour the lamp gives, and the whole card glows softly in the colours of its lamps. A dimmed lamp has a softer tile.

<img src="../screenshots/lamp-colours.webp" width="720" alt="The same Room card twice. On the left, with lamp_colors, three lights are red, amber and orange, and the card glows in those colours. On the right, without it, all three have the theme's accent">

```yaml
type: custom:halcyon-room-card
name: Living room
icon: mdi:sofa
lamp_colors: true
entities: [light.living_room, light.shelf_strip, light.floor_lamp]
```

- In the visual editor it's **Lights in their own colour**. It's off unless you or your theme turn it on.
- It works for coloured lamps and for lamps that go from warm to cool white. A lamp that only dims, or only goes on and off, has no colour to show and keeps the theme's.
- The text turns black or white, whichever reads better on that colour.
- A colour you picked goes first: a tile's own `color`, the card's `color`, and `colors: false`.
- **Monochrome** has no colours, so there a light looks as it always does.
- For every card at once, set `halcyon-lamp-colors: "on"` in [a theme of your own](../themes/your-own-theme.md#skies-photos-players-and-kinds-of-device). `lamp_colors: false` turns it off again on one card.

## Power use

Give a device the sensor that measures it, and its button says what it uses now, after its state: "On · 45 W". The top of the card shows what they use together.

<img src="../screenshots/card-room-power.webp" width="420" alt="The Room card with a lamp, a TV, a coffee machine and an air purifier. Each button shows its power after its state, and the top right corner shows the room's total">

```yaml
type: custom:halcyon-room-card
name: Living room
icon: mdi:sofa
temperature: sensor.living_room_temperature
entities:
  - { entity: light.floor_lamp, power: sensor.floor_lamp_power }
  - { entity: media_player.tv, power: sensor.tv_plug_power }
  - { entity: switch.air_purifier, power: sensor.air_purifier_power }
  - fan.living_room
```

- In the visual editor it's under **Power use**: a sensor for each device, and one for the whole room.
- A device that's off shows its power only while it still draws something, such as a TV on standby.
- From 1,000 W it's in kW. The sensors can measure in W or kW, also mixed.
- **The total** adds up the sensors of the devices on the card, each once. If you have a sensor for the whole room, such as a meter on its circuit, use that one: `power: sensor.living_room_power`. `power: false` leaves the total out.
- When some devices on the card share a power strip that you also measure, give the strip's sensor to the room and not to a device, or its power counts twice.

## Common setups

### Open the room's own page

A tap on the name opens the page in `navigation_path`:

```yaml
type: custom:halcyon-room-card
name: Kitchen
icon: mdi:countertop-outline
temperature: sensor.kitchen_temperature
humidity: sensor.kitchen_humidity
entities:
  - light.kitchen
  - { entity: switch.coffee_machine, name: Coffee, icon: mdi:coffee }
navigation_path: /dashboard-home/kitchen
```

### Climate and shade

Temperature, shutters and windows decide the same thing: how warm and how bright the room is. So the Room card puts them in one panel under its tiles, with a line for each job:

- **Climate**, from `climate`: the room's temperature, the target and what it does ("22° → 22.5° · Heating"), with − and + on the right. A tap opens the thermostat.
- **Shutters**, from `shutters`: how many and where they stand on average ("3 · 70%"), with up, stop and down for all of them at once. Below are Open, Shade and Closed; Shade goes to `shade_position` (30% if you leave it out). A tap on Shutters lists each one with its own buttons.
- **Windows**, from `windows`, are not a line of their own. An open one shows as an orange dot and words on the lines where it matters: "Terrace door open" on the shutters, and "Window open · heating wasted" on the climate line while it heats or cools. With no climate and no shutters, they get a line that says which ones are open.

<img src="../screenshots/card-room-climate-shade.webp" width="420" alt="The Room card with a climate line with minus and plus, and a shutters line with up, stop and down and Open, Shade and Closed buttons; an orange dot says the terrace door is open">

```yaml
type: custom:halcyon-room-card
name: Living room
temperature: sensor.living_room_temperature
entities: [light.living_room, fan.living_room]
climate: climate.living_room
shutters:
  - cover.living_room_shutter
  - cover.living_room_blind
  - { entity: cover.terrace_door_shutter, name: Terrace door }
windows:
  - binary_sensor.living_room_window
  - { entity: binary_sensor.terrace_door, name: Terrace door, cover: cover.terrace_door_shutter }
shade_position: 40
```

**A door that keeps its shutter up.** `cover` links a door or window to the shutter in front of it (one, or a list). While it is open, that shutter doesn't go down: Close and the presets move the others and leave it where it is, its own down button waits, and the line says why. So the shutter can't close onto an open terrace door and lock you out. To close it anyway, open its pop-up.

**Your own presets.** `shutter_presets` takes a list of `{ name, position, icon }` in place of Open, Shade and Closed, such as `[{ name: Evening, position: 20, icon: mdi:weather-sunset }]`. `shutter_presets: []` leaves them out. The presets show only when a shutter can go to a position.

### Shutters and valves with up, stop and down

Give a cover or a valve `controls: true` and it becomes a row under the tiles: its icon, its name and its state with the position ("Open · 70%") on the left, and up, stop and down on the right. Up greys out once it is fully open, down once it is closed. A cover that can't stop gets no stop button. A tap on the name opens its pop-up.

<img src="../screenshots/card-room-shutters.webp" width="420" alt="The Room card with a light, a fan and the heating as tiles, and two shutters as rows with up, stop and down buttons">

```yaml
type: custom:halcyon-room-card
name: Living room
temperature: sensor.living_room_temperature
entities:
  - light.living_room
  - fan.living_room
  - { entity: cover.living_room_shutter, name: Shutter, controls: true }
  - { entity: cover.living_room_blind, name: Blind, controls: true }
```

In the visual editor, pick them under **Up, stop and down**.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The room's name |
| `icon` | icon (`mdi:...`) | The room's icon |
| `temperature` | entity (sensor) | The room's temperature |
| `humidity` | entity (sensor) | The room's humidity |
| `entities` | list of entities | The room's devices. Each gets an on and off switch. [Drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor to change their order |
| `navigation_path` | a page's address | Opens when the name is tapped, such as /dashboard-home/kitchen |
| `climate` | entity (climate) | A line with the temperature, the target and − and +. See [Climate and shade](#climate-and-shade) |
| `climate_name` | text | The climate line's name. Empty: Climate |
| `shutters` | list of covers | One line with up, stop and down for all of them, and presets. Each can be `{ entity, name }` |
| `windows` | list of entities (binary_sensor, input_boolean) | Contacts. An open one shows as a warning. Each can be `{ entity, name, cover }`; `cover` keeps that shutter up while it is open |
| `shade_position` | number (0 to 100) | Where Shade moves the shutters. Empty: 30 |
| `shutter_presets` | list of `{ name, position, icon }` | Your own buttons in place of Open, Shade and Closed. `[]` for none |
| `lamp_colors` | true/false | `true`: a light that's on takes the lamp's own colour, softer when it's dimmed, and the room glows in the same colours. Left out, the theme decides (off in the eleven themes). See [Lights in their own colour](#lights-in-their-own-colour) |
| `power` | entity (sensor), or `false` | What the whole room uses, at the top right. Empty: the `power` of its devices, added up. `false`: no total. See [Power use](#power-use) |
| `colors` | true/false | `false` gives every tile that's on the theme's accent, in place of a colour for its kind |

Each device in `entities` can be a plain entity, or `{ entity, name, icon, color, color_ink, controls, power }`:

| Option | What it does |
| --- | --- |
| `name`, `icon` | The device's name and icon on this card |
| `color`, `color_ink` | The tile's colour while on, and the text on it |
| `controls` | `true` on a cover or valve: a row with up, stop and down instead of a tile. See [Shutters and valves](#shutters-and-valves-with-up-stop-and-down) |
| `power` | The sensor with the device's power, shown after its state. See [Power use](#power-use) |

It also takes the [options every card shares](shared-options.md).

## Related

- [A column per room](../dashboards/example-layouts.md#a-column-per-room): a whole dashboard of Room cards
- [Shutters card](shutters.md): a room's shutters on a card of their own, in the Climate card's look
- [Devices card](devices.md): every room in one card, with tabs
