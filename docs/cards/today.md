[Docs](../README.md) › [Cards](README.md) › Today card

# Today card

What happened at home today? A short list in plain words, newest first: who came home, which doors opened, whether the alarm was armed, that the washing machine finished. When nothing happened it says so.

<img src="../screenshots/card-today.webp" width="640" alt="The Today card with a robot vacuum that is back from cleaning, a water leak, a lock that was unlocked, a person who came home and a gate that opened three times, the same card with nothing to tell yet, and the list with everything">

## Basic example

```yaml
type: custom:halcyon-today-card
grid_options: { columns: full }
```

It needs no settings and finds everything by itself.

> **It shows when people come and go**, to everyone who can see the dashboard. For a tablet on the wall or a dashboard for guests, [leave people out](#leave-people-out).

## What it tells

| What | When | In `show` |
| --- | --- | --- |
| People | They come home or leave | `people` |
| Doors, garage doors and gates | They open, with how long when it was 10 minutes or more | `doors` |
| Windows | They open. Only when you ask for them | `windows` |
| Locks | They are unlocked | `locks` |
| The alarm | It is armed, disarmed or triggered | `alarm` |
| Smoke, gas, carbon monoxide and leak sensors | They warn | `safety` |
| Washing machines, dishwashers and the like | They finish | `appliances` |
| Vacuums and mowers | They are back from work | `vacuum` |
| Devices | They were offline and came back, or still are | `offline` |

It isn't a log. Lamps, motion, temperatures and music aren't in it; Home Assistant's own **Activity** page has everything.

- **The same thing is one row.** "Opened 6 times, last 17:40", not six rows.
- **It never says who did it.** Home Assistant often doesn't know who opened a door, so the card doesn't guess.
- **Offline goes by the rules of the [Health card](health.md#what-it-finds)**: after 15 minutes, 5 for smoke, gas and leak sensors, a whole hub as one row, and no lamps, players or phones. What you marked with **I know about this** shows only once it is back.
- **Appliances** are the ones the [Right now card](right-now.md) knows: a device that says it is running and has a finish time. One that can only say on or off shows how long it ran.

It goes by an entity's kind, never by its name. Groups are left out, since the devices in them are already there.

## See the rest

The card shows five rows. **And 3 more** opens the whole list. A tap on a row opens the device's pop-up; nothing on this card switches or unlocks a device.

The button at the top right opens Home Assistant's **Activity** page. It isn't there for someone who doesn't have that page, nor in [simple mode](../dashboards/simple-mode.md).

## Leave people out

```yaml
type: custom:halcyon-today-card
people: false
```

Or turn off **Show who comes home and leaves** in the visual editor. The card then doesn't ask Home Assistant about people at all.

To leave out one person, list them under `hide`, or give them the [label](../dashboards/dashboard-options.md#leave-out-a-device-with-or-without-yaml) `halcyon-hide`. With `areas` the card leaves people out by itself, because a person belongs to no room; `people: true` brings them back.

This only changes what the card shows. Someone who may open Home Assistant's history can still find it there.

## Further back than today

```yaml
type: custom:halcyon-today-card
hours: 24
```

Rows from another day say which day. Without `hours` the list starts at midnight, and starts again at the next one.

## Only some things

```yaml
type: custom:halcyon-today-card
title: Doors and locks
show: [doors, windows, locks]
```

## In a ready-made dashboard

`today: true`, or **Today at home, at the top** in the dashboard's settings, puts it above the layout, below **Right now** and **Health check** if you use those too. If you arrange the page yourself, use the block `today` under [`sections`](../dashboards/dashboard-options.md#arrange-it-yourself). It isn't there unless you ask for it. Once it is, everyone can move or hide it with [Arrange my home](../dashboards/arrange-my-home.md).

The card's own options go under `cards`, in the dashboard's YAML:

```yaml
strategy:
  type: custom:halcyon-home
  today: true
  cards:
    today: { people: false }
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text or `false` | The title. Empty: "Today at home", or "The last 24 hours" with `hours`. `false`: no title and no button to Activity |
| `people` | true/false | Show who comes home and leaves. Default `true`; with `areas`, `false` |
| `show` | list | Only these kinds, from the [table above](#what-it-tells). Default: all but `windows` |
| `areas` | list of areas | Only devices in these rooms. Empty: the whole home |
| `hide` | list of entities | Leaves these out |
| `hours` | 1 to 72 | How far back. Empty: since midnight |
| `max` | 1 to 20 | How many rows before **And 3 more**. Default 5 |

It also takes the [options every card shares](shared-options.md).

## Where it comes from

The card asks Home Assistant's history once when the page opens, only about the devices it needs, and then adds what changes while you look. It asks again only for the time it missed, such as when the connection was lost. Halcyon stores nothing itself.

It leaves out what nobody saw:

- **After a restart of Home Assistant**, devices report their state again. That is no news, so what changes in the first minute doesn't count. For people that is three minutes, because phones take longer.
- **While a device was offline.** A door that was shut before and is open after may have opened at any time, so the card doesn't say that it opened.

> **This is not an alarm.** A sensor that warns in the first minute after a restart isn't in this list. The [Right now card](right-now.md) shows it for as long as it warns.

## When something doesn't work

- **"Home Assistant keeps no history here."** Its history is turned off (the `recorder` or `history` integration), so the list starts when you open the page.
- **A door never shows.** Check that its **Show as** is a door, garage door or gate, and that `recorder` doesn't leave it out. A window shows only with `windows` in `show`.
- **Something from this morning is missing.** The device was offline, or Home Assistant had just restarted. See [Where it comes from](#where-it-comes-from).
- **The washing machine never finishes.** It has to say that it is running, and have a finish time. A plug that measures power isn't enough. A run shorter than 5 minutes doesn't count.
- **Someone else sees less.** Home Assistant only gives a person what they may read.

## Related

- [Right now card](right-now.md): what is going on at this moment
- [Health card](health.md): what is offline now, low batteries, the backup and repairs
- [People card](people.md)
- [Dashboard options](../dashboards/dashboard-options.md)
