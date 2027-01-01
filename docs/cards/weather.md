[Docs](../README.md) › [Cards](README.md) › Weather card

# Weather card

Today on a looping video of the weather outside (sun, clouds, rain, snow, fog, wind, a clear night), and the next five days, the next hours, both, or one compact line.

<img src="../screenshots/card-weather.webp" width="420" alt="The Weather card with today's weather on a moving sky and the next five days">

## Basic example

```yaml
type: custom:halcyon-weather-card
entity: weather.home                    # a weather entity
forecast: false                         # one compact line instead of five days
```

## Hours, days or both

The card shows the next five days. `forecast: hours` shows the next hours in their place, and `forecast: both` shows the hours above the days:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
forecast: both
```

<img src="../screenshots/card-weather-hours.webp" width="820" alt="The Weather card three times: with the next five days, with the next hours and the chance of rain, and with both">

The hour you are in is **Now**, and the card shows as many as fit beside each other, up to twelve. A chance of rain of 30% or more is under its hour. A service that gives no chance shows how much rain it expects. With both, give the card six rows; a new one has them.

A tap opens the pop-up with every hour of the day, as before.

## The moving sky

The card plays a short silent loop that matches the sky: sun, a few clouds, overcast, rain, snow, fog, wind and a clear night, with night versions after dark. Storms add a lightning flash. While a video loads, or when a phone's battery saver stops videos, you see a still from the same clip. With "reduce motion" turned on in your system settings you only see the still.

`video: false` brings back the drawn sky, and `image` shows your own picture instead.

## Your own videos

`videos` swaps any clip for your own:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
videos:
  rain: /local/my-rain.mp4   # sun, pcloud, cloud, cloudnight, night, rain, snow, fog, wind
```

## Coloured icons

`color_icons: true` draws a yellow sun, blue drops and white clouds in place of the plain icons, for today, the next days and the pop-up that a tap opens:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
color_icons: true
```

<img src="../screenshots/card-weather-icons.webp" width="720" alt="The Weather card with coloured icons for today and the next five days, next to the same card with the plain ones">

The pop-up has a light background in a light theme. The clouds, the moon and the wind are darker there, so they stand out.

## Quips

With `quips: true` a remark about the weather, such as "The sky is wearing its **grey** jumper again.", takes the place of the word for the weather, such as "Cloudy". The icon still tells which it is:

```yaml
type: custom:halcyon-weather-card
entity: weather.home
quips: true
```

It goes by the sky, the temperature and day or night, and changes every three hours. While your weather service warns of something exceptional, or is offline, the usual word is back.

The [Welcome card](welcome.md#quips) has them too, and more of them about your home. With the ones about the weather here, `quips: home` there keeps the two apart. You can change them or write them in [your own language](../reference/languages.md): their keys start with `quips.`.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (weather) | The weather to show |
| `name` | text | Your own name for the place |
| `forecast` | `days`, `hours`, `both` or `false` | What is under the weather now: the next five days (empty, or `true`), the next hours, or both. `false` shows one compact line. See [Hours, days or both](#hours-days-or-both) |
| `video` | true/false | `false` shows a drawn sky in place of the video |
| `color_icons` | true/false | `true` draws the weather icons in colour, in the pop-up too. See [Coloured icons](#coloured-icons) |
| `quips` | true/false | `true` shows a remark about the weather in place of the word for it, such as "Sunny". See [Quips](#quips) |
| `image` | text | A link to a picture, shown instead of the moving sky |
| `videos` | a video by kind of sky | Your own clips, in place of Halcyon's. See [Your own videos](#your-own-videos) |
| `detail` | true/false | Everything this card can show, as in its pop-up |
| `close` | true/false | Used by the pop-up: adds a Close button |
| `locale` | a language, such as `en-GB` | For days and times. Empty: your profile's language |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a weather entity".** `entity` is missing. Pick one in the card's editor.
- **The sky doesn't move.** Check "reduce motion" in your system settings and your phone's battery saver. Both stop the video.
- **The card says "Offline" and a dash.** Home Assistant has no answer from the weather service right now. The card shows the weather again when the service is back. The [Welcome card](welcome.md) leaves the weather out of its summary until then.
- **The card shows days, and I asked for hours.** Your weather service has no forecast by the hour, or sends an empty one, so the days take their place.
- **A day has no low.** Some weather services forecast only the high of a day. The card then shows the high alone.

## Related

- [Weather backdrop card](weather-backdrop.md), with the film behind the whole page
- [Welcome card](welcome.md), which can show the weather in its greeting
- [The weather in a pop-up](../popups/your-own.md#cameras-switches-and-the-weather)
- [Weather on a Canvas card](canvas.md#weather): the weather now, or a strip of hours or days, as one piece of a card you arrange yourself
