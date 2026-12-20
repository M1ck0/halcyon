[Docs](../README.md) › [Reference](README.md) › Integration options

# Integration options

Four settings for the whole of Halcyon. Open them under **Settings > Devices & services > Halcyon > Configure**, and refresh your browser after a change.

## All options

| Option | What it does |
| --- | --- |
| **Dashboards with a theme of their own** | Gives a dashboard one theme for everyone, whatever theme they picked. See below |
| **Use Halcyon pop-ups everywhere** | Every card in Home Assistant opens the [Halcyon pop-up](../popups/README.md), not only Halcyon's own |
| **Style Home Assistant's own pages** | On unless you turn it off. See below |
| **Style every dashboard** | Off unless you turn it on. Halcyon's header and theme menu then show on every dashboard, not only Halcyon's own. See below |

## Which dashboards get Halcyon's header

Halcyon's header (the pill bar of views and the round buttons) and the theme menu button show only on Halcyon's own dashboards. A dashboard is Halcyon's when its configuration has a `halcyon:` key, a Halcyon dashboard strategy, or any Halcyon card (`custom:halcyon-...`). Any other dashboard, such as your own or Home Assistant's generated Overview, keeps Home Assistant's own header and has no theme menu button.

To make a dashboard count as Halcyon's without a card, add `halcyon: {}` at the top of its configuration, next to `views` (raw configuration editor). To give every dashboard Halcyon's header and theme menu, turn on **Style every dashboard**.

Your theme is still your choice: a Halcyon theme in your profile colours every page. Home Assistant's own pages (sidebar, Settings, History), its Energy page and kiosk mode are not affected by this option.

## Give a dashboard its own theme

Write the dashboard's address, `=`, and the theme. Separate several with commas:

```text
halcyon-home=Halcyon Glass, wall-tablet=Halcyon Night
```

The address is the part after the first `/` when the dashboard is open. Everyone sees that theme there, in their own light or dark.

To let a dashboard follow each person's style, write `match`:

```text
halcyon-home=match
```

Then it uses the person's Halcyon theme, or the Halcyon theme with the same style name as a theme from another set.

## Turn off the page styling for everyone

If a Home Assistant update makes a page look broken, turn off **Style Home Assistant's own pages** and refresh. Home Assistant's pages go back to their own layout on every device, in the theme's colours. Turn it on again after the next Halcyon release.

The themes, cards, pop-ups and theme menu keep working. These stop while it's off, because the same script draws them:

- the bottom bar on [phones](../dashboards/phones.md)
- kiosk mode on [wall tablets](../dashboards/wall-tablets.md)
- dashboards with a theme of their own
- some details of each style on the cards

## Related

- [Themes and styling](../themes/README.md)
- [Wall tablets](../dashboards/wall-tablets.md)
