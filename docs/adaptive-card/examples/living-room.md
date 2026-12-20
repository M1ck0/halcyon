[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Living room

# Living room

Underfloor heating, in dark ember.

<img src="../../screenshots/showcase-living-room.webp" width="320" alt="The Living room card">

The target drawn as a thermostat dial with CSS alone, the state in a sentence, three plain tiles and the presets as one segmented row. The room temperature opens a room panel.

## Its pop-ups

The temperature opens the room, with its comfort scale and the last 24 hours. The humidity and the outside temperature open small dark pop-ups beside it.

<img src="../../screenshots/showcase-living-room-popups.webp" width="570" alt="The Living room card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have.

```yaml
type: custom:halcyon-adaptive-card
entity: climate.living_room
name: Living room
area: Underfloor heating
sections:
- head
- target
- hint
- tiles
- presets
tiles:
- entity: sensor.living_room_temperature
  name: Room
  foot: the last day
- entity: sensor.living_room_humidity
  name: Humidity
- entity: sensor.outside_temperature
  name: Outside
popups:
  sensor.living_room_temperature:
    card: control
    climate: climate.living_room
    climate_name: Heating
    name: Living room
    weather: weather.test_home
    css: ".big b, .sc b { font-weight: 300; } .wb { box-shadow: none; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      background: "#14100d"
      tiles: "#1f1814"
      text: "#f7efe8"
      secondary: "#9c8f84"
      corners: 32
      font: system
      weight: -50
    color: "#ff8a4c"
    color_ink: "#1a0f0a"
  sensor.living_room_humidity:
    card: adaptive
    name: Humidity
    icon: mdi:water-percent
    area: Living room
    sections:
    - head
    - tiles
    status: "{% set h = states('sensor.living_room_humidity') | float(0) %}{{ 'Comfortable' if 40 <= h <= 60 else 'Too dry' if h < 40 else 'Too damp' }}, best between 40 and 60%"
    tiles:
    - entity: sensor.living_room_humidity
      name: Humidity
      art: ring
      color: "#ff8a4c"
    - entity: sensor.living_room_temperature
      name: Room
      art: thermo
    look:
      background: "#14100d"
      tiles: "#1f1814"
      text: "#f7efe8"
      secondary: "#9c8f84"
      corners: 32
      font: system
      weight: -50
    color: "#ff8a4c"
    color_ink: "#1a0f0a"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
  sensor.outside_temperature:
    card: adaptive
    name: Outside
    icon: mdi:thermometer
    area: Living room
    sections:
    - head
    - tiles
    status: "{{ (states('sensor.living_room_temperature') | float(0) - states('sensor.outside_temperature') | float(0)) | round(0) | int }}° warmer inside"
    tiles:
    - entity: sensor.outside_temperature
      name: Outside
      art: thermo
    - entity: sensor.living_room_temperature
      name: Inside
      art: thermo
    look:
      background: "#14100d"
      tiles: "#1f1814"
      text: "#f7efe8"
      secondary: "#9c8f84"
      corners: 32
      font: system
      weight: -50
    color: "#ff8a4c"
    color_ink: "#1a0f0a"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
look:
  background: "#14100d"
  tiles: "#1f1814"
  text: "#f7efe8"
  secondary: "#9c8f84"
  corners: 32
  font: system
  weight: -50
color: "#ff8a4c"
color_ink: "#1a0f0a"
css: |
  ha-card { background: radial-gradient(90% 60% at 50% 30%, #2a1a12 0%, #14100d 70%) !important; }
  .hd .ap { background: #241a14; color: #ff8a4c; }
  .big { position: relative; width: 236px; height: 236px; margin: 4px auto 0; padding: 0; border-radius: 50%; justify-content: center;
  background: radial-gradient(circle, #1a1410 0 61%, transparent 61.5%), conic-gradient(from 225deg, #ff5f3a 0deg, #ffb347 190deg, rgba(255,255,255,.08) 190deg 270deg, transparent 270deg);
  box-shadow: 0 0 70px rgba(255,110,50,.22); }
  .big > div { flex: 0 0 auto; margin: 0 auto; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .big > div b { display: flex; align-items: flex-start; justify-content: center; padding-left: 14px; }
  .big > div b { font-size: 76px; font-weight: 200; letter-spacing: -.05em; }
  .big > div b small { font-size: 20px; color: #ff8a4c; }
  .big > div span { text-transform: uppercase; letter-spacing: .2em; font-size: 10px; color: #9c8f84; }
  .big .tk { position: absolute; bottom: 10px; width: 46px; height: 46px; background: #2a201a; color: #ffd2b8; }
  .big .tk:first-child { left: 26px; } .big .tk:last-child { right: 26px; }
  .tip { background: #1f1814; }
  .bento { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .wb { background: #1f1814 !important; box-shadow: none; color: #f7efe8; min-height: 0; padding: 12px; }
  .wb .art { display: none; }
  .wb small, .wb > span { color: #9c8f84; }
  .wb b { font-size: 22px; font-weight: 400; }
  .chips { flex-wrap: nowrap; gap: 0; padding: 4px; border-radius: 99px; background: #1f1814; }
  .chips button { flex: 1; justify-content: center; min-height: 38px; padding: 0 6px; background: none; font-size: 12.5px; color: #cdbfb3; --mdc-icon-size: 0px; gap: 0; }
  .chips button.cur { background: linear-gradient(120deg, #ff6a3d, #ffa143); color: #1a0f0a; }
```

## Related

- Next example: [Bedroom](bedroom.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
