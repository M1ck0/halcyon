[Docs](../README.md) › [Devices](README.md) › Set up your TV

# Set up your TV

A TV often shows up several times in Home Assistant, once for each integration, and each one can do different things. This page says which to add for what.

## Android TV and Google TV

Add two integrations under **Settings > Devices & services > Add integration**:

1. **Android TV Remote**, for the arrows, the apps and typing. The TV shows a code to pair. You don't need developer options.
2. **Google Cast**, for the title and picture of what's playing. Home Assistant usually finds it by itself.

Then pick the first one's `remote` and the second one's `media_player`:

```yaml
type: custom:halcyon-remote-card
entity: remote.living_room_tv            # from Android TV Remote
media: media_player.living_room_tv_cast  # from Google Cast
```

The [Adaptive card](../adaptive-card/README.md) takes the same two, as `remote` and `entity`.

## Apple TV, Roku and LG

The TV's own integration does both jobs. Add it, then pick its entities in the card.

## What each integration does

| Integration | Arrows, OK, back, home | What's playing | Typing | Needs ADB |
| --- | --- | --- | --- | --- |
| Android TV Remote | Yes | Only which app is open | Yes, with *Enable IME* | No |
| Google Cast | No | Title and picture, from apps that cast or report it | No | No |
| Android Debug Bridge | Yes | Only which app is open | No | **Yes** |
| Sony Bravia TV | Yes | Title, when the TV reports it | Add Android TV Remote | No |
| Philips TV | With your own `commands` | Title, when the TV reports it | Add Android TV Remote | No |
| Samsung Smart TV | Yes | No title | No | No |
| Apple TV | Yes | Title and picture. For YouTube, only the app's logo | No | No |
| Roku | Yes | Title, when the app reports it | No | No |
| LG webOS TV | Yes, through its media player | Title, when the TV reports it | No | No |

- **App buttons on the Remote card** need a remote with a list of activities. Android TV Remote has one: add your apps in its options. On an LG TV they switch to one of its inputs or apps. A remote from Android Debug Bridge can't open apps from this card.
- **Any other remote**, such as Harmony or Broadlink, works once you name its keys under [`commands`](../cards/remote.md#any-other-remote).
- **Opening apps and links from a favourite** has a table of its own: [Apps and TVs](../cards/favorites.md#apps-and-tvs).

## Do I need ADB?

Usually not. ADB (Android Debug Bridge) is a setting in the TV's developer options that lets Home Assistant send it commands. Only the **Android Debug Bridge** integration uses it. With Android TV Remote, Google Cast, Sony Bravia or Philips, debugging can stay off.

You need it when:

- the remote or player you picked comes from Android Debug Bridge, or
- a sensor or script of your own reads the TV over ADB, such as a [`now` sensor](#whats-playing).

[Setting up ADB](android-tv-adb.md) has the steps. While debugging is off, the TV's ADB **player** shows as unavailable. Its **remote** doesn't: it always reads "unknown", on or off, so look at the player.

## What's playing

The cards show a title when the TV's media player reports one. Many TV apps tell Google Cast nothing while you use them with the TV's own remote, and then there's no title to show.

If you have a sensor that does know it, name it as `now` on the Adaptive, Welcome or Media card. Its state is the title, and it has these attributes:

| Attribute | What it holds |
| --- | --- |
| `status` | `playing`, `paused` or `ready` |
| `app_id` | The app's id on the TV, such as `com.netflix.ninja` |
| `subtitle` | For an episode: `S1:E2 - Name` |
| `position` | How far in, in seconds |
| `anchor` | While playing: the time at which position 0 was, in epoch seconds. The card counts on from there. |

Halcyon doesn't make this sensor. People often build one with Android Debug Bridge, and then it only gets new titles while debugging is on.

### An app's logo in place of a picture

Some apps give Home Assistant a title but only their logo as the picture, as YouTube does on an Apple TV. The cards show what the player sends, and Halcyon doesn't look for another picture. If something in your Home Assistant knows the right picture, name it as `artwork`: see [A different picture for what plays](../cards/media.md#a-different-picture-for-what-plays). For YouTube, [an example automation](../cards/media.md#example-the-picture-of-a-youtube-video) finds the video's picture by its title.

## Touchpad and keyboard

In the TV's pop-up, a switch above the remote turns the arrows into a touchpad, and the keyboard button types into the search box on the TV. [The TV pop-up](../popups/tv.md) says how they work and how to leave them out.

Typing needs Android TV Remote with **Enable IME** on: **Settings > Devices & services > Android TV Remote**, then the gear next to your TV.

## What the editor tells you

The editor checks all this for you. Above the form, **What this card needs** lists what your TV has and what's missing:

<img src="../screenshots/editor-needs.webp" width="460" alt="The What this card needs box: ticks for the arrows and ADB debugging, warning signs for what's playing and the app buttons">

| Line | What it checks |
| --- | --- |
| Arrows, OK, Back and Home | Halcyon knows the remote's keys, or you named them. For an ADB remote, also that the TV answers. |
| ADB debugging on the TV | For an ADB remote or player: that the TV answers. On an Android TV added another way: that you don't need it. |
| What's playing | The player can report a title, or your `now` sensor is there. |
| App buttons (Remote card) | The remote isn't an ADB one, which can't open apps. |
| Typing on the TV (Adaptive card) | Android TV Remote is there. Whether *Enable IME* is on can't be seen, so it reminds you. |

[What this card needs](../dashboards/visual-editor.md#what-this-card-needs) explains the signs, and what the box checks on other cards.

## When something doesn't work

- **The arrows do nothing.** Open the card's editor and look at the first line of the box. With an ADB remote, check that debugging is still on: a TV update can switch it off.
- **There's a tick for what's playing, but no title.** The app isn't reporting it. Start something in another app to compare.
- **ADB isn't answering, though debugging is on.** The TV may be off or in deep standby. See [When it doesn't work](android-tv-adb.md#when-something-doesnt-work).
- **The keyboard button says typing needs one more step.** Add Android TV Remote. If you have it, give it and the TV the same area, or name it with `keyboard: remote.x`.

## Related

- [Remote card](../cards/remote.md) and [Media card](../cards/media.md)
- [The TV pop-up](../popups/tv.md)
- [Apps and TVs](../cards/favorites.md#apps-and-tvs): opening an app or a link from a favourite
