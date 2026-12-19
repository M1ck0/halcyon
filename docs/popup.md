# The Halcyon pop-up

<details><summary>The pop-up on a computer</summary>

<img src="screenshots/popup-desktop-light.webp" width="640" alt="The Halcyon pop-up in all ten themes, light">

</details>

Halcyon cards open the pop-up when you tap a device. Air conditioners, TVs, vacuums and the other devices with a [device panel](device-panels.md) get that panel. Lights get a brightness slider and colours, sensors a chart, and alarms their arm buttons. On a phone it slides up from the bottom; pull it down to close it. The **All settings** line at the end opens Home Assistant's own pop-up.

<img src="screenshots/popup-open.gif" width="560" alt="Tapping the Living room heating on the Devices card opens its panel; tapping the Cinema projector opens its player">

<img src="screenshots/popup-phone.gif" width="280" alt="On a phone, tapping the Living room heating slides its panel up from the bottom">

- [Turn it on](#turn-it-on)
- [Your own pop-ups](#your-own-pop-ups)
  - [Room buttons for a robot vacuum](#room-buttons-for-a-robot-vacuum)
  - [Buttons on a reading](#buttons-on-a-reading)
  - [A temperature that opens its room](#a-temperature-that-opens-its-room)
  - [From Home Assistant's own cards](#from-home-assistants-own-cards)
  - [TVs, cameras and the weather](#tvs-cameras-and-the-weather)
- [When your pop-up doesn't change](#when-your-pop-up-doesnt-change)
- [Pop-ups on single cards](#pop-ups-on-single-cards)
- [From code and other cards](#from-code-and-other-cards)

## Turn it on

- **From any card**, including Home Assistant's own:
  ```yaml
  tap_action:
    action: fire-dom-event
    halcyon_popup: climate.bedroom_ac
  ```
- **Everywhere**: under **Settings > Devices & services > Halcyon > Configure**, turn on **Use Halcyon pop-ups everywhere**, then refresh your browser.
- **From your own code**: `Halcyon.popup("climate.bedroom_ac")`.

## Your own pop-ups

Any Halcyon card takes `popups`: a list of entities, each with what its pop-up should show. The pop-up is an [Adaptive card](device-panels.md) inside, so every Adaptive card option works there: your own tiles, buttons, bars, alerts, a picture, a look and `css`. A look's background, text colour and `corners` go on the pop-up itself, so it can be as round as the card it opens from.

```yaml
popups:
  vacuum.robot:            # the entity ID, exactly as in Home Assistant
    name: Robot vacuum     # any Adaptive card option from here on
```

Three things to know before you start:

- **`popups` goes at the top level of the card**, beside `type` and `entities`, not under one of the entities. An item in `entities` can take `popup:` (no s) with the same options for its own pop-up.
- **The options are for the whole page.** Once a card with `popups` has loaded, a tap on that entity in any Halcyon card on the page opens the same pop-up, so you only need to set it once.
- **A reading opens a chart unless you give it options.** A sensor with a number gets a 24-hour chart. Give it options with `card: adaptive` and it gets a panel instead.

Each example below is a whole card: paste it into a new card's code editor (**Add card**, pick any card, then **Show code editor**) and change the entity IDs to your own.

### Room buttons for a robot vacuum

A vacuum's pop-up already has Clean all, Dock, Find, the battery, the parts and the suction. Add a row of buttons that each clean one room:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="screenshots/popup-vacuum-before.gif" alt="Tapping the robot vacuum on a Devices card opens its usual panel"></td>
<td width="50%"><img src="screenshots/popup-vacuum-after.gif" alt="The same tap with popups set: the panel now ends with Clean a room, and buttons for the Kitchen and the Living room"></td>
</tr>
</table>

```yaml
type: custom:halcyon-devices-card
title: Downstairs
columns: 2
rows: 0
tabs: false
search: false
entities:
  - entity: vacuum.robot
    name: Robot vacuum
  - entity: switch.washer
    name: Washer
  - entity: fan.air_purifier
    name: Air purifier
  - entity: light.hall
    name: Hall light
popups:
  vacuum.robot:
    buttons_title: Clean a room
    buttons:
      - name: Kitchen
        icon: mdi:silverware-fork-knife
        when: [docked, idle]       # only while it isn't cleaning
        tap_action: {action: perform-action, perform_action: script.clean_kitchen}
      - name: Living room
        icon: mdi:sofa
        when: [docked, idle]
        tap_action: {action: perform-action, perform_action: script.clean_living_room}
```

- **The scripts are yours.** How a vacuum cleans one room depends on its integration (a segment, a zone or a room ID), so each button runs a script that holds that part. The integration's page in Home Assistant names the action. A button whose script doesn't exist still shows, and Home Assistant says so when you tap it.
- **`when` hides the buttons while the vacuum cleans,** so nobody starts a second room in the middle of a run. Take the `when` lines out to show them all the time, or list more states, such as `[docked, idle, paused]`.
- **Keep `tap_action` on one line** as above. See [`tap_action: null`](#tap_action-null) for why.

### Buttons on a reading

Give a reading its own panel with buttons. Here the car's battery tile opens a panel to set the charge limit, and the button for the limit set now is lit:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="screenshots/popup-ev-before.gif" alt="Tapping the battery tile on an Adaptive card opens a chart of the battery"></td>
<td width="50%"><img src="screenshots/popup-ev-after.gif" alt="With popups set, the battery tile opens a panel with the battery and range, and buttons from 60% to 100% with 80% lit"></td>
</tr>
</table>

```yaml
type: custom:halcyon-adaptive-card
entity: switch.ev_charger
name: Family car
icon: mdi:car-electric
sections: [head, tiles]
tiles:
  - entity: sensor.ev_battery
    name: Battery
    art: battery
  - entity: sensor.ev_range
    name: Range
    unit: " km"
popups:
  sensor.ev_battery:
    card: adaptive               # a panel, not the chart a reading gets
    name: Battery
    icon: mdi:car-battery
    sections: [head, tiles, buttons]
    tiles:
      - {entity: sensor.ev_battery, name: Now, art: battery}
      - {entity: sensor.ev_range, name: Range, unit: " km"}
    buttons_title: Charge to
    buttons:
      - name: 60%
        lit: {entity: input_number.ev_charge_limit, state: "60.0"}
        tap_action: {action: perform-action, perform_action: input_number.set_value, target: {entity_id: input_number.ev_charge_limit}, data: {value: 60}}
      - name: 70%
        lit: {entity: input_number.ev_charge_limit, state: "70.0"}
        tap_action: {action: perform-action, perform_action: input_number.set_value, target: {entity_id: input_number.ev_charge_limit}, data: {value: 70}}
      - name: 80%
        lit: {entity: input_number.ev_charge_limit, state: "80.0"}
        tap_action: {action: perform-action, perform_action: input_number.set_value, target: {entity_id: input_number.ev_charge_limit}, data: {value: 80}}
      - name: 90%
        lit: {entity: input_number.ev_charge_limit, state: "90.0"}
        tap_action: {action: perform-action, perform_action: input_number.set_value, target: {entity_id: input_number.ev_charge_limit}, data: {value: 90}}
      - name: 100%
        lit: {entity: input_number.ev_charge_limit, state: "100.0"}
        tap_action: {action: perform-action, perform_action: input_number.set_value, target: {entity_id: input_number.ev_charge_limit}, data: {value: 100}}
```

- `lit` lights a button while an entity is in a state. A number's state has a decimal point, so it's `"80.0"` for 80, in quotes.
- `sections` picks the blocks and their order, as on the [Adaptive card](device-panels.md#blocks). Add `bars`, `alert` or `picture` the same way.
- `footer: All car settings` gives the **All settings** line at the bottom your own words, and `footer: false` hides it.

### A temperature that opens its room

A temperature sensor with `card: control` and a `climate` entity gets a room panel: the reading on a comfort scale, the high and low of the day, the last 24 hours and the heating or air conditioner:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="screenshots/popup-room-before.gif" alt="Tapping the room temperature tile opens a small chart of the temperature"></td>
<td width="50%"><img src="screenshots/popup-room-after.gif" alt="With popups set, the same tile opens the Living room: 21.1° on a comfort scale, the outside temperature, today's range, the heating and the last 24 hours"></td>
</tr>
</table>

```yaml
type: custom:halcyon-adaptive-card
entity: climate.living_room
sections: [head, target, tiles]
tiles:
  - sensor.living_room_temperature
  - sensor.living_room_humidity
popups:
  sensor.living_room_temperature:
    card: control
    climate: climate.living_room
    name: Living room
    weather: weather.home        # optional: the weather entity for the outside temperature
```

### From Home Assistant's own cards

Any card with a tap action can open a Halcyon pop-up, with its options right there:

```yaml
type: tile
entity: vacuum.robot
tap_action:
  action: fire-dom-event
  halcyon_popup: vacuum.robot
  halcyon_popup_options:
    buttons_title: Clean a room
    buttons:
      - name: Kitchen
        icon: mdi:silverware-fork-knife
        tap_action: {action: perform-action, perform_action: script.clean_kitchen}
```

From your own code it's `Halcyon.popup("vacuum.robot", {name: "Robot vacuum"})`.

### TVs, cameras and the weather

A switch or camera with options gets a device panel too, so a camera switch can show the live picture and its settings, and a Pi-hole switch its tiles and pause buttons. `css` adds your own styles to that pop-up only.

```yaml
popups:
  media_player.living_room_tv:
    name: Living room TV
    apps:                        # app tiles: an id, or {id, name, icon, logo, color}
      - {id: com.google.android.youtube.tv, name: YouTube, icon: mdi:youtube}
    now: sensor.tv_now_playing   # what an app plays, for the hero at the top
    keyboard: remote.living_room_tv_remote  # optional: the Android TV Remote that types into the TV
  switch.camera_power:
    name: Outdoor camera
    icon: mdi:cctv
    camera: camera.outdoor       # the live picture under the head
    sections: [head, alert, camera, tiles, options]
  weather.home:
    locale: en-GB                # the weather pop-up shows the full forecast
```

A switch without an icon gets one that fits its name. People, places and trackers open Home Assistant's own dialog, with their map and history, unless you give them options under `popups`.

For twelve more panels to copy, each with its own look, see [Adaptive card examples](adaptive-examples.md). Six of them have styled pop-ups.

## When your pop-up doesn't change

If a tap still opens the usual panel, one of these is the reason. They are in the order people run into them.

### `tap_action: null`

A button with `tap_action: null` is left out without a word, so the pop-up looks exactly as it did before. Open the card's code editor and look for this:

```yaml
buttons:
  - name: Kitchen
    tap_action: null                      # wrong: the action ended up beside it
    action: perform-action
    perform_action: script.clean_kitchen
```

It happens when the lines under `tap_action:` lose their indent, for example when YAML is pasted from a chat or a forum post. Home Assistant then saves the empty `tap_action:` as `null`. Put the action on one line, which no paste can break:

```yaml
    tap_action: {action: perform-action, perform_action: script.clean_kitchen}
```

### The buttons only show in some states

`when: [docked, idle]` shows a button only while the entity is in one of those states. A vacuum that is cleaning, returning or paused hides those buttons, which is usually what you want. Check the state under **Developer tools > States**, then take `when` out or add the states you need. `when_entity` makes a button follow another entity's state.

### Other things to check

- **The entity ID under `popups`** must match exactly, `vacuum.robot` and not the name you see on the tile.
- **`popups` sits at the top level of the card**, at the same indent as `entities`.
- **The change was saved.** On the Halcyon Home dashboard, press **Take control** first, or nothing you change is kept.
- **`more_info: home-assistant`** on a card sends every tap to Home Assistant's own dialog. Remove it.
- **Edit mode is off.** With the pencil on, a tap opens the card editor instead.
- **The page is up to date.** Reload without the cache: Ctrl+Shift+R on a computer, or close the app on a phone.

To see what Halcyon loaded, run `Halcyon.popup("vacuum.robot")` in the browser console on that dashboard: it opens the pop-up with every option the page knows for it.

## Pop-ups on single cards

**Energy card.** A device opens its own energy panel: today and its share of the home, what it costs to run right now, a curve over 24 hours, 7 days or 30 days, and the week, month, typical day and peak. The card hands it your tariff, the device's power sensor and its colour. Under `popups`, give its energy sensor `control: climate.living_room` for a button to that device's pop-up, or `control_path: /my-dashboard/vacuum` for a page, with `control_name` and `control_icon`. The card finds each device's power sensor by name (`sensor.tv_power` beside `sensor.tv_energy`) when you don't give one, so a device's panel shows what it uses now and costs.

**Camera card.** It opens your camera page when you set `navigation_path` (a `tap_action` that navigates works too); without it, the camera itself opens.

**Media page.** On `halcyon-media-card` with `detail: true`, each action can say what happened: `toast: Removed {title}` shows a short line at the bottom of the page for three seconds. `confirm` can be your own words (`confirm: Tap again to remove`), and `when_watched` gives an action another name, icon, data or toast for a title already watched. `play` takes `busy: Starting on TV` for the words on the button while the TV starts, `busy_seconds`, and `toast_off` for when the TV was off.

**Vacuum.** A robot vacuum's parts each get a reset button when the vacuum has one (a button with `reset_` in its name, such as `button.robot_reset_filter_life` for `sensor.robot_filter_life`), or name it with `reset:` on the part. It asks before it resets the counter to 100%.

## From code and other cards

An item in a card's `entities` can take `popup:` with the same options, a `fire-dom-event` can pass `halcyon_popup_options`, and code can call `Halcyon.popup("switch.camera_power", {name: "Outdoor camera"})`. The TV pop-up's colours follow `--halcyon-tv-1`, `--halcyon-tv-2`, `--halcyon-ok-1`, `--halcyon-ok-2`, `--halcyon-ok-ink` and `--halcyon-volume`; `apps_style: chips` keeps the apps as a row of chips.

**Touchpad and keyboard.** Above a TV's remote, a switch turns the arrows into a touchpad: swipe to move, tap for OK, and hold your finger still near an edge after a swipe to keep moving that way. A swipe keeps to the direction it started in, and the keys go to the TV one at a time, in order. On a computer, click the pad and use the arrow keys, Enter for OK and Backspace for back. Each phone or browser remembers its own choice. `touchpad: false` leaves the switch out. The keyboard button types into the search box on the TV: pick the box with the remote, type, then Send, and Enter searches. `keyboard: remote.x` names the remote that types, and `keyboard: false` leaves the button out.

<img src="screenshots/popup-touchpad.webp" width="280" alt="Swiping on the touchpad in the TV pop-up on a phone moves the selection through YouTube on the TV">

**What your TV needs.** [Set up your TV](tv.md) says which integration does what, and when you need ADB. Each part of the TV pop-up works with whatever Home Assistant knows about your TV:

| For | Your TV needs |
| --- | --- |
| Arrows, touchpad, OK, back and home | A remote entity: Android TV Remote, Sony BRAVIA, Apple TV, Roku or Samsung, or an LG webOS TV. Any other remote works with `commands`. |
| Volume, mute and play/pause | The TV's media player, or the same remote. |
| App tiles | Your own `apps`, or the remote's activity list (Android TV Remote and Roku list the apps themselves). |
| Typing (the keyboard) | An Android or Google TV added with the [Android TV Remote](https://www.home-assistant.io/integrations/androidtv_remote/) integration, with *Enable IME* turned on in its options. Halcyon finds it when it is the TV's own remote or the only one in the TV's area. |
| What's playing, with artwork | A media player that reports it, such as the TV's Google Cast entity (`media`), or your own `now` sensor. |

On an Android or Google TV that isn't added with Android TV Remote (a Sony BRAVIA through its own integration, say), the keyboard button says what typing needs, and gives an admin a button to add the integration. Pairing shows a code on the TV.
