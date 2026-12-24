[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Solar roof

# Solar roof

Solar panels, the house battery and the grid, in sunlit cream and amber, a rounded font.

<img src="../../screenshots/showcase-solar.webp" width="320" alt="The Solar roof card">

A big tile across the top for what the panels make now, with both strings in its foot. Tiles for the battery, the share of the month run on your own power, and the grid (buying or selling, from a template). An aerial photo with the panels, the battery and the car pinned on it, bars for where the power goes, and buttons to send spare sun to the hot water, the car or the pool.

## Its pop-ups

The grid, the house and self-run open cream pop-ups. The panels and the house battery follow the theme, like the car's, because the car card opens them too. Between them they show each side of the roof in kW, what the house uses now, and today's kWh bought and sold.

<img src="../../screenshots/showcase-solar-popups.webp" width="760" alt="The Solar roof card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.solar_power
name: Solar roof
area: 18 panels · 6.2 kWp
icon: mdi:white-balance-sunny
status: "{% set g = states('sensor.grid_power') | float(0) / 1000 %}{{ 'Sending ' ~ (-g) | round(1) ~ ' kW to the grid' if g < 0 else 'Buying ' ~ g | round(1) ~ ' kW, the car is charging' if is_state('switch.ev_charger', 'on') else 'Buying ' ~ g | round(1) ~ ' kW from the grid' }} · {{ states('sensor.solar_yield_today') }} kWh today"
sections:
- head
- tiles
- picture
- bars
- buttons
tiles:
- entity: sensor.solar_power
  name: Making now
  scale: 0.001
  precision: 2
  unit: " kW"
  icon: mdi:solar-power-variant-outline
  foot: "{{ (states('sensor.solar_power') | float(0) / 62) | round(0) | int }}% of peak · east {{ (states('sensor.solar_east_string') | float(0) / 1000) | round(1) }} · west {{ (states('sensor.solar_west_string') | float(0) / 1000) | round(1) }} kW"
- entity: sensor.home_battery
  name: Battery
  icon: mdi:home-battery-outline
  foot: 13.5 kWh
- entity: sensor.self_sufficiency
  name: Self-run
  icon: mdi:leaf
  foot: this month
- entity: sensor.grid_power
  name: Grid
  icon: mdi:transmission-tower
  value: "{{ (states('sensor.grid_power') | float(0) | abs / 1000) | round(1) }}"
  unit: " kW"
  foot: "{{ 'selling' if states('sensor.grid_power') | float(0) < 0 else 'buying' }} · {{ states('sensor.grid_export_today') }} kWh sold today"
picture: "/local/showcase/aerial.jpg"
picture_alt: The house from above, with solar panels on the roof and two vans on the driveway
pins:
- entity: sensor.solar_power
  x: 52
  "y": 66
  name: Panels
  show: both
  scale: 0.001
  precision: 1
  unit: " kW"
- entity: sensor.home_battery
  x: 26
  "y": 46
  name: Battery
  show: both
- entity: sensor.ev_charging_power
  x: 80
  "y": 47
  name: Car
  show: both
  scale: 0.001
  precision: 1
  unit: " kW"
bars_title: Where the power goes
bars:
- entity: sensor.house_power
  name: House
  max: 6200
  scale: 0.001
  precision: 1
  unit: " kW"
  color: "#ff9f1a"
- entity: sensor.ev_charging_power
  name: Car
  max: 11000
  scale: 0.001
  precision: 1
  unit: " kW"
  color: "#7b61ff"
- entity: sensor.heat_pump_power
  name: Heat pump
  max: 3000
  scale: 0.001
  precision: 1
  unit: " kW"
  color: "#e8505b"
- entity: sensor.home_battery
  name: Battery
  color: "#2fbf71"
buttons_title: Use the sun for
buttons:
- name: Hot water
  icon: mdi:water-boiler
  lit:
    entity: switch.hot_water_boost
  tap_action:
    action: perform-action
    perform_action: switch.toggle
    target:
      entity_id: switch.hot_water_boost
- name: The car
  icon: mdi:car-electric
  lit:
    entity: switch.ev_charger
  tap_action:
    action: perform-action
    perform_action: switch.toggle
    target:
      entity_id: switch.ev_charger
- name: Pool pump
  icon: mdi:pump
  lit:
    entity: switch.pool_pump
  tap_action:
    action: perform-action
    perform_action: switch.toggle
    target:
      entity_id: switch.pool_pump
popups:
  sensor.home_battery:
    card: adaptive
    name: House battery
    icon: mdi:home-battery-outline
    area: Garden shed
    sections:
    - head
    - alert
    - tiles
    - buttons
    status: "{% set b = states('sensor.battery_power') | float(0) %}{{ 'Charging at ' ~ (-b / 1000) | round(1) ~ ' kW' if b < 0 else 'Running the house at ' ~ (b / 1000) | round(1) ~ ' kW' }}"
    tiles:
    - entity: sensor.home_battery
      name: Charge
      art: ring
      color: green
    - entity: sensor.home_battery
      name: Lasts
      icon: mdi:timer-sand
      color: orange
      value: "{{ (states('sensor.home_battery') | float(0) / 100 * 13.5 / (states('sensor.house_power') | float(1) / 1000)) | round(1) }}"
      unit: " h"
      foot: at today's use
    ok:
      title: Battery is healthy
      text: 13.5 kWh · 412 cycles
      icon: mdi:shield-check-outline
      color: "#2fbf71"
    buttons:
    - name: Keep 50% for outages
      icon: mdi:shield-home-outline
      lit:
        entity: switch.hot_water_boost
      tap_action:
        action: perform-action
        perform_action: switch.toggle
        target:
          entity_id: switch.hot_water_boost
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 30
  sensor.solar_power:
    card: adaptive
    name: Solar panels
    icon: mdi:solar-power-variant
    area: Solar roof
    sections:
    - head
    - tiles
    - bars
    status: "{{ (states('sensor.solar_power') | float(0) / 1000) | round(1) }} kW now · {{ states('sensor.solar_yield_today') }} kWh today"
    tiles:
    - entity: sensor.solar_power
      scale: 0.001
      precision: 2
      unit: " kW"
      name: Now
      foot: "{{ (states('sensor.solar_power') | float(0) / 62) | round(0) | int }}% of peak"
      color: "#ff9f1a"
    - entity: sensor.solar_yield_today
      name: Today
      icon: mdi:white-balance-sunny
      foot: made so far
    - entity: sensor.grid_export_today
      name: Sold
      icon: mdi:transmission-tower-export
      foot: today
    bars_title: Each side of the roof
    bars:
    - entity: sensor.solar_east_string
      scale: 0.001
      precision: 1
      unit: " kW"
      name: East
      max: 3100
      color: "#ffb31a"
    - entity: sensor.solar_west_string
      scale: 0.001
      precision: 1
      unit: " kW"
      name: West
      max: 3100
      color: "#ff7a1a"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 30
  sensor.grid_power:
    card: adaptive
    name: Grid
    icon: mdi:transmission-tower
    area: Solar roof
    sections:
    - head
    - tiles
    status: "{% set g = states('sensor.grid_power') | float(0) / 1000 %}{{ 'Selling ' ~ (-g) | round(1) ~ ' kW' if g < 0 else 'Buying ' ~ g | round(1) ~ ' kW' }}"
    tiles:
    - entity: sensor.grid_power
      name: Now
      value: "{{ (states('sensor.grid_power') | float(0) | abs / 1000) | round(1) }}"
      unit: " kW"
      foot: "{{ 'selling' if states('sensor.grid_power') | float(0) < 0 else 'buying' }}"
    - entity: sensor.grid_import_today
      name: Bought
      icon: mdi:transmission-tower-import
      foot: today
    - entity: sensor.grid_export_today
      name: Sold
      icon: mdi:transmission-tower-export
      foot: today
    look:
      background: "#fff8ea"
      tiles: "#ffffff"
      text: "#2d2312"
      secondary: "#8c7a5b"
      corners: 30
      font: rounded
      shadow: soft
    color: "#ff9f1a"
    color_ink: "#2b1d05"
    css: ".wb { background: #ffffff !important; color: #2d2312; box-shadow: 0 2px 10px rgba(140,100,30,.12); } .wb small, .wb > span { color: #8c7a5b; } .wb:first-child { background: linear-gradient(120deg, #ffb31a, #ff7a1a) !important; color: #fff; } .wb:first-child small, .wb:first-child > span { color: rgba(255,255,255,.85); } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.self_sufficiency:
    card: adaptive
    name: Self-run
    icon: mdi:leaf
    area: Solar roof
    sections:
    - head
    - tiles
    status: "{{ states('sensor.self_sufficiency') }}% of this month ran on your own power"
    tiles:
    - entity: sensor.self_sufficiency
      name: This month
      art: ring
      color: green
    - entity: sensor.solar_yield_today
      name: Made
      icon: mdi:white-balance-sunny
      foot: today
    - entity: sensor.grid_import_today
      name: Bought
      icon: mdi:transmission-tower-import
      foot: today
    look:
      background: "#fff8ea"
      tiles: "#ffffff"
      text: "#2d2312"
      secondary: "#8c7a5b"
      corners: 30
      font: rounded
      shadow: soft
    color: "#ff9f1a"
    color_ink: "#2b1d05"
    css: ".wb { background: #ffffff !important; color: #2d2312; box-shadow: 0 2px 10px rgba(140,100,30,.12); } .wb small, .wb > span { color: #8c7a5b; } .wb:first-child { background: linear-gradient(120deg, #ffb31a, #ff7a1a) !important; color: #fff; } .wb:first-child small, .wb:first-child > span { color: rgba(255,255,255,.85); } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  sensor.house_power:
    card: adaptive
    name: House
    icon: mdi:home-lightning-bolt-outline
    area: Solar roof
    sections:
    - head
    - tiles
    - bars
    status: Using {{ (states('sensor.house_power') | float(0) / 1000) | round(1) }} kW without the car and the heat pump
    tiles:
    - entity: sensor.house_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: Now
      foot: lights, kitchen and the rest
    bars_title: What uses power now
    bars:
    - entity: sensor.house_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: House
      max: 6200
      color: "#ff9f1a"
    - entity: sensor.ev_charging_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: Car
      max: 11000
      color: "#7b61ff"
    - entity: sensor.heat_pump_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: Heat pump
      max: 3000
      color: "#e8505b"
    look:
      background: "#fff8ea"
      tiles: "#ffffff"
      text: "#2d2312"
      secondary: "#8c7a5b"
      corners: 30
      font: rounded
      shadow: soft
    color: "#ff9f1a"
    color_ink: "#2b1d05"
    css: ".wb { background: #ffffff !important; color: #2d2312; box-shadow: 0 2px 10px rgba(140,100,30,.12); } .wb small, .wb > span { color: #8c7a5b; } .wb:first-child { background: linear-gradient(120deg, #ffb31a, #ff7a1a) !important; color: #fff; } .wb:first-child small, .wb:first-child > span { color: rgba(255,255,255,.85); } .wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
look:
  background: "#fff8ea"
  tiles: "#ffffff"
  text: "#2d2312"
  secondary: "#8c7a5b"
  corners: 30
  font: rounded
  shadow: soft
color: "#ff9f1a"
color_ink: "#2b1d05"
css: |
  ha-card { background: radial-gradient(80% 55% at 100% 0%, #ffdf8f 0%, rgba(255,223,143,0) 70%), linear-gradient(180deg, #fff6e2, #fffdf8 55%) !important; }
  .hd .ap { border-radius: 50%; background: radial-gradient(circle at 40% 35%, #ffe08a, #ffad1f); color: #fff; box-shadow: 0 0 0 8px rgba(255,190,60,.18), 0 10px 30px rgba(255,170,0,.45); }
  .tt b.disp { font-size: 22px; }
  .bento { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .wb { background: #fff !important; color: #2d2312; box-shadow: 0 1px 0 #f3e2bf, 0 8px 22px rgba(160,110,20,.08); min-height: 0; }
  .wb .art { color: #f0a020; }
  .wb small { color: #8c7a5b; }
  .wb > span { color: #8c7a5b; }
  .wb:first-child { grid-column: 1 / -1; min-height: 132px; color: #fff; background: linear-gradient(120deg, #ffb31a 0%, #ff7a1a 100%) !important; box-shadow: 0 14px 34px rgba(255,130,20,.35); }
  .wb:first-child small, .wb:first-child > span { color: rgba(255,255,255,.85); }
  .wb:first-child b { font-size: 58px; font-weight: 250; letter-spacing: -.04em; line-height: 1.05; }
  .wb:first-child .art { color: #fff; --mdc-icon-size: 76px; opacity: .9; }
  .wb:not(:first-child) { grid-template-columns: minmax(0, 1fr); }
  .wb:not(:first-child) .art { display: none; }
  .pic { border-radius: 24px; box-shadow: 0 10px 30px rgba(120,80,10,.18); }
  .pic img { aspect-ratio: 16 / 10; object-fit: cover; }
  .pin { background: rgba(255,255,255,.92); color: #2d2312; box-shadow: 0 6px 18px rgba(0,0,0,.25); }
  .pin::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #ffad1f; box-shadow: 0 0 0 4px rgba(255,173,31,.3); }
  .pin.icon::before { display: none; }
  .sec > small { color: #8c7a5b; }
  .rb .br { height: 10px; border-radius: 99px; background: #f6ead2; }
  .rb .br em { border-radius: 99px; }
  .chips button { background: #fff; color: #2d2312; box-shadow: 0 1px 0 #f3e2bf; }
  .chips button.cur { background: linear-gradient(120deg, #ffb31a, #ff7a1a); color: #fff; box-shadow: 0 8px 20px rgba(255,130,20,.3); }
```

## Photo credit

[Rooftop-solar-Polaron-solar.jpg](https://commons.wikimedia.org/wiki/File:Rooftop-solar-Polaron-solar.jpg), by Ellen Whisk, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Heat pump](heat-pump.md)
- [Power right now](../blocks.md#power-right-now): the same four numbers in one block, from your Energy settings, with no templates
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
