[Docs](../README.md) › [Reference](README.md) › Integration options

# Integration options

Settings for the whole of Halcyon. Open them under **Settings > Devices & services > Halcyon > Configure**, and refresh your browser after a change. The same window has links to the [setup wizard](../dashboards/setup-wizard.md) and the [theme editor](../themes/theme-editor.md).

## All options

| Option | What it does |
| --- | --- |
| **Dashboards with a theme of their own** | Gives a dashboard one theme for everyone, whatever theme they picked. See below |
| **Use Halcyon pop-ups everywhere** | Every card in Home Assistant opens the [Halcyon pop-up](../popups/README.md), not only Halcyon's own |
| **Style Home Assistant's own pages** | On unless you turn it off. See below |
| **Show scrollbars** | Off unless you turn it on. Pages, lists and pop-ups that scroll then show a slim scrollbar. See below |
| **Style every dashboard** | Off unless you turn it on. Halcyon's header and theme menu then show on every dashboard, not only Halcyon's own. See below |
| **Dashboards that always get Halcyon's header** | Dashboard addresses, such as `wall, energy-tablet`. They get Halcyon's header and theme menu whatever their configuration holds |
| **Dashboards that never get Halcyon's header** | Dashboard addresses. They keep Home Assistant's own header, even with Halcyon cards on them or **Style every dashboard** on |

Under **Phone alerts**:

| Option | What it does |
| --- | --- |
| **Tell me when a safety sensor or lock is offline** | Off unless you turn it on. Sends a message to your phone when a smoke, gas or leak sensor or a lock is offline. See [Phone alerts](../cards/health.md#phone-alerts) |
| **Who gets the message** | People, on every phone where they use the Home Assistant app, or single phones and other notifiers |
| **After how long** | How many minutes a device is offline before the message. Default 15 |

## Which dashboards get Halcyon's header

Halcyon's header (the pill bar of views and the round buttons) and the theme menu button show only on Halcyon's own dashboards. A dashboard is Halcyon's when its configuration has a `halcyon:` key, a Halcyon dashboard strategy, or any Halcyon card (`custom:halcyon-...`). Any other dashboard, such as your own or Home Assistant's generated Overview, keeps Home Assistant's own header and has no theme menu button.

To make a dashboard count as Halcyon's without a card, write its address under **Dashboards that always get Halcyon's header**, or add `halcyon: {}` at the top of its configuration, next to `views` (raw configuration editor). To keep one plain, write its address under **Dashboards that never get Halcyon's header**; that wins over everything else. The address is the part after the first `/` when the dashboard is open, and several go in one line, separated by commas. To give every dashboard Halcyon's header and theme menu, turn on **Style every dashboard**.

Your theme is still your choice: a Halcyon theme in your profile colours every page. Home Assistant's own pages (sidebar, Settings, History), its Energy page and kiosk mode are not affected by this option.

## Show or hide scrollbars

With a Halcyon theme on, scrollbars are hidden. You still scroll by wheel, touch, trackpad or keys. To see them, turn on **Show scrollbars** and refresh your browser. Pages, the sidebar, lists and pop-ups that scroll then have a slim bar in the theme's colours, for everyone at home.

- Rows you swipe sideways, such as chips and tabs, stay without a bar.
- On phones, tablets and many Macs the system shows a scrollbar only while you scroll. That stays so.
- With a theme that isn't Halcyon's, or with **Style Home Assistant's own pages** off, Home Assistant's own scrollbars show, whatever you pick here.

## Give a dashboard its own theme

Write the dashboard's address, `=`, and the theme. Separate several with commas:

```text
halcyon-home=Halcyon Glass, wall-tablet=Halcyon Night
```

The address is the part after the first `/` when the dashboard is open. Everyone sees that theme there, in their own light or dark.

### Keep Halcyon's colours off your other dashboards

A theme picked in your profile or the theme menu colours every page, so with a Halcyon theme there, your other dashboards take its colours too. To have Halcyon on one dashboard only:

1. Open your profile (your name at the bottom of the sidebar) and set **Theme** back to Home Assistant's own, or to the theme you want everywhere else.
2. Under **Dashboards with a theme of their own**, give your Halcyon dashboard its theme, such as `my-dashboard=Halcyon Glass`, and save.
3. Refresh your browser.

That dashboard then shows in Halcyon Glass, with the sidebar beside it, and every other page is as it was. Each person at home who picked a Halcyon theme does step 1 for themselves. **Style Home Assistant's own pages** has to stay on.

### Follow each person's style

To let a dashboard follow each person's style, write `match`:

```text
halcyon-home=match
```

Then it uses the person's Halcyon theme, or the Halcyon theme with the same style name as a theme from another set.

## Run the setup again

The link **Set up my dashboard** at the top of the options opens [the setup wizard](../dashboards/setup-wizard.md) with your last answers filled in.

## Turn off the page styling for everyone

If a Home Assistant update makes a page look broken, turn off **Style Home Assistant's own pages** and refresh. Home Assistant's pages go back to their own layout on every device, in the theme's colours. Turn it on again after the next Halcyon release.

The themes, cards, pop-ups, theme menu and the bottom bar on [phones](../dashboards/phones.md) keep working. These stop while it's off, because the same script draws them:

- kiosk mode on [wall tablets](../dashboards/wall-tablets.md)
- dashboards with a theme of their own
- Halcyon's look for the dashboard header
- the bottom bar on the page the Welcome card's bell opens
- some details of each style on the cards

## Related

- [Themes and styling](../themes/README.md)
- [Wall tablets](../dashboards/wall-tablets.md)
