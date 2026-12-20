[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Garage & gate

# Garage & gate

A garage door, gate, locks and a camera, in the theme's own.

<img src="../../screenshots/showcase-garage.webp" width="320" alt="The Garage & gate card">

No look of its own: it follows the theme. An all-clear line while everything is shut, status chips, open, stop and close, the camera, buttons for the locks and lights, and links to the gate and the garage.

## Its pop-ups

The camera, the door, the gate, the motion sensor and the temperature open pop-ups with the buttons that go with each: the gate lights, the side door and the garage light.

<img src="../../screenshots/showcase-garage-popups.webp" width="760" alt="The Garage & gate card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have.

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

## Photo credit

[Garden cottage in Katowice](https://commons.wikimedia.org/wiki/File:20240527_garden_cottage_from_Katowice_Panewniki.jpg), on the camera, by Abraham, CC0. The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Family car](family-car.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
