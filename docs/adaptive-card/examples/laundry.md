[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Laundry

# Laundry

A washer, dryer and dishwasher on one card, in an appliance panel.

<img src="../../screenshots/showcase-laundry.webp" width="320" alt="The Laundry card">

The time left as an LCD display in a dot font, tiles for the dryer and the dishwasher, and buttons for the next step.

## Its pop-ups

The time left opens an LCD pop-up of its own. The dryer and the dishwasher open pop-ups with Start or Pause, whichever fits.

<img src="../../screenshots/showcase-laundry-popups.webp" width="570" alt="The Laundry card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have.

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

## Related

- Next example: [3D printer](3d-printer.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
