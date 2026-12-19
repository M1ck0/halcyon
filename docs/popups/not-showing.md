[Docs](../README.md) › [Pop-ups](README.md) › When your pop-up doesn't change

# When your pop-up doesn't change

You set `popups`, but a tap still opens the usual panel. One of these is the reason. They are in the order people run into them.

## `tap_action: null`

A button with `tap_action: null` is left out without a word, so the pop-up looks exactly as it did before. Open the card's code editor and look for this:

```yaml
buttons:
  - name: Kitchen
    tap_action: null                      # wrong: the action ended up beside it
    action: perform-action
    perform_action: script.clean_kitchen
```

It happens when the lines under `tap_action:` lose their indent, for example when YAML is pasted from a chat or a forum post. Home Assistant then saves the empty `tap_action:` as `null`. Put the action on one line, which no paste can break:

```yaml
    tap_action: {action: perform-action, perform_action: script.clean_kitchen}
```

## The buttons only show in some states

`when: [docked, idle]` shows a button only while the entity is in one of those states. A vacuum that is cleaning, returning or paused hides those buttons, which is usually what you want. Check the state under **Developer tools > States**, then take `when` out or add the states you need. `when_entity` makes a button follow another entity's state.

## Other things to check

- **The entity ID under `popups`** must match exactly, `vacuum.robot` and not the name you see on the tile.
- **`popups` sits at the top level of the card**, at the same indent as `entities`.
- **The change was saved.** On the Halcyon Home dashboard, press **Take control** first, or nothing you change is kept.
- **`more_info: home-assistant`** on a card sends every tap to Home Assistant's own dialog. Remove it.
- **Edit mode is off.** With the pencil on, a tap opens the card editor instead.
- **The page is up to date.** Reload without the cache: Ctrl+Shift+R on a computer, or close the app on a phone.

## See what Halcyon loaded

Run this in the browser console on that dashboard. It opens the pop-up with every option the page knows for it:

```js
Halcyon.popup("vacuum.robot")
```

## Related

- [Your own pop-ups](your-own.md)
- [Report a problem](../help/report-a-problem.md)
