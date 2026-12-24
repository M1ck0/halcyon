[Docs](../README.md) › [Cards](README.md) › To-do card

# To-do card

A to-do list or a shopping list from Home Assistant. Tap an item to tick it off, type to add one, and find the done ones behind a tap.

<img src="../screenshots/card-todo.webp" width="420" alt="The To-do card with a shopping list: items to buy, a field to add one, and the done ones behind a tap">

## Basic example

```yaml
type: custom:halcyon-todo-card
entity: todo.shopping_list              # a to-do list
```

The list is one of Home Assistant's own: **Shopping list**, a **Local to-do** list, or one from a service such as Google Tasks or Todoist. [To-do list](https://www.home-assistant.io/integrations/todo/) in Home Assistant's docs names them all. No list yet? Open **To-do lists** in Home Assistant's sidebar and make one there.

## Tick, add and tidy up

- **Tap an item** to tick it off. It stays where it is for a moment, so a wrong tap is undone by tapping it again. Then it moves under the done ones.
- **Type in the field** and press Enter, or tap the plus, to add an item. The field keeps the focus, so you can type the next one straight away.
- **Tap "3 done"** to see what you ticked off. A tap on a done item opens it again. **Remove done items** clears them out; it asks you to tap twice, since they can't be brought back.

The card offers what the list can do. A list that takes no new items has no field, and one whose items can't be changed shows them as they are.

## Due dates

An item with a due date shows it under its name: **Today**, **Tomorrow** or the day, with the time if it has one. An overdue one turns amber and gets a small clock. To see the most urgent first:

```yaml
type: custom:halcyon-todo-card
entity: todo.chores
title: Chores
sort: due                               # the earliest first, then the ones without a date
```

`sort: name` puts the open items in alphabetical order, which suits a long shopping list.

## One size on a wall tablet

The card is as wide as its section and as tall as its list. To keep it one size, give it rows of its own; a long list then scrolls inside the card.

```yaml
type: custom:halcyon-todo-card
entity: todo.shopping_list
grid_options:
  rows: 6                               # six rows tall, whatever the list holds
```

For a screen that only shows the list, leave out the field and the done items:

```yaml
type: custom:halcyon-todo-card
entity: todo.shopping_list
add: false
done: false
```

## In the pop-up

A to-do list tapped on another Halcyon card opens in [the pop-up](../popups/README.md) as this card, so you can tick and add there too.

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` | entity (todo) | The to-do list. Required |
| `title` | text | The heading. Empty: the list's name |
| `icon` | icon | The icon beside the heading. Empty: the list's own |
| `sort` | `name` or `due` | The order of the open items. Empty: as in the list |
| `add` | `true` or `false` | The field to add an item. Empty: shown, on a list that takes new items |
| `done` | `true` or `false` | The done items, behind a tap under the open ones. Empty: shown |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **There is no field to add an item.** The list takes no new items from Home Assistant: some services only let it read. `add: false` hides the field too.
- **A tap doesn't tick an item.** The list's items can't be changed from Home Assistant, so the card shows them as they are.
- **An item I ticked came back.** Home Assistant couldn't save the change, and says why in a message at the bottom of the screen. A list from an online service needs that service to answer.
- **"This list could not be read".** Home Assistant didn't answer for this list. The card asks again every half minute. If the line stays, check that the list is still there under **To-do lists**.

## Related

- [Agenda card](agenda.md)
- [Right now card](right-now.md)
- [The pop-up](../popups/README.md)
