[Docs](../README.md) › [Cards](README.md) › Favourites card

# Favourites card

The music you play most, as pictures: playlists, radio stations, albums, podcasts, a rain sounds track for the kids' room. Tap one and the card asks where to play it, with every speaker and what it's playing now. You keep one list for the whole house.

<img src="../screenshots/favorites-card-dark.webp" width="380" alt="The Favourites card with six favourites, one of them playing in the bedroom">

## Basic example

```yaml
type: custom:halcyon-favorites-card
favorites:
  - { name: Morning radio, media_content_id: https://example.com/stream.mp3, media_content_type: music }
speakers: [media_player.kitchen_speaker]
```

<img src="../screenshots/favorites-play.gif" width="560" alt="Tapping Rain sounds opens Play on; tapping Bedroom starts it there, and the ring moves to Rain sounds">

## Add the card

1. Press the pencil at the top right of a dashboard, then **Add card**, and type "Favourites".
2. Under **Favourites**, press **Add** for each one. Pick what to play (see below), and give it a name and a picture if you want.
3. Under **Speakers to pick from**, add the speakers you play music on. Leave it empty to list every player that can play media, TVs included.
4. Press **Save**.

The editor shows a live preview, and you can drag favourites into the order you want.

## Pick what to play

In a favourite, **Pick from your media** has two parts:

1. **A player**: any player whose music you want to browse.
2. **Pick media**: Home Assistant's own media browser opens, the same one as on the Media page. Find a playlist, a station or an album, and pick it.

The favourite takes its name and its cover from what you pick, so often that's all you need to do. Anything you can find in that browser works, such as radio stations from Radio Browser, the files in your own media folder, or what your music integration offers, like Music Assistant or Spotify.

The player you browse with only decides what you can find. It doesn't have to be the one that plays it.

### A link or ID instead

Not everything can be found in the browser. A YouTube playlist is one example, and so is a radio stream you have the address of. Leave **Pick from your media** empty and fill in these two fields instead:

- **Or a link or ID**: paste the link.
- **What the link is**: choose from the list, or type the type your player expects.

A link and something picked from your media don't mix: whichever you set last is the one kept.

What a player accepts depends on its integration, and its page in the Home Assistant docs says what that is. Two common cases:

| To play | On | Link or ID | What the link is |
|---|---|---|---|
| A YouTube playlist | An Android TV, through the Android TV Remote integration | The playlist's link | `url` |
| A radio stream | A Cast device, or most speakers | The stream's address | `music` |

In YAML, they look like this:

```yaml
- name: Lofi beats
  media_content_id: https://www.youtube.com/playlist?list=...
  media_content_type: url
  speakers: media_player.living_room_tv
- name: Morning radio
  media_content_id: https://radio.example/stream.mp3
  media_content_type: music
```

A link has no picture of its own, so add one under **Picture**.

## One list for the whole dashboard

Fill in the list once. A Favourites card with no favourites of its own shows the dashboard's list, so a second card on the kitchen tablet's view or in the bedroom needs only its speakers:

```yaml
type: custom:halcyon-favorites-card
speakers: [media_player.bedroom_speaker]
```

The dashboard's list is the list of the first Favourites card on the dashboard that has one. Change it there, and every card without a list follows. The card's editor says which list it shows and where to change it.

You can also keep the list in the dashboard itself, away from any card. Open the dashboard's raw configuration editor and add it at the top, next to `views`:

```yaml
halcyon:
  favorites:
    - { name: Morning radio, media_content_id: https://example.com/stream.mp3, media_content_type: music }
    - { name: Rain sounds, media_content_id: https://example.com/rain.mp3, media_content_type: music }
views:
  - title: Home
```

A list written there comes before any card's list. Each favourite takes the same options as on a card.

A card with favourites of its own always shows only those. What a card shares is the list: its speakers, its title and its size stay its own. The list is shared within one dashboard, not between dashboards, and a player's pop-up shows only [the favourites written on it](../popups/your-own.md#favourites-under-a-player).

## Where it plays

<img src="../screenshots/favorites-play-on-dark.webp" width="360" alt="Play on: the speakers to choose from, with what each one is playing">

A tap on a favourite opens **Play on**. Each speaker shows what it's playing now, or that it's free or off. A tap on a speaker starts the favourite there and closes the list.

- The speaker you picked last comes first next time, so a second tap is usually on the same spot. `last_first: false` keeps your own order.
- A favourite can have its own `speakers`, such as only the bedroom and the bathroom for bedtime stories.
- A favourite with `target` doesn't ask. It plays there straight away. That's handy for a card on a kid's tablet, or for a radio that only ever plays in the kitchen.
- While a favourite is playing, it gets a ring and a speaker icon, with the names of the speakers under it.

## Apps and TVs

A favourite can open an app on a TV, such as Netflix or YouTube. Under **Or open an app on the TV**, pick one from the list, or type the name the TV gives it in its app list. A favourite can be only an app, with nothing else to play.

Each TV integration opens apps its own way, and the card picks the right one for each player:

1. It looks for the app in the TV's own app list, the one you choose inputs and apps from. This works on most TVs.
2. If the app isn't there, it uses the app's ID for that kind of TV. The card knows the IDs of YouTube, Netflix, Spotify, Prime Video, Disney+, Plex, Twitch and Kodi. For any other app, type its ID yourself, such as an Android package name.

A YouTube link starts that video or playlist where the TV allows it, and opens YouTube where it doesn't:

| TV integration | Opens an app | Starts a YouTube video or playlist |
| --- | --- | --- |
| Google Cast | No | Yes |
| Android TV Remote | Yes | Yes, in the app the TV opens YouTube links with |
| Android Debug Bridge (Android TV, Fire TV) | Yes | Yes |
| Apple TV | Yes | Yes |
| Roku | Yes | A video, not a playlist |
| Samsung (Tizen) | Yes | Opens YouTube |
| LG (webOS) | Yes | Opens YouTube |
| Sony, Philips and others with an app list | Yes, from the list | Opens YouTube |

A TV often shows up as several players in Home Assistant, one for each integration. Pick the one from the table that does what the favourite needs. For a TV with both, the Android TV Remote player usually works best.

### What the editor tells you

The editor shows a note above the settings when a favourite needs something set up, or won't work on a player you picked. For example:

- **A player works over ADB.** The Android Debug Bridge integration needs debugging switched on in the TV's developer options. The first time, the TV asks you to allow Home Assistant: tick **Always allow**. Not sure you need it? See [Do I need ADB?](../devices/tv.md#do-i-need-adb) Never done this? [Setting up ADB](../devices/android-tv-adb.md) walks you through it, from the TV's menus to the prompt.
- **A player can't play or open apps.** Some players only show what's playing. Pick another player for that TV.
- **A player can't do what a favourite asks.** Google Cast can't open Netflix, for example.

If YouTube on your TV is an app that replaces YouTube, such as SmartTube or TizenTube, a YouTube link may open in the wrong app or not at all. Such an app needs a player of its own in Home Assistant, one that can play YouTube links.

## Several speakers at once

<img src="../screenshots/favorites-several-dark.webp" width="360" alt="Pick several: two speakers ticked, ready to play">

At the bottom of **Play on**:

- **Pick several** turns the list into tick boxes. Tick the speakers you want and press **Play on 2** (or however many you picked).
- **Everywhere** plays it on every speaker in the list.

By default each speaker plays the favourite on its own, so they may be a second or two apart. Turn on **Group speakers so they play in step** (`group: true`) to join the speakers that can be grouped, such as Sonos, Music Assistant and some cast speakers, to the first one you picked. They then play as one. Grouping stays after the music stops, the same as when you group them in the speaker's own app, until you or something else ungroups them.

## Pictures

Each favourite can have its own picture under **Picture**: upload one from your phone or computer, or pick one from your media. In YAML, `image` takes a link or a `/local/...` path.

Without a picture of your own, the card uses the cover that came with what you picked. Without either, it shows the logo of the platform the link or ID belongs to, in that platform's colour: YouTube, Spotify, Netflix, Twitch, Plex, SoundCloud, Apple Music, or a radio for a stream. An Android TV app works too, by its package name, such as `com.netflix.ninja`. For anything else it shows a music note. Pick your own with `icon`.

- A small picture, such as a radio station's logo, sits in the middle of its tile instead of being stretched.
- When a picture can't load, the icon shows instead. That happens, for example, with an `http://` logo on a Home Assistant you open over `https://`. Upload your own picture for that favourite.

`size` makes the pictures `small`, `medium` (the default) or `large`. The card fits as many in a row as there's room for.

## Ideas

- **The same stations in every room.** One card with the list, and a card without one on each room's view, with that room's `speakers` or `target`. See [One list for the whole dashboard](#one-list-for-the-whole-dashboard).
- **A Media page that starts music in any room.** One Favourites card next to a Media card for each speaker.
- **The kids' tablet.** A card with `target: media_player.kids_room` and `size: large`, so each picture starts their music with one tap and never asks.
- **Bedtime.** A favourite with its own `speakers`, only the bedrooms.
- **Party.** A "Party mix" favourite, then **Everywhere**, with `group: true` so the whole house plays in step.
- **Radio in the kitchen.** A small card on the kitchen tablet with your stations and `target: media_player.kitchen`.

## All options

### On the card

| Option | Takes | What it does |
| --- | --- | --- |
| `title` | text | The heading. Empty: Favourites. `title: ""` hides it |
| `favorites` | list | The list. Each favourite takes the options below. Empty: [the dashboard's list](#one-list-for-the-whole-dashboard) |
| `speakers` | list of entities (media_player) | The speakers to choose from. Empty: every player that can play media |
| `size` | `small`, `medium` or `large` | The size of the pictures. Empty: medium |
| `group` | true/false | `true` groups the speakers that can be grouped when you play on several |
| `last_first` | true/false | `false` keeps your order instead of putting the last speaker first |
| `enqueue` | `play`, `next`, `add` or `replace` | Passed on to the player |

It also takes the [options every card shares](shared-options.md).

### On each favourite

| Option | What it does |
| --- | --- |
| `name` | Its name. Empty: the name of what you picked |
| `media` | What the editor saves when you pick from the media browser |
| `media_content_id`, `media_content_type` | What to play as a link or ID, in the editor under **Or a link or ID** |
| `app` | An app to open on a TV: a name such as `Netflix`, or the app's ID |
| `image` | Its picture: an upload, a link or a `/local/...` path |
| `icon` | The icon when there's no picture |
| `target` | Plays here straight away, without asking. One speaker or a list |
| `speakers` | Its own speakers to choose from |
| `group`, `enqueue` | As above, for this favourite only |

## When something doesn't work

- **Home Assistant shows an error.** The speaker can't play that kind of media. A favourite picked through one integration usually plays on the speakers of that integration. A Spotify playlist plays on Spotify Connect speakers, and a Music Assistant favourite on Music Assistant speakers. Pick a speaker from the same integration, or set `speakers` on that favourite to the ones that can play it.
- **Nothing happens, and there's no error.** If the speaker is off, turn it on and try again.
- **A TV doesn't open the app.** Open the card's editor: a note says why, such as a player that works over ADB with debugging off (see [Setting up ADB](../devices/android-tv-adb.md#when-something-doesnt-work)). Or pick the TV's other player, as in [Apps and TVs](#apps-and-tvs).
- **A card shows favourites you didn't add to it.** It has none of its own, so it shows [the dashboard's list](#one-list-for-the-whole-dashboard). Add a favourite to give it its own list.
- **There's no picture.** Not every integration sends a cover with what you pick. Add a picture of your own.

If it still doesn't work, [Report a problem](../help/report-a-problem.md) says what to collect for an issue.

## Related

- [Media card](media.md): a player for each speaker
- [Set up your TV](../devices/tv.md) and [Set up ADB on an Android TV](../devices/android-tv-adb.md)
