[Docs](../README.md) › [Cards](README.md) › Weather backdrop card

# Weather backdrop card

The [Weather card](weather.md) without a box: only its words and icons, with the film of the weather outside behind the top of the whole dashboard.

<img src="../screenshots/card-weather-backdrop.webp" width="820" alt="The same dashboard in light and in dark with the Weather backdrop card: rain on film runs behind the top of the page and fades out downwards, and the other cards lie over it">

## Basic example

```yaml
type: custom:halcyon-weather-backdrop-card
entity: weather.home                    # a weather entity
```

## The film behind the page

The film is as wide as the page, keeps its shape and fades out downwards. Your other cards lie over it, and it scrolls away with the page. Put the card near the top, where the film is strongest.

- **One film for each page.** With two of these cards on a page, the first has the film behind the page. The second keeps its own.
- **In a pop-up or a preview** the film stays in the card, as on the Weather card.
- **The words follow the theme.** They are dark on a light page and light on a dark one. On a clear night in a light theme the film stays dark near the top, with white words.
- **With "reduce motion" turned on** you see a still in place of the film.

`image` puts your own picture behind the page. With `video: false` the card has a drawn sky, which stays in the card.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (weather) | The weather to show |
| `name` | text | Your own name for the place |
| `forecast` | `days`, `hours`, `both` or `false` | The next five days (empty, or `true`), the next hours, or both. `false` shows one compact line. See [Hours, days or both](weather.md#hours-days-or-both) |
| `video` | true/false | `false` shows a drawn sky in the card, with nothing behind the page |
| `color_icons` | true/false | `true` draws the weather icons in colour, darker ones on a light page. See [Coloured icons](weather.md#coloured-icons) |
| `quips` | true/false | `true` shows a remark about the weather in place of the word for it, such as "Sunny". See [Quips](weather.md#quips) |
| `image` | text | A link to a picture, shown behind the page in place of the film |
| `videos` | a video by kind of sky | Your own clips, in place of Halcyon's. See [Your own videos](weather.md#your-own-videos) |
| `detail` | true/false | Everything the card can show, as in its pop-up |
| `close` | true/false | Used by the pop-up: adds a Close button |
| `locale` | a language, such as `en-GB` | For days and times. Empty: your profile's language |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The film is in the card, not behind the page.** Another Weather backdrop card on the page has it already, or `video` is `false`.
- **You don't see the film at all.** Scroll to the top of the page: the film ends where it has faded out, about half the page's width down.
- **The film doesn't move.** Check "reduce motion" in your system settings and your phone's battery saver. Both stop the video.

## Related

- [Weather card](weather.md), with the film inside the card
- [Moving weather](canvas.md#moving-weather) on a card you arrange yourself
