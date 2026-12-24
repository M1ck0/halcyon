[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Heat pump

# Heat pump

A heat pump without a climate entity, in an engineer's blueprint, a mono font.

<img src="../../screenshots/showcase-heat-pump.webp" width="240" alt="The Heat pump card">

Built on a sensor, with no climate entity at all. A photo with the flow and return temperatures pinned on it, a hero tile for the COP worked out by a template, bars for the water loop, mode buttons and a hot water boost. An alert shows while it defrosts.

## Its pop-ups

Every reading opens a pop-up in the same mono, blue and white: heat out, power in and COP side by side, flow and return as bars, a note when the COP drops, and the Eco, Comfort and Boost buttons.

<img src="../../screenshots/showcase-heat-pump-popups.webp" width="760" alt="The Heat pump card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.heat_pump_heat_output
name: Heat pump
area: Outdoor unit · 7 kW
icon: mdi:heat-pump-outline
status: "{{ states('input_select.heat_pump_mode') }} mode · {{ states('sensor.heat_pump_compressor') }} Hz · {{ 'defrosting' if is_state('binary_sensor.heat_pump_defrost', 'on') else 'heating the floors' }}"
sections:
- head
- alert
- picture
- tiles
- bars
- buttons
picture: "/local/showcase/heatpump.jpg"
picture_alt: A white air-to-water heat pump outdoor unit next to a house wall
pins:
- entity: sensor.heat_pump_flow_temperature
  x: 90
  "y": 12
  name: Flow
  show: both
- entity: sensor.heat_pump_return_temperature
  x: 90
  "y": 32
  name: Return
  show: both
tiles:
- entity: sensor.heat_pump_cop
  name: COP right now
  foot: "{{ states('sensor.heat_pump_heat_output') }} kW of heat from {{ (states('sensor.heat_pump_power') | float(0) / 1000) | round(2) }} kW"
- entity: sensor.heat_pump_power
  name: Power in
  scale: 0.001
  precision: 2
  unit: " kW"
- entity: sensor.heat_pump_heat_output
  name: Heat out
- entity: sensor.heat_pump_compressor
  name: Compressor
bars_title: Water loop · {{ ((states('sensor.heat_pump_flow_temperature') | float(0)) - (states('sensor.heat_pump_return_temperature') | float(0))) | round(1) }} K spread
bars:
- entity: sensor.heat_pump_flow_temperature
  name: Flow
  min: 20
  max: 55
  color: "#d6402f"
- entity: sensor.heat_pump_return_temperature
  name: Return
  min: 20
  max: 55
  color: "#2d6fd6"
- entity: sensor.outside_temperature
  name: Outside
  min: -15
  max: 25
  color: "#6b7f99"
buttons_title: Mode
buttons:
- name: Eco
  lit:
    entity: input_select.heat_pump_mode
    state: Eco
  tap_action:
    action: perform-action
    perform_action: input_select.select_option
    target:
      entity_id: input_select.heat_pump_mode
    data:
      option: Eco
- name: Comfort
  lit:
    entity: input_select.heat_pump_mode
    state: Comfort
  tap_action:
    action: perform-action
    perform_action: input_select.select_option
    target:
      entity_id: input_select.heat_pump_mode
    data:
      option: Comfort
- name: Boost
  lit:
    entity: input_select.heat_pump_mode
    state: Boost
  tap_action:
    action: perform-action
    perform_action: input_select.select_option
    target:
      entity_id: input_select.heat_pump_mode
    data:
      option: Boost
- name: Away
  lit:
    entity: input_select.heat_pump_mode
    state: Away
  tap_action:
    action: perform-action
    perform_action: input_select.select_option
    target:
      entity_id: input_select.heat_pump_mode
    data:
      option: Away
- name: Hot water
  icon: mdi:water-boiler
  lit:
    entity: input_boolean.heat_pump_boost
  tap_action:
    action: perform-action
    perform_action: input_boolean.toggle
    target:
      entity_id: input_boolean.heat_pump_boost
alerts:
- entity: binary_sensor.heat_pump_defrost
  state: 'on'
  title: Defrosting the outdoor unit
  text: Back to heating in a few minutes
  icon: mdi:snowflake-melt
  color: "#2d6fd6"
look:
  background: "#f4f7fb"
  tiles: "#ffffff"
  text: "#10243d"
  secondary: "#5b7290"
  corners: 6
  font: mono
  shadow: none
color: "#26548c"
color_ink: "#ffffff"
css: |
  ha-card { background: linear-gradient(rgba(38,84,140,.07) 1px, transparent 1px) 0 0 / 18px 18px, linear-gradient(90deg, rgba(38,84,140,.07) 1px, transparent 1px) 0 0 / 18px 18px, #f4f7fb !important; border: 1.5px solid #26548c !important; }
  .hd .ap { background: #26548c; color: #fff; border-radius: 6px; }
  .tt small { text-transform: uppercase; letter-spacing: .18em; font-size: 10px; color: #26548c; }
  .tt b.disp { text-transform: uppercase; letter-spacing: .06em; font-size: 18px; }
  .pic { border-radius: 4px; border: 1.5px solid #26548c; background: #fff; padding: 6px; }
  .pic img { aspect-ratio: 16 / 9; object-fit: cover; filter: grayscale(.35) contrast(1.05); border-radius: 2px; }
  .pin { border-radius: 3px; background: #fff; color: #10243d; border: 1.5px solid currentColor; box-shadow: 4px 4px 0 rgba(38,84,140,.25); font-family: inherit; }
  .pin:nth-of-type(1) { color: #d6402f; } .pin:nth-of-type(2) { color: #2d6fd6; }
  .pin b { color: #10243d; }
  .bento { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .wb { background: #fff !important; color: #10243d; border: 1.5px solid #c9d6e6; border-radius: 4px; box-shadow: none; min-height: 0; padding: 10px 12px; grid-template-columns: minmax(0, 1fr); }
  .wb .art { display: none; }
  .wb small { text-transform: uppercase; letter-spacing: .12em; font-size: 9.5px; color: #5b7290; }
  .wb > span { color: #5b7290; font-size: 11px; }
  .wb:first-child { grid-column: 1 / -1; grid-template-columns: auto 1fr; align-items: center; column-gap: 14px; border-color: #26548c; background: #26548c !important; color: #fff; }
  .wb:first-child b { font-size: 54px; font-weight: 300; letter-spacing: -.03em; grid-row: 1 / 3; }
  .wb:first-child small, .wb:first-child > span { color: #cfe0f5; }
  .sec > small { text-transform: uppercase; letter-spacing: .16em; font-size: 10px; color: #26548c; }
  .rb .br { height: 8px; border-radius: 0; background: repeating-linear-gradient(90deg, #dfe7f1 0 6px, #eef3f8 6px 8px); }
  .rb .br em { border-radius: 0; }
  .rb b { font-weight: 600; }
  .chips button { border-radius: 4px; background: #fff; border: 1.5px solid #c9d6e6; color: #10243d; text-transform: uppercase; letter-spacing: .08em; font-size: 11px; }
  .chips button.cur { background: #26548c; border-color: #26548c; color: #fff; }
  .tip { border-radius: 4px; border: 1.5px dashed #2d6fd6; background: #eaf2fd; }
popups:
  sensor.heat_pump_heat_output:
    card: adaptive
    name: Heat output
    icon: mdi:fire
    area: Heat pump
    sections:
    - head
    - tiles
    - buttons
    status: "{{ states('sensor.heat_pump_heat_output') }} kW of heat from {{ (states('sensor.heat_pump_power') | float(0) / 1000) | round(2) }} kW"
    tiles:
    - entity: sensor.heat_pump_heat_output
      name: Heat out
      icon: mdi:fire
      foot: into the floors
    - entity: sensor.heat_pump_power
      scale: 0.001
      precision: 2
      unit: " kW"
      name: Power in
      foot: from the grid
    - entity: sensor.heat_pump_cop
      name: COP
      icon: mdi:gauge
      foot: heat per kW
    buttons_title: Mode
    buttons:
    - name: Eco
      icon: mdi:leaf
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Eco
      lit:
        entity: input_select.heat_pump_mode
        state: Eco
    - name: Comfort
      icon: mdi:sofa-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Comfort
      lit:
        entity: input_select.heat_pump_mode
        state: Comfort
    - name: Boost
      icon: mdi:rocket-launch-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Boost
      lit:
        entity: input_select.heat_pump_mode
        state: Boost
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.heat_pump_cop:
    card: adaptive
    name: Efficiency
    icon: mdi:gauge
    area: Heat pump
    sections:
    - head
    - alert
    - tiles
    status: Every kW in gives {{ states('sensor.heat_pump_cop') }} kW of heat
    tiles:
    - entity: sensor.heat_pump_heat_output
      name: Heat out
      icon: mdi:fire
      foot: into the floors
    - entity: sensor.heat_pump_power
      scale: 0.001
      precision: 2
      unit: " kW"
      name: Power in
      foot: from the grid
    - entity: sensor.heat_pump_cop
      name: COP
      icon: mdi:gauge
      foot: heat per kW
    alerts:
    - entity: sensor.heat_pump_cop
      below: 2.5
      title: Running at a low COP
      text: Check the flow temperature
      icon: mdi:gauge-low
      color: "#e8505b"
    ok:
      title: Running efficiently
      text: A COP over 3 is good for underfloor heating
      icon: mdi:check-circle-outline
      color: "#2fbf71"
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.heat_pump_power:
    card: adaptive
    name: Power in
    icon: mdi:flash
    area: Heat pump
    sections:
    - head
    - tiles
    - buttons
    status: Using {{ (states('sensor.heat_pump_power') | float(0) / 1000) | round(2) }} kW in {{ states('input_select.heat_pump_mode') | lower }} mode
    tiles:
    - entity: sensor.heat_pump_heat_output
      name: Heat out
      icon: mdi:fire
      foot: into the floors
    - entity: sensor.heat_pump_power
      scale: 0.001
      precision: 2
      unit: " kW"
      name: Power in
      foot: from the grid
    - entity: sensor.heat_pump_cop
      name: COP
      icon: mdi:gauge
      foot: heat per kW
    buttons_title: Mode
    buttons:
    - name: Eco
      icon: mdi:leaf
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Eco
      lit:
        entity: input_select.heat_pump_mode
        state: Eco
    - name: Comfort
      icon: mdi:sofa-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Comfort
      lit:
        entity: input_select.heat_pump_mode
        state: Comfort
    - name: Boost
      icon: mdi:rocket-launch-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Boost
      lit:
        entity: input_select.heat_pump_mode
        state: Boost
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.heat_pump_compressor:
    card: adaptive
    name: Compressor
    icon: mdi:sine-wave
    area: Heat pump
    sections:
    - head
    - tiles
    - buttons
    status: "{{ states('sensor.heat_pump_compressor') }} Hz · {{ 'defrosting' if is_state('binary_sensor.heat_pump_defrost', 'on') else 'heating' }}"
    tiles:
    - entity: sensor.heat_pump_compressor
      name: Speed
      icon: mdi:sine-wave
      foot: of 90 Hz
    - entity: sensor.heat_pump_power
      scale: 0.001
      precision: 2
      unit: " kW"
      name: Power in
    buttons_title: Mode
    buttons:
    - name: Eco
      icon: mdi:leaf
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Eco
      lit:
        entity: input_select.heat_pump_mode
        state: Eco
    - name: Comfort
      icon: mdi:sofa-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Comfort
      lit:
        entity: input_select.heat_pump_mode
        state: Comfort
    - name: Boost
      icon: mdi:rocket-launch-outline
      tap_action:
        action: perform-action
        perform_action: input_select.select_option
        target:
          entity_id: input_select.heat_pump_mode
        data:
          option: Boost
      lit:
        entity: input_select.heat_pump_mode
        state: Boost
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.heat_pump_flow_temperature:
    card: adaptive
    name: Water loop
    icon: mdi:water-thermometer-outline
    area: Heat pump
    sections:
    - head
    - tiles
    - bars
    status: "{{ (states('sensor.heat_pump_flow_temperature') | float(0) - states('sensor.heat_pump_return_temperature') | float(0)) | round(1) }} K between flow and return"
    tiles:
    - entity: sensor.heat_pump_flow_temperature
      name: Flow
      art: thermo
    - entity: sensor.heat_pump_return_temperature
      name: Return
      art: thermo
    bars_title: To the floors and back
    bars:
    - entity: sensor.heat_pump_flow_temperature
      name: Flow
      max: 55
      color: "#e8505b"
    - entity: sensor.heat_pump_return_temperature
      name: Return
      max: 55
      color: "#2f6fd6"
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.heat_pump_return_temperature:
    card: adaptive
    name: Water loop
    icon: mdi:water-thermometer-outline
    area: Heat pump
    sections:
    - head
    - tiles
    - bars
    status: "{{ (states('sensor.heat_pump_flow_temperature') | float(0) - states('sensor.heat_pump_return_temperature') | float(0)) | round(1) }} K between flow and return"
    tiles:
    - entity: sensor.heat_pump_flow_temperature
      name: Flow
      art: thermo
    - entity: sensor.heat_pump_return_temperature
      name: Return
      art: thermo
    bars_title: To the floors and back
    bars:
    - entity: sensor.heat_pump_flow_temperature
      name: Flow
      max: 55
      color: "#e8505b"
    - entity: sensor.heat_pump_return_temperature
      name: Return
      max: 55
      color: "#2f6fd6"
    look:
      background: "#f4f7fb"
      tiles: "#ffffff"
      text: "#10243d"
      secondary: "#5b7290"
      corners: 6
      font: mono
      shadow: none
    color: "#26548c"
    color_ink: "#ffffff"
    css: ".wb { background: #ffffff !important; color: #10243d; border: 1px solid #c9d6e6; box-shadow: none; } .wb small, .wb > span { color: #5b7290; } .wb:first-child { background: #26548c !important; border-color: #26548c; color: #fff; } .wb:first-child small, .wb:first-child > span { color: #c9d9ee; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 6px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 2px !important; }"
    footer: History
    footer_icon: mdi:chart-line
```

## Photo credit

[Heat pump outdoor unit with an electric car](https://commons.wikimedia.org/wiki/File:Waermepumpe_Au%C3%9Feneinheit_mit_Elekroauto(cropped).jpg) (cropped), by Mueller felix, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Living room](living-room.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
