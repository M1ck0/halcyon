# Make your own

Make a theme of your own, write your own card, or change Halcyon itself.

- [A theme](#a-theme)
- [A card](#a-card)
- [Changing Halcyon itself](#changing-halcyon-itself)

## A theme

Every Halcyon look comes from the same named settings, called tokens. A theme of your own names a Halcyon theme to start from and sets only what it changes. Add it to your themes, the same way as any Home Assistant theme:

```yaml
Halcyon Sunset:
  halcyon-extends: Modern        # any Halcyon theme, including one of your own
  halcyon-accent: "#ff7a59"      # applies in light and dark
  halcyon-round: "0.6"
  modes:
    light:
      halcyon-bg: "#fff4ee"      # light only
```

Halcyon fills in everything else from the theme it extends, in light and dark. Home Assistant's own colours that copy a token, such as `primary-color` from the accent, follow your change. Name it "Halcyon " and something, and it shows up in the theme menu after the ten built-in themes, and Halcyon styles Home Assistant's pages with it. After you edit it, run **Reload themes** in Developer tools. The main tokens:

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

## A card

The building blocks are on `window.Halcyon`:

```js
class MyCard extends Halcyon.Card {
  _deps() { return [this._c.entity]; }            // redraw only when these change
  _html() {
    const s = this._s(this._c.entity);
    return `<button class="wrap" data-act="more" data-e="${Halcyon.esc(this._c.entity)}">
      <b class="disp">${Halcyon.esc(this._state(s))}</b></button>`;
  }
}
MyCard.css = `.wrap { padding: 16px; } b { font-size: 32px; }`;
customElements.define("my-card", MyCard);
```

`data-act` can be `more` (the pop-up), `toggle`, `nav` (with `data-path`), `url` (with `data-url`, an `https://` link opened in a new tab) or `call` (with `data-svc`, and `data-data` for its data as JSON), so most cards need no event code. Your card gets the shared look (`.bubble`, `.muted`, `.disp`, `.glass`), the skies (`Halcyon.SKY`), and the `color`, `css` and `more_info` options.

## Changing Halcyon itself

Edit the files in `custom_components/halcyon/frontend`, then reload Halcyon (Settings > Devices & services > Halcyon > ⋮ > Reload) and refresh the page. Each script's address changes with its contents, so there's no restart and no hard refresh. Edits to `halcyon-ui.css` show after a refresh alone. If a card can't draw, it says why in its place instead of staying blank, and the browser console warns about option names that are one or two letters off.
