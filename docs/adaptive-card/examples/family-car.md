[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Family car

# Family car

An electric car on its charger, in black and lime, a geometric font.

<img src="../../screenshots/showcase-car.webp" width="290" alt="The Family car card">

A photo as the whole top of the card, with the battery and the range pinned on it in big numbers. A bar for the charge with the limit and the finish time in its title, tiles in kW, and round buttons that light up while charging, pre-heating, locked or with the garage open. An alert shows when the battery is low.

## Its pop-ups

The battery, the charging power, this charge and the range each open a pop-up. Their `look` sets only the corners, so they follow your theme, while the card keeps its black and lime. They show charge-limit buttons, kWh with its cost and range, and tyre pressures that stand out when one is low.

<img src="../../screenshots/showcase-car-popups.webp" width="760" alt="The Family car card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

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

## Photo credit

[Car charging at night](https://unsplash.com/photos/black-car-on-parking-lot-during-daytime-ftAVIslKM6Q), by Oxana Melis, [Unsplash License](https://unsplash.com/license). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Solar roof](solar-roof.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
