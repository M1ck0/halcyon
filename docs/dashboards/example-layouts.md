[Docs](../README.md) › [Dashboards](README.md) › Example layouts

# Example layouts

Four dashboards to copy, built only from Halcyon cards and Home Assistant's own sections view.

<table>
<tr>
<td width="50%"><a href="#a-wall-tablet"><img src="../screenshots/layout-wall.webp" alt="A wall tablet layout in Tactile light"></a><br><b>A wall tablet</b></td>
<td width="50%"><a href="#a-phone"><img src="../screenshots/layout-phones.webp" alt="A phone layout in three themes"></a><br><b>A phone</b></td>
</tr>
<tr>
<td width="50%"><a href="#a-column-per-room"><img src="../screenshots/layout-rooms.webp" alt="A column for each room in Modern dark"></a><br><b>A column per room</b></td>
<td width="50%"><a href="#energy-security-and-cameras"><img src="../screenshots/layout-control.webp" alt="Energy, security and cameras in Night"></a><br><b>Energy, security and cameras</b></td>
</tr>
</table>

## How to use one

1. Make a new, empty dashboard, so you keep your current one.
2. Open it, press the pencil, open the three-dot menu and choose **Raw configuration editor**.
3. Paste the YAML in place of what's there, and save.
4. Swap the entity IDs for your own, and take out a card for something you don't have. A card whose entity isn't in your Home Assistant says so in place of drawing.

You can build the same thing without YAML: add a section, then pick the cards from **Add card**. The size in `grid_options` is in each card's **Layout** tab.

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

## Related

- [Cards](../cards/README.md): every card in these layouts, and its options
- [Card sizes](../cards/shared-options.md#card-sizes): how `grid_options` works
- [Phones](phones.md) and [Wall tablets](wall-tablets.md)
