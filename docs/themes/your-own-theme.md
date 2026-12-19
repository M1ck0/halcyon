[Docs](../README.md) › [Themes](README.md) › Make your own theme

# Make your own theme

Start from a Halcyon theme and change only what you want. Halcyon fills in the rest, in light and dark.

## Basic example

Add it to your themes, the same way as any Home Assistant theme:

```yaml
Halcyon Sunset:
  halcyon-extends: Modern        # any Halcyon theme, including one of your own
  halcyon-accent: "#ff7a59"      # applies in light and dark
  halcyon-round: "0.6"
  modes:
    light:
      halcyon-bg: "#fff4ee"      # light only
```

1. Name it "Halcyon " and something. Then it shows up in the theme menu after the ten built-in themes, and Halcyon styles Home Assistant's pages with it.
2. Run **Reload themes** in Developer tools, now and after every edit.
3. Pick it from the theme menu.

Home Assistant's own colours that copy a setting, such as `primary-color` from the accent, follow your change.

## The main settings

Every Halcyon look comes from the same named settings, called tokens:

| Tokens | What they set |
| --- | --- |
| `halcyon-bg`, `halcyon-surface`, `halcyon-surface-2` | page, panels, tiles |
| `halcyon-text`, `halcyon-text-2`, `halcyon-muted`, `halcyon-strong` | text, from quietest to loudest |
| `halcyon-accent`, `halcyon-ink` | graphics and links, and text on them |
| `halcyon-on`, `halcyon-on-ink`, `halcyon-on-shadow` | things that are on: tiles, chips, main buttons |
| `halcyon-warn` | doors left open and other warnings |
| `halcyon-warn-text` | warning text; keep it at 4.5:1 or more against your surfaces |
| `halcyon-round`, `halcyon-line-width`, `halcyon-blur` | corner roundness, hairlines, glass |
| `halcyon-scrim-filter` | what happens to the page behind an open dialog in the glass style, for example `blur(14px)` (none by default) |
| `halcyon-pad`, `halcyon-gap` | space inside and between cards |
| `halcyon-font`, `halcyon-font-display`, `halcyon-label-case` | type |
| `halcyon-num-font`, `halcyon-num-weight`, `halcyon-num-spacing` | the big numbers on tiles |
| `halcyon-weight-shift` | makes every font weight lighter or bolder, such as `-20` |
| `halcyon-less` | `on` hides the extra lines on tiles and in headers, as Minimal does |

The full list, with notes, is at the top of `halcyon.yaml`.

## Related

- [Style one card](card-style.md)
- [Contributing](../../CONTRIBUTING.md): adding a theme to Halcyon itself
