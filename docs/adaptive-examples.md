# Adaptive card examples

Twelve Adaptive cards from the Halcyon demo home, each with its own look. They use only the Adaptive card and the YAML inside it: no other cards and no card-mod. Copy one, change the entity IDs to your own, and take out what you don't have.

Every reading, pin and tile that opens a pop-up has one of its own in the card's look, under `popups:` at the end of each card's YAML. [Your own pop-ups](popup.md#your-own-pop-ups) explains the options. Pop-ups belong to the page, not the card: when two cards on one page set a pop-up for the same entity, the later one wins on both. So on the demo, a reading two cards share (the solar power, the car's charging power, the heat pump's power, the outside temperature) has its pop-up in one card only. When you copy a single card, add those back if you want them.

Each pop-up is as round as its card: `look: { corners: ... }` sets the pop-up's own corners, and a short `css` line sets its tiles, icons, buttons and bars to the same corners as the card's. The pop-up's own corners need [#19](https://github.com/M1ck0/halcyon/pull/19); until then they keep the theme's.

The pictures are on the demo home under `/local/showcase/`. Put your own in Home Assistant's `www` folder and change `picture` to match. The [photo credits](#photo-credits) are at the end.

<table>
<tr>
<td width="25%" valign="top"><a href="#family-car"><img src="screenshots/showcase-car.webp" width="200" alt="Family car"></a><br><b>Family car</b></td>
<td width="25%" valign="top"><a href="#solar-roof"><img src="screenshots/showcase-solar.webp" width="200" alt="Solar roof"></a><br><b>Solar roof</b></td>
<td width="25%" valign="top"><a href="#heat-pump"><img src="screenshots/showcase-heat-pump.webp" width="200" alt="Heat pump"></a><br><b>Heat pump</b></td>
<td width="25%" valign="top"><a href="#living-room"><img src="screenshots/showcase-living-room.webp" width="200" alt="Living room"></a><br><b>Living room</b></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="#bedroom"><img src="screenshots/showcase-bedroom.webp" width="200" alt="Bedroom"></a><br><b>Bedroom</b></td>
<td width="25%" valign="top"><a href="#cave-à-vin"><img src="screenshots/showcase-wine-cellar.webp" width="200" alt="Cave à vin"></a><br><b>Cave à vin</b></td>
<td width="25%" valign="top"><a href="#laundry"><img src="screenshots/showcase-laundry.webp" width="200" alt="Laundry"></a><br><b>Laundry</b></td>
<td width="25%" valign="top"><a href="#3d-printer"><img src="screenshots/showcase-3d-printer.webp" width="200" alt="3D printer"></a><br><b>3D printer</b></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="#pool"><img src="screenshots/showcase-pool.webp" width="200" alt="Pool"></a><br><b>Pool</b></td>
<td width="25%" valign="top"><a href="#sauna"><img src="screenshots/showcase-sauna.webp" width="200" alt="Sauna"></a><br><b>Sauna</b></td>
<td width="25%" valign="top"><a href="#garden"><img src="screenshots/showcase-garden.webp" width="200" alt="Garden"></a><br><b>Garden</b></td>
<td width="25%" valign="top"><a href="#garage--gate"><img src="screenshots/showcase-garage.webp" width="200" alt="Garage & gate"></a><br><b>Garage & gate</b></td>
</tr>
</table>

## Family car

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-car.webp" width="220" alt="The Family car card"></td>
<td valign="top">

**An electric car on its charger**, in black and lime, a geometric font.

A photo as the whole top of the card, with the battery and the range pinned on it in big numbers. A bar for the charge with the limit and the finish time in its title, tiles in kW, and round buttons that light up while charging, pre-heating, locked or with the garage open. An alert shows when the battery is low.

</td>
</tr></table>

**Its pop-ups.** The battery, the charging power, this charge and the range each open a pop-up. Their `look` sets only the corners, so they follow your theme, while the card keeps its black and lime. They show charge-limit buttons, kWh with its cost and range, and tyre pressures that stand out when one is low.

<img src="screenshots/showcase-car-popups.webp" width="760" alt="The Family car card's pop-ups">

<details><summary>The YAML (410 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: switch.ev_charger
name: Family car
area: Home charger · 11 kW
icon: mdi:car-electric
status: "{{ 'Charging · ' ~ (states('sensor.ev_charging_power') | float(0) / 1000) | round(1) ~ ' kW' if is_state('switch.ev_charger', 'on') else 'Plugged in · waiting for the sun' }}"
head_action:
  action: perform-action
  perform_action: switch.turn_on
  target:
    entity_id: switch.ev_charger
head_action_on:
  action: perform-action
  perform_action: switch.turn_off
  target:
    entity_id: switch.ev_charger
head_icon: mdi:lightning-bolt
head_icon_on: mdi:pause
head_name: Start or pause charging
sections:
- head
- alert
- picture
- bars
- tiles
- buttons
picture: "/local/showcase/ev_night.jpg"
picture_alt: An electric car charging at a lit charging post at night
pins:
- entity: sensor.ev_battery
  x: 6
  "y": 80
  name: Battery
  show: both
- entity: sensor.ev_range
  x: 94
  "y": 10
  name: Range
  show: both
  unit: " km"
- entity: sensor.ev_charging_power
  x: 24
  "y": 24
  icon: mdi:ev-plug-type2
  show: icon
bars_title: "{% set lim = states('input_number.ev_charge_limit') | int(80) %}{{ 'Charging to ' ~ lim ~ '% · done by ' ~ (now() + timedelta(minutes=states('sensor.ev_time_to_full') | int(0))).strftime('%H:%M') if is_state('switch.ev_charger', 'on') else 'Charge limit ' ~ lim ~ '%' }}"
bars:
- entity: sensor.ev_battery
  name: Battery
  warn_below: 15
tiles:
- entity: sensor.ev_charging_power
  name: Power
  scale: 0.001
  precision: 1
  unit: " kW"
  foot: of 11 kW
- entity: sensor.ev_energy_added
  name: Added
  foot: since 21:40
- entity: sensor.solar_power
  name: Solar
  value: "{{ [100, (states('sensor.solar_power') | float(0) / 74)] | min | round(0) | int }}"
  unit: "%"
  foot: of this charge
buttons_title: Controls
buttons:
- name: Charge
  icon: mdi:ev-station
  lit:
    entity: switch.ev_charger
  tap_action:
    action: perform-action
    perform_action: switch.toggle
    target:
      entity_id: switch.ev_charger
- name: Pre-heat
  icon: mdi:car-defrost-front
  lit:
    entity: input_boolean.ev_climate
  tap_action:
    action: perform-action
    perform_action: input_boolean.toggle
    target:
      entity_id: input_boolean.ev_climate
- name: Locked
  icon: mdi:car-key
  lit:
    entity: input_boolean.ev_locked
  tap_action:
    action: perform-action
    perform_action: input_boolean.toggle
    target:
      entity_id: input_boolean.ev_locked
- name: Garage
  icon: mdi:garage-variant
  lit:
    entity: cover.garage_door
    state: open
  tap_action:
    action: perform-action
    perform_action: cover.toggle
    target:
      entity_id: cover.garage_door
alerts:
- entity: sensor.ev_battery
  below: 20
  title: 'Battery low: {value}'
  text: Plug the car in tonight
  icon: mdi:battery-alert
  color: "#ff6b6b"
popups:
  sensor.ev_battery:
    card: adaptive
    name: Battery
    icon: mdi:car-battery
    area: Family car
    status: "{{ states('sensor.ev_battery') }}% · about {{ (states('sensor.ev_battery') | float(0) * 4.2) | round(0) | int }} km"
    sections:
    - head
    - tiles
    - buttons
    - bars
    - links
    buttons_title: Charge limit
    buttons:
    - name: 60%
      lit:
        entity: input_number.ev_charge_limit
        state: '60.0'
      tap_action:
        action: perform-action
        perform_action: input_number.set_value
        target:
          entity_id: input_number.ev_charge_limit
        data:
          value: 60
    - name: 70%
      lit:
        entity: input_number.ev_charge_limit
        state: '70.0'
      tap_action:
        action: perform-action
        perform_action: input_number.set_value
        target:
          entity_id: input_number.ev_charge_limit
        data:
          value: 70
    - name: 80%
      lit:
        entity: input_number.ev_charge_limit
        state: '80.0'
      tap_action:
        action: perform-action
        perform_action: input_number.set_value
        target:
          entity_id: input_number.ev_charge_limit
        data:
          value: 80
    - name: 90%
      lit:
        entity: input_number.ev_charge_limit
        state: '90.0'
      tap_action:
        action: perform-action
        perform_action: input_number.set_value
        target:
          entity_id: input_number.ev_charge_limit
        data:
          value: 90
    - name: 100%
      lit:
        entity: input_number.ev_charge_limit
        state: '100.0'
      tap_action:
        action: perform-action
        perform_action: input_number.set_value
        target:
          entity_id: input_number.ev_charge_limit
        data:
          value: 100
    tiles:
    - entity: sensor.ev_battery
      name: Now
      art: battery
    - entity: sensor.ev_charging_power
      name: Adding
      icon: mdi:speedometer
      value: "{{ (states('sensor.ev_charging_power') | float(0) / 1000 * 4.2 * 100 / 75) | round(0) | int }}"
      unit: " km/h"
      foot: of range
    bars_title: Batteries at home
    bars:
    - entity: sensor.ev_battery
      name: Car
      warn_below: 20
      color: "#7ccf2a"
    - entity: sensor.home_battery
      name: House
      color: "#f5b041"
    links_title: ''
    links:
    - name: Charging history
      icon: mdi:chart-line
      entity: sensor.ev_charging_power
      foot: last 24 hours
    footer: All car settings
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 16px !important; } .pri, .chips button { border-radius: 22px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 32
  sensor.ev_range:
    card: adaptive
    name: The car
    icon: mdi:car-info
    area: Family car
    status: "{{ states('sensor.ev_odometer') | int(0) }} km driven · cabin {{ states('sensor.ev_cabin_temperature') }} °C"
    sections:
    - head
    - alert
    - tiles
    - buttons
    tiles:
    - entity: sensor.ev_tyre_front_left
      name: Front left
      icon: mdi:tire
      warn: "{{ states('sensor.ev_tyre_front_left') | float(0) < 2.2 }}"
      foot: "{{ 'Low' if states('sensor.ev_tyre_front_left') | float(0) < 2.2 else 'OK' }}"
    - entity: sensor.ev_tyre_front_right
      name: Front right
      icon: mdi:tire
      warn: "{{ states('sensor.ev_tyre_front_right') | float(0) < 2.2 }}"
      foot: "{{ 'Low' if states('sensor.ev_tyre_front_right') | float(0) < 2.2 else 'OK' }}"
    - entity: sensor.ev_tyre_rear_left
      name: Rear left
      icon: mdi:tire
      warn: "{{ states('sensor.ev_tyre_rear_left') | float(0) < 2.2 }}"
      foot: "{{ 'Low' if states('sensor.ev_tyre_rear_left') | float(0) < 2.2 else 'OK' }}"
    - entity: sensor.ev_tyre_rear_right
      name: Rear right
      icon: mdi:tire
      warn: "{{ states('sensor.ev_tyre_rear_right') | float(0) < 2.2 }}"
      foot: "{{ 'Low' if states('sensor.ev_tyre_rear_right') | float(0) < 2.2 else 'OK' }}"
    - entity: sensor.ev_cabin_temperature
      name: Cabin
      icon: mdi:car-seat-heater
    - entity: sensor.ev_odometer
      name: Odometer
      icon: mdi:counter
    alerts:
    - entity: sensor.ev_tyre_rear_right
      below: 2.2
      title: Rear right tyre is low
      text: "{value} · pump it to 2.5 bar"
      icon: mdi:car-tire-alert
      color: "#ff9f43"
    buttons:
    - name: Pre-heat
      icon: mdi:car-defrost-front
      lit:
        entity: input_boolean.ev_climate
      tap_action:
        action: perform-action
        perform_action: input_boolean.toggle
        target:
          entity_id: input_boolean.ev_climate
    - name: Lock
      icon: mdi:car-key
      lit:
        entity: input_boolean.ev_locked
      tap_action:
        action: perform-action
        perform_action: input_boolean.toggle
        target:
          entity_id: input_boolean.ev_locked
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 16px !important; } .pri, .chips button { border-radius: 22px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 32
  sensor.ev_charging_power:
    card: adaptive
    name: Charging
    icon: mdi:ev-station
    area: Family car
    sections:
    - head
    - tiles
    - bars
    - buttons
    status: "{{ 'Adding about ' ~ (states('sensor.ev_charging_power') | float(0) / 1000 * 4.2 * 100 / 75) | round(0) | int ~ ' km of range an hour' if is_state('switch.ev_charger', 'on') else 'Plugged in, not charging' }}"
    tiles:
    - entity: sensor.ev_charging_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: Now
      foot: of 11 kW
    - entity: sensor.ev_time_to_full
      name: Full in
      icon: mdi:timer-outline
      unit: " min"
      foot: "{{ 'to ' ~ states('input_number.ev_charge_limit') | int(80) ~ '%' }}"
    - entity: sensor.ev_energy_added
      name: Added
      foot: this charge
    bars_title: Of the charger
    bars:
    - entity: sensor.ev_charging_power
      scale: 0.001
      precision: 1
      unit: " kW"
      name: Power
      max: 11000
    buttons_title: ''
    buttons:
    - name: Pause charging
      icon: mdi:pause
      tap_action:
        action: perform-action
        perform_action: switch.turn_off
        target:
          entity_id: switch.ev_charger
      when: 'on'
      when_entity: switch.ev_charger
    - name: Start charging
      icon: mdi:play
      tap_action:
        action: perform-action
        perform_action: switch.turn_on
        target:
          entity_id: switch.ev_charger
      when: 'off'
      when_entity: switch.ev_charger
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 16px !important; } .pri, .chips button { border-radius: 22px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 32
  sensor.ev_energy_added:
    card: adaptive
    name: This charge
    icon: mdi:battery-plus-variant
    area: Family car
    sections:
    - head
    - tiles
    status: "{{ states('sensor.ev_energy_added') }} kWh since 21:40"
    tiles:
    - entity: sensor.ev_energy_added
      name: Added
      foot: since 21:40
    - entity: sensor.ev_energy_added
      name: Range
      icon: mdi:map-marker-distance
      value: "{{ (states('sensor.ev_energy_added') | float(0) * 100 / 18) | round(0) | int }}"
      unit: " km"
      foot: at 18 kWh per 100 km
    - entity: sensor.ev_energy_added
      name: Cost
      icon: mdi:cash
      value: "{{ '%.2f' | format(states('sensor.ev_energy_added') | float(0) * 0.28) }}"
      unit: " €"
      foot: at 0.28 €/kWh
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 25.2px !important; } .hd .ap { border-radius: 16px !important; } .pri, .chips button { border-radius: 22px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      corners: 32
look:
  background: "#0a0b0d"
  tiles: "#131519"
  text: "#f3f4f6"
  secondary: "#7b808a"
  corners: 32
  font: geometric
  shadow: lifted
color: "#c8ff3c"
color_ink: "#0a0b0d"
css: |
  ha-card { background: radial-gradient(120% 60% at 50% 0%, #17210f 0%, #0a0b0d 62%) !important; }
  .ctl { gap: 16px; }
  .hd .ap { background: #15171b; color: #c8ff3c; border-radius: 16px; }
  .tt small { text-transform: uppercase; letter-spacing: .14em; font-size: 10px; color: #7b808a; }
  .tt b.disp { font-size: 21px; font-weight: 600; letter-spacing: -.01em; }
  .hd .pw { background: #c8ff3c; color: #0a0b0d; box-shadow: 0 0 0 6px rgba(200,255,60,.12), 0 0 28px rgba(200,255,60,.45); }
  .pic { margin: 0 -20px; border-radius: 0; background: none; }
  .pic img { aspect-ratio: 4 / 3; object-fit: cover; object-position: 70% 60%; filter: saturate(.9) brightness(.9);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 22%, #000 66%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 22%, #000 66%, transparent 100%); }
  .pin { background: none; box-shadow: none; padding: 0; flex-direction: column; align-items: flex-start; gap: 2px; max-width: none; text-shadow: 0 2px 18px rgba(0,0,0,.7); }
  .pin small { text-transform: uppercase; letter-spacing: .16em; font-size: 10px; color: #c9ccd2; opacity: 1; }
  .pin:nth-of-type(1) b { font-size: 76px; font-weight: 200; letter-spacing: -.05em; line-height: .95; }
  .pin:nth-of-type(1) b i { font-size: 28px; color: #c8ff3c; opacity: 1; margin-left: 2px; }
  .pin:nth-of-type(2) { align-items: flex-end; }
  .pin:nth-of-type(2) b { font-size: 26px; font-weight: 300; }
  .pin.icon { background: #c8ff3c; color: #0a0b0d; padding: 7px; border-radius: 50%; box-shadow: 0 0 0 7px rgba(200,255,60,.16), 0 0 34px #c8ff3c; }
  .sec > small { color: #7b808a; font-size: 12px; letter-spacing: .02em; }
  .rb { grid-template-columns: 1fr auto; row-gap: 10px; }
  .rb > span:first-child { color: #c9ccd2; }
  .rb .br { grid-column: 1 / -1; grid-row: 2; height: 12px; border-radius: 99px; background: #1a1d22; position: relative; overflow: visible; }
  .rb .br em { background: linear-gradient(90deg, #4bff9a, #c8ff3c) !important; border-radius: 99px; box-shadow: 0 0 18px rgba(200,255,60,.5); }
  .rb .br::after { content: ""; position: absolute; left: 80%; top: -4px; bottom: -4px; width: 2px; border-radius: 2px; background: #f3f4f6; opacity: .55; }
  .rb b { color: #c8ff3c; font-weight: 600; }
  .bento { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .wb { background: #131519 !important; box-shadow: none; border: 1px solid #1f2227; min-height: 0; padding: 12px; grid-template-columns: minmax(0, 1fr); color: #f3f4f6; }
  .wb .art { display: none; }
  .wb small { color: #7b808a; font-size: 11px; }
  .wb b { font-size: 21px; font-weight: 500; letter-spacing: -.02em; }
  .wb b i { color: #c8ff3c; font-size: 12px; }
  .wb > span { color: #7b808a; font-size: 11px; }
  .chips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .chips button { flex-direction: column; justify-content: center; gap: 7px; min-height: 76px; padding: 10px 4px; border-radius: 22px; background: #131519; border: 1px solid #1f2227; font-size: 11.5px; font-weight: 500; color: #c9ccd2; --mdc-icon-size: 22px; }
  .chips button.cur { background: #c8ff3c; color: #0a0b0d; border-color: transparent; box-shadow: 0 10px 28px rgba(200,255,60,.22); }
```

</details>

## Solar roof

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-solar.webp" width="220" alt="The Solar roof card"></td>
<td valign="top">

**Solar panels, the house battery and the grid**, in sunlit cream and amber, a rounded font.

A big tile across the top for what the panels make now, with both strings in its foot. Tiles for the battery, the share of the month run on your own power, and the grid (buying or selling, from a template). An aerial photo with the panels, the battery and the car pinned on it, bars for where the power goes, and buttons to send spare sun to the hot water, the car or the pool.

</td>
</tr></table>

**Its pop-ups.** The grid, the house and self-run open cream pop-ups. The panels and the house battery follow the theme, like the car's, because the car card opens them too. Between them they show each side of the roof in kW, what the house uses now, and today's kWh bought and sold.

<img src="screenshots/showcase-solar-popups.webp" width="760" alt="The Solar roof card's pop-ups">

<details><summary>The YAML (361 lines)</summary>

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

</details>

## Heat pump

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-heat-pump.webp" width="220" alt="The Heat pump card"></td>
<td valign="top">

**A heat pump without a climate entity**, in an engineer's blueprint, a mono font.

Built on a sensor, with no climate entity at all. A photo with the flow and return temperatures pinned on it, a hero tile for the COP worked out by a template, bars for the water loop, mode buttons and a hot water boost. An alert shows while it defrosts.

</td>
</tr></table>

**Its pop-ups.** Every reading opens a pop-up in the same mono, blue and white: heat out, power in and COP side by side, flow and return as bars, a note when the COP drops, and the Eco, Comfort and Boost buttons.

<img src="screenshots/showcase-heat-pump-popups.webp" width="760" alt="The Heat pump card's pop-ups">

<details><summary>The YAML (507 lines)</summary>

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

</details>

## Living room

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-living-room.webp" width="220" alt="The Living room card"></td>
<td valign="top">

**Underfloor heating**, in dark ember.

The target drawn as a thermostat dial with CSS alone, the state in a sentence, three plain tiles and the presets as one segmented row. The room temperature opens a room panel.

</td>
</tr></table>

**Its pop-ups.** The temperature opens the room, with its comfort scale and the last 24 hours. The humidity and the outside temperature open small dark pop-ups beside it.

<img src="screenshots/showcase-living-room-popups.webp" width="570" alt="The Living room card's pop-ups">

<details><summary>The YAML (127 lines)</summary>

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

</details>

## Bedroom

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-bedroom.webp" width="220" alt="The Bedroom card"></td>
<td valign="top">

**An air conditioner**, in frosted ice.

A photo of the unit with the room temperature pinned on it, the target, and the modes as a grid of icon buttons, then fan speed and swing.

</td>
</tr></table>

**Its pop-ups.** The pin on the photo opens the air conditioner in the bedroom's blue and white, with its modes and fan speeds.

<img src="screenshots/showcase-bedroom-popups.webp" width="200" alt="The Bedroom card's pop-ups">

<details><summary>The YAML (74 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: climate.hvac
name: Bedroom
area: Air conditioner
sections:
- head
- picture
- target
- modes
- fan
- swing
picture: "/local/showcase/ac.jpg"
picture_alt: A white split air conditioner on a bedroom wall
pins:
- entity: climate.hvac
  attribute: current_temperature
  x: 90
  "y": 78
  name: Room
  unit: "°"
  show: both
look:
  background: "#eef5ff"
  tiles: "#ffffff"
  text: "#0d2240"
  secondary: "#5d7697"
  corners: 34
  roundness: 130
  font: system
  shadow: soft
color: "#2f7bff"
color_ink: "#ffffff"
css: |
  ha-card { background: linear-gradient(170deg, #f6fbff 0%, #e3f0ff 55%, #d3e6ff 100%) !important; border: 1px solid rgba(255,255,255,.8) !important; }
  .hd .ap { background: #fff; color: #2f7bff; box-shadow: 0 6px 16px rgba(47,123,255,.18); }
  .pic { border-radius: 26px; background: #fff; box-shadow: 0 16px 36px rgba(40,90,170,.16); }
  .pic img { aspect-ratio: 21 / 9; object-fit: cover; object-position: center 40%; }
  .pin { background: rgba(255,255,255,.75); color: #0d2240; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
  .tip { background: rgba(255,255,255,.6); }
  .big b { font-weight: 250; }
  .big .tk { background: #fff; color: #2f7bff; box-shadow: 0 6px 16px rgba(47,123,255,.15); }
  .sec > small { text-transform: uppercase; letter-spacing: .14em; font-size: 10px; color: #5d7697; }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips button { flex-direction: column; justify-content: center; gap: 6px; min-height: 70px; padding: 8px 2px; border-radius: 20px; background: rgba(255,255,255,.7); font-size: 11.5px; --mdc-icon-size: 22px; }
  .chips button { background: rgba(255,255,255,.7); color: #23406b; }
  .chips button.cur, .sec .chips button.cur { background: linear-gradient(150deg, #58a6ff, #2f6bff); color: #fff; box-shadow: 0 10px 24px rgba(47,107,255,.3); }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips button.cur { background: linear-gradient(150deg, #58a6ff, #2f6bff); color: #fff; box-shadow: 0 10px 24px rgba(47,107,255,.3); }
popups:
  climate.hvac:
    card: adaptive
    name: Bedroom
    icon: mdi:air-conditioner
    area: Bedroom
    sections:
    - head
    - hint
    - target
    - tiles
    - modes
    - fan
    footer: All settings
    footer_icon: mdi:tune-variant
    css: ".wb { background: #ffffff !important; color: #0d2240; box-shadow: 0 2px 10px rgba(47,123,255,.10); } .wb small, .wb > span { color: #5d7697; } .wb, .tip, .ins, .inc, .pcam { border-radius: 23.4px !important; } .hd .ap { border-radius: 19.5px !important; } .pri, .chips button { border-radius: 20px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      background: "#eef5ff"
      tiles: "#ffffff"
      text: "#0d2240"
      secondary: "#5d7697"
      corners: 34
      roundness: 130
      font: system
      shadow: soft
    color: "#2f7bff"
    color_ink: "#ffffff"
```

</details>

## Cave à vin

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-wine-cellar.webp" width="220" alt="The Cave à vin card"></td>
<td valign="top">

**A wine cellar cooler**, in a cream wine label, a serif italic font.

A photo in an arched frame, outlined tiles for the air and the humidity, and the target.

</td>
</tr></table>

**Its pop-ups.** The temperature opens the cellar with the last 24 hours in burgundy. The humidity says when it gets too dry for the corks.

<img src="screenshots/showcase-wine-cellar-popups.webp" width="380" alt="The Cave à vin card's pop-ups">

<details><summary>The YAML (126 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: climate.wine_cellar
name: Cave à vin
area: Lower level · est. 2019
icon: mdi:glass-wine
sections:
- head
- picture
- alert
- tiles
- target
picture: "/local/showcase/cellar.jpg"
picture_alt: Old oak barrels in a dim wine cellar
tiles:
- entity: sensor.wine_cellar_temperature
  name: Air
  foot: ideal 10–14°
- entity: sensor.wine_cellar_humidity
  name: Humidity
  warn: "{{ not (60 <= states('sensor.wine_cellar_humidity') | float(0) <= 75) }}"
  foot: "{{ 'corks stay moist' if 60 <= states('sensor.wine_cellar_humidity') | float(0) <= 75 else 'check the humidifier' }}"
alerts:
- entity: sensor.wine_cellar_temperature
  above: 16
  title: 'Too warm for wine: {value}'
  icon: mdi:thermometer-alert
  color: "#b0283f"
ok:
  title: Kept as the wine likes it
  icon: mdi:glass-wine
  color: "#6e1a2e"
look:
  background: "#f4ebdc"
  tiles: "#f4ebdc"
  text: "#3a1420"
  secondary: "#8a6a5c"
  corners: 8
  roundness: 30
  shadow: none
color: "#6e1a2e"
color_ink: "#f4ebdc"
css: |
  ha-card { background: #f4ebdc !important; border: 1px solid #d8c6a6 !important; box-shadow: inset 0 0 0 6px #f4ebdc, inset 0 0 0 7px #c9ad84 !important; }
  .ctl { padding: 26px 24px 24px; }
  .hd { flex-direction: column; text-align: center; gap: 6px; }
  .hd .ap { display: none; }
  .hd .pw { position: absolute; top: 22px; right: 22px; width: 36px; height: 36px; background: #6e1a2e; color: #f4ebdc; }
  .tt { align-items: center; }
  .tt small { text-transform: uppercase; letter-spacing: .3em; font-size: 10px; color: #8a6a5c; }
  .tt b.disp { font-family: "Cormorant Garamond", "Playfair Display", Georgia, "Times New Roman", serif; font-size: 34px; font-weight: 500; font-style: italic; letter-spacing: .01em; color: #4a1222; }
  .tt span { font-family: Georgia, serif; font-style: italic; }
  .pic { width: 62%; margin: 0 auto; border-radius: 999px 999px 10px 10px; border: 1px solid #c9ad84; padding: 5px; background: #efe3cf; }
  .pic img { aspect-ratio: 3 / 4; object-fit: cover; border-radius: 999px 999px 6px 6px; filter: sepia(.2) contrast(1.05); }
  .tip { background: none; border-top: 1px solid #c9ad84; border-bottom: 1px solid #c9ad84; border-radius: 0; justify-content: center; text-align: center; }
  .tip > span { display: none; }
  .tip b { font-family: Georgia, serif; font-style: italic; font-weight: 400; color: #4a1222; }
  .bento { gap: 0; border: 1px solid #c9ad84; border-radius: 4px; }
  .wb { background: transparent !important; color: #3a1420; box-shadow: none; border-radius: 0; min-height: 0; text-align: center; grid-template-columns: 1fr; }
  .wb + .wb { border-left: 1px solid #c9ad84; }
  .wb .art { display: none; }
  .wb small { text-transform: uppercase; letter-spacing: .22em; font-size: 9.5px; color: #8a6a5c; }
  .wb b { font-family: Georgia, serif; font-size: 30px; font-weight: 400; justify-content: center; }
  .wb > span { font-family: Georgia, serif; font-style: italic; color: #8a6a5c; }
  .wb.warn { background: #f3d7d7 !important; }
  .big b { font-family: Georgia, serif; font-weight: 400; color: #4a1222; }
  .big .tk { background: none; border: 1px solid #c9ad84; color: #6e1a2e; }
popups:
  sensor.wine_cellar_temperature:
    card: control
    climate: climate.wine_cellar
    name: Cave à vin
    look:
      background: "#f4ebdc"
      tiles: "#f4ebdc"
      text: "#3a1420"
      secondary: "#8a6a5c"
      corners: 8
      roundness: 30
      shadow: none
    color: "#6e1a2e"
    color_ink: "#f4ebdc"
    css: ".wb { background: #6e1a2e !important; color: #f4ebdc; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 4.5px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 99px !important; }"
    climate_name: Cooling
  sensor.wine_cellar_humidity:
    card: adaptive
    name: Humidity
    icon: mdi:water-percent
    area: Cave à vin
    sections:
    - head
    - alert
    - tiles
    status: Best between 60 and 80%, so the corks stay moist
    tiles:
    - entity: sensor.wine_cellar_humidity
      name: Humidity
      art: ring
      color: "#6e1a2e"
    - entity: sensor.wine_cellar_temperature
      name: Air
      art: thermo
      foot: ideal 10–14°
    alerts:
    - entity: sensor.wine_cellar_humidity
      below: 60
      title: Too dry for the corks
      text: "{value}"
      icon: mdi:water-alert-outline
      color: "#b3261e"
    ok:
      title: Kept as the wine likes it
      icon: mdi:glass-wine
      color: "#6e1a2e"
    look:
      background: "#f4ebdc"
      tiles: "#f4ebdc"
      text: "#3a1420"
      secondary: "#8a6a5c"
      corners: 8
      roundness: 30
      shadow: none
    color: "#6e1a2e"
    color_ink: "#f4ebdc"
    css: ".wb { background: transparent !important; border: 1px solid #c9b49a; color: #3a1420; box-shadow: none; } .wb small, .wb > span { color: #8a6a5c; } .wb .art { color: #6e1a2e; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 4.5px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
```

</details>

## Laundry

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-laundry.webp" width="220" alt="The Laundry card"></td>
<td valign="top">

**A washer, dryer and dishwasher on one card**, in an appliance panel.

The time left as an LCD display in a dot font, tiles for the dryer and the dishwasher, and buttons for the next step.

</td>
</tr></table>

**Its pop-ups.** The time left opens an LCD pop-up of its own. The dryer and the dishwasher open pop-ups with Start or Pause, whichever fits.

<img src="screenshots/showcase-laundry-popups.webp" width="570" alt="The Laundry card's pop-ups">

<details><summary>The YAML (238 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: switch.washer
name: Laundry
area: Utility room
icon: mdi:washing-machine
status: "{{ 'Cottons 40° · spin 1200' if is_state('switch.washer', 'on') else 'Ready' }}"
sections:
- head
- tiles
- buttons
tiles:
- entity: sensor.washer_remaining
  name: WASHER · TIME LEFT
  icon: mdi:washing-machine
  value: "{{ '%d:%02d' | format(states('sensor.washer_remaining') | int(0) // 60, states('sensor.washer_remaining') | int(0) % 60) }}"
  unit: ''
  foot: DONE AT {{ (now() + timedelta(minutes=states('sensor.washer_remaining') | int(0))).strftime('%H:%M') }}
- entity: switch.dryer
  name: Dryer
  icon: mdi:tumble-dryer
  value: "{{ 'Drying' if is_state('switch.dryer', 'on') else 'Empty' }}"
  foot: Heat pump
- entity: switch.dishwasher
  name: Dishwasher
  icon: mdi:dishwasher
  value: "{{ 'Eco 50°' if is_state('switch.dishwasher', 'on') else 'Clean' }}"
  foot: "{{ 'Running' if is_state('switch.dishwasher', 'on') else 'Ready to empty' }}"
buttons_title: Programmes
buttons:
- name: Start dryer
  icon: mdi:play
  when: 'off'
  when_entity: switch.dryer
  tap_action:
    action: perform-action
    perform_action: switch.turn_on
    target:
      entity_id: switch.dryer
- name: Stop dryer
  icon: mdi:stop
  when: 'on'
  when_entity: switch.dryer
  tap_action:
    action: perform-action
    perform_action: switch.turn_off
    target:
      entity_id: switch.dryer
- name: Pause washer
  icon: mdi:pause
  when: 'on'
  when_entity: switch.washer
  tap_action:
    action: perform-action
    perform_action: switch.turn_off
    target:
      entity_id: switch.washer
popups:
  sensor.washer_remaining:
    card: adaptive
    name: Washer
    icon: mdi:washing-machine
    sections:
    - head
    - tiles
    status: Cottons 40° · 1200 rpm
    tiles:
    - entity: sensor.washer_remaining
      name: Time left
      color: "#1f3a1e"
      icon: mdi:timer-sand
    - entity: switch.washer
      name: Water
      value: '38'
      unit: " L"
      icon: mdi:water-outline
      color: blue
    css: ".wb:first-child { background: radial-gradient(120% 120% at 30% 20%, #20321f, #0f170f) !important; color: #b9ff8a; font-family: 'Doto', monospace; } .wb:first-child b { font-size: 40px; font-weight: 800; text-shadow: 0 0 12px rgba(150,255,100,.5); } .wb:first-child small, .wb:first-child > span { color: #7fd85a; } .wb, .tip, .ins, .inc, .pcam { border-radius: 16px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      background: "#ecece8"
      tiles: "#fbfbf8"
      text: "#1d1d1b"
      secondary: "#6b6b66"
      corners: 28
      roundness: 110
      shadow: soft
    color: "#e0452b"
  switch.washer:
    card: adaptive
    name: Washer
    icon: mdi:washing-machine
    area: Laundry
    sections:
    - head
    - tiles
    - buttons
    status: "{{ 'Cottons 40° · spin 1200 · done at 18:08' if is_state('switch.washer', 'on') else 'Ready' }}"
    tiles:
    - entity: sensor.washer_remaining
      name: Time left
      icon: mdi:timer-sand
    buttons_title: ''
    buttons:
    - name: Start
      icon: mdi:play
      tap_action:
        action: perform-action
        perform_action: switch.turn_on
        target:
          entity_id: switch.washer
      when: 'off'
      when_entity: switch.washer
    - name: Pause
      icon: mdi:pause
      tap_action:
        action: perform-action
        perform_action: switch.turn_off
        target:
          entity_id: switch.washer
      when: 'on'
      when_entity: switch.washer
    look:
      background: "#ecece8"
      tiles: "#fbfbf8"
      text: "#1d1d1b"
      secondary: "#6b6b66"
      corners: 28
      roundness: 110
      shadow: soft
    color: "#e0452b"
    css: ".wb { background: #fbfbf8 !important; color: #1d1d1b; } .wb small, .wb > span { color: #6b6b66; } .wb, .tip, .ins, .inc, .pcam { border-radius: 16px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
  switch.dryer:
    card: adaptive
    name: Dryer
    icon: mdi:tumble-dryer
    area: Laundry
    sections:
    - head
    - buttons
    status: "{{ 'Drying · heat pump' if is_state('switch.dryer', 'on') else 'Empty · ready for the washer' }}"
    buttons_title: ''
    buttons:
    - name: Start
      icon: mdi:play
      tap_action:
        action: perform-action
        perform_action: switch.turn_on
        target:
          entity_id: switch.dryer
      when: 'off'
      when_entity: switch.dryer
    - name: Pause
      icon: mdi:pause
      tap_action:
        action: perform-action
        perform_action: switch.turn_off
        target:
          entity_id: switch.dryer
      when: 'on'
      when_entity: switch.dryer
    look:
      background: "#ecece8"
      tiles: "#fbfbf8"
      text: "#1d1d1b"
      secondary: "#6b6b66"
      corners: 28
      roundness: 110
      shadow: soft
    color: "#e0452b"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 16px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
  switch.dishwasher:
    card: adaptive
    name: Dishwasher
    icon: mdi:dishwasher
    area: Laundry
    sections:
    - head
    - buttons
    status: "{{ 'Eco 50° · running' if is_state('switch.dishwasher', 'on') else 'Clean · ready to empty' }}"
    buttons_title: ''
    buttons:
    - name: Start
      icon: mdi:play
      tap_action:
        action: perform-action
        perform_action: switch.turn_on
        target:
          entity_id: switch.dishwasher
      when: 'off'
      when_entity: switch.dishwasher
    - name: Pause
      icon: mdi:pause
      tap_action:
        action: perform-action
        perform_action: switch.turn_off
        target:
          entity_id: switch.dishwasher
      when: 'on'
      when_entity: switch.dishwasher
    look:
      background: "#ecece8"
      tiles: "#fbfbf8"
      text: "#1d1d1b"
      secondary: "#6b6b66"
      corners: 28
      roundness: 110
      shadow: soft
    color: "#e0452b"
    footer: History
    footer_icon: mdi:chart-line
    css: ".wb, .tip, .ins, .inc, .pcam { border-radius: 16px !important; } .hd .ap { border-radius: 50% !important; } .pri, .chips button { border-radius: 99px !important; } .br, .br em { border-radius: 99px !important; }"
look:
  background: "#ecece8"
  tiles: "#fbfbf8"
  text: "#1d1d1b"
  secondary: "#6b6b66"
  corners: 28
  roundness: 110
  shadow: soft
color: "#e0452b"
css: |
  ha-card { background: linear-gradient(180deg, #f4f4f1, #e2e2dd) !important; border: 1px solid #d0d0ca !important; }
  .hd .ap { border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #d9d9d3); color: #3a3a36; box-shadow: inset 0 -2px 4px rgba(0,0,0,.12), 0 4px 10px rgba(0,0,0,.12); }
  .hd .pw { background: radial-gradient(circle at 35% 30%, #fff, #d9d9d3); color: #e0452b; box-shadow: inset 0 -2px 4px rgba(0,0,0,.12), 0 4px 10px rgba(0,0,0,.12); }
  .bento { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .wb { background: #fbfbf8 !important; color: #2a2a27; box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(0,0,0,.12); min-height: 0; }
  .wb .art { color: #8c8c85; }
  .wb small, .wb > span { color: #77776f; }
  .wb:first-child { grid-column: 1 / -1; min-height: 120px; color: #b9ff8a; border-radius: 16px; background: radial-gradient(120% 120% at 30% 20%, #20321f, #0f170f) !important;
  box-shadow: inset 0 0 0 2px #0b0f0b, inset 0 0 30px rgba(130,255,90,.12), 0 1px 0 #fff; font-family: "Doto", monospace; }
  .wb:first-child b { font-size: 64px; font-weight: 800; letter-spacing: .02em; text-shadow: 0 0 14px rgba(150,255,100,.55); }
  .wb:first-child small, .wb:first-child > span { color: #7fd85a; font-weight: 700; letter-spacing: .08em; }
  .wb:first-child .art { color: #b9ff8a; filter: drop-shadow(0 0 8px rgba(150,255,100,.6)); }
  .chips button { min-height: 52px; padding: 0 20px; border-radius: 99px; background: radial-gradient(circle at 35% 30%, #fff, #e4e4df); color: #2a2a27; box-shadow: inset 0 -2px 4px rgba(0,0,0,.1), 0 3px 8px rgba(0,0,0,.12); }
  .chips button.cur { color: #e0452b; }
```

</details>

## 3D printer

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-3d-printer.webp" width="220" alt="The 3D printer card"></td>
<td valign="top">

**A 3D printer**, in graphite and neon violet.

A photo of the print head with the progress pinned on it, a striped progress bar, thermometer tiles for the nozzle and the bed, the layer and the filament left, and speed buttons.

</td>
</tr></table>

**Its pop-ups.** The progress, the nozzle, the bed, the layer and the filament open violet pop-ups: done, time left, the set temperatures, and a warning when the spool runs low.

<img src="screenshots/showcase-3d-printer-popups.webp" width="760" alt="The 3D printer card's pop-ups">

<details><summary>The YAML (352 lines)</summary>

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

</details>

## Pool

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-pool.webp" width="220" alt="The Pool card"></td>
<td valign="top">

**A pool heater and its water**, in deep teal.

The photo on top with the head over it, the target, and pH, chlorine and temperature drawn as gauges with a marker. Buttons for the cover, the pump and the lights.

</td>
</tr></table>

**Its pop-ups.** The water temperature opens the pool water with the last 24 hours. The chlorine and the pH open one pop-up with both and a note when the water needs a look.

<img src="screenshots/showcase-pool-popups.webp" width="570" alt="The Pool card's pop-ups">

<details><summary>The YAML (204 lines)</summary>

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

</details>

## Sauna

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-sauna.webp" width="220" alt="The Sauna card"></td>
<td valign="top">

**A sauna heater**, in warm wood.

The photo is the whole card's background, with the temperature pinned on it in huge numbers. Buttons for 60°, 75° and 90°, and the target.

</td>
</tr></table>

**Its pop-ups.** The temperature opens the sauna with the last 24 hours. The light opens Warm, Bright and Off.

<img src="screenshots/showcase-sauna-popups.webp" width="380" alt="The Sauna card's pop-ups">

<details><summary>The YAML (142 lines)</summary>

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

</details>

## Garden

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-garden.webp" width="220" alt="The Garden card"></td>
<td valign="top">

**Watering zones and a robot mower**, in botanical greens.

A photo of the lawn with the mower pinned on it, a box for each watering zone with its own line from a template, and buttons that start the mower or stop the watering (that one asks first).

</td>
</tr></table>

**Its pop-ups.** The mower keeps Home Assistant's own dialog, which has Start, Pause and Dock. The Adaptive card doesn't take a `lawn_mower` entity.

<details><summary>The YAML (91 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: valve.front_garden
name: Garden
area: Watering and mowing
icon: mdi:sprout
status: "{{ ['valve.front_garden', 'valve.back_garden', 'valve.orchard', 'valve.trees'] | select('is_state', 'open') | list | count }} of 4 zones watering · mower {{ states('lawn_mower.my_lawn_mower') }}"
sections:
- head
- picture
- groups
- buttons
picture: "/local/showcase/mower.jpg"
picture_alt: A robot lawn mower on a freshly mown lawn
pins:
- entity: lawn_mower.my_lawn_mower
  x: 30
  "y": 46
  name: Mower
  show: both
groups:
- name: Front garden
  icon: mdi:flower-tulip-outline
  text: "{{ 'Watering · 12 min left' if is_state('valve.front_garden', 'open') else 'Next at 06:00' }}"
- name: Back garden
  icon: mdi:grass
  text: "{{ 'Watering · 4 min left' if is_state('valve.back_garden', 'open') else 'Next at 06:20' }}"
- name: Orchard
  icon: mdi:fruit-cherries
  text: "{{ 'Watering' if is_state('valve.orchard', 'open') else 'Next at 06:00' }}"
- name: Trees
  icon: mdi:pine-tree
  text: "{{ 'Drip line on' if is_state('valve.trees', 'open') else 'Off' }}"
buttons_title: Mower
buttons:
- name: Mow now
  icon: mdi:robot-mower-outline
  when: docked
  when_entity: lawn_mower.my_lawn_mower
  tap_action:
    action: perform-action
    perform_action: lawn_mower.start_mowing
    target:
      entity_id: lawn_mower.my_lawn_mower
- name: Back to dock
  icon: mdi:home-import-outline
  when:
  - mowing
  - paused
  when_entity: lawn_mower.my_lawn_mower
  tap_action:
    action: perform-action
    perform_action: lawn_mower.dock
    target:
      entity_id: lawn_mower.my_lawn_mower
- name: Stop watering
  icon: mdi:water-off-outline
  tap_action:
    action: perform-action
    perform_action: valve.close_valve
    target:
      entity_id:
      - valve.front_garden
      - valve.back_garden
      - valve.orchard
      - valve.trees
  confirmation: true
look:
  background: "#eef5e6"
  tiles: "#ffffff"
  text: "#1d3a1f"
  secondary: "#5d7a52"
  corners: 30
  font: rounded
  shadow: none
color: "#2f6b3a"
color_ink: "#ffffff"
css: |
  ha-card { background: linear-gradient(180deg, #f1f7ea, #e6f0dc) !important; }
  .hd .ap { background: #2f6b3a; color: #e8f5d9; border-radius: 50% 50% 50% 8px; }
  .tt b.disp { font-size: 24px; font-weight: 800; color: #1d3a1f; }
  .pic { border-radius: 28px 28px 28px 6px; }
  .pic img { aspect-ratio: 16 / 9; object-fit: cover; object-position: center 60%; }
  .pin { background: #1d3a1f; color: #e8f5d9; }
  h3.sh { font-size: 15px; color: #2f6b3a; }
  .grps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .grp { background: #fff; border-radius: 22px 22px 22px 6px; padding: 14px; box-shadow: 0 6px 18px rgba(47,107,58,.08); }
  .gh { flex-direction: column; align-items: flex-start; gap: 10px; }
  .gh .ic { width: 42px; height: 42px; border-radius: 50%; background: #e3f1d3; color: #2f6b3a; --mdc-icon-size: 22px; }
  .gh b { font-size: 15px; } .gh small { color: #5d7a52; }
  .chips button { background: #fff; color: #1d3a1f; box-shadow: 0 4px 12px rgba(47,107,58,.08); }
  .chips button:first-child { background: #2f6b3a; color: #fff; }
```

</details>

## Garage & gate

<table><tr>
<td width="240" valign="top"><img src="screenshots/showcase-garage.webp" width="220" alt="The Garage & gate card"></td>
<td valign="top">

**A garage door, gate, locks and a camera**, in the theme's own.

No look of its own: it follows the theme. An all-clear line while everything is shut, status chips, open, stop and close, the camera, buttons for the locks and lights, and links to the gate and the garage.

</td>
</tr></table>

**Its pop-ups.** The camera, the door, the gate, the motion sensor and the temperature open pop-ups with the buttons that go with each: the gate lights, the side door and the garage light.

<img src="screenshots/showcase-garage-popups.webp" width="760" alt="The Garage & gate card's pop-ups">

<details><summary>The YAML (218 lines)</summary>

```yaml
type: custom:halcyon-adaptive-card
entity: cover.garage_door
name: Garage & gate
area: Driveway
sections:
- head
- alert
- status
- actions
- camera
- buttons
- links
camera: camera.cam_back_gate
entities:
- entity: binary_sensor.garage_contact
  place: status
  name: Door
- entity: binary_sensor.garage_motion
  place: status
  name: Motion
buttons_title: Locks and lights
buttons:
- name: Unlock side door
  icon: mdi:lock-open-variant-outline
  when: locked
  when_entity: lock.garage_side_door
  tap_action:
    action: perform-action
    perform_action: lock.unlock
    target:
      entity_id: lock.garage_side_door
- name: Lock side door
  icon: mdi:lock-outline
  when: unlocked
  when_entity: lock.garage_side_door
  tap_action:
    action: perform-action
    perform_action: lock.lock
    target:
      entity_id: lock.garage_side_door
- name: Unlock gate
  icon: mdi:gate-open
  when: locked
  when_entity: lock.gate_lock
  tap_action:
    action: perform-action
    perform_action: lock.unlock
    target:
      entity_id: lock.gate_lock
- name: Lock gate
  icon: mdi:gate
  when: unlocked
  when_entity: lock.gate_lock
  tap_action:
    action: perform-action
    perform_action: lock.lock
    target:
      entity_id: lock.gate_lock
- name: Garage light
  icon: mdi:led-strip-variant
  lit:
    entity: light.garage_strip
  tap_action:
    action: perform-action
    perform_action: light.toggle
    target:
      entity_id: light.garage_strip
- name: Gate lights
  icon: mdi:outdoor-lamp
  lit:
    entity: light.gate_lights
  tap_action:
    action: perform-action
    perform_action: light.toggle
    target:
      entity_id: light.gate_lights
alerts:
- entity: binary_sensor.garage_motion
  state: 'on'
  title: Movement in the garage
  icon: mdi:motion-sensor
  color: "#ff7a90"
ok:
  title: Everything is shut
  text: Garage, side door and gate
  icon: mdi:shield-home-outline
links_title: Also here
links:
- name: Front gate
  icon: mdi:gate
  entity: cover.front_gate
- name: Garage
  icon: mdi:thermometer
  entity: sensor.garage_temperature
  foot: inside
popups:
  camera.cam_back_gate:
    card: adaptive
    name: Back gate
    icon: mdi:cctv
    area: Garage & gate
    sections:
    - head
    - camera
    - buttons
    camera: camera.cam_back_gate
    status: Recording · motion alerts on
    buttons_title: ''
    buttons:
    - name: Gate lights
      icon: mdi:outdoor-lamp
      tap_action:
        action: perform-action
        perform_action: light.toggle
        target:
          entity_id: light.gate_lights
      lit:
        entity: light.gate_lights
    - name: Unlock side door
      icon: mdi:lock-open-variant-outline
      tap_action:
        action: perform-action
        perform_action: lock.unlock
        target:
          entity_id: lock.garage_side_door
    footer: All settings
    footer_icon: mdi:tune-variant
  sensor.garage_temperature:
    card: adaptive
    name: Garage
    icon: mdi:thermometer
    area: Garage & gate
    sections:
    - head
    - tiles
    status: Above freezing, so the car battery is fine
    tiles:
    - entity: sensor.garage_temperature
      name: Inside
      art: thermo
    - entity: sensor.garage_humidity
      name: Humidity
      art: ring
    css: ".wb:first-child { background: linear-gradient(160deg, #1abc9c, #128c7e) !important; color: #fff; } .wb + .wb { background: linear-gradient(160deg, #4f8dff, #2f6bd6) !important; color: #fff; }"
    footer: History
    footer_icon: mdi:chart-line
  cover.front_gate:
    card: adaptive
    name: Front gate
    icon: mdi:gate
    area: Garage & gate
    sections:
    - head
    - actions
    - buttons
    status: "{{ states('cover.front_gate') | capitalize }}"
    buttons_title: ''
    buttons:
    - name: Gate lights
      icon: mdi:outdoor-lamp
      tap_action:
        action: perform-action
        perform_action: light.toggle
        target:
          entity_id: light.gate_lights
      lit:
        entity: light.gate_lights
    footer: History
    footer_icon: mdi:chart-line
  binary_sensor.garage_contact:
    card: adaptive
    name: Garage door
    icon: mdi:garage-variant
    area: Garage & gate
    sections:
    - head
    - buttons
    status: "{{ 'Open' if is_state('binary_sensor.garage_contact', 'on') else 'Closed' }} · since {{ relative_time(states.binary_sensor.garage_contact.last_changed) }}"
    buttons_title: ''
    buttons:
    - name: Open
      icon: mdi:arrow-up
      tap_action:
        action: perform-action
        perform_action: cover.open_cover
        target:
          entity_id: cover.garage_door
    - name: Close
      icon: mdi:arrow-down
      tap_action:
        action: perform-action
        perform_action: cover.close_cover
        target:
          entity_id: cover.garage_door
    footer: History
    footer_icon: mdi:chart-line
  binary_sensor.garage_motion:
    card: adaptive
    name: Motion
    icon: mdi:motion-sensor
    area: Garage & gate
    sections:
    - head
    - buttons
    status: "{{ 'Motion now' if is_state('binary_sensor.garage_motion', 'on') else 'Clear · last seen ' ~ relative_time(states.binary_sensor.garage_motion.last_changed) ~ ' ago' }}"
    buttons_title: ''
    buttons:
    - name: Garage light
      icon: mdi:lightbulb-outline
      tap_action:
        action: perform-action
        perform_action: light.toggle
        target:
          entity_id: light.garage_strip
      lit:
        entity: light.garage_strip
    footer: History
    footer_icon: mdi:chart-line
```

</details>

## Photo credits

| Card | Photo | Author | Licence |
| --- | --- | --- | --- |
| Family car | [Car charging at night](https://unsplash.com/photos/black-car-on-parking-lot-during-daytime-ftAVIslKM6Q) | Oxana Melis | [Unsplash License](https://unsplash.com/license) |
| Solar roof | [Rooftop-solar-Polaron-solar.jpg](https://commons.wikimedia.org/wiki/File:Rooftop-solar-Polaron-solar.jpg) | Ellen Whisk | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Heat pump | [Heat pump outdoor unit with an electric car](https://commons.wikimedia.org/wiki/File:Waermepumpe_Au%C3%9Feneinheit_mit_Elekroauto(cropped).jpg) (cropped) | Mueller felix | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Bedroom | [Heat pump on a wall](https://commons.wikimedia.org/wiki/File:Heat_pump_on_a_wall.jpg) | Alexarje | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Cave à vin | [Wine cellar at Tahbilk](https://commons.wikimedia.org/wiki/File:Wine_cellar_at_Tahbilk.jpg) | Peterdownunder | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| 3D printer | [Felix 3D Printer, printing head](https://commons.wikimedia.org/wiki/File:Felix_3D_Printer_-_Printing_Head.JPG) | Jonathanjuursema | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Pool | [Swimming pool, Upton House](https://commons.wikimedia.org/wiki/File:Swimming_pool,_Upton_House_-_geograph.org.uk_-_5032882.jpg) | Philip Halling | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| Sauna | [Sauna of the spa at Amantaka](https://commons.wikimedia.org/wiki/File:Sauna_of_the_spa_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg) | Basile Morin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Garden | [Husqvarna Automower 308 in a lawn](https://commons.wikimedia.org/wiki/File:Husqvarna_Automower_308_with_track_marks_in_lawn.jpg) | W.carter | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Garage & gate | [Garden cottage in Katowice](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg), on the camera | Abraham | CC0 |

The screenshots of the cards are shared on the same terms as the photo in each one.
