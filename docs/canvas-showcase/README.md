[Docs](../README.md) › [Cards](../cards/README.md) › [Canvas card](../cards/canvas.md) › Cards to copy

# Canvas cards to copy

Seven cards made with the [Canvas card](../cards/canvas.md), without any `css`. Copy one, put in your own devices and photos, and change it in the [editor](../cards/canvas.md#open-the-editor).

<img src="../screenshots/canvas-showcase.webp" width="1000" alt="Seven Canvas cards in use: a living room, a car charging over a night photo, weather on film that goes from sun to rain to snow, a record that turns with the album cover, a front door that turns red when it is unlocked and green when it is locked again, three energy rings, and a sauna whose temperature is turned up">

## How a card is made

This is the living room card, from empty to finished:

<img src="../screenshots/canvas-build.webp" width="1000" alt="The Canvas editor in eight steps: an empty card, devices dragged in, a reading changed into a ring, a slider and a graph added, the title written on the card, two buttons and the slider coloured orange together, a style picked, and the lamp switched and dimmed on the finished card">

1. **Start with an empty card.**
2. **Drag in your devices.** Search for a room and drag what you find to its place. The grid lines it up.
3. **Turn one into something else.** Right-click a piece and choose **Change into**. Here the humidity becomes a ring.
4. **Add a slider and a graph.** A new piece takes the device you picked last, if it fits.
5. **Write right on the card.** Double-click a name and type.
6. **Colour several at once.** Hold Shift, pick the pieces, and choose a colour under **Look**.
7. **Pick a style** for the whole card.
8. **Try it for real** before you save.

[Watch it all as one video](../videos/canvas.mp4) (39 seconds, no sound).

## Use one of these cards

1. On your dashboard, select **Edit**, then **Add card**, then **Manual**.
2. Paste the card and change the entity IDs to yours.
3. For a card with a photo, put your photo in Home Assistant's `www` folder. `/local/car.jpg` is the file `www/car.jpg`. Or open the editor, pick the photo and choose a file there.

## A living room

The card from the video: temperature, humidity in a ring, two lamps, a slider and the day in a graph, on the **Dusk** style.

```yaml
type: custom:halcyon-canvas-card
outline: false
row_height: 50
gradient: { colors: ["#3a1c55", "#7a2f55"], direction: diagonal }
pieces:
  - { type: reading, entity: sensor.living_room_temperature, at: [0, 1, 4, 2] }
  - { type: ring, entity: sensor.living_room_humidity, at: [8, 1, 4, 4] }
  - { type: button, entity: light.chandelier, color: orange, at: [0, 5, 6, 2] }
  - { type: button, entity: light.floor_lamp, color: orange, at: [6, 5, 6, 2] }
  - { type: slider, entity: light.floor_lamp, color: orange, at: [0, 7, 12, 1] }
  - { type: graph, entity: sensor.living_room_temperature, at: [0, 8, 12, 3] }
  - { type: name, text: Living room, at: [0, 0, 12, 1] }
```

## A car that is charging

Your own photo, the battery in big numbers and a bar in 24 steps. The lightning bolt pulses while the charger is on.

```yaml
type: custom:halcyon-canvas-card
layout: free
outline: false
pieces:
  - { type: media, src: "/local/car.jpg", fit: fill, dim: 30, edges: true, at: [0, 0, 12, 9] }
  - { type: text, text: "{sensor.car_status}", color: "#ffffff", at: [0, 0, 8, 1], bold: true, text_size: 24 }
  - { type: icon, icon: "mdi:lightning-bolt", color: "#5cf2a5", entity: switch.car_charger, motion: pulse, motion_while: "on", at: [10.6, 0, 1.4, 1] }
  - { type: text, text: "{sensor.car_battery:0}", color: "#ffffff", at: [0, 4.6, 7, 2.6], weight: 700, text_size: 109, letter_spacing: -4.5 }
  - { type: text, text: "{sensor.car_range} · full at {sensor.car_full_at}", color: "#ffffff", at: [0, 7, 12, 0.8], text_size: 20, opacity: 85 }
  - { type: progress, entity: sensor.car_battery, at: [0, 8, 12, 0.9], show_value: false, look: steps, steps: 24, color: "#5cf2a5", color_2: "#35c8ff", track: "rgba(255,255,255,.18)" }
```

## The weather on film

Real footage of the weather now, by day and by night. The words, the temperature and the next days lie on it.

```yaml
type: custom:halcyon-canvas-card
layout: free
outline: false
pieces:
  - { type: media, src: weather, entity: weather.home, fit: fill, dim: 35, edges: true, at: [0, 0, 12, 9] }
  - { type: text, text: "{weather.home}", color: "#ffffff", at: [0, 0, 12, 1], bold: true, text_size: 24 }
  - { type: reading, entity: weather.home, attribute: temperature, precision: 0, unit: "°", label: false, color: "#ffffff", text_size: 131, weight: 200, at: [0, 1, 8, 3] }
  - { type: weather, entity: weather.home, show: days, icons: color, count: 4, color: "#ffffff", shadow: soft, at: [0, 6, 12, 3] }
```

## A record player

The album cover turns while music plays and stands still when it is paused. The record is made of circles. The buttons go back, pause and skip.

```yaml
type: custom:halcyon-canvas-card
layout: free
outline: false
gradient: { colors: ["#3b1d4f", "#b3425a", "#f0965a"], direction: diagonal }
pieces:
  - { type: shape, shape: circle, color: "#0d0b10", shadow: strong, at: [0.0, 1.75, 6.9, 6.0] }
  - { type: shape, shape: circle, fill: false, outline: 1, outline_color: "rgba(255,255,255,.15)", at: [0.3, 2.01, 6.3, 5.48] }
  - { type: shape, shape: circle, fill: false, outline: 1, outline_color: "rgba(255,255,255,.15)", at: [0.6, 2.27, 5.7, 4.96] }
  - { type: shape, shape: circle, fill: false, outline: 1, outline_color: "rgba(255,255,255,.15)", at: [0.9, 2.53, 5.1, 4.44] }
  - { type: shape, shape: circle, fill: false, outline: 1, outline_color: "rgba(255,255,255,.15)", at: [1.2, 2.79, 4.5, 3.92] }
  - { type: media, src: "{media_player.turntable.entity_picture}", fit: fill, entity: media_player.turntable, corners: 200, motion: spin, motion_speed: slow, motion_while: "on", at: [1.8, 3.31, 3.3, 2.87] }
  - { type: shape, shape: circle, color: "#0d0b10", at: [3.23, 4.55, 0.45, 0.39] }
  - { type: text, text: Now playing, color: "#ffffff", at: [0, 0, 8, 1], bold: true, text_size: 24 }
  - { type: text, text: "{media_player.turntable.media_title}", color: "#ffffff", at: [7.4, 1.6, 4.6, 1.8], weight: 700, text_size: 31 }
  - { type: text, text: "{media_player.turntable.media_artist}", color: "#ffffff", at: [7.4, 3.3, 4.6, 0.8], text_size: 20, opacity: 85 }
  - { type: icon, icon: "mdi:skip-previous", color: "#ffffff", entity: media_player.turntable, name: media_previous_track, tap_action: { action: perform-action, perform_action: media_player.media_previous_track, target: { entity_id: media_player.turntable } }, at: [7.3, 4.7, 1.5, 1.4] }
  - { type: icon, icon: "mdi:pause", color: "#ffffff", entity: media_player.turntable, name: media_play_pause, tap_action: { action: perform-action, perform_action: media_player.media_play_pause, target: { entity_id: media_player.turntable } }, at: [8.8, 4.5, 1.8, 1.8], changes: [{ when: [{ condition: state, entity: media_player.turntable, state: paused }], icon: "mdi:play" }] }
  - { type: icon, icon: "mdi:skip-next", color: "#ffffff", entity: media_player.turntable, name: media_next_track, tap_action: { action: perform-action, perform_action: media_player.media_next_track, target: { entity_id: media_player.turntable } }, at: [10.6, 4.7, 1.4, 1.4] }
  - { type: loader, look: bars, entity: media_player.turntable, color: "#ffffff", at: [7.4, 8, 1.6, 1] }
```

## A door that turns red

Green while the front door is locked. When it is unlocked, the colour, the icon and the words change, and the lock shakes. Tap the lock to lock the door again.

```yaml
type: custom:halcyon-canvas-card
layout: free
outline: false
pieces:
  - { type: shape, color: "#0b8f6a", color_2: "#053b3f", gradient_angle: 35, edges: true, at: [0, 0, 12, 9], changes: [{ when: [{ condition: state, entity: lock.front_door, state: unlocked }], color: "#ff5a4f", color_2: "#7a0f2f" }] }
  - { type: shape, shape: circle, color: "#ffffff", fill_strength: 8, motion: pulse, motion_speed: slow, at: [2.5, 0.3, 7, 6] }
  - { type: shape, shape: circle, color: "#ffffff", fill_strength: 14, at: [3.7, 1.3, 4.6, 4] }
  - { type: icon, icon: "mdi:lock", color: "#ffffff", entity: lock.front_door, tap_action: { action: toggle }, at: [4.5, 2, 3, 2.6], changes: [{ when: [{ condition: state, entity: lock.front_door, state: unlocked }], icon: "mdi:lock-open-variant", motion: shake }] }
  - { type: text, text: Locked, color: "#ffffff", at: [0, 6.4, 12, 1.3], weight: 700, text_size: 40, align: center, changes: [{ when: [{ condition: state, entity: lock.front_door, state: unlocked }], text: "{lock.front_door.name} is open" }] }
  - { type: text, text: "Front door, since {lock.front_door.last_changed}", color: "#ffffff", at: [0, 7.7, 12, 0.9], text_size: 20, align: center, opacity: 85, changes: [{ when: [{ condition: state, entity: lock.front_door, state: unlocked }], text: Tap to lock it }] }
```

## Three energy rings

Three progress rings inside each other. Each one follows a sensor that gives a percentage.

```yaml
type: custom:halcyon-canvas-card
min_rows: 9
layout: free
outline: false
background: "#0c0e14"
pieces:
  - { type: progress, entity: sensor.solar_goal, at: [0, 1.9, 7.2, 6.3], show_value: false, look: ring, thickness: 11, color: "#ffd84d", color_2: "#ff8a3d", track: "rgba(255,216,77,.14)" }
  - { type: progress, entity: sensor.home_battery, at: [1.05, 2.82, 5.1, 4.46], show_value: false, look: ring, thickness: 15, color: "#7dffb0", color_2: "#16c79a", track: "rgba(125,255,176,.14)" }
  - { type: progress, entity: sensor.self_powered, at: [2.1, 3.74, 3, 2.62], show_value: false, look: ring, thickness: 24, color: "#7cc7ff", color_2: "#5b6bff", track: "rgba(124,199,255,.16)" }
  - { type: text, text: Energy today, color: "#ffffff", at: [0, 0, 8, 1], bold: true, text_size: 24 }
  - { type: text, text: "{sensor.solar_goal:0}", color: "#ffd84d", at: [8, 2.0, 4, 1.1], weight: 700, text_size: 37 }
  - { type: text, text: Solar, color: "#ffffff", at: [8, 3.0, 4, 0.7], text_size: 19, opacity: 70 }
  - { type: text, text: "{sensor.home_battery:0}", color: "#7dffb0", at: [8, 4.1, 4, 1.1], weight: 700, text_size: 37 }
  - { type: text, text: Battery, color: "#ffffff", at: [8, 5.1, 4, 0.7], text_size: 19, opacity: 70 }
  - { type: text, text: "{sensor.self_powered:0}", color: "#7cc7ff", at: [8, 6.2, 4, 1.1], weight: 700, text_size: 37 }
  - { type: text, text: Self-powered, color: "#ffffff", at: [8, 7.2, 4, 0.7], text_size: 19, opacity: 70 }
```

## A sauna

A gauge for the target temperature on your own photo, with round minus and plus buttons that go 5 degrees at a time.

```yaml
type: custom:halcyon-canvas-card
layout: free
outline: false
pieces:
  - { type: media, src: "/local/sauna.jpg", fit: fill, dim: 45, edges: true, at: [0, 0, 12, 9] }
  - { type: text, text: Sauna, color: "#ffffff", at: [0, 0, 6, 1], bold: true, text_size: 24 }
  - { type: text, text: "{climate.sauna.current_temperature} now", color: "#ffffff", at: [6, 0, 6, 1], text_size: 20, align: right, opacity: 85 }
  - { type: progress, look: gauge, entity: climate.sauna, attribute: temperature, min: 40, max: 110, show_value: false, thickness: 7, color: "#ffd166", color_2: "#ff4d2e", track: "rgba(255,255,255,.2)", at: [2.2, 1.2, 7.6, 7] }
  - { type: text, text: "{climate.sauna.temperature:0}", color: "#ffffff", at: [2.4, 3.1, 7.2, 2.4], weight: 700, text_size: 77, align: center, letter_spacing: -3 }
  - { type: text, text: "{sensor.sauna_ready}", color: "#ffffff", at: [3, 5.3, 6, 0.8], text_size: 20, align: center, opacity: 85 }
  - { type: icon, icon: "mdi:minus", circle: true, color: "#ffffff", entity: climate.sauna, name: Colder, tap_action: { action: step, by: -5 }, at: [0, 7.2, 2, 1.8] }
  - { type: icon, icon: "mdi:plus", circle: true, color: "#ffffff", entity: climate.sauna, name: Warmer, tap_action: { action: step, by: 5 }, at: [10, 7.2, 2, 1.8] }
```

## Related

- [Canvas card](../cards/canvas.md): every piece and every option
- [Build a card from basic elements](../cards/canvas.md#build-a-card-from-basic-elements)
- [Pieces that change with a device](../cards/canvas.md#pieces-that-change-with-a-device)
