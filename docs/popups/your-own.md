[Docs](../README.md) › [Pop-ups](README.md) › Your own pop-ups

# Your own pop-ups

Change what opens when someone taps a device: add room buttons to a vacuum, a charge limit to a car's battery, or a live camera to a switch.

## Basic example

Any Halcyon card takes `popups`: a list of entities, each with what its pop-up should show.

```yaml
popups:
  vacuum.robot:            # the entity ID, exactly as in Home Assistant
    name: Robot vacuum     # any Adaptive card option from here on
```

The pop-up is an [Adaptive card](../adaptive-card/README.md) inside, so [every Adaptive card option](../adaptive-card/options.md) works there: your own tiles, buttons, bars, alerts, a picture, a look and `css`. A look's background, text colour and `corners` go on the pop-up itself, so it can be as round as the card it opens from.

Three things to know before you start:

- **`popups` goes at the top level of the card**, beside `type` and `entities`, not under one of the entities. An item in `entities` can take `popup:` (no s) with the same options for its own pop-up.
- **The options are for the whole page.** Once a card with `popups` has loaded, a tap on that entity in any Halcyon card on the page opens the same pop-up, so you only need to set it once.
- **A reading opens a chart unless you give it options.** A sensor with a number gets a 24-hour chart. Give it options with `card: adaptive` and it gets a panel instead.

Each example below is a whole card. Paste it into a new card's code editor (**Add card**, pick any card, then **Show code editor**) and change the entity IDs to your own.

## Room buttons for a robot vacuum

A vacuum's pop-up already has Clean all, Dock, Find, the battery, the parts and the suction. Add a row of buttons that each clean one room:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="../screenshots/popup-vacuum-before.gif" alt="Tapping the robot vacuum on a Devices card opens its usual panel"></td>
<td width="50%"><img src="../screenshots/popup-vacuum-after.gif" alt="The same tap with popups set: the panel now ends with Clean a room, and buttons for the Kitchen and the Living room"></td>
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
- **A check on a room that was cleaned today:** give its button `done`. See [A check for what's done](../adaptive-card/buttons-and-actions.md#a-check-for-whats-done).
- **Keep `tap_action` on one line** as above. See [`tap_action: null`](not-showing.md#tap_action-null) for why.

## Buttons on a reading

Give a reading its own panel with buttons. Here the car's battery tile opens a panel to set the charge limit, and the button for the limit set now is lit:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="../screenshots/popup-ev-before.gif" alt="Tapping the battery tile on an Adaptive card opens a chart of the battery"></td>
<td width="50%"><img src="../screenshots/popup-ev-after.gif" alt="With popups set, the battery tile opens a panel with the battery and range, and buttons from 60% to 100% with 80% lit"></td>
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
- `sections` picks the blocks and their order, as on the [Adaptive card](../adaptive-card/blocks.md#all-blocks). Add `bars`, `alert` or `picture` the same way.
- `footer: All car settings` gives the **All settings** line at the bottom your own words, and `footer: false` hides it.

## A temperature that opens its room

A temperature sensor with `card: control` and a `climate` entity gets a room panel: the reading on a comfort scale, the high and low of the day, the last 24 hours and the heating or air conditioner:

<table>
<tr><th>Before</th><th>After</th></tr>
<tr>
<td width="50%"><img src="../screenshots/popup-room-before.gif" width="350" alt="Tapping the room temperature tile opens a small chart of the temperature"></td>
<td width="50%"><img src="../screenshots/popup-room-after.gif" width="350" alt="With popups set, the same tile opens the Living room: 21.1° on a comfort scale, the outside temperature, today's range, the heating and the last 24 hours"></td>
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

## Favourites under a player

Put the stations and playlists you play on a speaker right in its pop-up. One tap plays it there:

<img src="../screenshots/popup-favorites-dark.webp" width="320" alt="A speaker's pop-up with what plays at the top and six favourites under it, four with a picture and two with an icon">

```yaml
type: custom:halcyon-media-card
entity: media_player.move
popups:
  media_player.move:
    favorites_title: Favourites
    favorites:
      - { name: Morning radio, media_content_id: https://example.com/stream.mp3, media_content_type: music }
      - { name: Lofi beats, media_content_id: https://example.com/lofi.mp3, media_content_type: music, icon: mdi:headphones }
```

- Each one takes the same options as on the [Favourites card](../cards/favorites.md#all-options): `media` or a link, `app`, `image`, `icon` and `enqueue`. With `target` it always plays on that player. `speakers` does nothing here, since the pop-up doesn't ask where to play.
- They go under what's playing. If you set `sections`, add `favorites` where you want them.

**A pop-up can't hold other cards.** A `vertical-stack`, or a Favourites card, under `popups` does nothing. Use blocks such as this one, `buttons` or `tiles` in place of a card.

## From Home Assistant's own cards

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

## Cameras, switches and the weather

A switch or camera with options gets a panel too, so a camera switch can show the live picture and its settings, and a Pi-hole switch its tiles and pause buttons. `css` adds your own styles to that pop-up only.

```yaml
popups:
  switch.camera_power:
    name: Outdoor camera
    icon: mdi:cctv
    camera: camera.outdoor       # the live picture under the head
    sections: [head, alert, camera, tiles, options]
  weather.home:
    locale: en-GB                # the weather pop-up shows the full forecast
```

A switch without an icon gets one that fits its name. For a TV, see [The TV pop-up](tv.md).

While the camera connects, the pop-up shows a loader. If it fails, it says why, and a tap on the picture tries again. [What each message means](../cards/camera.md#when-something-doesnt-work) is on the Camera card's page.

## All options

An entity under `popups` takes [every Adaptive card option](../adaptive-card/options.md), and these:

| Option | Takes | What it does |
| --- | --- | --- |
| `card` | `adaptive`, `control` or another card's name | Which card the pop-up shows. `adaptive` gives a reading a panel in place of its chart |
| `title`, `title_icon`, `subtitle` | text, icon, text | The pop-up's own heading |
| `footer` | text or `false` | Your own words for the **All settings** line. `false` hides it |
| `footer_icon` | icon | That line's icon |

The same options work in three places:

- `popups` on a card, by entity. They count for the whole page.
- `popup` on one item in a card's `entities`.
- `halcyon_popup_options` in a `fire-dom-event` tap action.

## When something doesn't work

[When your pop-up doesn't change](not-showing.md) lists the reasons, in the order people run into them.

## Related

- [A pop-up you design](../cards/canvas.md#a-pop-up-you-design): drag and drop, from a Canvas card
- [Thirteen examples](../adaptive-card/examples/README.md): whole cards with styled pop-ups
- [Buttons and actions](../adaptive-card/buttons-and-actions.md)
