[Docs](../README.md) › [Cards](README.md) › Network card

# Network card

Download and upload now with a line of the last hours, ping, a speed test and data used. With `detail: true` it's a whole network page.

<img src="../screenshots/card-network.webp" width="420" alt="The Network card with the download and upload speed and a line of the last hours">

## Basic example

```yaml
type: custom:halcyon-network-card
download: sensor.router_download_speed  # a download speed sensor
upload: sensor.router_upload_speed
```

It takes any speed sensors: System Monitor's network throughput, a router integration (FRITZ!Box, UniFi, UPnP/IGD, OpenWrt and others) or a derivative of a data counter. A speed test (the Speedtest.net integration) and a ping sensor are optional.

## A whole network page

Put a small card on your main dashboard, and a big one with `detail: true` on a page of its own:

```yaml
# on the main dashboard: tap it to open the network page
type: custom:halcyon-network-card
download: sensor.router_download_speed
upload: sensor.router_upload_speed
latency: sensor.ping_average
navigation_path: /dashboard-home/network
```

```yaml
# a view of its own: path network, view type "Panel (single card)"
type: custom:halcyon-network-card
detail: true
download: sensor.router_download_speed
upload: sensor.router_upload_speed
latency: sensor.ping_average
online: binary_sensor.internet
speedtest_download: sensor.speedtest_download
speedtest_upload: sensor.speedtest_upload
speedtest_ping: sensor.speedtest_ping
data: [sensor.data_used_today, sensor.data_used_this_month]
entities: [sensor.pi_hole_ads_blocked_today, sensor.pi_hole_dns_queries_today]
```

The page shows the speeds now with the peak and average, a line of the last hour, day or week, the last speed test with a button to run a new one, the data used, any extra rows you add, and the devices your router sees as home. `devices` picks your own list, or a sensor that counts them.

Speeds show in bits (Mbit/s); `bytes: true` shows MB/s.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `download` **required** | entity (sensor) | Download speed now |
| `upload` | entity (sensor) | Upload speed now |
| `name` | text | Your own name for the card. Empty: the device's |
| `online` | entity (binary_sensor) | Whether the internet is up |
| `latency` | entity (sensor) | The ping, in ms |
| `detail` | true/false | A whole network page. Put it in a panel view |
| `bytes` | true/false | Shows MB/s in place of Mbit/s |
| `speedtest_download` | entity (sensor) | The last speed test's download |
| `speedtest_upload` | entity (sensor) | The last speed test's upload |
| `speedtest_ping` | entity (sensor) | The last speed test's ping |
| `data` | list of entities (sensor) | Sensors with the data used |
| `devices` | list of entities (device_tracker, sensor) | The devices on the network. Empty: every device the router tracks |
| `entities` | list of entities | More rows, such as Pi-hole's numbers |
| `navigation_path` | a page's address | Opens when tapped, such as your network page |
| `hours` | number, 1 to 168 | Hours of history. Empty: 6, or 24 on the whole page |
| `style` | `totals` or `cards` | `totals` for data used, `cards` for the whole page as cards. Empty: the usual look |
| `lead` | `speedtest` | Starts with the speed test. Empty: the speed now |
| `test_every` | text | Shown as text, such as "every 6 hours" |
| `traffic_title`, `traffic_note` | text | Your own title and note for the traffic part |
| `entities_title` | text | The heading over `entities`. Empty: More |
| `entities_path` | a page's address | Where that list's **Open** button goes |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a download speed sensor".** `download` is missing. Pick one in the card's editor.
- **Data used is empty.** List your sensors under `data`. The ready-made setups look for ones with "today", "week" or "month" in their ID.

## Related

- [Ready-made setups](ready-made-setups.md): Network totals, Network page, Ad blocking and Server
- [Panels for a server or ad blocking](../adaptive-card/blocks.md#panels-for-things-that-arent-one-appliance)
