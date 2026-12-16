# Making Halcyon easier to work with

A review of Halcyon 1.1.0 (2026-12-16), for two groups of people:

- **the maintainer**, adding cards, device panels, themes and fixes;
- **users** who build their own dashboards, cards and themes.

The list is ranked. Quick wins (small jobs with little risk) come first, then medium jobs, then large ones. Each item says what to change, why it helps, how big the job is and what could go wrong. Paths are relative to the repository root. `cards.js` is short for `custom_components/halcyon/frontend/halcyon-cards.js`, and the other front-end files are shortened the same way.

## Where things stand

| Part | Size | Notes |
| --- | --- | --- |
| `cards.js` | 2,370 lines, 235 KB | 18 cards, the pop-up, the device panels, two dashboard layouts, `Halcyon.report()` and every card's CSS, all in one file |
| `halcyon-ui.css` | 950 lines, 102 KB | styles for Home Assistant's own pages and the per-style card rules; 660 `!important` |
| `themes/halcyon.yaml` | 2,924 lines | 10 themes, 19 light or dark blocks of about 125 lines each |
| `halcyon-ui.js`, `halcyon-theme-menu.js` | 162 and 123 lines | they hand CSS to shadow roots, and draw the theme menu |
| `__init__.py` | 253 lines | static files, themes, `halcyon-extends`, the start page |
| Tests | 1 file | `tests/install_test.py`, run in CI on stable and beta |

What already works well: cards are plain custom elements with a small base class, `data-act` removes most event code, the `/*@ tag */` CSS blocks reach into shadow roots without card-mod, `css:` and `color:` work on every card, `Halcyon.report()` gives useful bug reports, and the install test covers the risky Python parts (themes surviving "Reload themes", the start page patch, reload of the entry).

---

## Quick wins

### 1. Make "Reload Halcyon" pick up JavaScript edits

**What.** In `async_setup_entry` (`custom_components/halcyon/__init__.py:49-55`), `_compress` only runs on the first setup of a run. Move the `_compress` call out of the `if not state.get("static")` guard, so it runs on every setup. It already compares contents and only writes changed files (`__init__.py:84-96`), so a repeat run costs little. Then use a short hash of each file's contents in the `?v=` part of its address (`__init__.py:59`) in place of `VERSION`.

**Why.** Home Assistant sends the `.gz` copy to any browser that accepts gzip. Today an edited `halcyon-cards.js` copied into a running Home Assistant keeps being sent as the old `.gz` until a full restart, and restarting the demo wipes its entities. The address also stays `?v=1.1.0`, so the browser keeps its cached copy until a hard refresh, and the phone app needs "Reset frontend cache". With both changes, the loop for a JS edit becomes: copy the file, reload the Halcyon entry (Settings or the `homeassistant.reload_config_entry` action), refresh the page. No restart and no lost demo entities. Users also never need a hard refresh after an update, which removes step 1 of `docs/reporting-problems.md`.

**Size.** Small. **Risk.** Low. The install test already checks that a reload works (`tests/install_test.py:91-93`). Check once that a reload removes the old addresses before adding the new ones (`__init__.py:67-71` does this).

### 2. Check JavaScript, CSS and YAML in CI

**What.** Add one CI job that needs no Home Assistant:

- parse each script: `node --check` on a `.mjs` copy of each file (`halcyon-cards.js` uses `import.meta`, so it must be checked as a module);
- load `halcyon.yaml` and check every theme has the same token names in light and dark;
- split `halcyon-ui.css` on `/*@` the same way `halcyon-ui.js:118-126` does, and fail on a block with no tag or an unclosed comment.

**Why.** The install test only checks that each file is served and is over 1,000 bytes (`tests/install_test.py:58-62`). A missing bracket in `halcyon-cards.js` passes every check today and breaks every card for every user. A theme that forgets a token in one mode is also easy to miss by eye in a 2,900-line file.

**Size.** Small. **Risk.** None to users; CI only.

### 3. Show a clear message inside a card when something is wrong

**What.**

- Wrap the `_html()` call in `HalcyonCard._paint` (`cards.js:129-139`) in `try`/`catch`. On an error, draw a small tile with the card's name, the message, and "Run Halcyon.report() in the browser console", and log the error once.
- Make the "not found" messages say what to do: "sensor.x is not in Home Assistant. Check the ID, or pick it in the card editor." They are repeated at `cards.js:327`, `465`, `581`, `803`, `984`, `1065`, `1636` and `2216`; move them into one base-class method.
- In `_check`, also check the domain: a light given to the weather card now gets past `cards.js:294` and draws a half-empty card.
- Warn once in the console about option names the card does not know, by comparing the config against the names in `getConfigForm()` plus the shared ones (`type`, `color`, `color_ink`, `css`, `more_info`, `grid_options`, `view_layout`, `visibility`). `forcast: true` is now ignored without a word.

**Why.** Today an error inside a card while drawing is thrown from `set hass` (`cards.js:100-103`). The card stays blank or stale, and the only trace is a red line in a console most users never open. A message in the card is what most people need to fix their own config.

**Size.** Small. A few lines in the base class. **Risk.** Low. Keep the error tile plain so it reads well in every theme.

### 4. Fix stale text and move version notes to a changelog

**What.** Update these, and add a `CHANGELOG.md` for the history now kept in comments:

- `README.md:333` says Halcyon "loads as two small files"; it is three scripts and a style sheet.
- `__init__.py:80` says the cards file is 136 KB; it is 235 KB.
- `cards.js:2` lists 15 cards; there are 18 (Control, Remote and Network are missing).
- `themes/halcyon.yaml:4-9` lists 6 of the 10 themes; `halcyon.yaml:31-32` lists 4 of the `halcyon-style` values, while the CSS also uses `glass`, `condensed`, `minimal` and `monochrome`.
- The README card table leaves out some options, such as `name`, `area`, `weather` and `remote` on the Control card (`README.md:92` against `cards.js:1513-1525`).
- Comments carry version and date notes ("v8", "v9 (2026-12-15)") at `halcyon-ui.js:1-6`, `halcyon-ui.css:605` and `639`, and `halcyon.yaml:1` and `31`. They belong in the changelog; the comment should say what the code does now.

**Why.** The comments and the YAML header are what a contributor reads first. When they are out of date, every claim in them has to be checked against the code. A changelog also gives users release notes to read before they update.

**Size.** Small. **Risk.** None.

### 5. Remove dead CSS and tokens

**What.** Some CSS waits for a script that is not in the repository. `halcyon-ambient.js` is named at `halcyon-ui.css:142`, `605` and `639`. Nothing sets `data-halcyon-daypart` or builds `#halcyon-nav`, so `halcyon-ui.css:605-609` and `639-644` never apply, and the `halcyon-ambient` token (set 20 times in `halcyon.yaml`) does nothing. `halcyon-kit: 2` (`halcyon-ui.css:607`, 9 times in the YAML) is described as switching on "the v8 rules"; check whether any theme runs without it, and if none does, drop the switch. Keep the `halcyon-nav-on` tokens: the cards and the theme menu use them.

**Why.** Dead rules and tokens cost time for anyone who tries to understand or change the themes, and the token list in the README cannot be complete while some tokens do nothing.

**Size.** Small. **Risk.** Low. Check first that no private install, such as your own test install, still loads a `halcyon-ambient.js` of its own.

### 6. Unit tests for short themes, without Home Assistant

**What.** Move `_rgb`, `_swap` and `_extend` (`__init__.py:159-227`) into a `themes.py` that imports nothing from Home Assistant, and add `tests/test_themes.py` for pytest: a short theme with one accent, one with modes of its own, a chain of two short themes, a loop, a missing base, and a changed number that must not rewrite other values. Also add a short theme to the install test's `configuration.yaml` (`.github/workflows/validate.yml:44`, which now only adds a plain theme called `Mine`), and check it comes out full.

**Why.** `halcyon-extends` is the main way users make themes, and its rules (which keys follow a changed colour, how modes combine) are subtle. Today nothing tests it, and checking a change means a Home Assistant restart. Pure functions run in a second on any computer.

**Size.** Small. **Risk.** Low.

### 7. One list of built-in themes

**What.** The ten names are written out in `halcyon-theme-menu.js:6`, counted as 10 in `tests/install_test.py:51` and `75`, and described in the YAML header. Let the menu read the order from the themes themselves, for example a `halcyon-order` token on each built-in theme, and let the test count the themes in `halcyon.yaml`.

**Why.** Adding an eleventh theme now means editing three files, and forgetting the menu leaves it under the user's own themes.

**Size.** Small. **Risk.** Low.

### 8. Write a contributor guide

**What.** Add `CONTRIBUTING.md` (or `docs/development.md`) with:

- where everything lives (the table at the top of this page);
- the developer loop after item 1, and the commands to run the install test locally, taken from `.github/workflows/validate.yml:37-48`;
- the `/*@ tag */` block format, including `*` and `*-card` (`halcyon-ui.js:1-6`), and the rule that per-style CSS goes inside `@container style(--halcyon-style: ...)`;
- a checklist for a new card: class, `getConfigForm`, `getStubConfig`, `_check`, CSS, the `CARDS` list (`cards.js:2345`), the README table, and `POPUP_CARD` if it should open in the pop-up;
- a checklist for a new device panel (see item 13);
- a checklist for a new theme: YAML block, menu (item 7), README, screenshot;
- the house rules: as little JS as possible, no load-in or size animations, `main` is protected and changes go through pull requests with the four checks green.

**Why.** None of this can be learned from the README, which is written for users. A contributor today has to read all 2,370 lines of `cards.js` to find out how a card is wired up.

**Size.** Small. **Risk.** None.

### 9. Document the card API and every token

**What.**

- `docs/card-api.md`: the whole `Halcyon.Card` contract. The README (`README.md:315-327`) shows `_deps` and `_html` only. Users also need `_extra`, `_act`, `_check`, `getConfigForm`, `getStubConfig`, `getGridOptions`, static `css`, the helpers (`_s`, `_name`, `_short`, `_state`, `_icon`, `_call`, `_toggle`, `_more`, `_pick`), and `data-act="call"` with `data-data` (`cards.js:163-172`). Say which of these are kept stable between releases: they all start with `_`, so today any rename is a silent break for users.
- `docs/tokens.md`: every token, what it sets and its value in Modern. The README lists about 20 of the 61 (`README.md:299-308`), and the full list it points to (`halcyon.yaml:11-33`) is out of date (item 4).
- The dashboard layout options are documented only in a code comment (`cards.js:1923-1932`) and in the YAML example in the README. Give them a table: option, type, default, example.

**Why.** Users who build their own cards and themes now have to read the source, and the README calls Halcyon a framework to build with.

**Size.** Small to medium. **Risk.** None. Writing the stable list is a promise, so keep it short.

### 10. Make the base class do the repeated work

**What.**

- Four cards repeat the same "reload every N minutes" check in `set hass` (`cards.js:699`, `787`, `1022`, `2166`). Add one helper, such as `this._every(10 * 60e3, () => this._load())`.
- Timers made in `connectedCallback` and cleared in `disconnectedCallback` are repeated (`cards.js:207-208` and in the Control card). A base-class `_tick(ms)` that starts and stops with the card would cover them.
- The "not found" state (item 3).

**Why.** Less code in each card, and users who write their own cards get the same helpers.

**Size.** Small. **Risk.** Low, if the change is checked card by card in the gallery (item 11) or the demo.

### 11. Stop polling where an event exists

**What.** `halcyon-ui.js:143-149` checks every 4 seconds whether a Halcyon theme is on. The pop-up redraws every 400 ms (`cards.js:1892`). Listen for theme changes instead (the theme menu already fires `settheme`, `halcyon-theme-menu.js:85`, and Home Assistant updates `hass` on the page), and give the pop-up `hass` the same way cards get it.

**Why.** Switching from a Halcyon theme to another can leave Halcyon's CSS on for up to 4 seconds, which looks like a bug when testing themes. Timers also make the code harder to follow and to test.

**Size.** Small. **Risk.** Low to medium: Home Assistant does not have one documented event for a theme change, so keep a slow fallback check.

### 12. Let users register their own cards in one line

**What.** Add `Halcyon.define(tag, cls, { name, description })`, which defines the element and adds it to "Add card" (the same code as `cards.js:2365-2369`). Add `Halcyon.ready`, a promise that resolves when `window.Halcyon` exists, and use it in the README example.

**Why.** A user's own card file can load before `halcyon-cards.js`. Then `Halcyon.Card` is undefined and the card fails with an error that says nothing about Halcyon. And cards defined as in the README (`README.md:324`) never show up in "Add card".

**Size.** Small. **Risk.** Low.

---

## Medium jobs

### 13. One registry for device panels

**What.** A new kind of device panel now touches at least six places in `cards.js`: the domain list in `getConfigForm` (`1515`), `CTL_SECTIONS` (`1491-1493`), a `_<domain>Blocks` method (`1642-1783`), `POPUP_CARD` (`1093`), the pop-up height map (`1870`), and often a label map (`1485-1490`). Replace these with one object per kind:

```js
PANELS.fan = { domains: ["fan"], sections: [...], popupHeight: "0", blocks(s) { ... } };
```

The editor's domain list, the pop-up and the defaults then all read from `PANELS`.

**Why.** Adding a panel becomes one block of code in one place. Forgetting the pop-up map or the editor list, now easy to do, stops being possible.

**Size.** Medium. **Risk.** Medium: the Control card is the biggest card. Check every panel kind before and after.

### 14. A card gallery that runs without Home Assistant

**What.** Add `dev/gallery.html` at the repository root (outside `custom_components`, so it is not shipped). It loads `halcyon-cards.js` with a fake `hass` built from a JSON file of sample states, entities, devices and areas, a `callService` that only logs, and a `formatEntityState` that returns the state. Simple stand-ins for `ha-card`, `ha-icon` and `ha-state-icon` are enough. A small Python script turns `halcyon.yaml` into CSS custom properties, one class per theme and mode, so a picker can switch between all ten themes in light and dark. Open it with `python3 -m http.server`.

**Why.** It turns "copy into the container, reload, refresh" into "save and refresh", in any browser, with no Home Assistant at all. It shows every card in every theme on one page, so a CSS change can be checked against all 20 looks at once. Contributors without a Home Assistant install can work on cards. It is also the base for visual tests (item 15).

**Size.** Medium. **Risk.** Low for users, since it is never shipped. The stand-ins must stay close to what Home Assistant really passes. The JSON can be made from a real `Halcyon.report()`.

### 15. Screenshots in CI

**What.** Step one: a Playwright job opens the gallery (item 14) for each theme in light and dark and uploads the screenshots as a CI artifact on every pull request. Step two, once those are stable: compare them to images kept in the repository and fail on a large difference. Turn the weather videos off in tests (the cards already have stills, `cards.js:26`) and wait for the bundled fonts to load.

**Why.** Most Halcyon changes are visual, and a change for one style can break another: 29 `@container style(...)` rules sit in `halcyon-ui.css` alone. Screenshots of all 20 looks show such a break in the pull request, before anyone has to look on a phone.

**Size.** Medium. **Risk.** Medium: screenshot tests can be flaky (fonts, timing, scrollbars). Step one has no flakiness to worry about, because it never fails.

### 16. A demo setup whose entities survive a restart

**What.** Add `dev/docker-compose.yml` with a config folder kept on disk, holding the `demo` integration plus packages of template sensors, `input_*` helpers and template devices that copy the cases the cards care about: an AC with power and humidity sensors, a purifier, a TV with a remote, a vacuum, network speed sensors. Mount `custom_components/halcyon` read-only from the checkout, so there is nothing to copy. This is a new setup next to the existing `halcyon-demo` container, not a change to it.

**Why.** The entities live in YAML, so a restart no longer wipes them, and with item 1 most edits need no restart at all. The same config can be used for the install test and for screenshots on a real Home Assistant.

**Size.** Medium. **Risk.** Low.

### 17. Put `halcyon-ui.css` in order

**What.** The same tag gets several blocks in different parts of the file. `hui-root` is at `halcyon-ui.css:2`, `397`, `635` and `790`; `ha-sidebar` at `36`, `477`, `655` and `696`; `:root` at nine places from `584` to `725`. Rules for one style are spread out: Glass has 16 separate blocks between `648` and `780`, and Dot has 8. Reorder the file into two parts: (1) Home Assistant's pages, one block per tag, and (2) one section per style, with all of Glass together, all of Dot together, and so on. Add a short index at the top. `halcyon-ui.js` already joins blocks with the same tag (`halcyon-ui.js:123`), so moving a block does not change where it is applied.

**Why.** "Where are the Glass rules?" and "what does Halcyon change on the sidebar?" each have one answer. A new style becomes one new section at the end of the file.

**Size.** Medium. **Risk.** Medium: within one tag, the order of rules decides which one wins, and the file has 660 `!important`. Do it as a pure move, with no rule changes, and compare screenshots before and after (item 15, or by hand on the demo).

---

## Large jobs

### 18. Split `halcyon-cards.js` into source files, and still ship one file

**What.** Keep the sources in `src/cards/<name>.js` with a real `<name>.css` beside each, plus `src/base.js`, `src/popup.js`, `src/panels/*.js` and `src/layouts.js`. A small Python script with no dependencies joins them into the shipped `halcyon-cards.js` in a fixed order, putting each CSS file into its card's `static css`. CI runs the script and fails if the shipped file differs from what the sources give.

Shipping native ES modules (`import` of each card) is the other option. It avoids the build step, but it means about 25 requests per page and would need a version on every `import` address, or browsers would keep old copies. Joining files is simpler for users.

**Why.** Each card can be read, reviewed and changed on its own. Card CSS sits in real CSS files with syntax colouring and linting. Today a card's CSS is a string in the JS, and its per-style rules sit in `halcyon-ui.css` under `/*@ *-card */` (`halcyon-ui.css:72`, `803-950`). Pull request diffs become small and easy to review.

**Size.** Large: a mechanical move of 2,370 lines. **Risk.** Medium. Do it in one pull request that moves code without changing it, and check that the joined output is byte for byte the same as today's file, apart from whitespace.

### 19. Write themes as tokens only, and derive Home Assistant's colours

**What.** About 104 of each mode's 140 to 170 keys are Home Assistant's own variables. Most of them are plain copies of a token: 76 of 104 in Mono light, 61 of 104 in Modern light, as a hex or as "r, g, b". Home Assistant needs plain colours there, so they cannot simply be `var(--halcyon-...)`. Write the built-in themes as tokens only, plus a single shared table of "Home Assistant variable = token, or rgba of token at x%", and produce the full themes from that table. This can run in a build script whose output CI checks, or when the integration loads, next to `_extend`. Built-in themes can also start using `halcyon-extends` themselves: Night is a darker Modern.

**Why.** A built-in theme shrinks from about 300 lines to about 60, made of design decisions only. A new built-in theme is a short file. A fix to how Home Assistant's dialogs are coloured is one line in the table, not 19 edits. Users' short themes and the built-in ones then work the same way.

**Size.** Large. **Risk.** Medium: roughly a third of Home Assistant's variables are not plain copies and need a decision each. Compare the produced themes key by key against today's `halcyon.yaml` before switching.

### 20. Translations

**What.** All text is English and written into the code: greetings (`cards.js:231`), summaries (`cards.js:213-215`), labels (`cards.js:519-521`, `1485-1490`) and editor labels in every `getConfigForm`. Move the text into one table per language, chosen by `hass.locale.language`, with English as the fallback, and say in the contributor guide how to add a language.

**Why.** Many Home Assistant users run it in another language, and today Halcyon cards are the English part of their dashboard. A table also makes it easy for users to change a label.

**Size.** Large. **Risk.** Low per string, but there are many strings, and longer words in other languages will not always fit layouts sized for English.

### 21. Decide what the Climate and Vacuum cards are for

**What.** The Climate card (`cards.js:444`) and the Vacuum card (`cards.js:1054`) overlap with the Control card's climate and vacuum panels (`cards.js:1642`, `1725`). Choose one of: (a) document when to use which, (b) make the small cards thin wrappers around the panel with fewer sections, (c) deprecate them.

**Why.** Two ways to show the same device means fixes have to be made twice, and users have to guess which card to use.

**Size.** Medium to large, depending on the choice. **Risk.** Medium for (b) and (c), because users' configs must keep working.

---

## Suggested order

Items 1 to 3 together make edits safe and fast to see: an edit shows after a reload, CI catches a broken file, and users see what is wrong in the card itself. Items 4 to 12 are short, independent pull requests. Item 14 (the gallery) pays off for items 13, 15, 17 and 18, so it is worth doing before any of them.
