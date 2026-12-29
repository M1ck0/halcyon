[Docs](../README.md) › [Cards](README.md) › Media card

# Media card

A player's artwork, title, progress, controls and volume. With `detail: true` it's a whole media page.

<img src="../screenshots/card-media.webp" width="480" alt="The Media card with artwork, title, progress and controls">

## Basic example

```yaml
type: custom:halcyon-media-card
entity: media_player.living_room_tv     # a media player
```

## Group speakers

With `group: true` the card lists the speakers that can play in step with this one, such as your other Sonos speakers. The ones in its group have a check. Tap a speaker to add it, tap it again to take it out.

<img src="../screenshots/media-group.webp" width="480" alt="The Media card for the kitchen speaker, with a list under it: the living room plays in its group, the bathroom and the bedroom can join">

```yaml
type: custom:halcyon-media-card
entity: media_player.kitchen
group: true
speakers: [media_player.living_room, media_player.bathroom]   # optional: only these
```

- Without `speakers` it lists every speaker of the same integration that can be grouped. Speakers of different integrations usually can't play together, so the card lists one only if you name it.
- When no other speaker can join, the list isn't there.
- The list is also in the player's [pop-up](../popups/tv.md#group-speakers), without any setting.

## A different picture for what plays

Some players send a title but no real picture. An Apple TV, for example, passes only the YouTube app's icon to Home Assistant, not the video's picture. With `artwork` the card shows a picture from somewhere else in its place:

<img src="../screenshots/media-artwork.webp" width="640" alt="The same Media card twice: with the app's logo the player sends, and with artwork set, showing the picture of what plays">

```yaml
type: custom:halcyon-media-card
entity: media_player.apple_tv
artwork: sensor.now_playing_picture
```

`artwork` takes one of these:

| Give it | The card shows |
| --- | --- |
| An `image` entity, or any other entity with a picture | That picture |
| A sensor or a text helper with a link as its state | The picture at that link |
| A link, such as `/local/tv.jpg` or `https://...` | That picture, always |
| A [template](https://www.home-assistant.io/docs/configuration/templating/) | The link or the entity it gives |

A template can keep it to one app, so the other apps still show their own pictures:

```yaml
type: custom:halcyon-media-card
entity: media_player.apple_tv
artwork: >-
  {% if is_state_attr('media_player.apple_tv', 'app_name', 'YouTube') %}
    {{ states('input_text.youtube_picture') }}
  {% endif %}
```

- **Halcyon doesn't look for the picture.** Something in your Home Assistant has to supply it, such as an automation that finds a video by its title and writes the link to its picture in a text helper. There's [one for YouTube](#example-the-picture-of-a-youtube-video) below. A text helper holds 255 characters at most, and 100 until you raise its maximum length.
- **The player's own picture comes back** while `artwork` has none, when the picture can't load, and while the player is off or idle.
- The pop-up that opens from the card shows the same picture.
- It also works on the [Remote card](remote.md), the [Welcome card](welcome.md#a-different-picture-for-one-player) and the [Adaptive card](../popups/tv.md#all-options). The whole media page (`detail: true`) has the pictures of its own list and doesn't use it.

### Example: the picture of a YouTube video

The Apple TV gives Home Assistant the video's title but not its picture, so a helper has to supply it. This automation searches YouTube for the title and keeps the link to the picture in a text helper. It isn't part of Halcyon, and you can change it as you like.

1. **Get a key.** In the [Google Cloud console](https://console.cloud.google.com/), make a project, turn on **YouTube Data API v3** and create an API key. Put it in `secrets.yaml` as `youtube_api_key: your-key`.
2. **Make the helper.** Under **Settings > Devices & services > Helpers**, create a **Text** helper named "YouTube picture" and set its maximum length to 255. It becomes `input_text.youtube_picture`.
3. **Add the search** to `configuration.yaml` and restart Home Assistant:

```yaml
rest_command:
  youtube_search:
    url: "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q={{ query | urlencode }}"
    headers:
      X-Goog-Api-Key: !secret youtube_api_key
```

4. **Add the automation.** Make a new one, choose **Edit in YAML** and paste this, with your own player in place of `media_player.apple_tv`:

```yaml
alias: Picture of the YouTube video
mode: restart
triggers:
  - trigger: state
    entity_id: media_player.apple_tv
    attribute: media_title
  - trigger: state
    entity_id: media_player.apple_tv
    attribute: app_name
conditions:
  - condition: template
    value_template: >-
      {{ is_state_attr('media_player.apple_tv', 'app_name', 'YouTube')
         and (state_attr('media_player.apple_tv', 'media_title') or '') != '' }}
actions:
  - action: input_text.set_value
    target:
      entity_id: input_text.youtube_picture
    data:
      value: ""
  - action: rest_command.youtube_search
    data:
      query: >-
        {{ state_attr('media_player.apple_tv', 'media_title') }}
        {{ state_attr('media_player.apple_tv', 'media_artist') or '' }}
    response_variable: found
  - condition: template
    value_template: "{{ found.status == 200 and found.content['items'] | count > 0 }}"
  - action: input_text.set_value
    target:
      entity_id: input_text.youtube_picture
    data:
      value: "{{ found.content['items'][0].snippet.thumbnails.medium.url }}"
```

5. **Show it on the card** with the template [above](#a-different-picture-for-what-plays), which uses it only while YouTube is open.

Good to know:

- It takes the first video YouTube finds, so a common title can bring up another video's picture.
- Google allows [100 searches a day](https://developers.google.com/youtube/v3/determine_quota_cost) by default. After that, and whenever nothing is found, the helper stays empty and the card shows the app's icon again.
- Home Assistant sends the title and the channel of what you watch to Google. Your browser then gets the picture from YouTube.

## A whole media page

With `detail: true` and a sensor in `recent`, the card shows what you watched last, with filters by kind, Continue watching and Watched. Put it in a view of its own.

```yaml
type: custom:halcyon-media-card
entity: media_player.living_room_tv
detail: true
recent: sensor.recently_watched
play:
  action: script.play_title
  data: { title: "{title}", season: "{season}", episode: "{episode}" }
  busy: Starting on TV
  busy_seconds: 20
actions:
  - name: Remove
    icon: mdi:delete-outline
    action: script.remove_title
    data: { id: "{id}" }
    confirm: Tap again to remove
    toast: Removed {title}
```

**The sensor** is one of your own. Its `recent` (or `items`) attribute is a list, and each title can have `title`, `sub` (such as `S1:E7`), `kind` (`series` or `movie`), `at`, `pos` and `len` in seconds, `done`, `poster` and `backdrop`.

**Each action can say what happened:**

- `toast` shows a short line at the bottom of the page for three seconds.
- `confirm` asks first, in your own words.
- `when_watched` gives an action another name, icon, data or toast for a title already watched.
- On `play`, `busy` is the words on the button while the TV starts, for `busy_seconds`, and `toast_off` the line for when the TV was off.
- `data` can use `{title}`, `{id}`, `{kind}`, `{season}` and `{episode}`.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` | entity (media_player) | The player. Not needed on a whole page with `recent` |
| `name` | text | Your own name for the card. Empty: the device's |
| `artwork` | an entity, a link or a template | A picture to show in place of the player's own. See [A different picture for what plays](#a-different-picture-for-what-plays) |
| `group` | true/false | Lists the speakers that can play in step with this one. See [Group speakers](#group-speakers) |
| `speakers` | list of entities (media_player) | Only these speakers in that list. Also turns it on |
| `detail` | true/false | A whole media page: what you watched last, filters by kind, and Continue watching and Watched |
| `recent` | entity (sensor) | A sensor that lists what you watched lately. See [A whole media page](#a-whole-media-page) |
| `attribute` | text | The sensor's attribute that holds the list. Empty: `recent`, or `items` |
| `play` | `{ action, data, busy, busy_seconds, toast_off }` | What Play runs for the picked title |
| `actions` | list of `{ name, icon, action, data, confirm, toast, when_watched }` | More buttons beside Play |
| `kinds` | `{ series, movie }` | Your own words for the kinds |
| `now` | entity (sensor) | A sensor with the title a TV app is playing. See [What's playing](../devices/tv.md#whats-playing) |
| `now_app` | an app's ID | What's playing shows only while this app runs |
| `lookup` | true/false | Finds a film's or a series' poster and details by its title. Off unless you turn it on. While it is on, your browser sends the title to TVmaze for a series and to Wikipedia and Wikidata for a film, and gets the pictures from MetaHub |
| `subtitle` | text | The line at the title |
| `status_on`, `status_off` | text | Your own words for on and off |
| `play_where` | text | Shown under the play buttons, such as "on TV" |
| `icon` | icon (`mdi:...`) | Icon |
| `locale` | a language, such as `en-GB` | For days and times. Empty: your profile's language |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card says "Pick a media player".** It needs an `entity`, or a `recent` list.
- **There's no title or picture.** The player doesn't report one. See [What's playing](../devices/tv.md#whats-playing).
- **It shows an app's logo, not the video's picture.** That logo is all the player sends, as an Apple TV does for YouTube. [`artwork`](#a-different-picture-for-what-plays) can show another one, and [this automation](#example-the-picture-of-a-youtube-video) finds it for YouTube.
- **`artwork` changes nothing.** Look at its entity under Developer tools > States. Its state has to be a link that starts with `https://`, `http://` or `/`, or it needs an `entity_picture`. If you open Home Assistant over `https`, a picture from an `http` address may be blocked by the browser.

## Related

- [Favourites card](favorites.md): start music from a picture
- [Remote card](remote.md)
- [Set up your TV](../devices/tv.md)
