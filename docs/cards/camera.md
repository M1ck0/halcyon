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

- **There's no live video.** The camera has to stream. The editor's [What this card needs](../dashboards/visual-editor.md#what-this-card-needs) box checks that. Live video also uses more data.
- **Reporting a problem?** Never paste a stream address or a link with `token=` in it.

## Related

- [A camera in a pop-up](../popups/your-own.md#cameras-switches-and-the-weather)
- [Page card](page.md): a large camera with its settings beside it
- [Energy, security and cameras](../dashboards/example-layouts.md#energy-security-and-cameras)
