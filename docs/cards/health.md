[Docs](../README.md) › [Cards](README.md) › Health card

# Health card

Is everything at home still working? One calm line says so. When a device is offline, a battery runs low, the automatic backup failed or Home Assistant asks for a repair, it says how many things need a look, and a tap opens the list with what to try.

<img src="../screenshots/card-health.webp" width="620" alt="The Health card saying that four things need a look, the same card saying that everything is working, and the list with a leak sensor, a hub with three devices and a freezer plug that are offline, each with what to try">

## Basic example

```yaml
type: custom:halcyon-health-card
grid_options: { columns: full }
```

It needs no settings and finds everything by itself.

## What it finds

It looks for four things only:

- **A device that is offline**: everything the device is for is unavailable in Home Assistant, for at least 15 minutes. *Unknown* isn't offline.
- **A battery that is low**: at 15% or less, or a battery sensor that says it is low.
- **A backup that didn't run**: Home Assistant's automatic backup failed, or the last good one is more than 8 days old. See [Backups and repairs](#backups-and-repairs).
- **A repair**: what Home Assistant itself asks you to fix, under **Settings > Repairs**.

The most important comes first: smoke, gas and leak sensors, then locks and alarms, then the rest, and low batteries last. Smoke, gas and leak sensors count after 5 minutes. The backup stands with the offline devices. A repair that Home Assistant calls critical stands with the locks, one that is only a warning with the low batteries.

**A whole hub is one line.** When all devices of one integration, or all devices behind one hub, are offline, it says "All 12 devices offline" once instead of twelve times.

It leaves out what isn't really a problem:

- **Lamps, and music and TV players.** Most of the time they are only switched off at the wall. [Include them](#lamps-music-and-tv) if yours never are. When a hub's lamps are all offline, and there are at least five, it does say so.
- **Phones and tablets** with the Home Assistant app, and services in the cloud.
- **Batteries that charge themselves**: vacuums, mowers, cars, and any device while it is charging.
- What is hidden in Home Assistant, and anything with the [label](../dashboards/dashboard-options.md#leave-out-a-device-with-or-without-yaml) `halcyon-hide` on the entity, its device or its area.

It goes by an entity's kind and its integration, never by its name.

## The list

A tap on the card opens the list. Each line has the device, its room, what is wrong and since when, and one sentence on what to try. A tap on a line opens the device's pop-up. Nothing on this card switches or unlocks a device.

Administrators also get:

- **Device page**, which opens the device in Home Assistant's settings (**Integration page** for a whole integration, **Backups** for the backup, **Repairs** for a repair);
- **Repairs** and **Batteries**, at the bottom, which open Home Assistant's own pages for those;
- **I know about this**.

## I know about this

For what you know and can't fix today, such as the pool sensor in winter. Press **I know about this** in the list. The line moves to the bottom and no longer counts, for everyone at home and on every screen. The [Right now card](right-now.md) leaves it out too.

- **It ends by itself.** Once the device is back, or its battery is replaced, Halcyon forgets it. If it breaks again, you hear about it again.
- **Count it again** on the line undoes it.
- Only administrators can press it, because it also silences a smoke or leak sensor for everyone. In [simple mode](../dashboards/simple-mode.md) the buttons are hidden.
- **On the backup** it holds until the next good backup.
- **On a repair** it is Home Assistant's own **Ignore**. The line is gone from the card, and you undo it on Home Assistant's Repairs page, under **Show ignored repairs**.

## Backups and repairs

Both are about the whole home, so a card with `areas` leaves them out. Everyone sees the lines; only administrators get the buttons, since nobody else can open those pages.

**The backup** is Home Assistant's own automatic backup, under **Settings > System > Backups**. The card says so when the last try failed, and when the last good one is older than 8 days, or what you set:

```yaml
type: custom:halcyon-health-card
backup_after: 2                         # a backup every night: say so after two days without one
```

- If no automatic backup was ever tried, the card says nothing. You may well back up another way.
- A backup that is running isn't a failed one.
- `backup_after: 0` leaves backups out. So does the backup's "last successful" sensor under `hide`.

**Repairs** are listed one by one, each with Home Assistant's own title in your language. What you ignored in Home Assistant isn't listed. To leave them all out:

```yaml
type: custom:halcyon-health-card
repairs: false
```

## Phone alerts

Halcyon can also tell your phone when a **smoke, gas or leak sensor or a lock** is offline, with no dashboard open. It is off until an administrator turns it on.

1. Open **Settings > Devices & services > Halcyon > Configure**, and open **Phone alerts** at the bottom.
2. Turn on **Tell me when a safety sensor or lock is offline**.
3. Under **Who gets the message**, choose people or phones. They need the Home Assistant app, with notifications allowed.
4. Press **Submit**.

The message says which device it is, its room, since when it is offline and what to try. A tap opens the first dashboard page with this card on it; without one, the page with the [Right now card](right-now.md), or else your start page. A dashboard that is only for administrators is skipped.

It goes by the same rules as this card, with these differences:

| | This card | Phone alerts |
| --- | --- | --- |
| What | Every device, batteries, the backup and repairs | Smoke, gas, carbon monoxide and leak sensors, and locks |
| After | 15 minutes; 5 for smoke, gas and leak sensors | 15 minutes for all of them, or what you choose under **After how long** |
| Leave out a device | `hide`, `hide_devices` or the label `halcyon-hide` | Only the label `halcyon-hide` |

- **One message for each outage.** It isn't repeated, also not after a restart of Home Assistant. A whole hub is one message.
- **It goes away by itself** once the device has been back for 2 minutes. A device that comes back for a moment and is gone again doesn't send a second one. A notifier that can't remove a message gets a short "is back" instead.
- **I know about this** takes the message off the phones, and keeps them quiet until the device is back.
- **After a restart it is quiet** for as long as you chose, and at least 5 minutes, so devices have time to come back.
- **Do Not Disturb stays in charge.** It is an ordinary message, not a critical alert.
- **In English, or in your own words.** A file of your own texts changes the message too. It follows the language of Home Assistant itself, not of one person's profile. See [Languages](../reference/languages.md#phone-alerts-and-the-setup-wizards-notice).

> **This is not an alarm.** It tells you that a sensor can't be reached, not that there is smoke or water. Without internet or power the message may not arrive.

Messages go through the notifications Home Assistant already uses, which reach a phone through Google's or Apple's service. They hold the names of the device and its room, and may show on the lock screen. Halcyon sends nothing else, and nothing while this is off.

## Lamps, music and TV

```yaml
type: custom:halcyon-health-card
include: [lights, media]
```

## Beside a Right now card

The [Right now card](right-now.md) also shows a smoke, gas or leak sensor that is offline. To have it only there, turn off **Count smoke, gas and leak sensors that are offline**:

```yaml
type: custom:halcyon-health-card
safety: false
```

The line then says "Everything else is working", and a tap still lists the sensor with what to try. Use it only on a page that has a Right now card with `safety`. Low batteries of those sensors still count.

## In a ready-made dashboard

The [setup wizard](../dashboards/setup-wizard.md#whether-everything-still-works) puts it beside the Right now card by itself.


`health: true`, or **Health check at the top** in the dashboard's settings, puts it above the layout, below **Right now** if you use that too. If you arrange the page yourself, use the block `health` under [`sections`](../dashboards/dashboard-options.md#arrange-it-yourself). It isn't there unless you ask for it. Once it is, everyone can move or hide it with [Arrange my home](../dashboards/arrange-my-home.md).

The card's own options go under `cards`, in the dashboard's YAML:

```yaml
strategy:
  type: custom:halcyon-home
  health: true
  cards:
    health: { battery_below: 20 }
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | A title above the line. Empty: none |
| `areas` | list of areas | Only devices in these rooms. Empty: the whole home |
| `hide_devices` | list of devices | Leaves these devices out. Pick them in the visual editor, which fills in their IDs |
| `hide` | list of entities | Leaves these entities out |
| `offline_after` | minutes | How long a device is offline before it counts. Smoke, gas and leak sensors never wait longer than 5 minutes. `0`: at once. Default 15 |
| `battery_below` | 0 to 100 | A battery at this percentage or less is low. `0`: no batteries. Default 15 |
| `include` | list | `lights` and `media`: also lamps, and music and TV players, that are offline. Default: neither |
| `safety` | true/false | Count smoke, gas and leak sensors that are offline. `false`: [leave them to a Right now card](#beside-a-right-now-card). Default `true` |
| `backup_after` | days | Says so when Home Assistant's last good [automatic backup](#backups-and-repairs) is older than this, or when the last one failed. `0`: no backups. Not with `areas`. Default 8 |
| `repairs` | true/false | List what Home Assistant asks you to [repair](#backups-and-repairs). Not with `areas`. Default `true` |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **A device that has been offline for days says "at least 20 min", or is missing after a restart.** Home Assistant starts counting again when it restarts. The device is back after `offline_after` minutes, and nobody knows how long it was gone before.
- **A device with a flat battery isn't there.** Many devices keep their last reading when their battery is empty, so to Home Assistant they aren't offline. If it doesn't know the battery either, the card can't tell.
- **An offline lamp doesn't show.** Lamps are left out until you [include them](#lamps-music-and-tv).
- **A failed backup doesn't show.** The card reads the sensors of Home Assistant's own backup, which can be turned off. Check that **Last successful automatic backup** and **Last attempted automatic backup** exist under **Settings > Devices & services > Backup**. A backup made by an app or another tool isn't seen.
- **A repair shows its integration's name, not a title.** Home Assistant has no title for it in your language.
- **A device that is always offline.** Press **I know about this**, or leave it out for good with `hide_devices` or the label `halcyon-hide`.
- **There is no "I know about this".** Only administrators see it, and not in simple mode. If you just updated Halcyon, restart Home Assistant.
- **A low battery has no "since".** Home Assistant doesn't keep when a battery got low.
- **No phone alert came.** The log, under **Settings > System > Logs**, has a line when a phone couldn't be reached. Check that the person is still chosen in the options, and that the app on the phone may send notifications. A device that was offline when Home Assistant started waits as long again.

## Related

- [Right now card](right-now.md)
- [Today card](today.md): devices that were offline and came back
- [Security card](security.md)
- [Integration options](../reference/integration-options.md)
- [Dashboard options](../dashboards/dashboard-options.md)
