[Docs](../README.md) › [Cards](README.md) › Diagram card

# Diagram card

Boxes in a tree, joined by lines that draw themselves. Use it for a map of your home network, with the internet, the router, a server with its machines and services, and every device. It works just as well for a house, its floors and rooms, or anything else made of parts. Each box can say whether its device is up, show a few readings, hold boxes of its own or a list of small items, and open something.

<img src="../screenshots/card-diagram.webp" width="640" alt="A Diagram card called Home map: the internet with its ping, the router, and under it a Mini PC holding Umbrel with its services, media add-ons and a vault that is down in red, next to a list of devices on the network with a printer that is offline and faded">

## Basic example

```yaml
type: custom:halcyon-diagram-card
title: Home map
nodes:
  - name: Internet
    icon: mdi:web
    entity: binary_sensor.internet
    children:
      - name: Router
        icon: mdi:router-wireless
        children:
          - { name: Server, icon: mdi:server }
          - { name: Devices, icon: mdi:devices }
```

`nodes` are the boxes at the top. A box's `children` go in the row under it, joined to it by a line. A line to a box that is down is red and dashed.

## A home map

This is the card from the top of the page. A box's `inside` puts boxes in it, such as the machines on a server, and its `items` are a list of small tiles in it, such as the services on a machine. `items_from` fills a list from an entity, here a sensor that knows every device on the network.

```yaml
type: custom:halcyon-diagram-card
title: Home map
icon: mdi:sitemap-outline
subtitle: The internet, the router, the server and every device on the network
nodes:
  - name: Internet
    icon: mdi:web
    entity: binary_sensor.internet
    info: [{ entity: sensor.internet_ping, name: Ping }]
    children:
      - name: Router
        icon: mdi:router-wireless
        entity: binary_sensor.router
        info: [sensor.router_power]
        url: https://192.168.1.1
        children:
          - name: Mini PC
            icon: mdi:server
            entity: binary_sensor.server_status
            wide: true
            info: [{ entity: sensor.server_cpu, name: CPU }, { entity: sensor.server_memory, name: Memory }]
            columns: 3
            inside:
              - name: Umbrel
                icon: mdi:umbrella-outline
                entity: binary_sensor.umbrel_status
                wide: true
                url: http://umbrel.local
                items:
                  - { name: Home Assistant, icon: mdi:home-assistant, url: "http://umbrel.local:8123" }
                  - { name: Pi-hole, icon: mdi:pi-hole, entity: binary_sensor.pi_hole_status, url: "http://umbrel.local:8080" }
                  - { name: Immich, icon: mdi:image-multiple, url: "http://umbrel.local:2283" }
              - name: Media add-ons
                icon: mdi:movie-open
                items: [{ name: AIOStreams, icon: mdi:play-network }, { name: SubSense, icon: mdi:subtitles }]
              - name: Vault
                icon: mdi:shield-key
                entity: binary_sensor.vault_status
                items: [{ name: Vaultwarden, icon: mdi:shield-lock }]
          - name: Devices
            icon: mdi:devices
            items_from: { entity: sensor.network_devices, attribute: devices }
```

### Up, off and down

A box or an item with an `entity` has a dot: green while it is up, grey while it is off, and red while it is down. Down means unavailable, a connectivity sensor that is off, or a problem sensor that is on. A box that is down gets a red outline, and the line to it turns red and dashed. The line under the title counts them, such as "All 12 up" or "2 of 12 down".

### What a tap shows

A tap on a device from a list opens a small window with what is known about it: its status, how long it has been up or when it was last seen, and every other key its entry has, such as the IP address, MAC address, host name and maker. If the device has a page, an **Open** button goes to it. Give `items_from` a `url` with the entry's keys in braces and every device gets one:

```yaml
items_from:
  entity: sensor.home_map
  attribute: devices
  url: "http://{ip}"      # a phone has no page; a router, printer or Pi-hole does
```

`details: true` on the card does the same for every box and item that has an entity, an address or readings: services such as Pi-hole show their status and address, an **Open** button for their `url` and **More about it** for the entity. Without it a box or item keeps its own tap: its `url`, its page, or more about its entity. A `tap_action` always wins.

### How long it has been up

`uptime: true` on the card puts "Up 3 d 4 h" under every box and item that says whether its device is up. A box or an item can also take its own `uptime`:

```yaml
nodes:
  - name: Router
    entity: binary_sensor.router
    uptime: sensor.router_uptime        # a sensor of when it started, or of seconds
    children:
      - name: Server
        entity: binary_sensor.server    # up since it last turned on
        uptime: true
```

Where the time comes from decides how much it is worth:

- **A sensor of when it started** (a timestamp such as `sensor.router_uptime`, from the Uptime integration, a router, ESPHome or System Monitor) or **of seconds** (a number with the unit `s`, `min`, `h` or `d`). This is the real uptime. `uptime: { entity: sensor.x, attribute: uptime }` reads an attribute instead.
- **`uptime: true`** counts from when Home Assistant last saw the box's own entity turn on, home or connected. It is how long the device has been up since Home Assistant last noticed a change, and it starts again when Home Assistant restarts, so it is not the device's own uptime. A box whose entity is a number, such as a ping time, has nothing to count from and shows no uptime.
- **A list from an entity** takes it from each entry's `uptime` (seconds, or the time it started), `uptime_seconds`, `up_since` or `online_since`. `uptime_key` names another key. Entries without one show none.
- **A device in a list that is away** shows "Seen 3 h ago" instead, from the entry's `seen`, `last_seen` or `last_online` (seconds since 1970, milliseconds, or a time). `seen_key` names another key. That is when it was last seen, not an uptime.
- A box or item with no entity and no sensor shows none, as does a device that is off or down. `uptime: false` on a box or item leaves it out.

The minutes count on by themselves.

### A list from an entity

`items_from` takes an entity and the `attribute` that holds the list. Each entry can be a name, or an object with keys such as `name` or `hostname`, `ip`, and `online`, `up` or `state`. `name_key`, `text_key`, `state_key`, `uptime_key` and `seen_key` choose other keys. `on` also counts as the state. A network name such as `Alex-s-iPhone` reads as "Alex's iPhone", and the icon follows the name: a phone, a laptop, a TV. A device that isn't online is faded, as off, and comes last, unless `sort: false`. `offline: down` shows it red and counts it as down instead, for a list of things that should always be on. `exclude` leaves out entries by name or address, such as devices that already have their own box.

```yaml
items_from:
  entity: sensor.network_devices
  attribute: devices
  state_key: online        # true or "on": up
  uptime_key: uptime       # seconds up, or when it started; see "How long it has been up"
  only: up                 # leave out the ones that aren't online
  exclude: [Router, 192.168.1.2]
  max: 30
```

### Other kinds of diagram

The card doesn't know about networks. A house works the same way:

```yaml
type: custom:halcyon-diagram-card
title: House
nodes:
  - name: Ground floor
    icon: mdi:home-floor-g
    children:
      - { name: Living room, icon: mdi:sofa, info: [sensor.living_room_temperature], navigation_path: /dashboard-home/living-room, items: [light.ceiling, light.floor_lamp, media_player.tv] }
      - { name: Kitchen, icon: mdi:fridge, info: [sensor.kitchen_temperature], items: [light.kitchen, switch.coffee_machine] }
  - name: First floor
    icon: mdi:home-floor-1
    children:
      - { name: Bedroom, icon: mdi:bed, info: [sensor.bedroom_temperature], items: [light.bedroom, climate.bedroom] }
```

An item given as an entity ID shows its name and icon and has a dot; a tap shows more about it.

## The canvas

The switch at the top right turns the same boxes into a canvas: each box and item is a tile on a dotted board, the first box in the middle and what hangs off it spread around it, joined by straight lines. A box with more under it is filled with the theme's accent, a tile whose device is up has a green ring, one that is down a red ring, and one that is off is faded. Lines to devices that are up carry small moving dots. Drag the board to move it, use the minus and plus buttons (or pinch, or Ctrl and the mouse wheel) to zoom, and the middle button to see the whole map again. A tap on a tile does what a tap on its box does.

<img src="../screenshots/card-diagram-canvas.webp" width="730" alt="A Home map as a canvas: the router in the middle with the network devices in a grid to its right, the faded ones offline; the internet and an outdoor camera above it; to its left the Mini PC with media add-ons above, a vault that is down in red and backups below, and Umbrel with its services and their addresses in a grid further left">

```yaml
type: custom:halcyon-diagram-card
title: Home map
view: canvas
nodes:
  - name: Router
    icon: mdi:router-wireless
    entity: binary_sensor.router
    children:
      - name: Internet
        icon: mdi:web
        side: up
      - name: Server
        icon: mdi:server
        side: left
        items: [binary_sensor.nas, binary_sensor.pi_hole]
      - name: Devices
        icon: mdi:devices
        side: right
        items_from: { entity: sensor.home_map, attribute: devices }
```

Where each part goes is worked out from the tree. Things with nothing under them (items, and boxes with no boxes or items of their own) line up in a grid ahead of their box, at most five side by side (`lanes` changes that). Boxes with more under them go to the other sides in turn. A part that would land on another is pushed further out. Small parts are placed first, so a big one moves out of their way.

To move things yourself:

- `side: up`, `down`, `left` or `right` on a box puts it on that side of the box above it.
- `distance: 1` (or 2, and so on) on a box moves it, and all that hangs off it, that many tiles further out. Use it to make room, so a box doesn't have to go far up or down to clear its neighbours.
- `lanes` on a box sets how many of the small things under it go side by side, which makes their grid wider or longer.

Each item and box shows its address (from `url`) under its name when it has no other text. `addresses: false` hides them.

The look picked with the switch is kept on that screen for next time. `view: canvas` makes the canvas the look a card starts with, and `toggle: false` hides the switch, so the card always shows its `view`.

## On a phone

On a narrow card the tree becomes a list: each level sits under the one before, a little further in, joined by a line down the left. Boxes inside a box stack. The canvas works on a phone too: the whole map fits the card, and two fingers zoom in.

## All options

| Option | Values | What it does |
| --- | --- | --- |
| `nodes` | list of boxes | The boxes at the top. See [Options for a box](#options-for-a-box) |
| `title` | text | The card's title |
| `icon` | icon | An icon in front of the title |
| `subtitle` | text | A line under the title. A template works |
| `summary` | true/false | `false` leaves out how many are up and down. Empty: shown when any box or item has an entity |
| `line_color` | a CSS colour | The colour of the lines. Empty: the theme's text, faint |
| `view` | `list` or `canvas` | The look the card starts with. Empty: `list` |
| `toggle` | true/false | `false` hides the Canvas and List switch. Empty: shown |
| `height` | number | The canvas's height in pixels. Empty: as tall as the map needs, up to 680 |
| `addresses` | true/false | `false` hides the address from a `url` under items and boxes that have no other text. Empty: shown |
| `details` | true/false | `true` makes a tap on any box or item with an entity, address or readings open a window with what is known about it. See [What a tap shows](#what-a-tap-shows). Empty: off |
| `uptime` | true/false | `true` shows how long each box and item has been up. See [How long it has been up](#how-long-it-has-been-up). Empty: off |

It also takes the [options every card shares](shared-options.md).

### Options for a box

| Option | Values | What it does |
| --- | --- | --- |
| `name` | text | Its name. Empty: its entity's name |
| `icon` | icon | Its icon. Empty: its entity's icon |
| `entity` | entity | What says whether it is up, off or down |
| `info` | list of entities, or `{ entity, name, unit }` | Readings on the line under its name, such as `CPU 12% · Memory 48%`. `unit: false` hides the unit |
| `text` | text | Words in front of the readings. A template works |
| `children` | list of boxes | Boxes in the row under it, joined to it by lines |
| `inside` | list of boxes | Boxes in it, such as the machines on a server |
| `columns` | 1 to 6 | How many boxes inside go side by side. Empty: as many as fit |
| `items` | list of entities or `{ name, icon, entity, text, show_state, url, navigation_path, tap_action }` | Small tiles in it, such as services. `show_state: true` puts the entity's state under the name |
| `items_from` | `{ entity, attribute, url, name_key, text_key, state_key, uptime_key, seen_key, icon, only, sort, max, exclude, offline }` | Tiles from a list an entity holds. See [A list from an entity](#a-list-from-an-entity) |
| `uptime` | entity, `{ entity, attribute }`, true/false | How long it has been up: a sensor of when it started or of seconds, `true` for how long its own entity has been up, `false` for none. Empty: the card's |
| `wide` | true/false | It takes more room in its row, and inside a box the whole row |
| `side` | `up`, `down`, `left` or `right` | On the canvas: the side of the box above it where it goes. Empty: worked out |
| `lanes` | number | On the canvas: how many of the things under it go side by side. Empty: 5 |
| `distance` | number | On the canvas: how many tiles further out it goes. Empty: 0 |
| `url` | https address | A tap opens it in a new tab |
| `navigation_path` | path | A tap opens this page of your dashboards |
| `tap_action` | action | Anything else a tap does, as on Home Assistant's own cards. Empty: the `url`, the page, or more about its entity |

## When something doesn't work

- **A box has no dot.** Only a box with an `entity` has one. Give it the sensor that says whether it is up, such as a ping or connectivity sensor.
- **The list from an entity is empty.** Check the attribute's name in Developer tools > States, and that it holds a list. If its entries use other keys, set `name_key` and `state_key`.
- **No uptime shows.** The box or item needs an `entity` that is up (or a sensor in `uptime`), and an entity whose state is a number, such as a ping, has nothing to count from. Give it a sensor of when the device started, such as one from the Uptime integration.
- **The lines don't meet the boxes.** They are drawn after the boxes. If a picture or font loads late, they follow as soon as the card changes size. Reload the page if they stay off.

## Related

- [Canvas card](canvas.md): place every piece yourself, including rooms, spots and lines for a floor plan
- [Network card](network.md): download and upload speed, ping and data used
- [Devices card](devices.md): every device in a room, with its controls
