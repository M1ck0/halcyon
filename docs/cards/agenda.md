[Docs](../README.md) › [Cards](README.md) › Agenda card

# Agenda card

Your next events, from one calendar or several.

<img src="../screenshots/card-agenda.webp" width="420" alt="The Agenda card with the next events">

## Basic example

```yaml
type: custom:halcyon-agenda-card
entities: [calendar.family]             # calendars
days: 7
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entities` | list of entities (calendar) | Your calendars |
| `days` | number | How many days ahead it looks. Empty: 7 |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **No events show.** The card looks `days` ahead, 7 unless you set it. Raise it if your next event is later.

## Related

- [People card](people.md)
- [Welcome card](welcome.md)
