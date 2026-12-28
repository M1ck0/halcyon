[Docs](../README.md) › [Cards](README.md) › Remote card

# Remote card

A TV remote: arrows, back, home, volume and your apps. It works with Android TV, Google TV, Apple TV, Roku, Samsung, Sony BRAVIA and LG webOS, and with any other remote once you name its keys.

<img src="../screenshots/card-remote.webp" width="300" alt="The Remote card with a round arrow pad, back, home, mute and volume">

## Basic example

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room_tv           # a remote, or an LG webOS media player
media: media_player.living_room_tv
```

Pick the TV's `remote` entity, and its `media_player` if you want what's playing and the volume. [Set up your TV](../devices/tv.md) says which integration to add for what.

## Any other remote

Map the keys to your own commands, or to a script:

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room
commands:
  up: KEY_UP
  ok: KEY_ENTER
  home: { service: script.tv_home }
```

The keys are `up`, `down`, `left`, `right`, `ok`, `back`, `home`, `vol_up`, `vol_down`, `mute` and `play_pause`.

## How it fits its space

By default the card takes half a section's width. On a phone, give it the full width in the editor's **Layout** tab for bigger buttons.

- **Narrower than 300px**, such as half a phone's width, the volume moves to a line of its own under back, home and mute. Under 200px everything sits a little closer together.
- **Shorter than 380px**, what's playing and the app buttons are left out.
- The arrow pad stays round at any size, up to 240px.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (remote, media_player) | The TV's remote, or the media player of an LG webOS TV |
| `media` | list of entities (media_player) | The TV's player, for what's playing and the volume |
| `name` | text | Your own name for the card. Empty: the device's |
| `apps` | text | App buttons: names from the remote's activity list |
| `commands` | a command by key | The command each key sends. Empty: the TV's own. See [Any other remote](#any-other-remote) |
| `artwork` | an entity, a link or a template | A picture to show for what plays, in place of the player's own. See [A different picture for what plays](media.md#a-different-picture-for-what-plays) |
| `device` | text | Sent with each key, for remotes with several devices (Harmony, Broadlink) |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The arrows do nothing.** Open the card's editor: [What this card needs](../dashboards/visual-editor.md#what-this-card-needs) checks your remote. [Set up your TV](../devices/tv.md#when-something-doesnt-work) has the rest.
- **The app buttons do nothing.** They need a remote with a list of activities, such as Android TV Remote. A remote from Android Debug Bridge can't open apps from this card.
- **Your TV isn't supported yet.** Name its keys with `commands`, then [tell us which names worked](../help/report-a-problem.md#a-device-that-isnt-supported-yet).

## Related

- [The TV pop-up](../popups/tv.md): the same remote with a touchpad and a keyboard
- [Set up your TV](../devices/tv.md)
- [Media card](media.md)
