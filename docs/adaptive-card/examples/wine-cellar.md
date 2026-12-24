[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Cave à vin

# Cave à vin

A wine cellar cooler, in a cream wine label, a serif italic font.

<img src="../../screenshots/showcase-wine-cellar.webp" width="290" alt="The Cave à vin card">

A photo in an arched frame, outlined tiles for the air and the humidity, and the target.

## Its pop-ups

The temperature opens the cellar with the last 24 hours in burgundy. The humidity says when it gets too dry for the corks.

<img src="../../screenshots/showcase-wine-cellar-popups.webp" width="380" alt="The Cave à vin card's pop-ups">

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: climate.wine_cellar
name: Cave à vin
area: Lower level · est. 2019
icon: mdi:glass-wine
sections:
- head
- picture
- alert
- tiles
- target
picture: "/local/showcase/cellar.jpg"
picture_alt: Old oak barrels in a dim wine cellar
tiles:
- entity: sensor.wine_cellar_temperature
  name: Air
  foot: ideal 10–14°
- entity: sensor.wine_cellar_humidity
  name: Humidity
  warn: "{{ not (60 <= states('sensor.wine_cellar_humidity') | float(0) <= 75) }}"
  foot: "{{ 'corks stay moist' if 60 <= states('sensor.wine_cellar_humidity') | float(0) <= 75 else 'check the humidifier' }}"
alerts:
- entity: sensor.wine_cellar_temperature
  above: 16
  title: 'Too warm for wine: {value}'
  icon: mdi:thermometer-alert
  color: "#b0283f"
ok:
  title: Kept as the wine likes it
  icon: mdi:glass-wine
  color: "#6e1a2e"
look:
  background: "#f4ebdc"
  tiles: "#f4ebdc"
  text: "#3a1420"
  secondary: "#8a6a5c"
  corners: 8
  roundness: 30
  shadow: none
color: "#6e1a2e"
color_ink: "#f4ebdc"
css: |
  ha-card { background: #f4ebdc !important; border: 1px solid #d8c6a6 !important; box-shadow: inset 0 0 0 6px #f4ebdc, inset 0 0 0 7px #c9ad84 !important; }
  .ctl { padding: 26px 24px 24px; }
  .hd { flex-direction: column; text-align: center; gap: 6px; }
  .hd .ap { display: none; }
  .hd .pw { position: absolute; top: 22px; right: 22px; width: 36px; height: 36px; background: #6e1a2e; color: #f4ebdc; }
  .tt { align-items: center; }
  .tt small { text-transform: uppercase; letter-spacing: .3em; font-size: 10px; color: #8a6a5c; }
  .tt b.disp { font-family: "Cormorant Garamond", "Playfair Display", Georgia, "Times New Roman", serif; font-size: 34px; font-weight: 500; font-style: italic; letter-spacing: .01em; color: #4a1222; }
  .tt span { font-family: Georgia, serif; font-style: italic; }
  .pic { width: 62%; margin: 0 auto; border-radius: 999px 999px 10px 10px; border: 1px solid #c9ad84; padding: 5px; background: #efe3cf; }
  .pic img { aspect-ratio: 3 / 4; object-fit: cover; border-radius: 999px 999px 6px 6px; filter: sepia(.2) contrast(1.05); }
  .tip { background: none; border-top: 1px solid #c9ad84; border-bottom: 1px solid #c9ad84; border-radius: 0; justify-content: center; text-align: center; }
  .tip > span { display: none; }
  .tip b { font-family: Georgia, serif; font-style: italic; font-weight: 400; color: #4a1222; }
  .bento { gap: 0; border: 1px solid #c9ad84; border-radius: 4px; }
  .wb { background: transparent !important; color: #3a1420; box-shadow: none; border-radius: 0; min-height: 0; text-align: center; grid-template-columns: 1fr; }
  .wb + .wb { border-left: 1px solid #c9ad84; }
  .wb .art { display: none; }
  .wb small { text-transform: uppercase; letter-spacing: .22em; font-size: 9.5px; color: #8a6a5c; }
  .wb b { font-family: Georgia, serif; font-size: 30px; font-weight: 400; justify-content: center; }
  .wb > span { font-family: Georgia, serif; font-style: italic; color: #8a6a5c; }
  .wb.warn { background: #f3d7d7 !important; }
  .big b { font-family: Georgia, serif; font-weight: 400; color: #4a1222; }
  .big .tk { background: none; border: 1px solid #c9ad84; color: #6e1a2e; }
popups:
  sensor.wine_cellar_temperature:
    card: control
    climate: climate.wine_cellar
    name: Cave à vin
    look:
      background: "#f4ebdc"
      tiles: "#f4ebdc"
      text: "#3a1420"
      secondary: "#8a6a5c"
      corners: 8
      roundness: 30
      shadow: none
    color: "#6e1a2e"
    color_ink: "#f4ebdc"
    css: ".wb { background: #6e1a2e !important; color: #f4ebdc; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 4.5px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 99px !important; }"
    climate_name: Cooling
  sensor.wine_cellar_humidity:
    card: adaptive
    name: Humidity
    icon: mdi:water-percent
    area: Cave à vin
    sections:
    - head
    - alert
    - tiles
    status: Best between 60 and 80%, so the corks stay moist
    tiles:
    - entity: sensor.wine_cellar_humidity
      name: Humidity
      art: ring
      color: "#6e1a2e"
    - entity: sensor.wine_cellar_temperature
      name: Air
      art: thermo
      foot: ideal 10–14°
    alerts:
    - entity: sensor.wine_cellar_humidity
      below: 60
      title: Too dry for the corks
      text: "{value}"
      icon: mdi:water-alert-outline
      color: "#b3261e"
    ok:
      title: Kept as the wine likes it
      icon: mdi:glass-wine
      color: "#6e1a2e"
    look:
      background: "#f4ebdc"
      tiles: "#f4ebdc"
      text: "#3a1420"
      secondary: "#8a6a5c"
      corners: 8
      roundness: 30
      shadow: none
    color: "#6e1a2e"
    color_ink: "#f4ebdc"
    css: ".wb { background: transparent !important; border: 1px solid #c9b49a; color: #3a1420; box-shadow: none; } .wb small, .wb > span { color: #8a6a5c; } .wb .art { color: #6e1a2e; } .wb, .tip, .ins, .inc, .pcam { border-radius: 4px !important; } .hd .ap { border-radius: 4.5px !important; } .pri, .chips button { border-radius: 4px !important; } .br, .br em { border-radius: 99px !important; }"
    footer: History
    footer_icon: mdi:chart-line
```

## Photo credit

[Wine cellar at Tahbilk](https://commons.wikimedia.org/wiki/File:Wine_cellar_at_Tahbilk.jpg), by Peterdownunder, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Laundry](laundry.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
