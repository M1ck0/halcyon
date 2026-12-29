[Docs](../README.md) › [Adaptive card](README.md) › All Adaptive card options

# All Adaptive card options

Every option of `custom:halcyon-adaptive-card` in one place. They work the same in a [pop-up](../popups/your-own.md) and as the `side` of a [Page card](../cards/page.md).

## The card

| Option | Takes | What it does |
| --- | --- | --- |
| `device` | device ID | The device this card is about. You can also pick just one switch or reading below |
| `entity` | entity (climate, water_heater, humidifier, fan, media_player, remote, vacuum, cover, valve, lock, switch, input_boolean, light, select, number, sensor, binary_sensor, update, camera, input_datetime) | Empty: picked for you from the device |
| `name` | text | Your own name for the card. Empty: the device's |
| `area` | text | Empty: the room |
| `profile` | one of `auto`, `none`, `ventilation` | A kind it knows gets a picture of its own, such as the air flow of a ventilation unit |
| `tiles` | list of entities | Empty: picked from the device. Set: only these, in this order |
| `rows` | list of entities (select, input_select, number, input_number, switch, input_boolean, light, fan, siren, valve, lock, button, input_button, scene, script) | Dropdowns get a row each, a number gets − and +; switches, lights, locks and scenes share one. A lock locks or unlocks |
| `picture` | picture | Upload one, or pick it from your media |
| `picture_alt` | text | Read out by screen readers. Empty: the picture is only decoration |
| `picture_style`, `picture_focus`, `picture_dim`, `picture_fade`, `picture_height` | | How the picture sits and looks, with no CSS. See [Your own picture](picture.md) |
| `head_action` | action (like `tap_action`) | What the round top button does |
| `head_action_on` | action (like `tap_action`) | What it does while the device is on or busy |
| `head_icon` | icon (`mdi:...`) | Its icon |
| `head_icon_on` | icon (`mdi:...`) | Its icon while on |
| `head_states` | YAML object | Per state: `{ <state>: { action..., icon, name } }`, ahead of the two above |
| `head_actions` | YAML list | By condition: `{ entity, state, not_state, action..., icon, name }`. The first one that holds is used, ahead of all of the above. See [Another entity first](buttons-and-actions.md#another-entity-first) |
| `head_name` | text | What a screen reader calls it |
| `actions_inline` | true/false | Covers and valves: up, stop and down sit in the head, to the right of the name, in place of the Move row. With `sections: [head]` the card is a single row. See [Up, stop and down in the head](blocks.md#up-stop-and-down-in-the-head) |
| `sections` | a list, in order, of any of `head`, `hint`, `alert`, `status`, `profile`, `picture`, `target`, `tiles`, `modes`, `fan`, `swing`, `presets`, `speed`, `suction`, `actions`, `options`, `now`, `apps`, `remote`, `buttons`, `bars`, `flow`, `links`, `updates`, `lists`, `rooms`, `picks`, `water`, `parts`, `camera`, `scale`, `chart`, `control`, `use`, `usage`, `more` | Empty: the usual ones for this kind of device. Or [drag them](../dashboards/visual-editor.md#drag-to-change-the-order) in the editor. A block can be `{ part: buttons, visibility: [...] }`, to show it only while [its conditions](../cards/shared-options.md#show-an-item-only-sometimes) hold |
| `buttons` | list | `{ name, icon, tap_action, when, when_entity, visibility }`; older `action` + `data` still work |
| `buttons_title`, `bars_title`, `links_title`, `groups_title`, `updates_title`, `flow_title` | text | A heading over that block. `buttons_title: ""` and `links_title: ""` leave it out |
| `bars` | list | `{ entity, name, min, max, warn_below, warn_above }`; min and max default to 0 and 100 |
| `bars_sort` | `asc` or `desc` | `asc` puts the lowest first |
| `bars_style` | `slim` | Thinner bars |
| `alerts` | list | `{ entity or entities, state, above, below, title, text, icon }`. With one `entity`, an alert needs `state`, `above` or `below`, or it never shows; `{name}`, `{names}`, `{value}`, `{count}` are filled in |
| `ok` | `{ title, text, icon, color }` | The line shown when no alert holds |
| `links` | list | A row each that opens a page or app, with a reading and a dot that is green while `ok` holds |
| `lists` | list | Ranked lists with bars, from a sensor attribute or Pi-hole (`source: pihole`) |
| `groups` | list | A box each, such as a machine with its load as bars and a dot: green on, grey off, red down. `{ name, icon, entity, text, text_entity, text_format, off_text, color_on, color_off, color_down, bars }`: `text` is the line while on and `off_text` while off or down, both can be templates; `color_*` set the dot's (and the icon's) colour per state. See [Boxes](blocks.md#boxes-a-line-and-a-dot-that-follow-an-entity) |
| `updates` | `true` or a list | Updates waiting to install |
| `flow` | `true`, or `{ solar, grid, battery, battery_level, home, grid_invert, battery_invert }` | Power right now: solar, battery, grid and home. `true` takes the sensors from Home Assistant's Energy settings. See [Power right now](blocks.md#power-right-now) |
| `weather` | entity (weather) | The weather entity for the Outside tile |
| `remote` | entity (remote) | For a TV. Empty: the one on the same device |
| `camera` | entity (camera) | A live picture that belongs with the device. It [says what's wrong](../cards/camera.md#when-something-doesnt-work) when it can't load, and a tap tries again |
| `icon` | icon (`mdi:...`) | The card's icon |
| `entities` | list of `{ entity, place, name, icon, role, title }` | The entities you want different, and ones from other devices. See [What it shows](entities.md) |
| `auto` | true/false | `false` shows only what you list |
| `status` | text or a template | Your own words for the line under the name |
| `rows_title` | text | The heading over the rows. Empty: Options. `rows_title: ""` leaves it out |
| `status_title` | text | The heading over the status chips. Empty: Status |
| `favorites`, `favorites_title` | list, text | What to play with one tap, and its heading. See [Favourites under a player](../popups/your-own.md#favourites-under-a-player) |
| `pins` | list | The readings on your picture. See [Your own picture](picture.md) |
| `card` | `adaptive`, `control` or another card's name | In a pop-up only: which card it shows. See [Your own pop-ups](../popups/your-own.md) |
| `close` | true/false | Used by the pop-up: adds a Close button |

It also takes the [options every card shares](../cards/shared-options.md).

## For one kind of device

| Kind | Options | Explained in |
| --- | --- | --- |
| Vacuums | `rooms`, `rooms_title`, `parts`, `picks`, `picks_run`, `picks_title`, `water`, `mop`, `room`, `duration`, `suction_names` | [Vacuums](kinds-of-device.md#vacuums) |
| TVs and players | `apps`, `apps_style`, `app_icons`, `now`, `now_seek`, `now_apps`, `lookup`, `artwork`, `commands`, `media`, `keyboard`, `touchpad`, `speakers` | [The TV pop-up](../popups/tv.md#all-options) |
| A room's temperature | `climate`, `climate_name`, `climate_short`, `comfort`, `scale`, `humidity`, `humidity_off`, `locale` | [A room's temperature](kinds-of-device.md#a-rooms-temperature) |
| An energy meter | `power`, `home`, `tariff`, `price`, `chart_color`, `control`, `control_path`, `control_name`, `control_icon`, `locale` | [An energy meter](kinds-of-device.md#an-energy-meter) |
| The grid's carbon intensity | `carbon`, `home`, `locale` | [The grid's carbon](kinds-of-device.md#the-grids-carbon) |

`humidity` also works for an air conditioner or a heater. `locale` is a language for days and times, such as `en-GB`; empty, it's your profile's language.

## Related

- [Blocks](blocks.md): what each block in `sections` is
- [All options as data](../card-reference.json), for tools
