[Docs](../README.md) › [Reference](README.md) › Integration options

# Integration options

Three settings for the whole of Halcyon. Open them under **Settings > Devices & services > Halcyon > Configure**, and refresh your browser after a change.

## All options

| Option | What it does |
| --- | --- |
| **Dashboards with a theme of their own** | Gives a dashboard one theme for everyone, whatever theme they picked. See below |
| **Use Halcyon pop-ups everywhere** | Every card in Home Assistant opens the [Halcyon pop-up](../popups/README.md), not only Halcyon's own |
| **Style Home Assistant's own pages** | On unless you turn it off. See below |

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
