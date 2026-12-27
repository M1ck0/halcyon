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

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `name` | text | The name in the greeting. Empty: your first name |
| `clock` | true/false | Shows the time |
| `weather` | entity (weather) | The weather in the summary |
| `message` | text or a template | Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on. Lights in a group count one by one, those you hid in Home Assistant don't |
| `entities` | list of entities | Small readings along the bottom, such as the inside temperature or the alarm |
| `media` | list of entities (media_player) | Players shown in a panel on the right |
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
