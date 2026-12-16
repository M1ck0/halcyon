# Changelog

What changed in each release. Halcyon needs Home Assistant 2026.12 or newer.

## Unreleased

## 1.3.0 (2026-12-16)

### Easier to read

- **Easier to read in every theme.** Text now meets the WCAG AA contrast level (4.5:1 for normal text, 3:1 for large text) in all ten themes, light and dark, on dashboards, Home Assistant's own pages, the Halcyon pop-up and Home Assistant's dialogs.
- **What changed to get there:** grey secondary text is darker in light themes and lighter in dark ones. Tactile, Dot and Condensed write dark text on their bright accent buttons. The coloured tiles in the pop-ups are a shade deeper. Warning text has its own darker yellow (`halcyon-warn-text`), and badges have a text colour that suits each theme (`halcyon-badge-ink`). The welcome card's sky has a darker veil behind the words, and its greeting stops before the sun or moon.
- **Glass dialogs are more solid,** so the dashboard behind them no longer shows through their text. A new token, `halcyon-glass-fill`, sets how solid they are. The Halcyon pop-up in Glass is a clear pane with a sheen and a strong frost (44 px), over a page that darkens towards the bottom instead of blurring.
- **Dialogs in the glass style** keep the page behind them sharp. `halcyon-scrim-filter` brings the frosting back.
- **Removed settings that did nothing:** `halcyon-ambient` and `halcyon-kit`. A theme of your own that still sets them works as before; Halcyon ignores them.

### Themes and loading

- **A theme per dashboard.** In Halcyon's options, give a dashboard its own theme (`halcyon-home=Halcyon Glass`). It shows that way for everyone, in their own light or dark, while other pages keep each person's theme.
- **No Halcyon styling on other themes while the page loads.** Before, if you had used a Halcyon theme in that browser, Halcyon's look covered your current theme for the first few seconds after a reload. It now checks the theme Home Assistant saved in the browser from the first frame.
- **No jump on reload:** a dashboard with its own theme draws with that theme from the first frame, so cards no longer grow a moment after they appear.
- **Faster first draw:** Halcyon's scripts download alongside Home Assistant's own instead of after them.
- **Plays well with other themes' add-ons:** the theme menu steps aside when another theme menu is in the header, and the loading-screen colours are added to any other start-page change instead of replacing it.
- **Follow each person's style:** `halcyon-home=match` in the options shows a dashboard in each person's own Halcyon theme, or in the Halcyon theme with the same style name when they use a theme from another set. The theme menu then changes what the dashboard shows.
- **Font weights follow the theme in every card:** `halcyon-weight-shift` now reaches the cards too, and big numbers on device tiles take `halcyon-num-font`, `halcyon-num-weight` and `halcyon-num-spacing`.
- **`halcyon-less: on`** in a theme of your own hides the extra lines the way Minimal does; it used to be tied to the Minimal style name.
- **Busy tiles match their look:** a busy tile takes the colour of its kind, or the theme's art colour in the styled looks, and switches use the ink colour (the accent in Tactile).

### Phones

- **An app-like phone layout:** `halcyon: { phone_nav: [...] }` in a dashboard's configuration hides the top bar on phones and adds a floating bar of views at the bottom.
- **Welcome card header on phones:** `phone_head: true` puts the date, greeting, theme menu, a bell (`bell`: a page, with a dot while repairs are open) and your initials above the card.
- **A "now" card on phones:** `phone_now` shows inside and outside, what runs, what needs a look and the recent titles as posters while nothing plays.
- **More in the "now" card:** `notes` (rows of your own from a template, such as an AC cleaning itself), `comfort` (colder or warmer than you set it while the AC is off) and `while` on an alert (only while a vacuum is docked, say).
- **No top bar flash:** on a phone the top bar is hidden from the first frame instead of after a moment.
- **A compact player on phones:** a small poster, one line per fact, a thin bar and one row of controls.
- **Fits on phones:** the devices card keeps two readings per tile, page and control cards use less padding, a page card's named button moves under its title, the energy tiles fit their numbers, and a picture slot without `aspect` takes 62% of the screen height.
- **Phones:** when a dashboard's pages have icons, the tabs move to a bar of icons at the bottom, in reach of a thumb. On a computer those tabs show the name only. The page card keeps its card's shape on a phone (`aspect`).
- **Page tabs on a computer show only the name;** the icons stay for the bar at the bottom on a phone.

### Cards

- **Welcome card:** a greeting from a template, recently watched shows from a sensor when nothing plays, and a picture for each part of the day.
- **The welcome card plays:** `player: true` turns it into the player of whatever is on, with the remote beside it. On a phone the remote folds behind a button.
- **Welcome card plays apps too:** `now` (a sensor whose state is the title an app plays, with `status`, `app_id`, `subtitle` and `position` or `anchor`), `now_apps` (`[{id, name, icon, logo}]`) and `now_seek` (a script that returns an app's length and seeks in it). With `lookup: true` the player shows the poster, year, genres, rating, the episode's picture and name, and what comes next. `locale` also sets the clock (`en-GB` gives 24 hours).
- **Welcome card:** a chip takes `path`, so it opens a page instead of a pop-up.
- **Modes card:** runs your scripts and lights the button the dropdown helper points to; `options` renames a dropdown's options.
- **Modes card:** `style: chips` is one sideways row of pills without a panel, for the row under the player on a phone.
- **Devices card:** `colors: false` keeps one accent colour, and a tile can show what its player is playing.
- **Devices card:** `tabs: phone` shows the room tabs on phones only, and a device's written `room` name now groups it when it has no area of its own.
- **Network card:** `lead: speedtest` puts the speed test first.
- **Network card:** `style: totals` (data used per period, received and sent, with `upload` per row) and `style: cards` with `detail: true` (the line with its speed test, traffic over 1 hour, 24 hours or 7 days, data used, and a card of other sensors: `test_every`, `traffic_title`, `traffic_note`, `entities_title`, `entities_path`).
- **Security card:** the button takes `icon` and `icon_on` (shown while it is on).
- **Devices card:** `busy_color` gives a tile its own colour while it is busy, and the switches say what they do to screen readers ("Turn the TV off"); an offline device's switch is dimmed and can't be pressed.
- **Devices card `looks`:** a tile can change its icon and busy colour with its state, such as a pause icon, an app's icon or purple while a vacuum goes home.
- **Time left on an app:** `format: remaining` on a reading from the welcome card's `now` sensor shows the minutes left in the episode or film.
- **Camera card can open a page** (`navigation_path`, or a `tap_action` that navigates, which it used to ignore).
- **Readings as Home Assistant shows them,** with its rounding and units, and `format: bytes`, `format: duration`, `scale`, `precision` and `states` (`{0: OK}`) for sensors that give raw numbers. A device that drops off says "Offline".
- **Names everywhere:** energy devices, network data and the security button take `{entity, name}`.
- **Times follow your profile** (12 or 24 hours) everywhere.

### Whole pages

- **Whole pages from one card:** the energy card with `detail: true` (tiles, day and cheap rate, Today, Week and Month, where it went) and the people card with `detail: true` (the map, a route of 0 to 24 hours, people and places).
- **Whole pages from one card:** `halcyon-page-card` puts any card (a camera, a 3D plan, a device panel) next to a device panel, with a header and a status line.
- **Page card:** `joined` (the side cards share one panel), `button: {style: pill}` (an On or Off pill), `long` and sticky columns. Device panels: a `title` section with an On or Off pill, and `format: short` (9.6k, 1.3M) for any reading.
- **Energy page:** rows and the side panel sized like the rest of the page; the side panel no longer stretches to the bottom; `foot` takes a template.
- **Media page:** the media card with `detail: true` shows what you watched last with Resume, Mark watched and Remove, filters by kind, and Continue watching and Watched.
- **Media page:** `lookup`, `now`, `now_app`, `subtitle`, `status_on`, `status_off`, `play_where`, `icon` and `locale`. The page leads with what is on the TV, with its backdrop, logo and details, then Continue watching with each episode's picture.
- **Media page says what happened.** Play shows "Starting on TV" on its button and a short line at the bottom of the page, and so do Mark watched and Remove (`toast`, `busy`, `toast_off`). `confirm` takes your own words, and `when_watched` changes an action for titles already watched.
- **Looking things up:** `lookup: true` (media card and welcome card) sends titles from this browser to TVmaze, Wikipedia, Wikidata and metahub. Nothing is sent without it. Answers are kept in the browser (the newest 60).
- **Ad blocking page:** device panel blocks `pi_head`, `pi_hint`, `pi_tiles`, `pi_chart` (queries by hour), `pi_lists` (most blocked and most visited), `pi_devices`, `pi_answers` and `pi_types`, plus `watch` (`watch_title`, `watch_note`). They read the new `halcyon/pihole_stats` command, which needs one Home Assistant restart after updating; until then `pihole: {queries, ads, percent, cached, domains}` sensors fill the tiles.
- **Pi-hole lists are gentle on Pi-hole:** one session, logged out when Home Assistant stops, and a pause when Pi-hole says all its sessions are taken.

### Device panels and pop-ups

- **Device panels for anything:** `buttons` (any action, such as pausing ad blocking for 5 minutes), `bars` (readings as bars) and `alerts` (a line while a condition holds).
- **Device panels:** links to other apps, waiting updates, top lists from Pi-hole, machine groups, headings, number steppers, alerts over several sensors, an all-clear line, and tiles that count or show a share.
- **Device panels:** a `camera` section (the live picture), `icon` and `status` for the head, quiet fan speeds first, and targets without a needless ".0".
- **Device panels:** `rooms` (one tap cleans that room with its script, under **Clean one room**), `humidity` (a humidity tile that stays, with a dash, while the sensor is away), and `icon` and `status` for the head of any device. A purifier with a Manual mode shows its speeds only in that mode.
- **A room's temperature:** a device panel for a temperature sensor shows the reading on a comfort scale with the day's low and high, what to do about it, humidity, outside, today and the heater or air conditioner tiles, the last 24 hours as coloured bars with the hours it ran, and a button to its pop-up. Options: `climate`, `climate_name`, `climate_short`, `comfort` (`[20, 24]`), `scale` (`[14, 32]`), `humidity`, `humidity_off`, `locale`. Its blocks are `scale`, `chart` and `control`. Give the sensor `card: control` in `popups` to use it as the pop-up.
- **Icons that fit:** a switch in a device panel without an icon of its own gets one from its name (a leaf for Eco, a lock for Child lock, a monitor for Display, a coil for Extra heat), instead of a plain toggle. An icon you set, or one set in Home Assistant, still comes first.
- **Switches say what they do** ("Turn Air conditioner off" in place of "On or off"), and a device that is away keeps its switch, dimmed.
- **Vacuum parts can be reset.** Each part has a reset button when the vacuum offers one, found by name or set with `reset:`, and it asks first.
- **Page buttons have a name.** A round button without words is read out as "Power" (or your `label`) instead of "Button".
- **Pop-ups of your own:** `popups` on any card (entity to device panel options), `popup` on an `entities` item, `halcyon_popup_options` on a `fire-dom-event` and `Halcyon.popup(id, options)`. A switch or camera with options opens a device panel, and `css` styles one pop-up.
- **TV pop-up:** a hero with what is on in the app's colours, app tiles with logos (`apps` as `{id, name, icon, logo, color}`, `app_icons`, `apps_style: chips`), a lit D-pad and a volume bar. `now`, `now_seek` and `now_apps` show and seek what an app plays.
- **Weather pop-up:** the full forecast (a banner for the day you open, the hours, humidity, sun, wind and rain tiles, and the week). The weather card takes `detail`, `close` and `locale`.
- **Pop-up footer:** a quiet **All settings** line at the end that scrolls with the panel, so it no longer covers the last buttons. `footer: false` hides it, or give it your own words.
- **Pop-ups:** `footer_icon` sets the icon of the line at the end.
- **Device energy panel.** A device on the energy card opens a panel of its own: today and its share of the home, the cost of running it now, a curve over 24 hours, 7 days or 30 days, and the week, month, typical day and peak, with a button to its controls (`control`, `control_path`).
- **Energy devices find their power sensor** by name, so their panel shows the live use and its cost.
- **People and places** open Home Assistant's own dialog with their map and history, unless you give them options.

### Editing cards

- **Card editors are easier to read.** Each option has a short name with a line of help under it, instead of long names with notes in brackets. Related options fold away in groups (such as Now playing, Blocks, Speed test), and pairs sit side by side.
- **Nothing in the editor breaks on richer settings.** Chips and tiles with their own name or icon show their device and keep those settings when you add, remove or reorder them (they used to show "[object Object]"). A setting richer than its field, such as a background for each part of the day, opens as a small YAML box. A message with a template gets a code box that scrolls inside itself.
- **The page card's main card and side panel can be edited** in its editor, as YAML.
- **Editing a dashboard:** the dashboard's name, the pencil and a greyed Undo or Redo are readable on the light top bar, and Save reads as a button before anything changed.
- **Editing on a phone:** when the pages are in the bottom bar, "+" (add a page) is a round button at the end of that bar, instead of sitting alone on a second row at the top.
- **Editing on a tablet:** a card's editor shows the form and the live preview side by side from 700px wide, with the preview staying in view as you scroll (it used to sit a screen or more below the form). While editing, the page tabs are a little tighter so they fit in the bar, and the arrow to tabs past the edge is a round chip.
- **Editing on a wide screen:** pointing at a card while editing lays a light veil over it, with an outline that follows the card's rounded corners, instead of a heavy grey blur that hid which card it was.
- **Fixes:** the "By entity / By card" switch in Add card no longer spills its second tab past the end of the switch.
- **The Home layout settings** (Edit dashboard) use short names with a help line too: Rooms, Leave out, Name in the greeting.

### Docs

- **New guide: [the six-device card](docs/devices-card.md).** The All devices card from the Home layout, with every option for the status line, readings and pop-ups.
- **New screenshots of the card editor** in the Home layout guide: edit mode on a computer, the Devices card's settings, and the Welcome card's settings on a tablet. A new guide covers phones.
- **The readme is shorter,** with a list of guides. Cards, device panels, the pop-up, phones and making your own each have a page of their own, and the Home layout guide lists every dashboard option.

### Fixes

- **Large device tiles no longer run into each other** on a narrow card with a fixed height, such as the editor's preview. The names under readings show again, and the card scrolls if the tiles don't fit.
- **Fixes:** a sensor's pop-up no longer leaves an empty band under its line; a long value in a pop-up tile (a range like 20–28.8°) fits on a phone; on a tablet the player card grows to show its remote instead of cutting it off; the phone's bottom bar blurs what is under it, so a see-through style such as Glass stays readable; on a phone the Settings list no longer starts under the top bar; the theme menu no longer shows for a moment before another set's menu takes its place; a stat tile's title may run under its gauge instead of cutting off; subview tabs no longer show in the tab bar; a device panel inside a page card's side column no longer collapses; the D-pad's OK sits in the middle; whole watts show without a decimal.

### For contributors

- **A code of conduct and a pull request template,** so the repository's community checklist is complete.
- **A contributor guide,** [CONTRIBUTING.md](CONTRIBUTING.md): where things live, a test setup, the checks to run, the house rules, checklists for a new card, panel block, theme or option, and how pull requests and releases work.
- For contributors: the short-theme rules live in `themes.py` with their own tests (`python3 tests/test_themes.py`), and CI runs them along with a short theme in a real Home Assistant.

## 1.2.0 (2026-12-16)

- **Cards tell you what's wrong.** A card that can't draw shows its name, the error and what to do, instead of staying blank. A missing entity says what to check, a card given the wrong kind of device says so, and a misspelled option gets a hint in the browser console.
- **No more hard refresh after updates.** Each file's address changes with its contents, so a normal refresh gets the new version, in the browser and in the Home Assistant app.
- **Faster when you change Halcyon itself.** After editing a script, reload Halcyon and refresh. No restart needed.
- CI checks that every script parses, that themes set the same values in light and dark, and that the style sheet's blocks are well formed.

## 1.1.1 (2026-12-16)

- **Kiosk follows the address.** A dashboard opened with `?kiosk` stays in kiosk as you move between pages and after a reload. An address without `?kiosk` opens normally.

## 1.1.0 (2026-12-16)

- **Make your own theme in a few lines** with `halcyon-extends`: name a Halcyon theme to start from and set only what you change.
- **Your themes in the theme menu,** after the ten built-in ones. The menu scrolls when the list gets long.
- **Installing without GitHub:** download the release zip and copy `custom_components/halcyon` into your config.

## 1.0.0 (2026-12-16)

The first release: ten themes with light and dark, eighteen cards with visual editors, device panels in the Halcyon pop-up, two ready-made dashboards, Home Assistant's own pages restyled to match, and a theme menu in each dashboard header.
