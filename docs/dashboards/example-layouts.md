[Docs](../README.md) › [Dashboards](README.md) › Example layouts

# Example layouts

Seven dashboards to copy, built only from Halcyon cards and Home Assistant's own sections view.

<table>
<tr>
<td width="50%"><a href="#an-evening-tablet"><img src="../screenshots/layout-tablet-evening.webp" alt="Two tablet pages in Glass: the living room with music, and the car with the garage"></a><br><b>An evening tablet</b></td>
<td width="50%"><a href="#a-phone-app"><img src="../screenshots/layout-phone-app.webp" alt="Four phone pages in Night: home, heating, music and the car"></a><br><b>A phone app</b></td>
</tr>
<tr>
<td width="50%"><a href="#a-wall-tablet"><img src="../screenshots/layout-wall.webp" alt="A wall tablet layout in Tactile light"></a><br><b>A wall tablet</b></td>
<td width="50%"><a href="#a-phone"><img src="../screenshots/layout-phones.webp" alt="A phone layout in three themes"></a><br><b>A phone</b></td>
</tr>
<tr>
<td width="50%"><a href="#a-column-per-room"><img src="../screenshots/layout-rooms.webp" alt="A column for each room in Modern dark"></a><br><b>A column per room</b></td>
<td width="50%"><a href="#energy-security-and-cameras"><img src="../screenshots/layout-control.webp" alt="Energy, security and cameras in Night"></a><br><b>Energy, security and cameras</b></td>
</tr>
<tr>
<td width="50%"><a href="#a-page-with-photos"><img src="../screenshots/layout-photos.webp" alt="A photo of a living room with readings on it, a list of rooms, a robot vacuum, a lamp and a speaker in Porcelain light"></a><br><b>A page with photos</b></td>
<td width="50%"></td>
</tr>
</table>

## How to use one

1. Make a new, empty dashboard, so you keep your current one.
2. Open it, press the pencil, open the three-dot menu and choose **Raw configuration editor**.
3. Paste the YAML in place of what's there, and save.
4. Swap the entity IDs for your own, and take out a card for something you don't have. A card whose entity isn't in your Home Assistant says so in place of drawing.

You can build the same thing without YAML: add a section, then pick the cards from **Add card**. The size in `grid_options` is in each card's **Layout** tab.

## An evening tablet

Two pages for a tablet, shown in the Glass theme. **Home** has the time, the room, a heating dial and music. **Arriving** has the car, the garage, the alarm and the week's energy.

<img src="../screenshots/layout-tablet-evening.webp" width="820" alt="Two tablet pages in Glass: the living room with music, and the car with the garage">

**What you need:** for Home, a weather entity, a thermostat, a few lights and switches, a speaker and some scenes. For Arriving, an electric car, a garage door with a camera, an alarm panel and an energy sensor. Home fits 1280 by 800 without scrolling, and Arriving needs about 60 pixels more. The pictures under `/local/` are your own: put them in Home Assistant's `www` folder, and change the addresses of the music to yours.

The heating, car and garage cards are Adaptive cards. Each has its own page with the pop-ups to add: [Living room](../adaptive-card/examples/living-room.md), [Family car](../adaptive-card/examples/family-car.md) and [Garage & gate](../adaptive-card/examples/garage-and-gate.md).

<details>
<summary><b>The YAML for both pages</b></summary>

```yaml
views:
  - title: Home
    path: tablet
    icon: mdi:home-variant-outline
    type: sections
    max_columns: 3
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-welcome-card
            clock: true
            name: Sam
            weather: weather.home
            entities: [sensor.outside_temperature]
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-room-card
            name: Downstairs
            icon: mdi:sofa-outline
            temperature: sensor.living_room_temperature
            humidity: sensor.living_room_humidity
            entities:
              - { entity: light.floor_lamp, name: Floor lamp }
              - { entity: light.pendants, name: Pendants }
              - { entity: fan.air_purifier, name: Air purifier }
              - { entity: cover.living_blinds, name: Blinds }
              - { entity: switch.dishwasher, name: Dishwasher }
              - { entity: lock.front_door, name: Front door }
            grid_options: { columns: 12, rows: 4 }
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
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
      - type: grid
        cards:
          - type: custom:halcyon-media-card
            entity: media_player.kitchen_speaker
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-favorites-card
            title: Play something
            size: small
            speakers: [media_player.kitchen_speaker]
            favorites:
              - name: Dinner jazz
                image: /local/dinner-jazz.jpg
                media_content_id: https://radio.example/dinner-jazz.mp3
                media_content_type: music
              - name: Morning radio
                image: /local/morning-radio.jpg
                media_content_id: https://radio.example/morning-radio.mp3
                media_content_type: music
              - name: Focus
                image: /local/focus.jpg
                media_content_id: https://radio.example/focus.mp3
                media_content_type: music
            grid_options: { columns: 12, rows: 4 }
          - type: custom:halcyon-modes-card
            entities:
              - { entity: scene.movie_night, name: Movie, icon: mdi:movie-open-outline }
              - { entity: scene.dinner, name: Dinner, icon: mdi:silverware-fork-knife }
              - { entity: scene.good_night, name: Night, icon: mdi:weather-night }
              - { entity: scene.all_off, name: All off, icon: mdi:power }
            columns: 4
            grid_options: { columns: 12, rows: 2 }
  - title: Arriving
    path: arriving
    icon: mdi:car-electric
    type: sections
    max_columns: 3
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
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
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
            entity: cover.garage_door
            name: Garage & gate
            area: Driveway
            sections:
            - head
            - alert
            - actions
            - camera
            - buttons
            camera: camera.cam_back_gate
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
      - type: grid
        cards:
          - type: custom:halcyon-security-card
            alarm: alarm_control_panel.security
            entities: [lock.front_door, lock.back_door, binary_sensor.leo_window]
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-energy-card
            entity: sensor.total_energy_kwh
            power: sensor.house_power
            price: 0.27
            grid_options: { columns: 12, rows: 5 }
```

</details>

The car photo is [Car charging at night](https://unsplash.com/photos/black-car-on-parking-lot-during-daytime-ftAVIslKM6Q), by Oxana Melis, [Unsplash License](https://unsplash.com/license).

## A phone app

Four pages with a floating bar at the bottom, shown in the Night theme: home, heating, music and the car.

<img src="../screenshots/layout-phone-app.webp" width="820" alt="Four phone pages in Night: home, heating, music and the car">

**What you need:** a weather entity, a dropdown helper for the house mode (`input_select`), a thermostat, a speaker, a few devices and an electric car. Take out a page you have no use for, and the bar follows. The pictures under `/local/` are your own: put them in Home Assistant's `www` folder, and change the addresses of the music to yours.

The bar comes from `phone_nav`, and the greeting at the top from `phone_head`. [Phones](phones.md) explains both. The heating and car cards are the same as on the tablet.

<details>
<summary><b>The YAML for all four pages</b></summary>

```yaml
halcyon:
  phone_nav: true
views:
  - title: Home
    path: home
    icon: mdi:home-variant-outline
    type: sections
    max_columns: 1
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-welcome-card
            name: Sam
            phone_head: true
            weather: weather.home
            entities: [sensor.living_room_temperature]
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-modes-card
            entity: input_select.house_mode
            style: chips
            grid_options: { columns: 12, rows: auto }
          - type: custom:halcyon-media-card
            entity: media_player.kitchen_speaker
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-devices-card
            title: Right now
            style: large
            columns: 2
            rows: 0
            tabs: false
            search: false
            entities:
              - { entity: climate.living_room, name: Heating, icon: mdi:radiator }
              - { entity: light.floor_lamp, name: Floor lamp, icon: mdi:floor-lamp }
              - { entity: fan.air_purifier, name: Air purifier, icon: mdi:air-purifier }
              - { entity: switch.dishwasher, name: Dishwasher, icon: mdi:dishwasher }
  - title: Climate
    path: climate
    icon: mdi:thermostat
    type: sections
    max_columns: 1
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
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
          - type: custom:halcyon-sensor-card
            entity: sensor.living_room_temperature
            name: Last 24 hours
            hours: 24
            grid_options: { columns: 12, rows: 2 }
  - title: Music
    path: music
    icon: mdi:music
    type: sections
    max_columns: 1
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-media-card
            entity: media_player.kitchen_speaker
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-favorites-card
            title: Favourites
            size: medium
            speakers: [media_player.kitchen_speaker]
            favorites:
              - name: Dinner jazz
                image: /local/dinner-jazz.jpg
                media_content_id: https://radio.example/dinner-jazz.mp3
                media_content_type: music
              - name: Morning radio
                image: /local/morning-radio.jpg
                media_content_id: https://radio.example/morning-radio.mp3
                media_content_type: music
              - name: Focus
                image: /local/focus.jpg
                media_content_id: https://radio.example/focus.mp3
                media_content_type: music
              - name: Kids songs
                image: /local/kids-songs.jpg
                media_content_id: https://radio.example/kids-songs.mp3
                media_content_type: music
              - name: Party mix
                image: /local/party-mix.jpg
                media_content_id: https://radio.example/party-mix.mp3
                media_content_type: music
              - name: Rain sounds
                image: /local/rain-sounds.jpg
                media_content_id: https://radio.example/rain-sounds.mp3
                media_content_type: music
  - title: Car
    path: car
    icon: mdi:car-electric
    type: sections
    max_columns: 1
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-adaptive-card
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

The car photo is [Car charging at night](https://unsplash.com/photos/black-car-on-parking-lot-during-daytime-ftAVIslKM6Q), by Oxana Melis, [Unsplash License](https://unsplash.com/license).

## A wall tablet

A tablet on the wall, one screen and no scrolling: the time, the house mode, the thermostat, what's on TV, the garden camera and a remote. Three columns at 1280 by 800, with the [sidebar hidden](wall-tablets.md).

**What you need:** a weather entity, an outside temperature sensor, a dropdown helper for the house mode (`input_select`), a thermostat, a TV as a media player and a remote, and a camera.

```yaml
views:
  - title: Wall
    path: wall
    type: sections
    max_columns: 3
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-welcome-card
            name: Ana
            clock: true
            weather: weather.demo_weather_south
            entities: [sensor.outside_temperature]
            grid_options: { columns: 12, rows: 6 }
          - type: custom:halcyon-modes-card
            title: House mode
            entity: input_select.house_mode
            columns: 2
            grid_options: { columns: 12, rows: 3 }
      - type: grid
        cards:
          - type: custom:halcyon-climate-card
            entity: climate.heatpump
            name: Living room
            dial: ticks
            grid_options: { columns: 12, rows: 6 }
          - type: custom:halcyon-media-card
            entity: media_player.living_room_tv
            grid_options: { columns: 12, rows: 3 }
      - type: grid
        cards:
          - type: custom:halcyon-camera-card
            entity: camera.garden
            name: Garden
            grid_options: { columns: 12, rows: 4 }
          - type: custom:halcyon-remote-card
            entity: remote.living_room_tv
            media: media_player.living_room_tv
            grid_options: { columns: 12, rows: 5 }
```

## A phone

One column for a phone: the greeting, every device with a tab per room, the thermostat, the alarm and who's home.

**What you need:** a weather entity, an outside temperature sensor, a thermostat, an alarm panel, locks and a motion sensor, and a person or device tracker for each member of the house. The Devices card finds your lights, switches, fans, covers, locks and players by itself.

```yaml
views:
  - title: Home
    path: home
    type: sections
    max_columns: 1
    sections:
      - type: grid
        cards:
          - type: custom:halcyon-welcome-card
            name: Ana
            weather: weather.demo_weather_south
            entities: [sensor.outside_temperature, lock.front_door]
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-devices-card
            title: Devices
            style: compact
            tabs: true
            search: false
            columns: 3
            rows: 2
          - type: custom:halcyon-climate-card
            entity: climate.ecobee
            name: Thermostat
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-security-card
            alarm: alarm_control_panel.security
            entities: [lock.front_door, lock.kitchen_door, binary_sensor.movement_backyard]
            grid_options: { columns: 12, rows: 4 }
          - type: custom:halcyon-people-card
            entities:
              - device_tracker.demo_paulus
              - device_tracker.demo_anne_therese
              - device_tracker.demo_home_boy
            grid_options: { columns: 12, rows: 3 }
```

## A column per room

Four rooms side by side. Each has a Room card, a light, and its own climate, sensor or player.

**What you need:** for each room, its lights and covers, and a thermostat, air conditioner, fan or speaker; an outside temperature and humidity sensor. Four rooms fit a wide screen; with fewer, drop a column.

```yaml
views:
  - title: Rooms
    path: rooms
    type: sections
    max_columns: 4
    sections:
      - type: grid
        cards:
          - type: heading
            heading: Living room
            heading_style: title
          - type: custom:halcyon-room-card
            name: Living room
            icon: mdi:sofa-outline
            temperature: sensor.outside_temperature
            humidity: sensor.outside_humidity
            entities:
              - light.living_room_rgbww_lights
              - fan.living_room_fan
              - cover.living_room_window
              - media_player.living_room_tv
            grid_options: { columns: 12, rows: auto }
          - type: custom:halcyon-light-card
            entity: light.living_room_rgbww_lights
            name: Lamps
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-sensor-card
            entity: sensor.outside_temperature
            name: Temperature
            hours: 24
            grid_options: { columns: 12, rows: 2 }
          - type: custom:halcyon-media-card
            entity: media_player.living_room_tv
            grid_options: { columns: 12, rows: 4 }
      - type: grid
        cards:
          - type: heading
            heading: Kitchen
            heading_style: title
          - type: custom:halcyon-room-card
            name: Kitchen
            icon: mdi:countertop-outline
            temperature: sensor.outside_temperature
            entities:
              - light.kitchen_lights
              - cover.kitchen_window
              - switch.ac
              - media_player.kitchen
            grid_options: { columns: 12, rows: auto }
          - type: custom:halcyon-light-card
            entity: light.kitchen_lights
            name: Worktop
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-climate-card
            entity: climate.hvac
            name: Kitchen
            grid_options: { columns: 12, rows: 6 }
      - type: grid
        cards:
          - type: heading
            heading: Bedroom
            heading_style: title
          - type: custom:halcyon-room-card
            name: Bedroom
            icon: mdi:bed-outline
            entities: [light.bed_light, cover.bedroom_curtains, media_player.bedroom]
            grid_options: { columns: 12, rows: auto }
          - type: custom:halcyon-light-card
            entity: light.bed_light
            name: Bedside
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-climate-card
            entity: climate.ecobee
            name: Bedroom
            dial: ticks
            grid_options: { columns: 12, rows: 6 }
      - type: grid
        cards:
          - type: heading
            heading: Office
            heading_style: title
          - type: custom:halcyon-room-card
            name: Office
            icon: mdi:desk
            entities: [light.office_rgbw_lights, light.ceiling_lights, cover.office_blind]
            grid_options: { columns: 12, rows: auto }
          - type: custom:halcyon-light-card
            entity: light.office_rgbw_lights
            name: Desk
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-light-card
            entity: light.ceiling_lights
            name: Ceiling
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-media-card
            entity: media_player.bedroom
            grid_options: { columns: 12, rows: 3 }
```

## Energy, security and cameras

A page for keeping an eye on the house: the week's energy with three sensors, the alarm and the calendar, two cameras (one live) and two vacuums.

**What you need:** a total energy sensor in kWh and one per device you want listed, a power sensor, a CO2 sensor, an alarm panel, locks, a garage door and a motion sensor, a camera, one or more calendars, and a vacuum. Leave out the vacuum or camera section if you have none.

```yaml
views:
  - title: Control
    path: control
    type: sections
    max_columns: 4
    sections:
      - type: grid
        column_span: 2
        cards:
          - type: heading
            heading: Energy
            heading_style: title
          - type: custom:halcyon-energy-card
            entity: sensor.total_energy_kwh
            power: sensor.power_consumption
            devices:
              - sensor.air_conditioner_energy
              - sensor.tv_energy
              - sensor.router_energy
            price: 0.25
            grid_options: { columns: 12, rows: 6 }
          - type: custom:halcyon-sensor-card
            entity: sensor.power_consumption
            name: Power
            hours: 24
            grid_options: { columns: 12, rows: 2 }
          - type: custom:halcyon-sensor-card
            entity: sensor.outside_temperature
            name: Outside
            hours: 24
            grid_options: { columns: 12, rows: 2 }
          - type: custom:halcyon-sensor-card
            entity: sensor.carbon_dioxide
            name: CO2
            hours: 24
            grid_options: { columns: 12, rows: 2 }
          - type: custom:halcyon-camera-card
            entity: camera.garden
            name: Garden
            title: Garden
            subtitle: Live view
            live: true
            grid_options: { columns: 24, rows: 6 }
      - type: grid
        column_span: 2
        cards:
          - type: heading
            heading: Security
            heading_style: title
          - type: custom:halcyon-security-card
            alarm: alarm_control_panel.security
            entities:
              - lock.front_door
              - lock.kitchen_door
              - binary_sensor.movement_backyard
              - cover.garage_door
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-agenda-card
            entities: [calendar.calendar_1, calendar.calendar_2]
            days: 7
            grid_options: { columns: 12, rows: 5 }
          - type: custom:halcyon-camera-card
            entity: camera.garden
            name: Garden snapshot
            live: false
            grid_options: { columns: 24, rows: 4 }
          - type: custom:halcyon-vacuum-card
            entity: vacuum.demo_vacuum_0_ground_floor
            name: Ground floor
            grid_options: { columns: 12, rows: 3 }
          - type: custom:halcyon-vacuum-card
            entity: vacuum.demo_vacuum_1_first_floor
            name: First floor
            grid_options: { columns: 12, rows: 3 }
```

## A page with photos

Your own photos do the talking: the living room with its readings on it, a list of rooms, the robot vacuum with labels that point at it, a lamp and a speaker. Shown in the Porcelain theme, and it works in every theme.

<img src="../screenshots/layout-photos.webp" width="820" alt="A photo of a living room with readings on it and a list of rooms beside it. Under them a robot vacuum with two labels, a lamp with a slider, and a speaker with a ring around its picture">

**What you need:** a few photos in your `config/www` folder (`/local/living-room.jpg` is `config/www/living-room.jpg`), a temperature, a humidity and a power sensor, a robot vacuum, one or more lamps and one or more speakers. A PNG with a see-through background looks best for the vacuum.

- **Rows of cards with different widths** come from the Page card. `widths: 4, 3, 3` makes the first card a bit wider. On a phone they stack. See [Cards side by side](../cards/page.md#cards-side-by-side).
- **The cards** are Canvas cards, so you can open each one and drag its pieces. The Canvas editor also has them ready-made: see [Start with a whole card](../cards/canvas.md#start-with-a-whole-card).
- **More than one lamp or speaker:** the arrows at the top go from one to the next, and the whole card follows.

<details>
<summary><b>The YAML for the page</b></summary>

```yaml
views:
  - title: Home
    path: home
    theme: Halcyon Porcelain
    type: sections
    max_columns: 3
    sections:
      - type: grid
        column_span: 3
        cards:
          - type: custom:halcyon-page-card
            widths: 2, 1
            grid_options: { columns: full, rows: auto }
            cards:
              - type: custom:halcyon-canvas-card
                columns: 24
                rows: compact
                min_rows: 11
                pieces:
                  - { type: picture, image: /local/living-room.jpg, card_background: true }
                  - { type: text, text: "{{ 'Someone is here' if is_state('binary_sensor.living_room_motion', 'on') else 'Living room' }}", background: chip_light, text_size: 14, at: [0, 0, 8, 1], phone: [0, 0, 14, 1] }
                  - { type: reading, entity: sensor.living_room_temperature, label: false, with_icon: true, icon: mdi:thermometer, precision: 0, background: chip_light, text_size: 14, align: right, at: [15, 0, 3, 1], phone: [0, 9, 8, 1] }
                  - { type: reading, entity: sensor.living_room_humidity, label: false, with_icon: true, icon: mdi:water-percent, precision: 0, background: chip_light, text_size: 14, align: right, at: [18, 0, 3, 1], phone: [8, 9, 8, 1] }
                  - { type: reading, entity: sensor.house_power, label: false, with_icon: true, icon: mdi:flash, precision: 0, background: chip_light, text_size: 14, align: right, at: [21, 0, 3, 1], phone: [16, 9, 8, 1] }
              - type: custom:halcyon-canvas-card
                rows: compact
                gradient: { colors: [accent, card, cyan], strength: 30 }
                pieces:
                  - { type: name, text: Rooms, at: [0, 0, 12, 1] }
                  - { type: room, layout: row, area: bedroom, icon: mdi:bed-outline, show: [name, lights], at: [0, 1, 12, 2] }
                  - { type: room, layout: row, area: kitchen, icon: mdi:silverware-fork-knife, show: [name, lights], at: [0, 3, 12, 2] }
                  - { type: room, layout: row, area: living_room, icon: mdi:sofa-outline, show: [name, lights], at: [0, 5, 12, 2] }
                  - { type: room, layout: row, area: bathroom, icon: mdi:bathtub-outline, show: [name, lights], at: [0, 7, 12, 2] }
                  - { type: button, name: All rooms, icon: mdi:plus, look: pill, tap_action: { action: navigate, navigation_path: /dashboard-home/rooms }, at: [0, 9, 12, 2] }
          - type: custom:halcyon-page-card
            widths: 4, 3, 3
            grid_options: { columns: full, rows: auto }
            cards:
              - type: custom:halcyon-canvas-card
                rows: compact
                pieces:
                  - { type: name, text: Upstairs, at: [0, 0, 12, 1] }
                  - { type: text, text: Robot vacuum cleaner, size: s, text_size: 14, at: [0, 1, 12, 1] }
                  - { type: picture, entity: vacuum.robot, image: /local/vacuum.png, shape: cutout, tap_action: { action: more-info }, at: [0, 2, 12, 6] }
                  - { type: callout, entity: vacuum.robot, name: Status, place: top left, point: [88, 86], at: [0, 2, 6, 3] }
                  - { type: callout, entity: vacuum.robot, attribute: fan_speed, name: Suction, place: bottom right, point: [14, 14], at: [6, 5, 6, 3] }
                  - { type: button, name: Clean, icon: mdi:play, look: pill, tap_action: { action: perform-action, perform_action: vacuum.start, target: { entity_id: vacuum.robot } }, at: [0, 8, 4, 2] }
                  - { type: button, name: Dock, icon: mdi:home-import-outline, look: soft_pill, tap_action: { action: perform-action, perform_action: vacuum.return_to_base, target: { entity_id: vacuum.robot } }, at: [4, 8, 4, 2] }
                  - { type: button, name: Find, icon: mdi:map-marker-outline, look: soft_pill, tap_action: { action: perform-action, perform_action: vacuum.locate, target: { entity_id: vacuum.robot } }, at: [8, 8, 4, 2] }
              - type: custom:halcyon-canvas-card
                rows: compact
                pieces:
                  - { type: picture, entity: light.pendants, image: /local/pendants.jpg, card_background: true, when_off: dim, shade: bottom }
                  - { type: switcher, entities: [{ entity: light.pendants, name: Pendants, image: /local/pendants.jpg }, { entity: light.floor_lamp, name: Floor lamp, image: /local/floor-lamp.jpg }], at: [0, 0, 12, 1], phone: [0, 0, 12, 1] }
                  - { type: switch, entity: light.pendants, name: Power, at: [0, 7, 12, 1], phone: [0, 7, 12, 1] }
                  - { type: slider, entity: light.pendants, look: solid, icon: mdi:lightbulb, at: [0, 8, 12, 2], phone: [0, 8, 12, 2] }
              - type: custom:halcyon-canvas-card
                rows: compact
                pieces:
                  - { type: switcher, entities: [{ entity: media_player.living_room, name: Living room }, { entity: media_player.kitchen, name: Kitchen }], at: [0, 0, 12, 1] }
                  - { type: player, entity: media_player.living_room, controls: true, at: [0, 1, 12, 9] }
```

</details>

## Related

- [Cards](../cards/README.md): every card in these layouts, and its options
- [Card sizes](../cards/shared-options.md#card-sizes): how `grid_options` works
- [Phones](phones.md) and [Wall tablets](wall-tablets.md)
- [Canvas card](../cards/canvas.md): arrange a card of your own by dragging, with a living room and a garden to copy
