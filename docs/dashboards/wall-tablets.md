[Docs](../README.md) › [Dashboards](README.md) › Wall tablets

# Wall tablets

A dashboard that fills the screen of a tablet on the wall, with no sidebar, its own theme and nothing to scroll.

<img src="../screenshots/layout-wall.webp" width="640" alt="A wall tablet layout in Tactile light: the time, the house mode, the thermostat, the TV, a camera and a remote">

## 1. Start from a layout that fits one screen

Copy [the wall tablet layout](example-layouts.md#a-wall-tablet), made for 1280 by 800, or [the evening tablet](example-layouts.md#an-evening-tablet), with a heating dial, music and a page for the car. **Halcyon Wall clock** under **Add card** gives you a big clock with the date.

## 2. Hide the sidebar and the header's buttons

You can hide only the buttons, or the sidebar too.

### Only the buttons

Open the theme menu in the dashboard's header, press **More settings** and choose **Hide the header buttons**. The theme, add, search, Assist and edit buttons fold into a small arrow, and the tabs and the sidebar stay. Click the arrow to bring them back.

<img src="../screenshots/header-buttons.webp" width="640" alt="A dashboard header with its five buttons, and the same header with the buttons hidden: more tabs fit, and a small arrow is left at the end">

The choice is kept on that device, so your computer keeps its buttons. While you edit the dashboard, the header shows everything it needs.

### The sidebar too

Add `?kiosk` to the dashboard's address, such as `/dashboard-wall/wall?kiosk`. Every page you move to from there stays in kiosk mode, also after a reload. An address without `?kiosk` opens normally.

## 3. Give the tablet its own look

Sign the tablet in as its own user and pick a theme there. Home Assistant keeps the choice on that account, so nobody else's changes. **Night** is pure black and dimmer, made for the night or a wall tablet.

To give one dashboard the same theme for everyone instead, set it in the [integration options](../reference/integration-options.md).

## 4. Show a glance screen when nobody uses it

After a few minutes without a touch, the tablet can show only the time, the date, the weather and what needs a look. Touch it anywhere to go back to the dashboard. That touch doesn't press anything.

<img src="../screenshots/glance-day.webp" width="640" alt="The glance screen in Modern light: a large clock, the date, the weather, and three rows for a low battery, an offline camera and an unlocked door">

It is off until you turn it on. On the tablet, open the theme menu in the dashboard's header, press **More settings** and choose 2, 5 or 15 minutes beside **Glance screen**. The choice stays on that device.

The weather and the rows come from the dashboard's first [Welcome card](../cards/welcome.md): its `weather`, and the `alerts`, `offline`, `notes` and `comfort` under its [`phone_now`](phones.md#the-welcome-card-on-a-phone). If the tablet's user is an administrator, waiting updates and open repairs show by themselves. With nothing to say, the rows are gone.

From 22:00 to 7:00 it turns black with dim grey text. The picture also moves a few pixels every minute, so nothing burns into the screen. The tablet's own brightness stays as it is.

### Change it for one dashboard

Open the dashboard, choose **Edit**, then the three dots, then **Raw configuration editor**. Add this at the top, above `views:`:

```yaml
halcyon_glance:
  minutes: 5
  wake: binary_sensor.hallway_motion
  night_from: "22:30"
  night_to: "06:30"
```

| Option | Default | What it does |
|---|---|---|
| `minutes` | off | Minutes without a touch, for every screen that opens this dashboard with [`?kiosk`](#the-sidebar-too). A choice in a device's theme menu wins |
| `wake` | none | A motion or presence sensor, or a list of them. Turning on brings the dashboard back, and while one is on the glance screen stays away |
| `night_from`, `night_to` | `"22:00"`, `"07:00"` | When it is dark |
| `dim` | `true` | `false` never turns it dark |
| `weather` | the Welcome card's | A weather entity |
| `alerts`, `offline`, `notes`, `comfort`, `inside` | the Welcome card's | The rows, written as under [`phone_now`](phones.md#the-welcome-card-on-a-phone). `alerts: []` leaves that kind out |

### If it doesn't show

- It waits while you edit the dashboard, while a video is full screen, and on pages that aren't dashboards, such as Settings.
- `minutes` in the dashboard works only with `?kiosk` in the address. Without it, choose the minutes in the theme menu, under **More settings**.
- A `wake` sensor that stays on keeps the dashboard in view.
- To see it at once, run [`Halcyon.glance()`](../reference/javascript.md#show-the-glance-screen) in the browser console.

## Related

- [Performance](../reference/performance.md): how fast it is on a low-end tablet, and what helps
- [Arrange my home](arrange-my-home.md): a page of its own for the tablet's account
- [Simple mode](simple-mode.md): hide editing and settings
- [Example layouts](example-layouts.md)
- [Themes](../themes/README.md)
