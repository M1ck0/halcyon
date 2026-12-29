[Docs](../README.md) › [Cards](README.md) › Welcome glass card

# Welcome glass card

The [Welcome card](welcome.md) for a glass theme: it has the same edge of light that the theme gives its other cards, and its sky can be lighter. Its small readings can stay away until something is going on.

<img src="../screenshots/card-welcome-glass.webp" width="820" alt="The Welcome glass card above the Welcome card with the same devices: its sky is lighter, and it leaves out the locked door and the lamp that is off">

## Basic example

```yaml
type: custom:halcyon-welcome-glass-card
weather: weather.home
only_active: true
entities:
  - sensor.living_room_temperature
  - binary_sensor.balcony_door
  - alarm_control_panel.home
```

## Only what is going on

With `only_active: true` a small reading stays away while its device is at rest: a closed window, a locked door, an alarm that is off, a player on pause, somebody who is out. It comes back as soon as that changes. It goes by the state, so a sensor that says "idle" stays away too. Numbers, such as a temperature, always show.

A device that is offline stays away too. The [Health card](health.md) lists those.

## A lighter sky

The Welcome card darkens its sky under the words, so they read well at any time of day. `shade` says how much, in percent. Less shows more of the sky:

```yaml
type: custom:halcyon-welcome-glass-card
shade: 60
```

Without `shade` it is 100, as on the Welcome card. Go lower only when your theme's sky is dark by itself: the words are white, and on a light sky they get hard to read.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The name in the greeting. Empty: your first name |
| `clock` | true/false | Shows the time |
| `weather` | entity (weather) | The weather in the summary |
| `message` | text or a template | Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on. See [A word that stands out](welcome.md#a-word-that-stands-out) |
| `quips` | `true`, `weather` or `home` | A remark about the weather in place of the summary, one about your home under the summary, or both with `true`. See [Quips](welcome.md#quips) |
| `quips_about` | list of entities (binary_sensor, cover, sensor, climate) | What the quips keep an eye on besides lights and windows: outside doors, a washing machine or dishwasher, the power your home uses, an inside temperature |
| `entities` | list of entities | Small readings along the bottom, such as the inside temperature or the alarm |
| `only_active` | true/false | `true` shows a small reading only while something is going on. See [Only what is going on](#only-what-is-going-on) |
| `shade` | 0 to 100 | How dark the sky is under the words, in percent. Empty: 100. See [A lighter sky](#a-lighter-sky) |
| `media` | list of entities (media_player), or `{ entity, artwork }` | Players shown in a panel on the right. `artwork` is [a different picture for that player](welcome.md#a-different-picture-for-one-player) |
| `media_title` | text | The heading over the players. Empty: Now playing |
| `recent` | entity (sensor) | What you watched lately, shown when nothing plays. Needs a sensor that keeps that list |
| `player` | true/false | While one of the players plays, the card becomes its player |
| `remote` | entity (remote) | Its arrows and OK drive the player |
| `lookup` | true/false | Posters and episode details from TVmaze and Wikipedia |
| `now` | entity (sensor) | Only if you have one: a reading with the title that a TV app is playing |
| `now_seek` | entity (script) | Only if you have one: a script that moves to a point in that app. Most people leave this empty |
| `image` | a picture's address, or one per part of the day | A link to a picture, such as /local/sky.jpg. Empty: a sky that follows the time of day |
| `play` | `{ action, data, busy, busy_seconds }` | What a tap on a title in `recent` runs, such as `script.play_title`. Its data can use `{title}`, `{season}` and `{episode}` |
| `commands` | a command by key | The command each key of the remote sends, as on the [Remote card](remote.md). Empty: the TV's own |
| `now_apps` | list of `{ id, name, icon, logo, color }` | A name and a logo for each app on the TV |
| `phone_head` | true/false | On a phone, the card starts with the page's date, greeting and buttons. See [Phones](../dashboards/phones.md#the-welcome-card-on-a-phone) |
| `bell` | a page's address | Where the bell in that header goes, such as `/config/repairs`. Empty: notifications |
| `phone_now` | options of its own | On a phone, a "now" card in place of the greeting while nothing plays. See [Phones](../dashboards/phones.md#the-welcome-card-on-a-phone) |
| `phone_media` | true/false | On a phone, a row for each player that plays, up to three, instead of the large player. With `phone_now` they go in the "now" card |
| `locale` | a language, such as `en-GB` | For days and times. Empty: your profile's language |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card has no edge of light.** It is the theme's own card shadow. Themes without glass have a flat edge or none.
- **A small reading is missing.** With `only_active: true` it shows only while something is going on. Leave the option out to always see it.
- **The greeting or the player isn't right.** Those parts are the Welcome card's. See [its page](welcome.md#when-something-doesnt-work).

## Related

- [Welcome card](welcome.md), with examples of the player, the clock and your own message
- [Right now card](right-now.md): only what matters at this moment, in lines
