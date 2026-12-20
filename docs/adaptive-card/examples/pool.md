[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Pool

# Pool

A pool heater and its water, in deep teal.

<img src="../../screenshots/showcase-pool.webp" width="320" alt="The Pool card">

The photo on top with the head over it, the target, and pH, chlorine and temperature drawn as gauges with a marker. Buttons for the cover, the pump and the lights.

## Its pop-ups

The water temperature opens the pool water with the last 24 hours. The chlorine and the pH open one pop-up with both and a note when the water needs a look.

<img src="../../screenshots/showcase-pool-popups.webp" width="570" alt="The Pool card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: climate.pool_water
name: Pool
area: Garden
icon: mdi:pool
status: Pump {{ 'running' if is_state('switch.pool_pump', 'on') else 'off' }} · cover {{ states('cover.pool_cover') }}
sections:
- picture
- head
- alert
- target
- bars
- buttons
picture: "/local/showcase/pool.jpg"
picture_alt: An outdoor swimming pool on a lawn, with trees behind
pins:
- entity: sensor.pool_water_temperature
  x: 50
  "y": 44
  show: value
bars_title: Water quality
bars:
- entity: sensor.pool_ph
  name: pH
  min: 6.6
  max: 8.2
  warn_below: 7
  warn_above: 7.8
- entity: sensor.pool_chlorine
  name: Chlorine
  min: 0
  max: 3
  unit: " mg/L"
  warn_below: 1
  warn_above: 2.5
- entity: sensor.pool_water_temperature
  name: Water
  min: 15
  max: 32
alerts:
- entity: sensor.pool_ph
  above: 7.8
  title: 'pH is high: {value}'
  text: Add a little pH minus
  icon: mdi:flask-outline
- entity: binary_sensor.pool_motion
  state: 'on'
  title: Someone is at the pool
  icon: mdi:motion-sensor
  color: "#ff7a90"
buttons_title: Pool
buttons:
- name: Open cover
  icon: mdi:arrow-expand-horizontal
  when: closed
  when_entity: cover.pool_cover
  tap_action:
    action: perform-action
    perform_action: cover.open_cover
    target:
      entity_id: cover.pool_cover
- name: Close cover
  icon: mdi:arrow-collapse-horizontal
  when: open
  when_entity: cover.pool_cover
  tap_action:
    action: perform-action
    perform_action: cover.close_cover
    target:
      entity_id: cover.pool_cover
- name: Pump
  icon: mdi:pump
  lit:
    entity: switch.pool_pump
  tap_action:
    action: perform-action
    perform_action: switch.toggle
    target:
      entity_id: switch.pool_pump
- name: Lights
  icon: mdi:light-flood-down
  lit:
    entity: light.pool_lights
  tap_action:
    action: perform-action
    perform_action: light.toggle
    target:
      entity_id: light.pool_lights
popups:
  sensor.pool_ph:
    card: adaptive
    name: Water chemistry
    icon: mdi:test-tube
    area: Pool
    sections:
    - head
    - alert
    - tiles
    tiles:
    - entity: sensor.pool_ph
      name: pH
      icon: mdi:ph
      color: teal
      foot: best 7.0 to 7.6
    - entity: sensor.pool_chlorine
      name: Chlorine
      icon: mdi:water-check-outline
      color: blue
      foot: best 1 to 2.5
    ok:
      title: The water is balanced
      text: Checked every 10 minutes
      icon: mdi:water-check
      color: "#1abc9c"
    color: "#16a3b8"
    css: ".wb { background: linear-gradient(160deg, #0b6e83, #0a3556) !important; } .wb + .wb { background: linear-gradient(160deg, #4fd1e8, #0b6e83) !important; } .hd .ap { background: #e6f8fb; color: #0b6e83; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      background: "#0a4a6e"
      tiles: rgba(255,255,255,.12)
      text: "#f1fbff"
      secondary: "#bfe6f1"
      corners: 30
    color_ink: "#04303a"
  sensor.pool_water_temperature:
    card: control
    climate: climate.pool_water
    name: Pool water
    look:
      background: "#0a4a6e"
      tiles: rgba(255,255,255,.12)
      text: "#f1fbff"
      secondary: "#bfe6f1"
      corners: 30
    color: "#4fd1e8"
    color_ink: "#04303a"
    css: ".wb { background: rgba(255,255,255,.14) !important; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    climate_name: Heating
  sensor.pool_chlorine:
    card: adaptive
    name: Water chemistry
    icon: mdi:test-tube
    area: Pool
    sections:
    - head
    - alert
    - tiles
    tiles:
    - entity: sensor.pool_chlorine
      name: Chlorine
      icon: mdi:water-check-outline
      color: blue
      foot: best 1 to 2.5
    - entity: sensor.pool_ph
      name: pH
      icon: mdi:ph
      color: teal
      foot: best 7.0 to 7.6
    alerts:
    - entity: sensor.pool_chlorine
      below: 1
      title: Chlorine is low
      text: "{value}"
      icon: mdi:water-alert-outline
      color: "#ff6b6b"
    ok:
      title: The water is balanced
      text: Checked every 10 minutes
      icon: mdi:water-check
      color: "#1abc9c"
    look:
      background: "#0a4a6e"
      tiles: rgba(255,255,255,.12)
      text: "#f1fbff"
      secondary: "#bfe6f1"
      corners: 30
    color: "#4fd1e8"
    color_ink: "#04303a"
    css: ".wb { background: linear-gradient(160deg, #0b6e83, #0a3556) !important; color: #f1fbff; } .wb + .wb { background: linear-gradient(160deg, #4fd1e8, #0b6e83) !important; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
look:
  background: "#0a4a6e"
  tiles: rgba(255,255,255,.12)
  text: "#f1fbff"
  secondary: "#bfe6f1"
  corners: 30
color: "#4fd1e8"
color_ink: "#04303a"
css: |
  ha-card { background: linear-gradient(180deg, #0b6e83 0%, #0a4a6e 55%, #0a3556 100%) !important; }
  .ctl > .pic:first-child { margin: -20px -20px 0; border-radius: 0; background: none; }
  .pic img { aspect-ratio: 16 / 9; object-fit: cover; -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent); }
  .pin { background: rgba(255,255,255,.18); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.35); }
  .pin:nth-of-type(1) { font-size: 22px; padding: .25em .6em; }
  .hd { margin-top: -54px; position: relative; }
  .hd .ap { background: rgba(255,255,255,.2); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); color: #fff; }
  .big .tk { background: rgba(255,255,255,.14); color: #fff; }
  .rb { grid-template-columns: 90px minmax(0, 1fr) 64px; }
  .rb .br { height: 10px; border-radius: 99px; overflow: visible; position: relative; background: linear-gradient(90deg, #ff6b6b 0%, #ffd166 20%, #2ee6a6 38%, #2ee6a6 62%, #ffd166 80%, #ff6b6b 100%); }
  .rb .br em { background: none !important; box-shadow: none; position: relative; }
  .rb .br em::after { content: ""; position: absolute; right: -7px; top: -4px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px rgba(10,53,86,.9), 0 2px 8px rgba(0,0,0,.4); }
  .rb:last-child .br { background: linear-gradient(90deg, #5bc0ff, #ffb36b); }
  .chips button { background: rgba(255,255,255,.12); color: #e9fbff; border: 1px solid rgba(255,255,255,.18); }
  .chips button.cur { background: #4fd1e8; color: #04303a; border-color: transparent; }
```

## Photo credit

[Swimming pool, Upton House](https://commons.wikimedia.org/wiki/File:Swimming_pool,_Upton_House_-_geograph.org.uk_-_5032882.jpg), by Philip Halling, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Sauna](sauna.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
