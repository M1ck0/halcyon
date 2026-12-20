[Docs](../README.md) › [Adaptive card](README.md) › Buttons and actions

# Buttons and actions

Add your own buttons to an Adaptive card, and choose what its round top button does. A button can do anything Home Assistant's own cards can: run an action, toggle, open the entity, go to a page or open a link.

<img src="../screenshots/adaptive-own-actions-dark.webp" width="360" alt="A vacuum panel with a favourite area on the top button and a button for each room">

## Basic example

A vacuum that cleans a favourite area from the top button, pauses from the same button while it cleans, and resumes while it's paused:

```yaml
type: custom:halcyon-adaptive-card
entity: vacuum.robot
head_action:
  action: perform-action
  perform_action: script.clean_favourite_area     # a script that sends your vacuum to those rooms
head_action_on:
  action: perform-action
  perform_action: vacuum.pause
head_states:
  paused:                                         # a vacuum that's paused isn't "on", so it gets its own
    action: perform-action
    perform_action: vacuum.start
    icon: mdi:play
    name: Resume
head_icon: mdi:star
head_name: Clean favourite area
buttons:
  - name: Kitchen
    icon: mdi:silverware-fork-knife
    when: [docked, idle]                          # only while it's not cleaning
    tap_action: { action: perform-action, perform_action: script.clean_kitchen }
```

How a vacuum cleans one room depends on its integration, so the script holds that part. The integration's documentation in Home Assistant names the action to use.

## Your own buttons

List them under `buttons`:

| Option | Takes | What it does |
| --- | --- | --- |
| `name`, `icon` | text, icon | What's on the button |
| `tap_action` | an action | What it does, with the same settings as in Home Assistant. Without a target, it works on the card's entity |
| `when` | list of states | Shows the button only while the entity is in one of them |
| `when_entity` | entity | Reads the state of another entity in place of the card's |
| `visibility` | conditions | Shows the button only while Home Assistant's own conditions hold, such as a time or a reading above a number. See [Show an item only sometimes](../cards/shared-options.md#show-an-item-only-sometimes) |
| `lit` | `{ entity, state }` | Lights the button while that entity is in that state |
| `done` | `{ entity, state }` | Puts a check on the button while that entity is in that state. Without `state`: while it's on. See [A check for what's done](#a-check-for-whats-done) |
| `action`, `data`, `entity` | | The older way to name an action. It still works |

`confirmation: true` in a tap action asks before it runs. `buttons_title` puts a heading over the buttons.

## A check for what's done

`done` puts a check on a button, such as a room that was cleaned today. It works on `buttons`, and on a vacuum's [`rooms` and `picks`](kinds-of-device.md#vacuums):

<img src="../screenshots/adaptive-done-dark.webp" width="360" alt="A vacuum panel with a button for each room: the kitchen and the living room have a check, three rooms don't">

```yaml
type: custom:halcyon-adaptive-card
entity: vacuum.robot
sections: [head, hint, actions, rooms]     # the room buttons only show when rooms is in here
rooms_title: Clean one room
rooms:
  - script: script.clean_kitchen
    name: Kitchen
    icon: mdi:silverware-fork-knife
    done: { entity: binary_sensor.kitchen_cleaned_today }
  - script: script.clean_living_room
    name: Living room
    icon: mdi:sofa
    done: { entity: binary_sensor.living_room_cleaned_today }
```

The check needs something that's on once the job is done. If a date helper keeps when each room was last cleaned, a template sensor in Home Assistant's `configuration.yaml` compares it with today, and the check is gone after midnight:

```yaml
template:
  - binary_sensor:
      - name: Kitchen cleaned today
        state: "{{ states('input_datetime.kitchen_last_cleaned')[:10] == now().date() | string }}"
```

The helper has to hold a date, or a date and a time.

## The top button

| Option | Takes | What it does |
| --- | --- | --- |
| `head_action` | an action | What the round top button does |
| `head_action_on` | an action | What it does while the device is on or busy |
| `head_states` | an action by state, with `icon` and `name` | Its own action, icon and name in any state you list, ahead of the other two |
| `head_actions` | a list of actions, each with a condition, `icon` and `name` | The first one that holds is used, ahead of the other three. See [Another entity first](#another-entity-first) |
| `head_icon`, `head_icon_on` | icon | Its icons |
| `head_name` | text | What a screen reader calls it. Empty: Start and Pause |

### Another entity first

With `head_actions`, the top button can look at another entity. This printer is on a smart plug: while the plug is off, the button turns the power on, and once it's on, the same button pauses and resumes the print:

```yaml
type: custom:halcyon-adaptive-card
entity: sensor.printer_status
head_actions:
  - entity: switch.printer_power
    state: "off"
    action: perform-action
    perform_action: switch.turn_on
    target: { entity_id: switch.printer_power }
    icon: mdi:power
    name: Power on
head_states:
  running:
    action: perform-action
    perform_action: button.press
    target: { entity_id: button.printer_pause }
    icon: mdi:pause
    name: Pause
  pause:
    action: perform-action
    perform_action: button.press
    target: { entity_id: button.printer_resume }
    icon: mdi:play
    name: Resume
```

The card goes down the list and uses the first item that holds. When none does, `head_states`, `head_action_on` and `head_action` work as usual. An item takes the same settings as `tap_action`, and these:

| Option | Takes | What it does |
| --- | --- | --- |
| `entity` | entity | Whose state to look at. Empty: the card's entity. An action without a `target` works on this entity too |
| `state` | a state, or a list | Holds while the entity is in it, or in one of them |
| `not_state` | a state, or a list | Holds while the entity is in none of them |
| `icon`, `name` | icon, text | What the button shows, and what a screen reader calls it |

An item with neither `state` nor `not_state` always holds, so put it last. Keep the quotes in `"on"` and `"off"`: without them, YAML can read them as true and false.

## In the visual editor

The top button is under **Top button**, and buttons under **Your own blocks**. Both use Home Assistant's own action picker, which shows the fields each action needs. **Per state** takes `head_states` in YAML, and **By condition** takes `head_actions`.

<img src="../screenshots/editor-top-button.webp" width="560" alt="The Top button group in the editor, with Home Assistant's own action picker">

## When something doesn't work

- **A button is missing.** Either `when` hides it in this state, or its `tap_action` is empty. [When your pop-up doesn't change](../popups/not-showing.md) explains both.

## Related

- [Room buttons for a robot vacuum](../popups/your-own.md#room-buttons-for-a-robot-vacuum): the same buttons in the vacuum's pop-up
- [Blocks](blocks.md)
