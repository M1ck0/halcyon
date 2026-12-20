[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Bedroom

# Bedroom

An air conditioner, in frosted ice.

<img src="../../screenshots/showcase-bedroom.webp" width="320" alt="The Bedroom card">

A photo of the unit with the room temperature pinned on it, the target, and the modes as a grid of icon buttons, then fan speed and swing.

## Its pop-ups

The pin on the photo opens the air conditioner in the bedroom's blue and white, with its modes and fan speeds.

<img src="../../screenshots/showcase-bedroom-popups.webp" width="200" alt="The Bedroom card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: climate.hvac
name: Bedroom
area: Air conditioner
sections:
- head
- picture
- target
- modes
- fan
- swing
picture: "/local/showcase/ac.jpg"
picture_alt: A white split air conditioner on a bedroom wall
pins:
- entity: climate.hvac
  attribute: current_temperature
  x: 90
  "y": 78
  name: Room
  unit: "°"
  show: both
look:
  background: "#eef5ff"
  tiles: "#ffffff"
  text: "#0d2240"
  secondary: "#5d7697"
  corners: 34
  roundness: 130
  font: system
  shadow: soft
color: "#2f7bff"
color_ink: "#ffffff"
css: |
  ha-card { background: linear-gradient(170deg, #f6fbff 0%, #e3f0ff 55%, #d3e6ff 100%) !important; border: 1px solid rgba(255,255,255,.8) !important; }
  .hd .ap { background: #fff; color: #2f7bff; box-shadow: 0 6px 16px rgba(47,123,255,.18); }
  .pic { border-radius: 26px; background: #fff; box-shadow: 0 16px 36px rgba(40,90,170,.16); }
  .pic img { aspect-ratio: 21 / 9; object-fit: cover; object-position: center 40%; }
  .pin { background: rgba(255,255,255,.75); color: #0d2240; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
  .tip { background: rgba(255,255,255,.6); }
  .big b { font-weight: 250; }
  .big .tk { background: #fff; color: #2f7bff; box-shadow: 0 6px 16px rgba(47,123,255,.15); }
  .sec > small { text-transform: uppercase; letter-spacing: .14em; font-size: 10px; color: #5d7697; }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips button { flex-direction: column; justify-content: center; gap: 6px; min-height: 70px; padding: 8px 2px; border-radius: 20px; background: rgba(255,255,255,.7); font-size: 11.5px; --mdc-icon-size: 22px; }
  .chips button { background: rgba(255,255,255,.7); color: #23406b; }
  .chips button.cur, .sec .chips button.cur { background: linear-gradient(150deg, #58a6ff, #2f6bff); color: #fff; box-shadow: 0 10px 24px rgba(47,107,255,.3); }
  .sec:has([data-svc="climate.set_hvac_mode"]) .chips button.cur { background: linear-gradient(150deg, #58a6ff, #2f6bff); color: #fff; box-shadow: 0 10px 24px rgba(47,107,255,.3); }
popups:
  climate.hvac:
    card: adaptive
    name: Bedroom
    icon: mdi:air-conditioner
    area: Bedroom
    sections:
    - head
    - hint
    - target
    - tiles
    - modes
    - fan
    footer: All settings
    footer_icon: mdi:tune-variant
    css: ".wb { background: #ffffff !important; color: #0d2240; box-shadow: 0 2px 10px rgba(47,123,255,.10); } .wb small, .wb > span { color: #5d7697; } .wb, .tip, .ins, .inc, .pcam { border-radius: 23.4px !important; } .hd .ap { border-radius: 19.5px !important; } .pri, .chips button { border-radius: 20px !important; } .br, .br em { border-radius: 99px !important; }"
    look:
      background: "#eef5ff"
      tiles: "#ffffff"
      text: "#0d2240"
      secondary: "#5d7697"
      corners: 34
      roundness: 130
      font: system
      shadow: soft
    color: "#2f7bff"
    color_ink: "#ffffff"
```

## Photo credit

[Heat pump on a wall](https://commons.wikimedia.org/wiki/File:Heat_pump_on_a_wall.jpg), by Alexarje, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Cave à vin](wine-cellar.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
