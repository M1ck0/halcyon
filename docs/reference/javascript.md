[Docs](../README.md) › [Reference](README.md) › JavaScript

# JavaScript

What Halcyon puts on `window.Halcyon`, for your own code and for the browser console.

## Open a pop-up

```js
Halcyon.popup("climate.bedroom_ac")
```

It opens with every option the page knows for that entity, from any card's `popups`. To give it options of its own, pass them second, as on [Your own pop-ups](../popups/your-own.md#all-options):

```js
Halcyon.popup("switch.camera_power", { name: "Outdoor camera" })
```

From a card, use a tap action instead: see [From Home Assistant's own cards](../popups/your-own.md#from-home-assistants-own-cards).

## Show the glance screen

```js
Halcyon.glance()
```

It shows the [glance screen](../dashboards/wall-tablets.md#4-show-a-glance-screen-when-nobody-uses-it) at once, without waiting. Call it on a dashboard.

## Get a report

```js
Halcyon.report()
```

It copies the versions, your browser, and every Halcyon card on the page with its settings and what its entities report. Tokens, keys, addresses, locations and links are removed. [Report a problem](../help/report-a-problem.md#collect-the-details) says how to open the console and what to do with it.

## List the texts on the cards

```js
Halcyon.strings()
```

It prints every key with its text in your language, with your own changes. [Languages](languages.md#change-a-text) shows how to change them.

## Turn Halcyon off in one browser

```js
localStorage.setItem("halcyon-ui-off", "1")
```

Reload after. Remove that entry to turn it back on.

## Build a card

`Halcyon.Card`, `Halcyon.esc` and `Halcyon.SKY` are the building blocks in [Build your own card](build-a-card.md).

## Related

- [Pop-ups](../popups/README.md)
- [Report a problem](../help/report-a-problem.md)
