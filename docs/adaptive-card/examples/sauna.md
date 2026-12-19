[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Sauna

# Sauna

A sauna heater, in warm wood.

<img src="../../screenshots/showcase-sauna.webp" width="320" alt="The Sauna card">

The photo is the whole card's background, with the temperature pinned on it in huge numbers. Buttons for 60°, 75° and 90°, and the target.

## Its pop-ups

The temperature opens the sauna with the last 24 hours. The light opens Warm, Bright and Off.

<img src="../../screenshots/showcase-sauna-popups.webp" width="380" alt="The Sauna card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: climate.sauna
name: Sauna
area: Spa
icon: mdi:fire
status: "{{ 'Ready' if states('sensor.sauna_temperature') | float(0) >= state_attr('climate.sauna', 'temperature') | float(0) - 2 else 'Warming up · ' ~ ((state_attr('climate.sauna', 'temperature') | float(0) - states('sensor.sauna_temperature') | float(0)) * 1.2) | round(0) | int ~ ' min to go' }}"
sections:
- head
- picture
- buttons
- target
picture: "/local/showcase/sauna.jpg"
picture_alt: A wooden sauna with two benches, lit warmly
pins:
- entity: sensor.sauna_temperature
  x: 50
  "y": 36
  show: value
  precision: 0
- entity: light.sauna_light
  x: 90
  "y": 36
  show: icon
buttons_title: Heat to
buttons:
- name: 60°
  tap_action:
    action: perform-action
    perform_action: climate.set_temperature
    target:
      entity_id: climate.sauna
    data:
      temperature: 60
- name: 75°
  tap_action:
    action: perform-action
    perform_action: climate.set_temperature
    target:
      entity_id: climate.sauna
    data:
      temperature: 75
- name: 90°
  tap_action:
    action: perform-action
    perform_action: climate.set_temperature
    target:
      entity_id: climate.sauna
    data:
      temperature: 90
look:
  background: "#1b0b05"
  tiles: "#3d1d0f"
  text: "#fff1e6"
  secondary: "#e0a98a"
  corners: 30
  font: rounded
  weight: 40
color: "#ff7b3a"
css: |
  ha-card { position: relative; overflow: hidden; background: #1b0b05 !important; }
  .pic { position: absolute; inset: 0; border-radius: 0; z-index: 0; background: none; }
  .pic img { width: 100%; height: 100%; object-fit: cover; filter: brightness(.55) saturate(1.15); }
  .pic::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(27,11,5,.15) 0%, rgba(27,11,5,.2) 40%, rgba(27,11,5,.92) 100%); pointer-events: none; }
  .ctl { position: relative; min-height: 480px; }
  .ctl > .sec { margin-top: auto; }
  .ctl > :not(.pic) { position: relative; z-index: 1; }
  .hd .ap { background: rgba(255,120,50,.25); color: #ffb08a; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
  .hd .pw { box-shadow: 0 0 30px rgba(255,110,40,.6); }
  .pin { z-index: 1; background: none; box-shadow: none; text-shadow: 0 4px 30px rgba(0,0,0,.6); }
  .pin:nth-of-type(1) b { font-size: 96px; font-weight: 200; letter-spacing: -.06em; }
  .pin:nth-of-type(1) b i { font-size: 30px; color: #ff9a5a; opacity: 1; }
  .pin.icon { background: rgba(255,255,255,.16); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
  .sec > small { color: #e0a98a; }
  .chips { flex-wrap: nowrap; }
  .chips button { flex: 1; justify-content: center; background: rgba(255,255,255,.1); color: #fff1e6; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.14); }
  .big { background: rgba(0,0,0,.25); border-radius: 22px; padding: 6px; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
  .big b { font-size: 34px; } .big .tk { background: rgba(255,255,255,.12); color: #fff; }
popups:
  sensor.sauna_temperature:
    card: control
    climate: climate.sauna
    name: Sauna
    look:
      background: "#1b0b05"
      tiles: "#3d1d0f"
      text: "#fff1e6"
      secondary: "#e0a98a"
      corners: 30
      font: rounded
      weight: 40
    color: "#ff7b3a"
    css: ".wb { background: #3d1d0f !important; } .wb, .tip, .ins, .inc, .pcam { border-radius: 22px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    climate_name: Heater
  light.sauna_light:
    card: adaptive
    name: Sauna light
    icon: mdi:lightbulb-outline
    area: Sauna
    sections:
    - head
    - buttons
    status: "{{ 'On' if is_state('light.sauna_light', 'on') else 'Off' }}"
    buttons_title: ''
    buttons:
    - name: Warm
      icon: mdi:candle
      tap_action:
        action: perform-action
        perform_action: light.turn_on
        target:
          entity_id: light.sauna_light
        data:
          brightness_pct: 35
          color_temp_kelvin: 2200
    - name: Bright
      icon: mdi:brightness-7
      tap_action:
        action: perform-action
        perform_action: light.turn_on
        target:
          entity_id: light.sauna_light
        data:
          brightness_pct: 100
    - name: 'Off'
      icon: mdi:lightbulb-off-outline
      tap_action:
        action: perform-action
        perform_action: light.turn_off
        target:
          entity_id: light.sauna_light
    look:
      background: "#1b0b05"
      tiles: "#3d1d0f"
      text: "#fff1e6"
      secondary: "#e0a98a"
      corners: 30
      font: rounded
      weight: 40
    color: "#ff7b3a"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 22px !important; } .hd .ap { border-radius: 21px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
```

## Photo credit

[Sauna of the spa at Amantaka](https://commons.wikimedia.org/wiki/File:Sauna_of_the_spa_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg), by Basile Morin, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Garden](garden.md)
- [All twelve examples](README.md)
- [All Adaptive card options](../options.md)
