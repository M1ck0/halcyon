# The Halcyon pop-up

<details><summary>The pop-up on a computer</summary>

![The Halcyon pop-up in all ten themes, light](screenshots/popup-desktop-light.webp)

</details>

Halcyon cards open the pop-up when you tap a device. Air conditioners, TVs, vacuums and the other devices with a [device panel](device-panels.md) get that panel. Lights get a brightness slider and colours, sensors a chart, and alarms their arm buttons. On a phone it slides up from the bottom. The **All settings** line at the end opens Home Assistant's own pop-up.

![Tapping the Living room heating on the Devices card opens its panel; tapping the Cinema projector opens its player](screenshots/popup-open.gif)

<img src="screenshots/popup-phone.gif" width="280" alt="On a phone, tapping the Living room heating slides its panel up from the bottom">

- [Turn it on](#turn-it-on)
- [Your own pop-ups](#your-own-pop-ups)
- [Pop-ups on single cards](#pop-ups-on-single-cards)
- [From code and other cards](#from-code-and-other-cards)

## Turn it on

- **From any card**, including Home Assistant's own:
  ```yaml
  tap_action:
    action: fire-dom-event
    halcyon_popup: climate.bedroom_ac
  ```
- **Everywhere**: under **Settings > Devices & services > Halcyon > Configure**, turn on **Use Halcyon pop-ups everywhere**, then refresh your browser.
- **From your own code**: `Halcyon.popup("climate.bedroom_ac")`.

## Your own pop-ups

Any Halcyon card takes `popups`: a list of entities, each with device panel options for its pop-up. A switch or camera with options gets a device panel too, so a camera switch can show the live picture and its settings, and a Pi-hole switch its tiles and pause buttons. `css` adds your own styles to that pop-up only.

```yaml
popups:
  media_player.living_room_tv:
    name: Living room TV
    apps:                        # app tiles: an id, or {id, name, icon, logo, color}
      - {id: com.google.android.youtube.tv, name: YouTube, icon: mdi:youtube}
    now: sensor.tv_now_playing   # what an app plays, for the hero at the top
  switch.camera_power:
    name: Outdoor camera
    icon: mdi:cctv
    camera: camera.outdoor       # the live picture under the head
    sections: [head, alert, camera, tiles, options]
  weather.home:
    locale: en-GB                # the weather pop-up shows the full forecast
```

`footer: false` hides the **All settings** line at the end of a pop-up, or `footer: History` gives it your own words. A temperature sensor with `card: control` and `climate: climate.bedroom_ac` gets a room panel: the reading on a comfort scale, the day, the last 24 hours and a button to the air conditioner. A switch without an icon gets one that fits its name.

People, places and trackers open Home Assistant's own dialog, with their map and history, unless you give them options under `popups`.

## Pop-ups on single cards

**Energy card.** A device opens its own energy panel: today and its share of the home, what it costs to run right now, a curve over 24 hours, 7 days or 30 days, and the week, month, typical day and peak. The card hands it your tariff, the device's power sensor and its colour. Under `popups`, give its energy sensor `control: climate.living_room` for a button to that device's pop-up, or `control_path: /my-dashboard/vacuum` for a page, with `control_name` and `control_icon`. The card finds each device's power sensor by name (`sensor.tv_power` beside `sensor.tv_energy`) when you don't give one, so a device's panel shows what it uses now and costs.

**Camera card.** It opens your camera page when you set `navigation_path` (a `tap_action` that navigates works too); without it, the camera itself opens.

**Media page.** On `halcyon-media-card` with `detail: true`, each action can say what happened: `toast: Removed {title}` shows a short line at the bottom of the page for three seconds. `confirm` can be your own words (`confirm: Tap again to remove`), and `when_watched` gives an action another name, icon, data or toast for a title already watched. `play` takes `busy: Starting on TV` for the words on the button while the TV starts, `busy_seconds`, and `toast_off` for when the TV was off.

**Vacuum.** A robot vacuum's parts each get a reset button when the vacuum has one (a button with `reset_` in its name, such as `button.robot_reset_filter_life` for `sensor.robot_filter_life`), or name it with `reset:` on the part. It asks before it resets the counter to 100%.

## From code and other cards

An item in a card's `entities` can take `popup:` with the same options, a `fire-dom-event` can pass `halcyon_popup_options`, and code can call `Halcyon.popup("switch.camera_power", {name: "Outdoor camera"})`. The TV pop-up's colours follow `--halcyon-tv-1`, `--halcyon-tv-2`, `--halcyon-ok-1`, `--halcyon-ok-2`, `--halcyon-ok-ink` and `--halcyon-volume`; `apps_style: chips` keeps the apps as a row of chips.
