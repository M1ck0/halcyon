[Docs](../README.md) › [Pop-ups](README.md) › The TV pop-up

# The TV pop-up

Tap a TV and you get what's playing, your apps, a remote with a touchpad and a keyboard, and the volume. The [Adaptive card](../adaptive-card/README.md) for a TV shows the same.

<img src="../screenshots/popup-touchpad.webp" width="280" alt="Swiping on the touchpad in the TV pop-up on a phone moves the selection through YouTube on the TV">

## Basic example

```yaml
popups:
  media_player.living_room_tv:
    name: Living room TV
    apps:                        # app tiles: an id, or {id, name, icon, logo, color}
      - {id: com.google.android.youtube.tv, name: YouTube, icon: mdi:youtube}
    now: sensor.tv_now_playing   # what an app plays, for the hero at the top
    keyboard: remote.living_room_tv_remote  # optional: the Android TV Remote that types into the TV
```

## The touchpad

A switch above the remote turns the arrows into a touchpad. Each phone or browser remembers its own choice.

- **Swipe** to move and **tap** for OK. Hold your finger still near an edge after a swipe to keep moving that way.
- A swipe keeps to the direction it started in, and the keys go to the TV one at a time, in order.
- **On a computer,** click the pad and use the arrow keys, Enter for OK and Backspace for back.

`touchpad: false` leaves the switch out.

## The keyboard

The keyboard button types into the search box on the TV: pick the box with the remote, type, then **Send**, and **Enter** searches.

It needs Android TV Remote. `keyboard: remote.x` names the remote that types, and `keyboard: false` leaves the button out. On an Android or Google TV that isn't added with Android TV Remote (a Sony BRAVIA through its own integration, say), the button says what typing needs, and gives an admin a button to add the integration. Pairing shows a code on the TV.

## What your TV needs

Each part works with whatever Home Assistant knows about your TV:

| For | Your TV needs |
| --- | --- |
| Arrows, touchpad, OK, back and home | A remote entity: Android TV Remote, Sony BRAVIA, Apple TV, Roku or Samsung, or an LG webOS TV. Any other remote works with `commands`. |
| Volume, mute and play/pause | The TV's media player, or the same remote. |
| App tiles | Your own `apps`, or the remote's activity list (Android TV Remote and Roku list the apps themselves). |
| Typing (the keyboard) | An Android or Google TV added with the [Android TV Remote](https://www.home-assistant.io/integrations/androidtv_remote/) integration, with *Enable IME* turned on in its options. Halcyon finds it when it is the TV's own remote or the only one in the TV's area. |
| What's playing, with artwork | A media player that reports it, such as the TV's Google Cast entity (`media`), or your own `now` sensor. |

[Set up your TV](../devices/tv.md) says which integration does what, and when you need ADB.

## Group speakers

A speaker that can play in step with others, such as a Sonos, lists them at the end of its pop-up, under **Play together**. The ones in its group have a check. Tap a speaker to add it, tap it again to take it out. A TV or a speaker that can't be grouped doesn't have the list.

<img src="../screenshots/popup-speakers-dark.webp" width="320" alt="The kitchen speaker's pop-up with what plays and, under Play together, the living room checked and two speakers to add">

To offer only some speakers, or none:

```yaml
popups:
  media_player.kitchen:
    speakers: [media_player.living_room, media_player.bathroom]   # or false for no list
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `apps` | list of IDs, or `{ id, name, icon, logo, color }` | The app tiles. `id` is the remote's activity or the player's source; `color` is one colour, or `[light, dark]` |
| `apps_style` | `chips` | Keeps the apps as a row of small buttons |
| `app_icons` | icon by app name | The icon shown for an app |
| `remote` | entity (remote) | Empty: the one on the same device |
| `media` | entity (media_player) | The player that reports what's playing, such as Google Cast's |
| `commands` | a command by key | The command each key sends, as on the [Remote card](../cards/remote.md#any-other-remote) |
| `touchpad` | true/false | `false` leaves the touchpad out |
| `keyboard` | entity (remote) or `false` | The remote that types, or no keyboard |
| `speakers` | list of entities (media_player), or `false` | The speakers to offer under **Play together**. Empty: every speaker of the same integration that can be grouped |
| `now` | entity (sensor) | A sensor with the title an app is playing. See [What's playing](../devices/tv.md#whats-playing) |
| `now_seek` | entity (script) | A script that moves to a point in that app |
| `now_apps` | list of `{ id, name, icon, logo, color }` | A name and a logo for each app in `now` |
| `lookup` | true/false | Posters and episode details, found by title |
| `artwork` | an entity, a link or a template | A picture to show for what plays, in place of the player's own. See [A different picture for what plays](../cards/media.md#a-different-picture-for-what-plays) |

Its colours follow `--halcyon-tv-1`, `--halcyon-tv-2`, `--halcyon-ok-1`, `--halcyon-ok-2`, `--halcyon-ok-ink` and `--halcyon-volume`, which you can set in `css` or in a [theme](../themes/your-own-theme.md).

## When something doesn't work

[Set up your TV](../devices/tv.md#when-something-doesnt-work) has the common problems with arrows, titles and typing.

## Related

- [Remote card](../cards/remote.md): the remote on your dashboard
- [Set up your TV](../devices/tv.md)
