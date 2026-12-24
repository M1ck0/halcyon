[Docs](../README.md) › [Dashboards](README.md) › Dashboard options

# Dashboard options

Every setting of the two ready-made dashboards, for when you'd rather write YAML or want your own arrangement. `custom:halcyon-home` gives you the [Home layout](home-layout.md) and `custom:halcyon` the other one. Both take the same options.

## Basic example

The Home layout with every setting from its form. Paste it under **Raw configuration editor**:

```yaml
strategy:
  type: custom:halcyon-home
  title: Home
  columns: 3
  areas: [Living room, Kitchen, Bedroom, Garden]
  hide: [switch.christmas_lights]
  cards:
    welcome: { name: Sam, media: [media_player.living_room_tv], media_title: Continue watching }
    modes: { subtitles: "Warm lights on\nTV on, lights dim\nAll off, doors locked\nAlarm on" }
    energy: { devices: [sensor.air_conditioner_energy, sensor.tv_energy], price: 0.21 }
    camera: { subtitle: Recording around the clock }
    security: { message: Everyone is home, action: lock.front_door }
```

## Arrange it yourself

`sections` sets which blocks show, in what order and how wide. `extra` adds cards at the end:

```yaml
strategy:
  type: custom:halcyon
  title: Home
  columns: 3                   # 2 to 4
  areas: [Living room, Kitchen, Bedroom]   # only these rooms, in this order
  hide: [light.hallway_night]  # leave these out
  cards:                       # options for the cards it makes
    welcome: { clock: true, name: Sam }
    rooms: { color: "#7cc4ff" }
  sections:                    # your own arrangement
    - { blocks: [welcome, modes], span: 2 }
    - { blocks: [weather, { climate: { count: 2 } }] }
    - { heading: Rooms, blocks: [rooms], span: 2 }
    - { blocks: [media, { type: tile, entity: switch.coffee }] }   # any card fits in
  extra:                       # more cards at the end, any kind
    - type: custom:halcyon-sensor-card
      entity: sensor.office_co2
```

The blocks are `right_now`, `health`, `today`, `welcome`, `devices`, `modes`, `rooms`, `weather`, `climate`, `media`, `people`, `security`, `vacuum`, `camera`, `sensors`, `energy` and `agenda`. A normal card works as a block too. [`right_now`](../cards/right-now.md), [`health`](../cards/health.md) and [`today`](../cards/today.md) are in neither layout by themselves.

## Leave out a device, with or without YAML

List it under `hide`, or give it a label in Home Assistant, which also works for things you add later:

1. Open the entity, the device or the area under **Settings**, and edit it.
2. Under **Labels**, add one named `halcyon-hide`.
3. Refresh the dashboard.

A label on a device leaves out all its entities, and one on an area leaves out the whole room. It counts on both ready-made dashboards, not on cards you place yourself.

## Change one room

`rooms` sets what a room's card shows, by the room's name:

```yaml
strategy:
  type: custom:halcyon
  rooms:
    Kitchen:
      first: [light.kitchen_table, switch.coffee]   # these first, then the rest
      cards:                                        # your own, right after the room's card
        - type: tile
          entity: sensor.fridge_temperature
    Bedroom:
      icon: mdi:bed-king-outline                    # any option of the Room card
```

A room shows up to six devices, or as many as you list under `first`. A device there can come from another room, and can be written as `{ entity: light.kitchen_table, name: Table }`. The Home layout has no room cards of its own, so this counts there only once you add the `rooms` block under `sections`.

## What it finds by itself

Besides lights, switches and the like: garage doors and gates, with the locks, doors and windows on the Security card (six in all, with up to three places kept for garage doors and gates), and a temperature, humidity, CO2 and radon reading. Radon is known by its unit, Bq/m³ or pCi/L.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `type` **required** | `custom:halcyon-home` or `custom:halcyon` | Which of the two dashboards |
| `title` | text | For the browser tab and the sidebar |
| `columns` | 2 to 4 | Columns on a wide screen |
| `areas` | list of area names | Only these rooms, in this order |
| `right_now` | true/false | Puts the [Right now card](../cards/right-now.md) above the layout. With your own `sections`, use the block `right_now` instead |
| `health` | true/false | Puts the [Health card](../cards/health.md) above the layout, below `right_now`. With your own `sections`, use the block `health` instead |
| `today` | true/false | Puts the [Today card](../cards/today.md) above the layout, below `right_now` and `health`. It shows when people come and go; leave them out with `cards: { today: { people: false } }`. With your own `sections`, use the block `today` instead |
| `hide` | list of entities | Leaves these out. So does the [label](#leave-out-a-device-with-or-without-yaml) `halcyon-hide` |
| `rooms` | options by room name | `first`: these devices first. `cards`: your own cards after the room's. Anything else goes to its [Room card](../cards/room.md). See [Change one room](#change-one-room) |
| `cards` | options by block name | Added to the cards it makes, such as `welcome: { clock: true }` |
| `sections` | list | Your own arrangement: each has `blocks`, and optionally a `heading` and a `span` (how many columns wide) |
| `extra` | list of cards | More cards at the end, of any kind |

`rooms` and other blocks can take settings of their own: `{ rooms: { from: 0, to: 2 } }` shows some of the rooms, and `{ climate: { count: 2 } }` two thermostats.

## Settings for a dashboard you wrote yourself

These work on any dashboard, not only the ready-made ones:

| Setting | Where it goes | What it does |
| --- | --- | --- |
| `halcyon: { phone_nav: ... }` | At the top of the dashboard's configuration, next to `views` | A floating bar of views on phones. See [Phones](phones.md#an-app-like-layout) |
| `halcyon: { favorites: ... }` | At the top of the dashboard's configuration, next to `views` | One list of favourites for every Favourites card that has none of its own. See [One list for the whole dashboard](../cards/favorites.md#one-list-for-the-whole-dashboard) |
| `?kiosk` | At the end of the dashboard's address | Hides the sidebar and the header's buttons. See [Wall tablets](wall-tablets.md) |
| **Hide the header buttons** | In the theme menu, in the dashboard's header, under **More settings** | Hides only the header's buttons, on this device. See [Wall tablets](wall-tablets.md#only-the-buttons) |
| **Simple mode** | In the theme menu, under **More settings** | Hides editing, search and settings, on this device or for your account. See [Simple mode](simple-mode.md) |
| A theme for one dashboard | The integration's options | See [Integration options](../reference/integration-options.md) |

## Related

- [Arrange my home](arrange-my-home.md): each person's own order, hidden blocks and pinned devices
- [Build the Home layout](home-layout.md): the same thing with forms
- [Ready-made setups](../cards/ready-made-setups.md): single cards with settings filled in
