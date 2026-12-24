[Docs](../README.md) › [Dashboards](README.md) › Phones

# Phones

Halcyon dashboards work on a phone as they are. This page covers the extras that make one feel like an app: tabs in reach of your thumb, and a header and a "now" card in place of the top bar. "Phone" here means a screen up to 640 px wide.

<img src="../screenshots/layout-phones.webp" width="560" alt="A phone layout in the Tactile, Glass and Night themes">

## Tabs at the bottom

On a computer the tabs show each page's name. Give the pages an icon and, on a phone, the tabs become a bar of those icons at the bottom of the screen.

While you edit the dashboard, **+** (add a page) is a round button at the end of that bar.

## An app-like layout

`phone_nav` hides Home Assistant's top bar on phones and puts a floating bar of views at the bottom. Set it in the dashboard's own configuration, not on a card:

```yaml
# in the dashboard's raw configuration (three dots > Edit dashboard > three dots > Raw configuration editor)
halcyon:
  phone_nav: [home, house, camera, vacuum, server]   # these views, in this order; true for every view with an icon
views: ...
```

The bar only shows while a Halcyon theme is on the page. Halcyon remembers the views on each device, so on the next load the top bar stays hidden from the first frame. While you edit the dashboard, the top bar comes back, so **Done** and the menu stay in reach.

The bar also stays on the page the welcome card's `bell` opens, so one tap takes you back. Other Settings pages don't have it.

## The welcome card on a phone

Without the top bar, the welcome card can take over its job. `phone_head` adds the date, greeting, theme menu, a bell and your initials above the card, and `phone_now` swaps the greeting for a "now" card while nothing plays:

```yaml
type: custom:halcyon-welcome-card
phone_head: true              # the date, greeting, theme menu, a bell and your initials above the card
bell: /config/repairs         # where the bell goes (left out: notifications); a dot shows while repairs are open
phone_now:                    # while nothing plays, a "now" card instead of the greeting
  inside: sensor.inside_temperature
  humidity: sensor.inside_humidity
  inside_name: Living room    # shown when there is no humidity
  running:                    # devices that count as running
    - { entity: climate.living_room, name: Air conditioner, icon: mdi:air-conditioner }
  alerts:                     # a row when a value drops below a limit (while: only while another entity is in that state)
    - { entity: sensor.purifier_filter_life, name: Air purifier filter, below: 15, unit: "%" }
    - { entity: sensor.vacuum_filter_lifespan, name: Vacuum filter, below: 15, unit: "%", while: { entity: vacuum.robot, state: [docked, idle] } }
  notes:                      # rows of your own, shown while their value (words or a template) says something
    - { name: AC self cleaning, icon: mdi:spray-bottle, entity: climate.living_room, value: "{{ '12 min so far' if is_state('switch.ac_self_cleaning', 'on') else '' }}" }
  comfort: { climate: climate.living_room, margin: 1.5 }   # while it is off: "Colder (or Warmer) than you like" when the room is that far from its set point
  offline:                    # a row when one of these is off or offline
    - { entity: binary_sensor.server_status, name: Server }
```

For administrators, the "now" card also lists open repairs and waiting updates. It says "Everything looks good" when nothing needs a look, and shows the `recent` titles as posters.

While something plays, a card with `player: true` becomes the large player. To keep the "now" card and add a row for each player instead, set `phone_media: true` beside `phone_now`. See [A short list of what's playing on a phone](../cards/welcome.md#a-short-list-of-whats-playing-on-a-phone).

## Cards on a narrow screen

- **Devices card:** tiles keep two readings each. `tabs: phone` shows the room tabs on phones only.
- **Modes card:** `style: chips` makes one sideways row of pills without a panel, for the row under the player.
- **Welcome card as a player** (`player: true`): a compact player with a small poster, one line per fact, a thin bar and one row of controls. The remote folds behind a button. `phone_media: true` shows a short list of what plays instead.
- **Page card:** keeps its card's shape with `aspect` (such as `16/9`); without it a picture takes 62% of the screen height. A named button moves under the title.
- **Welcome and devices cards** grow to fit what they show.
- **Modes card with slim buttons** (`style: compact`): [two in a row](../cards/modes.md#slim-buttons-for-a-phone), and the card is only as tall as they are.

To show a card only on a phone or only on a computer, use Home Assistant's own visibility setting (**Screen size**) on the card.

## When something doesn't work

- **The bar at the bottom doesn't show.** Check that a Halcyon theme is selected, and that `halcyon:` sits next to `views` in the dashboard's configuration, not on a card. With `phone_nav: true`, only views with an icon are in the bar. In 1.13.2 and older, **Style Home Assistant's own pages** in the [integration options](../reference/integration-options.md#turn-off-the-page-styling-for-everyone) had to be on too.
- **The top bar is back.** It shows while you edit the dashboard. Press **Done**.

## Related

- [A phone app to copy](example-layouts.md#a-phone-app), with four pages and the bar
- [A single phone page to copy](example-layouts.md#a-phone)
- [Welcome card](../cards/welcome.md)
