[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Bambu Lab printer

# Bambu Lab printer

A Bambu Lab printer from the [ha-bambulab](https://github.com/greghesp/ha-bambulab) integration, in graphite and Bambu green, with the live camera, the AMS spools and the speed modes.

<table>
<tr>
<td width="57%" valign="top"><img src="../../screenshots/showcase-bambu-printer.webp" width="320" alt="The Bambu Lab printer card while it prints: the live camera with a progress bar over it, the nozzle and bed temperatures, four AMS spools and the speed buttons"><br>Printing</td>
<td width="43%" valign="top"><img src="../../screenshots/showcase-bambu-printer-phone.webp" width="240" alt="The same card on a phone while the print is paused: the top button resumes it and the heaters are off"><br>Paused, on a phone</td>
</tr>
</table>

- **The top button** pauses the print, and resumes it while it's paused (`head_states`).
- **Alerts** show only while they hold: an HMS error, a print error, an open door.
- **The live camera**, with the progress on a frosted bar over its lower edge, and the layer, the time left and when it's done above it.
- **The nozzle and the bed**, each with the temperature it's heating to, or Off.
- **The AMS:** a swatch, the type and what's left of each spool. The one in use has a dot, and a spool under 10% turns orange.
- **Speed modes, the chamber light and Stop.** Stop asks first, and only shows while a print runs or is paused.

## The YAML

Paste it into a new card's code editor. ha-bambulab names each entity after your printer, often with its serial number in it, such as `sensor.x1c_00m09a123456789_print_progress`: replace `x1c_` everywhere with yours. Take out what your printer doesn't have.

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.x1c_print_status
name: X1 Carbon
area: Workshop
icon: mdi:printer-3d
status: >-
  {% set s = states('sensor.x1c_print_status') %}
  {% set job = states('sensor.x1c_task_name') %}
  {% if s == 'running' %}Printing {{ job }}
  {% elif s == 'pause' %}Paused · {{ job }}
  {% elif s == 'finish' %}Done · {{ job }}
  {% elif s == 'failed' %}Failed · {{ job }}
  {% else %}Ready{% endif %}
head_icon: mdi:printer-3d
head_name: Pause or resume the print
head_states:
  running:
    action: perform-action
    perform_action: button.press
    target:
      entity_id: button.x1c_pause
    icon: mdi:pause
    name: Pause
  pause:
    action: perform-action
    perform_action: button.press
    target:
      entity_id: button.x1c_resume
    icon: mdi:play
    name: Resume
sections:
  - head
  - alert
  - camera
  - bars
  - tiles
  - buttons
camera: camera.x1c_camera
alerts:
  - entity: binary_sensor.x1c_hms_errors
    state: "on"
    title: The printer needs a look
    text: Open Bambu Studio or Handy to see the error
    icon: mdi:alert-octagon-outline
  - entity: binary_sensor.x1c_door
    state: "on"
    title: The door is open
    text: Close it for a steady chamber
    icon: mdi:door-open
  - entity: binary_sensor.x1c_print_error
    state: "on"
    title: The print stopped with an error
    text: Check the plate before you start again
    icon: mdi:printer-3d-off
bars_title: >-
  {% set h = states('sensor.x1c_remaining_time') | float(0) %}
  {% set m = (h * 60) | round(0) | int %}
  Layer {{ states('sensor.x1c_current_layer') }} of {{ states('sensor.x1c_total_layer_count') }}
  · {{ (m // 60 ~ ' h ') if m >= 60 else '' }}{{ m % 60 }} min left
  · done at {{ as_timestamp(states('sensor.x1c_end_time')) | timestamp_custom('%H:%M') }}
bars:
  - entity: sensor.x1c_print_progress
    name: Progress
tiles:
  - entity: sensor.x1c_nozzle_temperature
    name: Nozzle
    art: thermo
    precision: 0
    foot: "{% set t = states('sensor.x1c_nozzle_target_temperature') | int(0) %}{{ '→ ' ~ t ~ ' °C' if t > 0 else 'Off' }}"
  - entity: sensor.x1c_bed_temperature
    name: Bed
    art: thermo
    precision: 0
    foot: "{% set t = states('sensor.x1c_bed_target_temperature') | int(0) %}{{ '→ ' ~ t ~ ' °C' if t > 0 else 'Off' }}"
  - entity: sensor.x1c_ams_1_tray_1
    name: A1
    color: "#ff6a13"
    art: battery
    level: "{{ state_attr('sensor.x1c_ams_1_tray_1', 'remain') }}"
    value: "{{ state_attr('sensor.x1c_ams_1_tray_1', 'type') }}"
    foot: "{{ state_attr('sensor.x1c_ams_1_tray_1', 'remain') }} %{{ ' ●' if state_attr('sensor.x1c_ams_1_tray_1', 'active') }}"
  - entity: sensor.x1c_ams_1_tray_2
    name: A2
    color: "#00ae42"
    art: battery
    level: "{{ state_attr('sensor.x1c_ams_1_tray_2', 'remain') }}"
    value: "{{ state_attr('sensor.x1c_ams_1_tray_2', 'type') }}"
    foot: "{{ state_attr('sensor.x1c_ams_1_tray_2', 'remain') }} %{{ ' ●' if state_attr('sensor.x1c_ams_1_tray_2', 'active') }}"
  - entity: sensor.x1c_ams_1_tray_3
    name: A3
    color: "#d9dde3"
    art: battery
    level: "{{ state_attr('sensor.x1c_ams_1_tray_3', 'remain') }}"
    value: "{{ state_attr('sensor.x1c_ams_1_tray_3', 'type') }}"
    foot: "{{ state_attr('sensor.x1c_ams_1_tray_3', 'remain') }} %{{ ' ●' if state_attr('sensor.x1c_ams_1_tray_3', 'active') }}"
  - entity: sensor.x1c_ams_1_tray_4
    name: A4
    color: "#3a3f47"
    art: battery
    level: "{{ state_attr('sensor.x1c_ams_1_tray_4', 'remain') }}"
    value: "{{ state_attr('sensor.x1c_ams_1_tray_4', 'type') }}"
    foot: "{{ state_attr('sensor.x1c_ams_1_tray_4', 'remain') }} %{{ ' ●' if state_attr('sensor.x1c_ams_1_tray_4', 'active') }}"
    warn: "{{ state_attr('sensor.x1c_ams_1_tray_4', 'remain') | int(100) < 10 }}"
buttons_title: Speed
buttons:
  - name: Silent
    lit: { entity: select.x1c_printing_speed, state: silent }
    tap_action: { action: perform-action, perform_action: select.select_option, target: { entity_id: select.x1c_printing_speed }, data: { option: silent } }
  - name: Standard
    lit: { entity: select.x1c_printing_speed, state: standard }
    tap_action: { action: perform-action, perform_action: select.select_option, target: { entity_id: select.x1c_printing_speed }, data: { option: standard } }
  - name: Sport
    lit: { entity: select.x1c_printing_speed, state: sport }
    tap_action: { action: perform-action, perform_action: select.select_option, target: { entity_id: select.x1c_printing_speed }, data: { option: sport } }
  - name: Ludicrous
    lit: { entity: select.x1c_printing_speed, state: ludicrous }
    tap_action: { action: perform-action, perform_action: select.select_option, target: { entity_id: select.x1c_printing_speed }, data: { option: ludicrous } }
  - name: Light
    icon: mdi:lightbulb-on-outline
    lit: { entity: light.x1c_chamber_light, state: "on" }
    tap_action: { action: perform-action, perform_action: light.toggle, target: { entity_id: light.x1c_chamber_light } }
  - name: Stop
    icon: mdi:stop
    when: [running, pause]
    tap_action: { action: perform-action, perform_action: button.press, target: { entity_id: button.x1c_stop }, confirmation: true }
look:
  background: "#0c0e10"
  tiles: "#15181c"
  text: "#eef2f0"
  secondary: "#8b968f"
  corners: 24
  font: geometric
  shadow: lifted
color: "#00ae42"
color_ink: "#ffffff"
css: |
  @keyframes bl-flow { to { background-position: 32px 0; } }
  @keyframes bl-live { 50% { opacity: .35; } }
  ha-card { background: radial-gradient(120% 60% at 100% 0%, rgba(0,174,66,.16), transparent 60%), radial-gradient(80% 50% at 0% 100%, rgba(0,174,66,.08), transparent 70%), #0c0e10 !important; }
  .hd .ap { background: linear-gradient(140deg, #19d463, #00873a); color: #fff; border-radius: 16px; box-shadow: 0 8px 22px rgba(0,174,66,.35); }
  .hd .pw { background: #00ae42; color: #fff; box-shadow: 0 0 0 6px rgba(0,174,66,.14), 0 10px 26px rgba(0,174,66,.4); }
  .pcam { border-radius: 20px; box-shadow: 0 0 0 1px rgba(255,255,255,.06), 0 20px 40px rgba(0,0,0,.45); }
  .pcam::before { content: "LIVE"; position: absolute; z-index: 2; top: 12px; left: 12px; padding: 4px 9px 4px 22px; border-radius: 99px; font: 700 10.5px/1 var(--halcyon-font); letter-spacing: .12em; color: #fff; background: rgba(12,14,16,.6) radial-gradient(circle at 12px 50%, #ff4d4d 3.5px, transparent 4.5px); backdrop-filter: blur(8px); }
  .pcam::after { content: ""; position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, rgba(12,14,16,.85)); pointer-events: none; }
  .sec:has(.rbars) { position: relative; z-index: 3; margin-top: -84px; padding: 0 14px; }
  .sec:has(.rbars) > small { color: rgba(255,255,255,.78); font-weight: 600; }
  .rb { grid-template-columns: 1fr auto; row-gap: 10px; background: rgba(12,14,16,.55) !important; backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,.08); border-radius: 16px; }
  .rb .br { grid-column: 1 / -1; grid-row: 2; height: 10px; border-radius: 99px; background: rgba(255,255,255,.08); }
  .rb .br em { border-radius: 99px; background: repeating-linear-gradient(120deg, #00ae42 0 12px, #19d463 12px 16px) !important; background-size: 32px 100% !important; animation: bl-flow 1.2s linear infinite; box-shadow: 0 0 18px rgba(0,174,66,.55); }
  .rb b { color: #3ee07f; font-size: 20px; }
  @media (prefers-reduced-motion: reduce) { .rb .br em { animation: none; } }
  .bento { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .wb { background: #15181c !important; border: 1px solid #22272d; box-shadow: none; color: #eef2f0; min-height: 0 !important; }
  .wb small, .wb > span { color: #8b968f; }
  .wb:nth-child(-n+2) { grid-column: span 2; }
  .wb:nth-child(-n+2) .art { color: #ff8a3c; }
  .wb:nth-child(n+3) { padding: 46px 10px 10px !important; }
  .wb:nth-child(n+3)::before { content: ""; position: absolute; top: 12px; left: 10px; width: 24px; height: 24px; border-radius: 50%; background: radial-gradient(circle, #15181c 0 3.5px, transparent 4px), var(--c); box-shadow: 0 0 0 3px #15181c, 0 0 0 4px rgba(255,255,255,.14), 0 6px 16px color-mix(in srgb, var(--c) 50%, transparent); }
  .wb:nth-child(n+3) b { font-size: 18px !important; }
  .wb:nth-child(n+3) > span { font-size: 11px !important; margin-top: 2px; }
  .wb:nth-child(n+3) .art { display: none !important; }
  .wb.warn { border-color: #ff9f43; } .wb.warn > span { color: #ffb36b; }
  .sec > small { color: #8b968f; }
  .chips button { background: #15181c; border: 1px solid #22272d; color: #dfe6e2; }
  .chips button.cur { background: linear-gradient(140deg, #19d463, #00873a); color: #fff; border-color: transparent; box-shadow: 0 8px 22px rgba(0,174,66,.3); }
```

## Make it yours

- **A smart plug:** if the printer's power is on one, add this above `head_states`. While the plug is off, the top button turns it on; after that it pauses and resumes as before. See [Another entity first](../buttons-and-actions.md#another-entity-first).

  ```yaml
  head_actions:
    - entity: switch.printer_power
      state: "off"
      action: perform-action
      perform_action: switch.turn_on
      target: { entity_id: switch.printer_power }
      icon: mdi:power
      name: Power on
  ```

- **Spool colours** are typed in, one `color` on each tray tile. Change them when you load a new spool. ha-bambulab has the colour in the tray's `color` attribute, but a tile's colour can't follow it yet.
- **Time left:** ha-bambulab gives `remaining_time` in hours. If you changed its unit to minutes, take out `* 60` in `bars_title`.
- **P1 and A1 printers** have no camera entity: set `camera` to `image.<your printer>_camera`, which shows the latest still.
- **A second AMS:** its trays are `sensor.<your printer>_ams_2_tray_1` and so on. A card shows six tiles at most, so put the second AMS on its own card.
- **A chamber temperature** (X1 and H2D): swap a tray tile for `sensor.<your printer>_chamber_temperature` with `art: thermo`.
- **Your theme instead:** leave out `look`, `color`, `color_ink` and `css`, and the card follows your Halcyon theme.

The picture in the screenshots is a rendered stand-in for the printer's camera, and the readings are made up.

## Related

- Next example: [Pool](pool.md)
- [3D printer](3d-printer.md): any printer, with a photo and pop-ups
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
