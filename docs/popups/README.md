[Docs](../README.md) › Pop-ups

# Pop-ups

Tap a device on any Halcyon card and the Halcyon pop-up opens with everything about it. On a phone it slides up from the bottom; pull it down or go back to close it.

<img src="../screenshots/popup-open.gif" width="560" alt="Tapping the Living room heating on the Devices card opens its panel; tapping the Cinema projector opens its player">

<img src="../screenshots/popup-phone.gif" width="280" alt="On a phone, tapping the Living room heating slides its panel up from the bottom">

## Pages in this section

| Page | What it answers |
| --- | --- |
| [Your own pop-ups](your-own.md) | How do I add buttons, tiles or a camera to a pop-up? |
| [The TV pop-up](tv.md) | What can the remote, touchpad and keyboard do, and what does my TV need? |
| [When your pop-up doesn't change](not-showing.md) | I set `popups`, so why does the old panel still open? |

## Turn it on

Halcyon cards open it by themselves. For the rest of Home Assistant:

- **Everywhere:** under **Settings > Devices & services > Halcyon > Configure**, turn on **Use Halcyon pop-ups everywhere**, then refresh your browser.
- **From one card**, including Home Assistant's own:

```yaml
tap_action:
  action: fire-dom-event
  halcyon_popup: climate.bedroom_ac
```

- **From your own code:** `Halcyon.popup("climate.bedroom_ac")`. See [JavaScript](../reference/javascript.md).

## What opens for each kind of device

| You tap | You get |
| --- | --- |
| An air conditioner, heater, fan, purifier, humidifier, TV, vacuum and most other devices | The [Adaptive card](../adaptive-card/README.md)'s panel for it |
| A light | A brightness slider and colours |
| A sensor with a number | A 24-hour chart |
| An alarm | Its arm buttons |
| The weather | The full forecast |
| A calendar | Upcoming events |
| A to-do list | Its items, to tick off and add to, as on the [To-do card](../cards/todo.md) |
| An update | The version you have and the new one, the release notes, **Install** (with **Back up first** where it can) and **Skip** |
| A device on the Energy card | Its [energy panel](../cards/energy.md#a-devices-own-pop-up) |
| Grid carbon on the Energy card | [How clean the power is](../cards/energy.md#how-clean-your-grid-power-is) now and over time |
| A person, place or tracker | Home Assistant's own dialog, with the map and history, unless you give it options under `popups` |

The **All settings** line at the end opens Home Assistant's own pop-up. To always open that one from a card, set `more_info: home-assistant` on the card.

<details><summary>The pop-up in all eleven themes</summary>

<img src="../screenshots/popup-desktop-light.webp" width="640" alt="The Halcyon pop-up in all eleven themes, light">

<img src="../screenshots/popup-phone-dark.webp" width="640" alt="The Halcyon pop-up on phones in all eleven themes, dark">

</details>

## Related

- [The Adaptive card](../adaptive-card/README.md)
- [Thirteen examples](../adaptive-card/examples/README.md), each with pop-ups in its own look
