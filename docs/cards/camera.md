[Docs](../README.md) › [Cards](README.md) › Camera card

# Camera card

A still that refreshes every 10 seconds, or live video in the card. Tap it for the live view.

<img src="../screenshots/card-camera.webp" width="420" alt="The Camera card showing a garden">

## Basic example

```yaml
type: custom:halcyon-camera-card
entity: camera.garden                   # a camera
live: false
```

## Common setups

### Live video in a frame

```yaml
type: custom:halcyon-camera-card
entity: camera.garden
live: true
title: Garden
subtitle: Live view
```

### Open your camera page

A tap opens the page in `navigation_path`. Without it, the camera itself opens:

```yaml
type: custom:halcyon-camera-card
entity: camera.garden
navigation_path: /dashboard-home/cameras
```

## What you see while it connects

The card shows a loader until the first picture or the live video is there. The **Live** badge, or the green dot beside the name, shows only while there is a picture.

If something goes wrong, the card says what, and tries again by itself: after 2 seconds at first, then less often, up to once a minute. **Retry** tries at once. It also tries as soon as your browser is back online or Home Assistant renews the camera's link. If there was a picture, it stays behind the message.

The camera in a [pop-up](../popups/your-own.md#cameras-switches-and-the-weather) or an [Adaptive card](../adaptive-card/options.md) does the same. There, a tap on the picture is the retry.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (camera) | The camera |
| `name` | text | Your own name for the card. Empty: the device's |
| `live` | true/false | Live video in the card. Needs a camera that streams, and uses more data |
| `navigation_path` | a page's address | Opens when tapped, such as your camera page. Empty: the camera itself opens |
| `title` | text | A title, which puts the picture in a frame |
| `subtitle` | text | Text beside the title |
| `tap_action` | an action | An action that navigates opens your camera page, as `navigation_path` does |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **The card shows a message in place of the picture:**

  | Message | What it means, and what to do |
  | --- | --- |
  | The camera isn't answering | Home Assistant knows the camera but gets no picture from it. Check that it has power and is on your network, and that it isn't turned off in Home Assistant. |
  | The camera is offline | Home Assistant says the camera is unavailable. There's no **Retry**: the picture comes back by itself when the camera does. If it doesn't, look at the camera's integration in **Settings > Devices & services**. |
  | The camera's link has expired | Home Assistant renews the link to a camera every few minutes, and this browser had an old one, such as after a tablet was asleep. The card uses the new one as soon as it gets it. If the message stays, reload the page. |
  | Can't find this camera | The camera isn't in Home Assistant any more, or has a new entity ID. Pick it again in the card's settings. |
  | Can't reach Home Assistant | This browser has no connection to Home Assistant. Check the network of the device you're on. |
  | Live video didn't start | No video came within 25 seconds, or Home Assistant's player gave up. If it keeps happening, turn `live` off for a still every 10 seconds. |

- **There's no live video.** The camera has to stream. The editor's [What this card needs](../dashboards/visual-editor.md#what-this-card-needs) box checks that. Live video also uses more data.
- **Reporting a problem?** Never paste a stream address or a link with `token=` in it.

## Related

- [A camera in a pop-up](../popups/your-own.md#cameras-switches-and-the-weather)
- [Page card](page.md): a large camera with its settings beside it
- [Energy, security and cameras](../dashboards/example-layouts.md#energy-security-and-cameras)
