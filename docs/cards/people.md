[Docs](../README.md) › [Cards](README.md) › People card

# People card

Who is home, for people or device trackers.

<img src="../screenshots/card-people.webp" width="420" alt="The People card showing who is home">

## Basic example

```yaml
type: custom:halcyon-people-card
entities: [person.ana, person.sam]      # people or device trackers
```

## All options

| Option | Takes | What it does |
| --- | --- | --- |
| `entities` | list of entities (person, device_tracker) | The people, or their device trackers. [Drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor to change their order |
| `detail` | true/false | Everything this card can show, as in its pop-up: a whole page |
| `zones` | list of zones | Empty: every zone |
| `hours_to_show` | number | How far back the map goes |

It also takes the [options every card shares](shared-options.md).

## When something doesn't work

- **Someone is always in the same place.** Their phone needs the Home Assistant app with location set to *Always*. The editor's [What this card needs](../dashboards/visual-editor.md#what-this-card-needs) box checks for a phone for each person.

## Related

- [Security card](security.md)
- [People, places and trackers in a pop-up](../popups/README.md#what-opens-for-each-kind-of-device)
