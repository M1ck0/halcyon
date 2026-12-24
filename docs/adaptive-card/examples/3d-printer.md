[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › 3D printer

# 3D printer

A 3D printer, in graphite and neon violet.

<img src="../../screenshots/showcase-3d-printer.webp" width="270" alt="The 3D printer card">

A photo of the print head with the progress pinned on it, a striped progress bar, thermometer tiles for the nozzle and the bed, the layer and the filament left, and speed buttons.

## Its pop-ups

The progress, the nozzle, the bed, the layer and the filament open violet pop-ups: done, time left, the set temperatures, and a warning when the spool runs low.

<img src="../../screenshots/showcase-3d-printer-popups.webp" width="760" alt="The 3D printer card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: switch.3d_printer
name: 3D printer
area: Workshop
icon: mdi:printer-3d
status: "{{ 'Printing ' ~ states('sensor.printer_job') ~ ' · layer ' ~ states('sensor.printer_layer') ~ ' of 312' if is_state('switch.3d_printer', 'on') else 'Paused · ' ~ states('sensor.printer_job') }}"
head_action:
  action: perform-action
  perform_action: switch.turn_on
  target:
    entity_id: switch.3d_printer
head_action_on:
  action: perform-action
  perform_action: switch.turn_off
  target:
    entity_id: switch.3d_printer
head_icon: mdi:play
head_icon_on: mdi:pause
head_name: Pause or resume the print
sections:
- head
- picture
- bars
- tiles
- buttons
picture: "/local/showcase/printer.jpg"
picture_alt: Close-up of a 3D printer's print head building a purple spiral
pins:
- entity: sensor.printer_progress
  x: 6
  "y": 82
  name: Done
  show: both
- entity: sensor.printer_nozzle
  x: 94
  "y": 10
  name: Nozzle
  show: both
bars_title: "{% set m = states('sensor.printer_time_left') | int(0) %}{{ states('sensor.printer_job') }} · {{ (m // 60) ~ ' h ' if m >= 60 else '' }}{{ m % 60 }} min left · done at {{ (now() + timedelta(minutes=m)).strftime('%H:%M') }}"
bars:
- entity: sensor.printer_progress
  name: Progress
tiles:
- entity: sensor.printer_nozzle
  name: Nozzle
  art: thermo
  foot: PLA · 215 °C set
- entity: sensor.printer_bed
  name: Bed
  art: thermo
  foot: 60 °C set
- entity: sensor.printer_layer
  name: Layer
  icon: mdi:layers-triple-outline
  foot: 0.2 mm each
- entity: sensor.printer_filament
  name: Filament
  art: battery
  foot: about 210 m left
  warn: "{{ states('sensor.printer_filament') | float(100) < 15 }}"
buttons_title: Speed
buttons:
- name: 50%
  lit:
    entity: input_number.printer_speed
    state: '50.0'
  tap_action:
    action: perform-action
    perform_action: input_number.set_value
    target:
      entity_id: input_number.printer_speed
    data:
      value: 50
- name: 100%
  lit:
    entity: input_number.printer_speed
    state: '100.0'
  tap_action:
    action: perform-action
    perform_action: input_number.set_value
    target:
      entity_id: input_number.printer_speed
    data:
      value: 100
- name: 150%
  lit:
    entity: input_number.printer_speed
    state: '150.0'
  tap_action:
    action: perform-action
    perform_action: input_number.set_value
    target:
      entity_id: input_number.printer_speed
    data:
      value: 150
- name: 200%
  lit:
    entity: input_number.printer_speed
    state: '200.0'
  tap_action:
    action: perform-action
    perform_action: input_number.set_value
    target:
      entity_id: input_number.printer_speed
    data:
      value: 200
- name: Light
  icon: mdi:led-strip
  lit:
    entity: input_boolean.printer_light
  tap_action:
    action: perform-action
    perform_action: input_boolean.toggle
    target:
      entity_id: input_boolean.printer_light
look:
  background: "#0d0b14"
  tiles: "#16131f"
  text: "#f2eefc"
  secondary: "#a99bd0"
  corners: 26
  font: geometric
  shadow: lifted
color: "#ff3dd2"
color_ink: "#ffffff"
css: |
  @keyframes hx-stripes { to { background-position: 28px 0; } }
  @keyframes hx-pulse { 50% { box-shadow: 0 0 0 7px rgba(255,61,210,.0), 0 0 30px rgba(255,61,210,.7); } }
  ha-card { background: radial-gradient(90% 50% at 0% 0%, rgba(140,60,255,.28), transparent 70%), radial-gradient(70% 40% at 100% 100%, rgba(255,61,210,.18), transparent 70%), #0d0b14 !important; }
  .hd .ap { background: linear-gradient(135deg, #8c3cff, #ff3dd2); color: #fff; border-radius: 14px; }
  .hd .pw { background: #ff3dd2; color: #fff; animation: hx-pulse 2.4s ease-in-out infinite; }
  .tt small { color: #a99bd0; }
  .pic { border-radius: 20px; background: #000; box-shadow: 0 0 0 1px rgba(255,255,255,.06), 0 18px 40px rgba(140,60,255,.25); }
  .pic img { aspect-ratio: 16 / 9; object-fit: cover; object-position: 50% 30%; }
  .pin { background: rgba(13,11,20,.72); backdrop-filter: blur(10px); color: #fff; border: 1px solid rgba(255,255,255,.12); }
  .pin:nth-of-type(1) { padding: 8px 14px; } .pin:nth-of-type(1) b { font-size: 30px; font-weight: 600; letter-spacing: -.03em; }
  .pin:nth-of-type(1) b i { color: #ff3dd2; }
  .sec > small { color: #a99bd0; }
  .rb { grid-template-columns: 1fr auto; row-gap: 8px; }
  .rb .br { grid-column: 1 / -1; grid-row: 2; height: 14px; border-radius: 99px; background: #1c1828; }
  .rb .br em { border-radius: 99px; background: repeating-linear-gradient(135deg, #8c3cff 0 10px, #ff3dd2 10px 14px) !important; background-size: 28px 100% !important; animation: hx-stripes 1s linear infinite; box-shadow: 0 0 20px rgba(255,61,210,.45); }
  .rb b { color: #ff7be5; }
  .bento { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .wb { background: #16131f !important; border: 1px solid #241f33; box-shadow: none; color: #f2eefc; min-height: 0; }
  .wb .art { color: #ff3dd2; }
  .wb small, .wb > span { color: #a99bd0; }
  .chips button { background: #16131f; border: 1px solid #241f33; color: #e4dcf7; }
  .chips button.cur { background: linear-gradient(135deg, #8c3cff, #ff3dd2); color: #fff; border-color: transparent; box-shadow: 0 8px 24px rgba(255,61,210,.3); }
popups:
  sensor.printer_progress:
    card: adaptive
    name: Print
    icon: mdi:printer-3d-nozzle
    area: 3D printer
    sections:
    - head
    - tiles
    - bars
    - buttons
    status: "{{ states('sensor.printer_job') }} · {{ states('sensor.printer_time_left') }} min left"
    tiles:
    - entity: sensor.printer_progress
      name: Done
      art: ring
      color: "#ff3dd2"
    - entity: sensor.printer_time_left
      name: Left
      icon: mdi:timer-sand
      unit: " min"
    - entity: sensor.printer_layer
      name: Layer
      icon: mdi:layers-triple-outline
      foot: of 312
    bars:
    - entity: sensor.printer_progress
      name: Progress
      color: "#ff3dd2"
    bars_title: ''
    buttons_title: ''
    buttons:
    - name: Pause
      icon: mdi:pause
      tap_action:
        action: perform-action
        perform_action: switch.turn_off
        target:
          entity_id: switch.3d_printer
      when: 'on'
      when_entity: switch.3d_printer
    - name: Resume
      icon: mdi:play
      tap_action:
        action: perform-action
        perform_action: switch.turn_on
        target:
          entity_id: switch.3d_printer
      when: 'off'
      when_entity: switch.3d_printer
    look:
      background: "#0d0b14"
      tiles: "#16131f"
      text: "#f2eefc"
      secondary: "#a99bd0"
      corners: 26
      font: geometric
      shadow: lifted
    color: "#ff3dd2"
    color_ink: "#ffffff"
    css: ".wb:first-child { background: linear-gradient(135deg, #ff3dd2, #7b3dff) !important; color: #fff; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 14px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.printer_nozzle:
    card: adaptive
    name: Hot end
    icon: mdi:printer-3d-nozzle-heat-outline
    area: 3D printer
    sections:
    - head
    - tiles
    status: PLA · nozzle 215 °C, bed 60 °C
    tiles:
    - entity: sensor.printer_nozzle
      name: Nozzle
      art: thermo
      foot: 215 °C set
    - entity: sensor.printer_bed
      name: Bed
      art: thermo
      foot: 60 °C set
    look:
      background: "#0d0b14"
      tiles: "#16131f"
      text: "#f2eefc"
      secondary: "#a99bd0"
      corners: 26
      font: geometric
      shadow: lifted
    color: "#ff3dd2"
    color_ink: "#ffffff"
    css: ".wb:first-child { background: linear-gradient(135deg, #ff3dd2, #7b3dff) !important; color: #fff; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 14px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.printer_bed:
    card: adaptive
    name: Bed
    icon: mdi:radiator
    area: 3D printer
    sections:
    - head
    - tiles
    status: PLA · nozzle 215 °C, bed 60 °C
    tiles:
    - entity: sensor.printer_nozzle
      name: Nozzle
      art: thermo
      foot: 215 °C set
    - entity: sensor.printer_bed
      name: Bed
      art: thermo
      foot: 60 °C set
    look:
      background: "#0d0b14"
      tiles: "#16131f"
      text: "#f2eefc"
      secondary: "#a99bd0"
      corners: 26
      font: geometric
      shadow: lifted
    color: "#ff3dd2"
    color_ink: "#ffffff"
    css: ".wb:first-child { background: linear-gradient(135deg, #ff3dd2, #7b3dff) !important; color: #fff; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 14px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.printer_layer:
    card: adaptive
    name: Layers
    icon: mdi:layers-triple-outline
    area: 3D printer
    sections:
    - head
    - tiles
    - bars
    status: 0.2 mm each · {{ 312 - states('sensor.printer_layer') | int(0) }} to go
    tiles:
    - entity: sensor.printer_layer
      name: Layer
      icon: mdi:layers-triple-outline
      foot: of 312
    - entity: sensor.printer_progress
      name: Done
      art: ring
      color: "#ff3dd2"
    bars:
    - entity: sensor.printer_layer
      name: Layers
      max: 312
      unit: ''
      color: "#ff3dd2"
    bars_title: ''
    look:
      background: "#0d0b14"
      tiles: "#16131f"
      text: "#f2eefc"
      secondary: "#a99bd0"
      corners: 26
      font: geometric
      shadow: lifted
    color: "#ff3dd2"
    color_ink: "#ffffff"
    css: ".wb:first-child { background: linear-gradient(135deg, #ff3dd2, #7b3dff) !important; color: #fff; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 14px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.printer_filament:
    card: adaptive
    name: Filament
    icon: mdi:printer-3d
    area: 3D printer
    sections:
    - head
    - alert
    - tiles
    status: PLA, violet · about 210 m left
    tiles:
    - entity: sensor.printer_filament
      name: Spool
      art: battery
      color: "#ff3dd2"
    - entity: sensor.printer_filament
      name: Left
      icon: mdi:tape-measure
      value: "{{ (states('sensor.printer_filament') | float(0) * 3.3) | round(0) | int }}"
      unit: " m"
    alerts:
    - entity: sensor.printer_filament
      below: 15
      title: Spool nearly empty
      text: Load a new one before the next print
      icon: mdi:alert-outline
      color: "#ff3dd2"
    look:
      background: "#0d0b14"
      tiles: "#16131f"
      text: "#f2eefc"
      secondary: "#a99bd0"
      corners: 26
      font: geometric
      shadow: lifted
    color: "#ff3dd2"
    color_ink: "#ffffff"
    css: ".wb:first-child { background: linear-gradient(135deg, #ff3dd2, #7b3dff) !important; color: #fff; } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 14px !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
```

## Photo credit

[Felix 3D Printer, printing head](https://commons.wikimedia.org/wiki/File:Felix_3D_Printer_-_Printing_Head.JPG), by Jonathanjuursema, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Bambu Lab printer](bambu-lab-printer.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
