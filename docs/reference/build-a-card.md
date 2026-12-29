[Docs](../README.md) › [Reference](README.md) › Build your own card

# Build your own card

Write a card on Halcyon's building blocks, or change Halcyon itself. You rarely need to: [the Adaptive card](../adaptive-card/README.md) builds a panel for any device, so try that first.

## Basic example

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

### Settings, names and states are text

Put everything that isn't written in your card's own code through `Halcyon.esc()` before it goes into the HTML: names and states, and also settings that look harmless, such as a colour, an icon or a unit. A setting copied from someone else's dashboard can hold HTML, and that would run in the browser of whoever opens the card.

## Change Halcyon itself

Edit the files in `custom_components/halcyon/frontend`, then reload Halcyon (Settings > Devices & services > Halcyon > ⋮ > Reload) and refresh the page. Each script's address changes with its contents, so there's no restart and no hard refresh. The same goes for `halcyon-ui.css`. If a card can't draw, it says why in its place instead of staying blank, and the browser console warns about option names that are one or two letters off.

[Contributing](../../CONTRIBUTING.md) has the house rules, the checks to run and what a pull request needs.

## Related

- [JavaScript](javascript.md)
- [Make your own theme](../themes/your-own-theme.md)
