[Docs](../README.md) › [Cards](README.md) › Light card

# Light card

One light, large: a big brightness slider and its colours.

<img src="../screenshots/card-light.webp" width="420" alt="The Light card with a brightness slider and colours">

## Basic example

```yaml
type: custom:halcyon-light-card
entity: light.living_room               # a light
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` **required** | entity (light) | The light |
| `name` | text | Your own name for the card. Empty: the device's |
| `controls` | true / false | Buttons that switch the slider between brightness, colour and colour temperature, and the light's effects. Only what the light has. Default `false` |

It also takes the [options every card shares](shared-options.md).

How the brightness slider works:

- Press in front of the handle or behind it, and the handle comes there. Keep dragging and it follows.
- Take it by the handle, and it moves by as much as your finger does, without a jump. A tap on the handle changes nothing.
- The light follows while you drag. It stops at 1%: the bulb turns the light off.
- On a touch screen, a swipe up or down scrolls the dashboard instead.

## More controls

```yaml
type: custom:halcyon-light-card
entity: light.living_room
controls: true
```

The buttons at the top right choose what the slider sets: how bright, which colour, or how warm. A light with effects gets a button for them next to the colours. The card stays as high as it was. On a narrow card the buttons go under the name, and the effects under the colours, so give it five rows.

For the light's pop-up, set it in [`popups`](../popups/your-own.md) of the card you open it from: `popups: { light.living_room: { controls: true } }`.

## One or two rows high

<img src="../screenshots/card-light-sizes.webp" width="900" alt="The Light card three, two and one row high, with and without controls, and tall and narrow with a slider that stands up, in light and dark">

On a card that is only two rows high, the header and the slider are a little smaller, and one button at the top right takes the place of the row of colours. It shows what the slider sets, and a tap goes on to the next: brightness, colour, colour temperature. With `controls` there are the buttons for brightness, colour and colour temperature instead, on a card at least 320 px wide. The effects need three rows.

It can also be a single row: the bulb, the name and the slider side by side. That button is at the end, on a card at least 300 px wide. Under 200 px there is no room for the name, only for the percentage.

```yaml
type: custom:halcyon-light-card
entity: light.living_room
grid_options: { columns: 12, rows: 1 }
```

## A slider that stands up

With `fluid: true`, or **Fluid layout** in the card's form, the slider stands up on a tall, narrow card, and you drag it up and down. A card half as wide as its section does that from about five rows, or seven with `controls`. It can also be narrower than other cards: a quarter of its section (`columns: 3`, one step in the size editor), with the bulb above the name. Give it at least four rows then. The row of colours has no room there: one button shows what the slider sets, and a tap goes on to the next: brightness, colour, colour temperature. With `controls` the buttons are under the name, and the effects are a round button there, lit while one is on. It works for the colour and the temperature too.

On a touch screen, start at the handle, or hold for a moment anywhere else on the slider. A short tap sets the light to that height. A swipe that starts elsewhere scrolls the page.

```yaml
type: custom:halcyon-light-card
entity: light.living_room
fluid: true
grid_options: { columns: 6, rows: 7 }
```

## With the keyboard

Tab to the brightness bar, then:

| Key | What it does |
| --- | --- |
| Arrow keys | 5% brighter or dimmer |
| Page Up, Page Down | 20% brighter or dimmer |
| End | Full brightness |
| Home | Turns the light off |

The light follows when you stop pressing. It works the same in the pop-up for a light.

## When something doesn't work

- **The card says "Pick a light".** `entity` is missing. Pick one in the card's editor.

## Related

- [Room card](room.md): several lights as buttons
- [Devices card](devices.md)
