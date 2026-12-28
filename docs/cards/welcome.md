[Docs](../README.md) › [Cards](README.md) › Welcome card

# Welcome card

The top of a page: a greeting with the date or a big clock, a summary of your home, small readings, and what's playing. It sits on a sky that follows the time of day, or on your own picture.

<img src="../screenshots/card-welcome.webp" width="560" alt="The Welcome card: a greeting, a summary of the home and small readings on a sky">

## Basic example

```yaml
type: custom:halcyon-welcome-card       # nothing is required
weather: weather.home
entities: [sensor.living_room_temperature]
```

## Common setups

### A clock for the wall

```yaml
type: custom:halcyon-welcome-card
clock: true
weather: weather.home
```

### What's playing, and your own words

`message` takes plain words or a template. `media` lists players in a panel on the right:

```yaml
type: custom:halcyon-welcome-card
name: Sam
message: "{{ states('sensor.living_room_temperature') }}° inside"
media: [media_player.living_room_tv, media_player.kitchen]
media_title: Continue watching
```

### A word that stands out

Put two stars before and after a word and it is bold. It works in a template too:

```yaml
type: custom:halcyon-welcome-card
message: "It's **really** hot. **{{ states('sensor.living_room_temperature') }}°** inside."
```

### Quips

With `quips: true` the summary makes way for a remark about the weather, such as "The sky is wearing its **grey** jumper again." When something stands out at home, a second one comes under it:

```yaml
type: custom:halcyon-welcome-card
weather: weather.home
quips: true
quips_about:                  # devices to keep an eye on, all optional
  - binary_sensor.front_door
  - sensor.living_room_temperature
  - { entity: sensor.washing_machine_status, name: The washing machine }
```

<img src="../screenshots/card-quips.webp" width="820" alt="Three cards with quips, in light and dark: the Welcome card with one about the weather and one about an open window, the Welcome glass card with its summary and the one about the window, and the Weather card with one in place of the word Cloudy">

The remark about the weather goes by the sky, the temperature and day or night, and changes every three hours. There is none while your weather service warns of something exceptional: the summary is back then.

The one about your home finds lights and windows by itself. What it says something about, the most important first:

| What | When | Needs |
| --- | --- | --- |
| Open windows | It's colder than 10 °C outside | `weather` |
| Lights while everybody is out | Nobody is in your home zone | A person in Home Assistant |
| A machine that is done | For 20 minutes to 12 hours | Its status sensor in `quips_about` |
| An open door or shutter | For 10 minutes to 12 hours | The door in `quips_about` |
| A lot of power | 2500 W or more | A power sensor in `quips_about` |
| Lights late at night | From 23:00 to 5:00 | |
| Many lights | 8 or more | |
| A warm or a cold home | 26 °C or more, 17 °C or less | A thermostat or a temperature sensor in `quips_about` |
| A machine that runs | While it runs | Its status sensor in `quips_about` |

When more than one holds, the first two take turns. A light group isn't counted, only its lights, in the summary too. Neither are lights and windows that you hid in Home Assistant, but those a group hides are.

`quips: weather` or `quips: home` shows one kind. The [Weather card](weather.md#quips) can show the ones about the weather, so `quips: home` goes well with it here: the summary stays, with a remark about your home under it, also when nothing stands out. With a `message` of your own, that comes first and the quips go under it.

The quips are texts like all others, so you can change them or write them in [your own language](../reference/languages.md). Their keys start with `quips.`.

### A picture for each part of the day

`image` takes one picture, or one for each part of the day:

```yaml
type: custom:halcyon-welcome-card
image:
  morning: /local/morning.jpg
  day: /local/day.jpg
  evening: /local/evening.jpg
  night: /local/night.jpg
```

### The card as a player

With `player: true` the card turns into the player while one of the players in `media` plays. On a phone it's a compact player with a small poster, one line per fact, a thin bar and one row of controls. The remote folds behind a button. For a short list on a phone instead, add `phone_media: true`.

### A short list of what's playing on a phone

A phone has no room for the panel on the right. With `phone_media: true` it shows a row for each player that plays, and a tap opens that player. The large player stays on tablets and computers:

<img src="../screenshots/welcome-phone-media.webp" width="360" alt="The Welcome card on a phone: the greeting, and under it a film on the living room TV and a playlist on the kitchen speaker">

```yaml
type: custom:halcyon-welcome-card
media: [media_player.living_room_tv, media_player.kitchen]
player: true                  # the large player, on a tablet or a computer
phone_media: true             # on a phone, a short list instead
```

### A different picture for one player

A player that sends only an app's logo, such as an Apple TV with YouTube, can take its picture from another entity, a link or a template. Give it `artwork` in the list:

```yaml
type: custom:halcyon-welcome-card
media:
  - entity: media_player.apple_tv
    artwork: sensor.now_playing_picture
  - media_player.kitchen
```

What it takes, and when the player's own picture comes back, is on the [Media card's page](media.md#a-different-picture-for-what-plays).

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The name in the greeting. Empty: your first name |
| `clock` | true/false | Shows the time |
| `weather` | entity (weather) | The weather in the summary |
| `message` | text or a template | Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on. Lights in a group count one by one, those you hid in Home Assistant don't. See [A word that stands out](#a-word-that-stands-out) |
| `quips` | `true`, `weather` or `home` | A remark about the weather in place of the summary, one about your home under the summary, or both with `true`. See [Quips](#quips) |
| `quips_about` | list of entities (binary_sensor, cover, sensor, climate) | What the quips keep an eye on besides lights and windows: outside doors, a washing machine or dishwasher, the power your home uses, an inside temperature |
| `entities` | list of entities | Small readings along the bottom, such as the inside temperature or the alarm |
| `media` | list of entities (media_player), or `{ entity, artwork }` | Players shown in a panel on the right. `artwork` is [a different picture for that player](#a-different-picture-for-one-player) |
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

- **Nothing shows under what's playing.** The TV's media player has to report a title. [What's playing](../devices/tv.md#whats-playing) explains which ones do, and what a `now` sensor is.
- **A title has no poster.** Turn on `lookup`, which finds posters by title.
- **The summary says nothing about the weather.** The weather service is offline, so there is no temperature to tell. The sentence is back when the service is.

## Related

- [Welcome glass card](welcome-glass.md), with a glass edge and small readings only while something is going on
- [Phones](../dashboards/phones.md#the-welcome-card-on-a-phone): the phone header and the "now" card
- [Media card](media.md)
- [Set up your TV](../devices/tv.md)
