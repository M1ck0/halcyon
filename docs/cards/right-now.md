[Docs](../README.md) › [Cards](README.md) › Right now card

# Right now card

Only what matters at this moment: a door left open, a washing machine that is nearly done, the lights that are on, what is playing. It finds these by itself, and with nothing going on it is one calm line.

<img src="../screenshots/card-right-now.webp" width="640" alt="The Right now card with an unlocked door, an open window, a washing machine with 42 minutes left and the lights that are on, and below it the same card saying that nothing is going on">

## Basic example

```yaml
type: custom:halcyon-right-now-card
grid_options: { columns: full }
```

It needs no settings. At its full width all its items fit on one line, as tall as the line that says nothing is going on, so the page below it stays where it is. In a narrow column or on a phone the items take a few lines.

## What it shows

In this order:

| Kind | Shows | In `show` |
| --- | --- | --- |
| **Needs a look** | | |
| Leaks, smoke, gas, carbon monoxide and a triggered alarm | At once | `safety` |
| Smoke, gas and leak sensors that are offline | After 5 minutes, since they can't warn you. When a whole hub is offline, its sensors are one item with a list | `safety` |
| A window open while the thermostat in the same room heats or cools | At once | `climate` |
| Doors, windows, garage doors and gates | After they have been open for 10 minutes. More than three are one item with a list | `doors` |
| Locks | After they have been unlocked for 10 minutes, or at once when jammed | `locks` |
| **Finishes soon** | | |
| Timers | While they run, with the time left. Only when you turn them on: see [Timers](#timers) | `timers` |
| Appliances | While they run, with the time left. See [Appliances](#appliances) | `appliances` |
| **Is on** | | |
| Lights | One item with how many are on | `lights` |
| Music and TV | What plays. More than three players are one item with a list | `media` |
| Vacuums and mowers | While they clean or mow | `vacuum` |

It goes by an entity's kind in Home Assistant (its domain, device class and unit), never by its name. It leaves out what is hidden in Home Assistant, settings and diagnostics, and anything with the [label](../dashboards/dashboard-options.md#leave-out-a-device-with-or-without-yaml) `halcyon-hide` on the entity, its device or its area.

## What a tap does

A tap never switches or unlocks anything. It opens the device's pop-up. **Lights on** opens a list of those lights, with **Turn all off** above it, which turns off exactly the lights in the list.

## Timers

Timers stay off the card until you turn them on, because many are only there for automations, such as one that switches a light off. Turn on **Show timers that are running** in the editor, or:

```yaml
type: custom:halcyon-right-now-card
timers: true
```

To show just one, such as a kitchen timer, add it under `entities` instead. It then shows whenever it runs.

## Appliances

An appliance shows by itself only when Home Assistant knows for certain that it runs and when it finishes: its device has a status that says *run* or *running*, and exactly one time that is still ahead. Many integrations send only a number of minutes, which could mean anything, so add those yourself under `entities`:

```yaml
type: custom:halcyon-right-now-card
entities:
  - { entity: sensor.washing_machine_time_left, name: Washing machine, icon: mdi:washing-machine }
  - { entity: switch.coffee_machine, name: Coffee machine }
  - { entity: sensor.salt_level, name: Salt, below: 20, attention: true }
```

What you add shows:

- **a timer, a time, or a time left** (device class `duration` or `timestamp`): while there is time left;
- **with `state`, `above` or `below`:** while that holds;
- **anything else:** while it is on.

`attention: true` puts it first, with the things that need a look.

## On a dashboard from the setup wizard

[The setup wizard](../dashboards/setup-wizard.md#what-matters-now) puts this card at the top of the home page, unless you turn that off on its last page. It is there twice: one for wide screens and one for phones, each with its own `show`. To change or remove it, press the pencil and change both.

## In a ready-made dashboard

`right_now: true`, or **Right now at the top** in the dashboard's settings, puts it above the layout. If you arrange the page yourself, use the block `right_now` under [`sections`](../dashboards/dashboard-options.md#arrange-it-yourself). It isn't there unless you ask for it.

The card's own options go under `cards`, in the dashboard's YAML. This shows timers too:

```yaml
strategy:
  type: custom:halcyon-home
  right_now: true
  cards:
    right_now: { timers: true }
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | A title above the items. Empty: none |
| `areas` | list of areas | Only these rooms. Empty: the whole home. Your own `entities` always count |
| `hide` | list of entities | Leaves these out |
| `show` | list of kinds | Only these [kinds](#what-it-shows): `safety`, `climate`, `doors`, `locks`, `timers`, `appliances`, `lights`, `media`, `vacuum`. Empty: all of them except `timers` |
| `timers` | true/false | `true`: also shows every timer that runs. Default `false`. See [Timers](#timers) |
| `open_after` | minutes | How long a door is open, or a lock unlocked, before it counts. `0`: at once. Default 10 |
| `max` | 1 to 20 | The most items at once; the rest is behind **And 3 more**. A single one too many simply shows. Default 5 |
| `entities` | list | Your own items: `entity`, and optionally `name`, `icon`, `state`, `above`, `below` and `attention`. See [Appliances](#appliances) |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **A door that has been open for hours is missing after a restart, or says "at least".** Home Assistant starts counting again when it restarts. The door is back after `open_after` minutes, with "Open for at least 12 min", because nobody knows how long it was open before.
- **A door, window or leak sensor never shows.** Check its device class: open the entity, then **Settings**, and set **Show as** to door, window or moisture.
- **A leak sensor that you know is offline shows all the time.** Press **I know about this** in the list of the [Health card](health.md#i-know-about-this), or list it under `hide`.
- **A lock that is always unlocked shows all the time.** List it under `hide`, or leave `locks` out of `show`.
- **A timer doesn't show.** Timers are off until you [turn them on](#timers).
- **An automation's timer shows.** List it under `hide`, or give it the label `halcyon-hide`. Or leave `timers` off and add only the timers you want under `entities`.
- **A window doesn't show while the heating is on.** The window and the thermostat have to be in the same area.

## Related

- [Today card](today.md): what happened earlier today
- [Health card](health.md): every device that is offline, low batteries, the backup and repairs
- [Welcome card](welcome.md)
- [Security card](security.md)
- [Dashboard options](../dashboards/dashboard-options.md)
