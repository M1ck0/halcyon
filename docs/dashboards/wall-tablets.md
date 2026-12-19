[Docs](../README.md) › [Dashboards](README.md) › Wall tablets

# Wall tablets

A dashboard that fills the screen of a tablet on the wall, with no sidebar, its own theme and nothing to scroll.

<img src="../screenshots/layout-wall.webp" width="640" alt="A wall tablet layout in Tactile light: the time, the house mode, the thermostat, the TV, a camera and a remote">

## 1. Start from a layout that fits one screen

Copy [the wall tablet layout](example-layouts.md#a-wall-tablet), made for 1280 by 800, or [the evening tablet](example-layouts.md#an-evening-tablet), with a heating dial, music and a page for the car. **Halcyon Wall clock** under **Add card** gives you a big clock with the date.

## 2. Hide the sidebar and the header's buttons

Add `?kiosk` to the dashboard's address, such as `/dashboard-wall/wall?kiosk`. Every page you move to from there stays in kiosk mode, also after a reload. An address without `?kiosk` opens normally.

## 3. Give the tablet its own look

Sign the tablet in as its own user and pick a theme there. Home Assistant keeps the choice on that account, so nobody else's changes. **Night** is pure black and dimmer, made for the night or a wall tablet.

To give one dashboard the same theme for everyone instead, set it in the [integration options](../reference/integration-options.md).

## Related

- [Example layouts](example-layouts.md)
- [Themes](../themes/README.md)
