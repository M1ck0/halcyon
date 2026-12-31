# Contributing to Halcyon

Thanks for helping. This page covers how to report things, how to work on the code, and what a pull request needs before it can be merged.

- [Ways to help](#ways-to-help)
- [Where things live](#where-things-live)
- [Set up a test Home Assistant](#set-up-a-test-home-assistant)
- [The edit loop](#the-edit-loop)
- [Run the checks](#run-the-checks)
- [House rules](#house-rules)
- [Checklists](#checklists)
- [Docs and the changelog](#docs-and-the-changelog)
- [Pull requests](#pull-requests)
- [Releases](#releases)

## Ways to help

- **Something is broken:** open an issue with the [Card or page problem](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml) form. [Report a problem](docs/help/report-a-problem.md) shows what to collect.
- **A question, or an idea for a card, a theme or a kind of device:** start a thread in [Discussions](https://github.com/M1ck0/halcyon/discussions). For anything bigger than a small fix, agree on the idea there before you write code, so your work doesn't go to waste.
- **A security problem:** report it privately, as [SECURITY.md](SECURITY.md) explains. Don't open a public issue.
- **A device that doesn't work with a card,** such as a remote's key names: say in the issue what works from Developer tools > Actions, and the next release can know it for everyone.
- **Screenshots of your dashboard** go in [Show and tell](https://github.com/M1ck0/halcyon/discussions/categories/show-and-tell).

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Where things live

Everything that ships is in `custom_components/halcyon`:

| File | What it does |
| --- | --- |
| `__init__.py` | Serves the files, loads the themes, adds the scripts to every page, fills in short themes, patches the start page |
| `config_flow.py`, `strings.json`, `translations/en.json` | The integration's setup and its options (pop-ups everywhere, a theme per dashboard, the page styling) |
| `const.py` | The version, the static path and the option names |
| `own_themes.py` | The theme editor's page, and the themes people save there: kept in Home Assistant's storage, for administrators only |
| `theme_file.py` | What a theme may hold, and reading and writing theme files. Plain Python with no Home Assistant imports. Anything someone imports goes through it |
| `themes.py` | The rules for short themes (`halcyon-extends`), plain Python with no Home Assistant imports |
| `texts.py` | Reads people's own texts from their config folder, for the `halcyon/texts` command |
| `slim.py` | Makes the smaller copies of the scripts and the style sheet that browsers get: no comments, no spaces that nothing needs, the same line numbers. CSS in a script gets smaller too when the name in front of its template string ends in `css` or `CSS`, or the mark `/* css */` is there. Every other template string stays as you wrote it. It keeps the copies next to the files in gzip, and in brotli for browsers that ask for it. Your files stay as they are |
| `pihole.py` | The `halcyon/pihole_stats` command that the ad blocking blocks read |
| `start_page.py` | The loading screen colours |
| `themes/halcyon.yaml` | All eleven themes. The comment at the top lists every token |
| `frontend/halcyon-cards.js` | The cards, but for those with a file of their own (the next two rows), the pop-up, the two dashboard layouts and `Halcyon.report()` |
| `frontend/halcyon-card-adaptive.js` | The Adaptive card: the panel for one device, and with it most pop-ups. `halcyon-cards.js` loads it about two seconds after it has started, with the first touch, or for the first such card, whichever is sooner |
| `frontend/halcyon-card-*.js` | Cards that many pages do without, each in a file of its own: Canvas, Diagram, Energy tips, Network, Page and To-do. Only a page with that card loads it. What Home Assistant asks before the file is there stays in `halcyon-cards.js`, in a short class that extends `cardFile("<name>")`. What the file uses of `halcyon-cards.js` is listed in `window.__halcyonShared`. A name that is missing there shows as "Halcyon was updated" in place of the card, and the console says which one |
| `frontend/halcyon-editor.js` | The visual editors: the one for each card, the Canvas editor and the one for a dashboard layout. `halcyon-cards.js` loads it the first time an editor opens, so a page that only shows cards never does. What it uses of the cards file is listed in `window.__halcyonShared` |
| `frontend/halcyon-weather-backdrop.js` | The Weather backdrop card's film behind the dashboard. `halcyon-cards.js` loads it for the first such card |
| `frontend/halcyon-weather-icons.js` | The drawn icons for `color_icons` on the Weather card. `halcyon-cards.js` loads it the first time a card asks for them |
| `frontend/halcyon-light.js` | How the Light card's slider moves, its layouts for one to three rows, and what `controls` adds: the switch between brightness, colour and temperature, and the effects. `halcyon-cards.js` loads it for the first Light card |
| `frontend/halcyon-dial.js` | The Climate card with `dial: ring` or `ring-arc`: how it looks, and how it is set with the handle, the buttons and the arrow keys. `halcyon-cards.js` loads it for the first such card |
| `frontend/halcyon-quips.js` | The `quips` of the Welcome and Weather cards: the words, when each about the weather fits, and what counts as standing out at home. `halcyon-cards.js` loads it the first time a card asks for them |
| `frontend/halcyon-shapes.js` | The Canvas card's basic elements (shapes, progress, loaders, tables), its **Step up or down** tap, a device panel piece's own sizes, and how each fluid card changes its layout. `halcyon-cards.js` loads it the first time a card needs it. A card that gets a fluid layout goes in `fluid` there, in `FLUID` in `halcyon-editor.js` and in the table in `docs/cards/shared-options.md` |
| `frontend/languages/en.json` | A copy of the `EN` table at the top of `halcyon-cards.js`, the words on the cards, for people to start their own file from |
| `frontend/halcyon-ui.css` | Home Assistant's own pages, and the rules that are different for each style |
| `frontend/halcyon-ui.js` | Hands each block of `halcyon-ui.css` to the elements it names; also marks the open dashboard and kiosk mode |
| `wizard.py` | The setup wizard's page at `/halcyon-setup`, and the answers it keeps |
| `health.py` | What people know about on the Health card ("I know about this"): kept in Home Assistant's storage, and forgotten once it is fixed |
| `alerts.py` | The phone alerts: watches safety sensors and locks when someone turned it on, and sends each outage once |
| `health_rules.py` | What counts as offline for those alerts: the Health card's rules, in plain Python |
| `frontend/halcyon-wizard.js` | The setup wizard's steps, and the window that connects a device. Loaded only when that page opens |
| `frontend/halcyon-wizard-build.js` | The wizard's words, brands and what it makes of a home: devices, modes and the dashboard. No Home Assistant calls, so Node can test it |
| `frontend/halcyon-wizard-after.js` | What comes after the wizard: the tips on the new dashboard, and the question about a new device. Loaded only on a dashboard the wizard made |
| `frontend/halcyon-theme-menu.js` | The theme menu in each dashboard header |
| `frontend/halcyon-arrange.js` | The Arrange my home panel, loaded when a person opens it. What it saves, and how a page is made from it, is in `halcyon-cards.js`, before the strategies, and for a dashboard with cards of its own after them |
| `frontend/halcyon-print.js` | The page that prints an automation: its words, the YAML it writes, what each step says, the path of a run, and the sheet itself. `halcyon-theme-menu.js` puts the button on Home Assistant's automation editor and traces, and loads this file when it is pressed. A new kind of trigger, condition or action in Home Assistant gets its sentence in `teller()`; without one it still prints, under its own name with all its settings |
| `frontend/halcyon-theme-editor.js` | The theme editor's page. Loaded only when that page opens |
| `frontend/halcyon-theme-model.js` | The theme editor's words, the settings it offers and which go together, contrast, and the made-up home in its preview. No Home Assistant calls, so Node can test it |
| `frontend/halcyon-strategies.js` | Registers the two dashboard layouts at once, before the cards file has loaded, and hands over to the real ones in `halcyon-cards.js`. It also asks for the card files that the page needed before, so they come next to the large one and not after it |
| `frontend/halcyon-late.js` | For Home Assistant before 2026.12 only: loads each script once Home Assistant is ready for new elements. Newer releases never load it |
| `frontend/fonts`, `frontend/weather` | Bundled fonts and the weather videos |

Outside it:

- `tests/check_files.py` checks the theme file and the style sheet, `tests/test_themes.py` tests short themes, and `tests/install_test.py` installs Halcyon into a real Home Assistant.
- `tests/check_languages.py` checks the English texts against the code, and that `en.json` is the same.
- `tests/test_texts.py` tests how people's own text files are read, and `tests/test_languages.mjs` how the cards put them on top of the English ones.
- `tests/check_docs.py` checks the docs against the code: every link and anchor, every YAML example (each card loads in the real `halcyon-cards.js`, run in Node by `tests/cards_node.mjs`), `docs/card-reference.json`, and the [structure of the docs](#how-the-docs-are-organised).
- `tests/test_slim.py` tests how the smaller copies are made, that each script and its copy are the same program (it runs `tests/same_program.mjs` for that, in Node), and when a gzip or a brotli copy is made again.
- `tests/check_size.py` prints what a page downloads, and fails when that is more than the limit in it.
- `tests/check_code_safety.py` fails when a script builds code from text, names a site that is not on its list, puts a value such as `${x.color}`, or a name that got its value first such as `c = x.color` or ``id = `s-${key}` ``, into HTML without `esc()`, when something that draws HTML has no browser test with hostile text (`HOSTILE_TEST` in it says which test covers what), or when a workflow uses an action that is not pinned to a full commit. A new site needs a line in that file and on the [privacy page](docs/reference/privacy-and-data.md).
- `tests/test_wizard.mjs` tests the devices the setup wizard finds in made-up homes, its one-tap modes, and that every card it builds takes its configuration.
- `tests/test_theme_file.py` tests what an imported theme file may hold, and that export and import give the same theme. `tests/test_theme_model.mjs` tests which settings the theme editor moves together, and that it finds nothing hard to read in the eleven themes. It also fails when a card isn't in the editor's preview, or a `--halcyon-` setting is read that the editor doesn't have.
- `tests/test_print.mjs` tests the page that prints an automation: that its YAML reads back as what it was, what each step says, and which path of a run is drawn.
- `tests/test_energy_tips.mjs` tests each rule of the Energy tips card on made-up history, with its edge cases.
- `tests/test_cards.mjs` draws the cards in a headless browser, taps them and checks which service each tap calls. The tests are in `tests/browser/taps.js`, and the made-up home they run in is `tests/browser/home.js`.
- `tests/browser/sweeps.js` holds the last of those tests. They draw every card and every pop-up at once, in homes that try to break them: names, states and answers that carry HTML, devices that are offline, unknown or gone, numbers that aren't, and a Home Assistant that answers with errors. They also check that every button has a name for screen readers, and that a card that left the page is not kept in memory. The **any option** ones put HTML in every word of a card's settings, one at a time, and in every option and attribute the scripts read, whether or not the card has it. The names come from the scripts, so a new option is tried by itself.
- `tests/looks.mjs` is a tool, not a test: it draws [a card in every theme](#a-card-in-every-theme-as-one-picture) as one picture. `tests/chrome.mjs` finds the browser for it and for the tap tests.
- `.github/workflows/validate.yml` runs all the tests, plus hassfest and the HACS check.
- `docs/` holds the guides. [docs/README.md](docs/README.md) lists them, and [How the docs are organised](#how-the-docs-are-organised) says where a new page goes.

## Set up a test Home Assistant

Use a test install, never the one that runs your home. A Home Assistant container is enough:

```bash
mkdir -p ha-test/custom_components
ln -s "$PWD/custom_components/halcyon" ha-test/custom_components/halcyon
docker run -d --name ha-test -p 8123:8123 -v "$PWD/ha-test:/config" ghcr.io/home-assistant/home-assistant:stable
```

Open http://localhost:8123, finish onboarding, then go to **Settings > Devices & services > Add integration > Halcyon**. The demo integration (`demo:` in `configuration.yaml`) gives you lights, climate, media players and sensors to try cards on.

If symlinks don't work on your system, copy the folder in instead and copy it again after each edit.

## The edit loop

- **A script** (`frontend/*.js`): reload Halcyon (**Settings > Devices & services > Halcyon > ⋮ > Reload**), then refresh the page. Each script's address changes with its contents, so you need no restart and no hard refresh.
- **The style sheet** (`halcyon-ui.css`): the same.
- **The themes** (`halcyon.yaml`): run **Reload themes** under Developer tools > YAML.
- **Python** (`*.py`): restart Home Assistant.

A card that can't draw says why in its place, and the browser console warns about option names that are one or two letters off. Keep the console open while you work.

## A card in every theme, as one picture

A change to a card's colours or spacing can look right in the theme you work in and wrong in another. One command draws the card in every Halcyon theme your [test Home Assistant](#set-up-a-test-home-assistant) has, light and dark, and puts them side by side in `looks.png`:

```bash
HA_TOKEN=... node tests/looks.mjs /lovelace/0
```

- The first word is a page of the test install with the card on it, as in the browser's address bar. The first Halcyon card on that page is drawn. A second word picks another: a CSS selector such as `halcyon-weather-card`.
- `HA_TOKEN` is a long-lived access token of the test install: your profile there, **Security**, **Long-lived access tokens**. Never use one of the home you live in, and keep it out of files you commit.
- `HA_URL` is the test install's address if it isn't `http://localhost:8123`.
- After the page, any of `out=looks-before.png`, `width=420` for a phone's width, `scale=2` for a sharper and much larger picture, `across=6` for six pictures in a row, and `wait=1500` when a card needs longer to settle after the theme changes.
- `themes=` picks themes by how their names start: `themes="Halcyon Glass"` draws one, and `themes=` alone draws every theme the install has. Left out, it is `"Halcyon "`, which takes in themes of your own with such a name.

Home Assistant keeps the picked theme for the user and not for the browser, so the theme of the token's user changes while the command runs. It is put back as it was at the end, also when you stop the command early.

It needs Node 22 or newer and Chrome, Chromium or Edge, with nothing to install. Run it before and after your change and add both pictures to the pull request.

## Run the checks

From the repository root. These are the same checks CI runs, so a pull request that passes them here should pass there too.

Every script parses (needs Node):

```bash
for f in custom_components/halcyon/frontend/*.js; do cp "$f" "/tmp/$(basename "$f" .js).mjs" && node --check "/tmp/$(basename "$f" .js).mjs" && echo "ok $f"; done
```

The themes and the style sheet (needs PyYAML, `python3 -m pip install pyyaml`):

```bash
python3 tests/check_files.py
```

Short themes:

```bash
python3 tests/test_themes.py
```

Theme files and the theme editor (needs PyYAML and Node):

```bash
python3 tests/test_theme_file.py
node tests/test_theme_model.mjs
```

The smaller copies browsers get. The second line taps the cards as browsers get them:

```bash
python3 tests/test_slim.py /tmp/halcyon-slim
HALCYON_FRONTEND=/tmp/halcyon-slim node tests/test_cards.mjs
```

What a page downloads, which may not be more than the limit in the file. It weighs the brotli copies too where the `brotli` module is installed (`python3 -m pip install brotli`):

```bash
python3 tests/check_size.py
python3 tests/check_code_safety.py
```

The words on the cards, and people's own texts (the last one needs Node). If you changed the `EN` table, first run `python3 tests/check_languages.py --write` to update `en.json`:

```bash
python3 tests/check_languages.py
python3 tests/test_texts.py
node tests/test_languages.mjs
```

What a tap does (needs Node and Chrome, Chromium or Edge, with nothing to install; set `CHROME` to the browser's path if it isn't found). A word after it runs only the tests with that word in their name, such as `remote`. A test that doesn't end in 30 seconds fails by name and the others still run, and `SLOW` names one that passed with more than half of that used:

```bash
node tests/test_cards.mjs
```

The last tests there draw every card and every pop-up at once, in homes that try to break them, and take a few seconds together. This runs only those:

```bash
node tests/test_cards.mjs "every card"
```

One that fails names the card with its settings, or the pop-up with its device, and what it found there: a name that came out as HTML, "NaN" or "undefined" on the card, a button without a name, or a card that is still in memory.

Charts by the hour once more where the clock is half an hour off, as CI does (on macOS and Linux):

```bash
TZ=Asia/Kolkata node tests/test_cards.mjs "by the hour"
```

What counts as offline in the phone alerts. The Health card has the same rules in JavaScript, and both are tested with the homes in `tests/browser/health_cases.json`. If you change a rule, change it in both and add a home:

```bash
python3 tests/test_health_rules.py
```

What a camera says while it connects or fails, and when it tries again (needs Node):

```bash
node tests/camera_states.mjs
```

The Energy tips card's rules (needs Node):

```bash
node tests/test_energy_tips.mjs
node tests/test_wizard.mjs
```

What is printed of an automation (needs PyYAML and Node):

```bash
node tests/test_print.mjs
```

The docs (needs PyYAML and Node). If you changed a card's options, first run `node tests/card_reference.mjs` to update `docs/card-reference.json`, and add the option to the **All options** table on [the card's page](docs/cards/README.md) (for the Adaptive card, [its options page](docs/adaptive-card/options.md)):

```bash
python3 tests/check_docs.py
```

The install test, in a fresh Home Assistant (needs Docker). It is slower; CI runs it on stable, beta and 2026.6 (the oldest release Halcyon supports) for every pull request, so running it yourself is optional. A failure on beta shows as a warning on a pull request and doesn't block it; the weekly run on Monday fails instead. The steps are in the `install` job of `.github/workflows/validate.yml`.

## House rules

- **CSS first, as little JavaScript as possible.** If a style rule can do it, use the rule. JavaScript is for data and behaviour, not for looks.
- **No load-in or size animations.** Cards appear at their final size. Short transitions on hover, press and state changes are fine. Anything that moves on its own, like the weather videos, must stop when "reduce motion" is on.
- **A card never holds the page's scroll.** Don't set `overscroll-behavior` on a part of a card that scrolls up and down: since Chrome 144 it stops the page even when nothing in that part scrolls, so a finger on the card does nothing. In pop-ups and menus it is right. A test in `tests/browser/taps.js` checks every card.
- **No new dependencies.** Halcyon ships as plain files with nothing to install: no build step, no npm packages, no Python requirements, no card-mod.
- **Nothing built from text, no new sites without a line.** The scripts never use `eval`, `new Function` or `document.write`, and never load code from another site. A web address in a script has to be on the list in `tests/check_code_safety.py` and on the [privacy page](docs/reference/privacy-and-data.md). Third-party actions in `.github/workflows` are pinned to a full commit; Dependabot keeps the pins current.
- **Everything from outside is text.** Settings get copied from forums, and names, states, attributes and answers from other services come from anywhere. Each goes through `esc()` before it goes into HTML, also when it looks harmless: a colour, an icon, a unit, a number that Pi-hole sends, a class name. Use `cssVal()` for a value in a `<style>`, `cssUrl()` for an address in `url('…')`, `num()` for a number, and a check against the list of choices for an option that has one. `say()` doesn't escape what it fills in, so `esc(say(…))` when that comes from outside. An address someone else can set opens only when `webUrl()` says it isn't a script. The name of a thing is from outside too: Home Assistant takes any text as the name of a setting in a theme file. `tests/check_code_safety.py` finds `${x.color}` in HTML, and `${c}` after `c = x.color` or ``c = `s-${key}` ``; when the value can only come from a table in the scripts, add it to `SAFE` there. It can't follow any other plain `${color}`, such as what a function is called with, so look at where that comes from. A new page, panel or editor that isn't a card needs a test with "can't put HTML on the page" in its name in `tests/browser/taps.js`, which fills it with names and values that hold HTML, and a line in `HOSTILE_TEST` in `tests/check_code_safety.py`, which fails without one.
- **Mind the download.** Every page gets the whole file with the cards, so each line there is paid for on every first visit. Comments aren't: the copies browsers get leave them out. `tests/check_size.py` fails when a page would download more than its limit. When your change needs more room, see first if it can load later, as the visual editors do, or if a card that many pages do without can have [a file of its own](#a-card-with-a-file-of-its-own). Raise the limit only when the change is worth it, in the same pull request, and say why there.
- **Read colours and sizes from tokens** (`var(--halcyon-accent)` and so on), never from fixed values, so every theme and your own themes follow. The sheet in `halcyon-print.js` is the one exception: it is paper, always dark on white. A new one also goes in the theme editor: in `GROUPS` in `frontend/halcyon-theme-model.js`, or in `RARE` when almost nobody needs it, with what the cards use without it in `ELSE`.
- **Readable in all eleven themes,** light and dark: text at 4.5:1 contrast or more (3:1 for large text), buttons with a name screen readers can say, and controls you can reach with a keyboard. [Accessibility](ACCESSIBILITY.md) has the full list and the problems we still know about.
- **A card redraws only when its own entities change.** List them in `_deps()`.
- **A player's picture comes from `this._playerPic(player)`,** never from `entity_picture` directly, so the `artwork` option works on every card that shows one. Put `this._text(this._c.artwork)` in `_deps()` with it.
- **Words go in the table.** A text that people read or a screen reader says goes in the `EN` table in `halcyon-cards.js`, and the card draws it with `say("key")`. Use a `{name}` for a part that changes, never two texts joined together, since people translate these texts and other languages have another word order. [Languages](docs/reference/languages.md) has the details. A table of names that is made once, when the file loads, holds functions (`heat: [() => say("mode.heat"), "mdi:fire"]`), so each word is read when a card draws, in the language of the person looking. The editors still hold their own English texts; move them when you change them.
- **Private data stays out:** no tokens, keys, stream addresses, real locations or your own entity names in code, tests, screenshots or issues. Use generic names like `climate.living_room_ac`.
- **Plain, short words** in the interface and the docs, written for someone who doesn't know Home Assistant's internals.

## Checklists

### A new card

All in `frontend/halcyon-cards.js`:

1. A class that extends `HalcyonCard`, with `_deps()` (the entities it redraws for), `_html()` and `static css`.
2. `_check(config)` that throws a short, plain message when a required option is missing ("Pick a weather entity").
3. `static getStubConfig(hass)`, so the card has a sensible preview in **Add card**, and `static getConfigForm()` for the visual editor. The option check in the console reads its field names from this form.
4. An entry in the `CARDS` list: the tag, the class, the name and a one-line description.
5. If a tap on a kind of device should open it in the pop-up, an entry in `POPUP_CARD`.
6. A page in `docs/cards`, named after the tag (`weather.md` for `halcyon-weather-card`), from the [card page template](#how-the-docs-are-organised), and a picture of it in `docs/screenshots/card-<name>.webp`. The card's **documentation** link in Home Assistant goes to that page by itself.
7. A row in the table in [Cards](docs/cards/README.md), a row in [Card sizes](docs/cards/shared-options.md#card-sizes), and a link in the README. The card count is in the README, `docs/cards/README.md`, `docs/ai-agents/README.md` and `llms.txt`.
8. Its taps in `tests/browser/taps.js`: a test for each thing a tap should do, and a line in `SWEEP`, which taps every button on the card. With the same line the card is drawn in the homes that try to break it. A way of using the card that draws more of it, with no buttons worth tapping one by one, goes in `MORE` in `tests/browser/sweeps.js`. Give it every option that only draws something together with another, such as `pins` with a `picture`, since the hostile settings are tried on what is drawn.
9. The card in the theme editor's preview: a line in `cards` in `frontend/halcyon-theme-model.js`, with made-up devices from `demo()`. If it can't be shown, a line in `NO_PREVIEW` that says why.
10. Try it in at least Modern, Glass, Condensed and Minimal, in light and dark, on a phone-sized screen. [One picture of it in every theme](#a-card-in-every-theme-as-one-picture) shows the others.

### A card with a file of its own

For a card of more than a few KB that many pages do without. `halcyon-card-todo.js` is a small one to copy from.

1. The class goes in `frontend/halcyon-card-<name>.js`, with its drawing, its styles and its form for the editor. The file takes what it needs from `window.__halcyonShared` in its first line of code and ends with `export default`. Add what isn't on that list yet, at the end of `halcyon-cards.js`.
2. In `halcyon-cards.js` stays `class <Name>Card extends cardFile("<name>")`, with only what is asked before the file is there: `getStubConfig`, `_check` and its size (`getGridOptions`, `getCardSize`). Its line in `CARDS` and its words in `EN` stay there too.
3. Code that other cards use stays in `halcyon-cards.js`. They can't wait for this file.
4. A card that a pop-up shows is made with `popCard`, so that the page isn't noted as one that needs the file before it draws.
5. Add a row to the table in [Performance](docs/reference/performance.md#what-gets-downloaded). The integration and the tests find the file by its name.

### An Adaptive card block, or a new kind of device

All in `frontend/halcyon-card-adaptive.js`.

1. A device's blocks come from `_<domain>Blocks(s)` (such as `_climateBlocks`), or `_genericBlocks(s)` for any other kind. Each returns an object from block name to HTML. A block that works on any device goes in the `own` map in the control card's draw code instead.
2. The default order for a kind of device is in `CTL_SECTIONS`.
3. Add the block's name to the `sections` options in the Adaptive card's `getConfigForm()`, so the visual editor offers it.
4. Add a row to the blocks table in [Blocks](docs/adaptive-card/blocks.md#all-blocks). A new kind of device gets a section in [Kinds of device it knows](docs/adaptive-card/kinds-of-device.md).
5. Panels fill themselves in from what Home Assistant knows about the device. Find readings and modes from the device's own entities and attributes, never from a brand's entity names, so the panel works with other brands too.

### A new built-in theme

1. A block in `themes/halcyon.yaml` named `Halcyon <Name>`, with `modes: light:` and `dark:` that set the same tokens. `check_files.py` fails when one mode sets a token the other doesn't. A dark-only theme, like Night, has only `dark:`.
2. If it changes more than colours, give it its own `halcyon-style` value and put its rules in `halcyon-ui.css` under `@container style(--halcyon-style: <value>)`.
3. Add the name to `NAMES` in `frontend/halcyon-theme-menu.js`, and to the list at the top of `halcyon.yaml`.
4. Add it to the table in [Themes and styling](docs/themes/README.md) and to the list in the README, change the theme count wherever it's named, and redo the screenshots that show all themes.

A theme for yourself doesn't need any of this: see [the theme editor](docs/themes/theme-editor.md).

### A theme for the gallery

For a theme that people import, not one that is built in. These are community themes: the page says who made each one, and they aren't part of the promise that every card reads well in all eleven themes.

1. A YAML file in `docs/themes/gallery`, named `halcyon-<name>.yaml`, with `halcyon-author` set to the maker's name (`check_files` and `test_theme_file.py` read the whole folder).
2. A picture, if the theme has one, as `halcyon-<name>.webp` next to it, small, and made by you or free to use. Say so in the pull request.
3. A row in the table on [Community themes](docs/themes/gallery.md) with the maker in the **By** column, and an entry in `docs/themes/gallery/index.json`, which the theme editor's Community themes tab lists: the name, the file, the maker (the same as `halcyon-author`), `community: true`, one line of text, and three colours for each mode (`bg`, `surface`, `on`). `tests/test_theme_file.py` checks that the index and the files agree.
4. Real colours for every token, in both modes. A chart or heating colour that matches the page is invisible.

### Styling a page of Home Assistant

`halcyon-ui.css` is split into blocks, each headed with the elements it goes into:

```css
/*@ ha-dialog, ha-bottom-sheet */
.surface { border-radius: calc(28px * var(--halcyon-round, 1)); }
```

`halcyon-ui.js` puts each block into the shadow root of those elements. `/*@ * */` goes into every shadow root and `/*@ *-card */` into every card's. Of `/*@ scrollbars-off */` and `/*@ scrollbars-on */` it uses one, everywhere, as the option **Show scrollbars** says. `/*@ bottom-bar */` is the part of `hui-root` that draws the bar on phones: it stays when **Style Home Assistant's own pages** is off, and `/*@ bottom-bar-alone */` is used only then. Every header needs its tag and a closing `*/`, every comment must close, and the braces in a block must match; `check_files.py` checks all three.

Rules that only apply in one style go inside `@container style(--halcyon-style: <value>)`. The styling applies only while a Halcyon theme is selected, so with any other theme Home Assistant must look stock.

### Another language

Halcyon comes in English only. People provide their own language in a file in their config folder, so please don't send language files in a pull request. [Languages](docs/reference/languages.md) has the steps.

### A new option for the integration

1. The option name goes in `const.py`, and the form in `config_flow.py`.
2. Its label and description go in `strings.json` and in `translations/en.json`. Keep the two files the same.
3. Document it in [Integration options](docs/reference/integration-options.md).

## Docs and the changelog

- Every change a user can notice gets a line in the **Unreleased** section of [CHANGELOG.md](CHANGELOG.md), under the heading that fits. Say what changed for the user, then the option names.
- Update the page that covers the part you changed. The README itself stays short: it links to the docs instead of holding the detail.
- Screenshots come from a demo home with made-up devices, never your own. They're WebP files in `docs/screenshots/`. Give each a `width` and an `alt` that says what it shows.

### How the docs are organised

The structure is meant to stay. New things go into it as new pages or new sections, and pages keep their address, because the cards, the forum and search results link to them.

| You're documenting | It goes in |
| --- | --- |
| A new card | A new page in `docs/cards` |
| A new option on a card | The **All options** table on that card's page, and a section above it if it needs an example |
| An option every card takes | `docs/cards/shared-options.md` |
| A block, or a kind of device the Adaptive card knows | `docs/adaptive-card/blocks.md` or `kinds-of-device.md` |
| A finished Adaptive card to copy | A new page in `docs/adaptive-card/examples` |
| Something the pop-up does | `docs/popups` |
| A whole dashboard, or how one behaves on a screen | `docs/dashboards` |
| Setting up a device or an integration | A new page in `docs/devices` |
| A theme, or how things look | `docs/themes` |
| A problem people run into | **When something doesn't work** on the page it belongs to, and `docs/help/README.md` if many will meet it |
| An integration option, a language, or JavaScript | `docs/reference` |

Every folder has a `README.md` that lists its pages under **Pages in this section**. Each page starts with a line of links back to the docs, then its title, then a sentence or two on what you get.

A **card page** has these headings, in this order:

1. `## Basic example`: the least YAML that works.
2. Sections of its own, where the card needs them.
3. `## All options`: one table with every option.
4. `## When something doesn't work`, if there's something to say.
5. `## Related`

A **guide** says what you'll have at the end, then goes step by step, and ends with `## When something doesn't work` (if there's something to say) and `## Related`.

If a page has to move, leave a short page at the old address that says where everything went, like [docs/popup.md](docs/popup.md). `tests/check_docs.py` fails when a page isn't listed, a card has no page, an option isn't in its table, or a link points to a page that moved.

## Pull requests

Halcyon has two branches. `beta` is where new work lands and beta releases come from; `main` holds what stable releases come from. Both are protected: nobody pushes to them directly, and nobody force-pushes them.

1. Fork the repository, or make a branch from `beta` if you have access, and keep one change per pull request.
2. Run the checks above. If you fix what a tap does, add a test that fails without your fix.
3. Open the pull request against `beta`. Only an urgent fix for the current stable release goes against `main` (see [Releases](#releases)). Say what changed and why, how you tested it (Home Assistant version, browsers, themes), and add a before and after screenshot for anything visible. For a card, [one picture of it in every theme](#a-card-in-every-theme-as-one-picture) shows the most.
4. Five checks must pass before it can be merged: `hassfest`, `hacs`, `files`, `install (stable)` and `install (beta)`. A sixth, `install (2026.6)`, installs Halcyon into the oldest Home Assistant it supports; look at it too, although a merge doesn't wait for it.

By contributing you agree that your work is released under the project's [MIT licence](LICENSE).

## Releases

For the maintainer. Pushing a `v` tag runs `.github/workflows/release.yml`, which checks the tag matches the version in `const.py` and `manifest.json`, checks it's on the right branch, and publishes the GitHub release with the changelog as its notes. HACS and the Marketplace pick up the new release from there.

### A beta release

1. On `beta`, set the version to the next release with a beta number, such as `1.8.0-beta.1`, in `custom_components/halcyon/const.py` (`VERSION`) and `custom_components/halcyon/manifest.json` (`version`). Merge that through a pull request.
2. Tag the merge on `beta` as `v1.8.0-beta.1` and push the tag. The release is named "Halcyon 1.8.0 beta 1", takes its notes from **Unreleased** in CHANGELOG.md, and is marked as a pre-release, so only people who turned on beta versions are offered it.
3. Fixes found in testing go into `beta` as usual, then the next beta: `1.8.0-beta.2`.
4. While it is in beta, [try it on real devices](#try-it-on-real-devices).

### A stable release

1. Open a pull request from `beta` to `main`. In it, set the version to `1.8.0` in both files, and in CHANGELOG.md rename **Unreleased** to the version and the date, such as `## 1.8.0 (2027-01-10)`.
2. Merge it with a merge commit, not a squash, so the two branches keep the same history.
3. Tag the merge on `main` as `v1.8.0` and push the tag. The release is named "Halcyon 1.8.0" and becomes the latest release. People on beta versions are offered it too.
4. Merge `main` back into `beta` and start a new empty **Unreleased** section there.

### An urgent fix

For a fix that can't wait for the next release: branch from `main`, open the pull request against `main` with the version set to `1.7.1` and its changelog section, tag `v1.7.1` on `main`, then merge `main` into `beta`.

Use a patch version (1.2.1) for fixes only, and a minor version (1.3.0) when you add options, cards or themes.

Before you tag a release, check the docs:

- Versions match in `const.py`, `manifest.json`, the changelog and any guide that names one.
- Every new option, card or block is on its page, and [For AI agents](docs/ai-agents/README.md) names the right version.
- Renamed or retired names (such as `halcyon-control-card`) are explained where people will look for them.
- The card count and the theme list agree in the README, `docs/cards/README.md`, `docs/themes/README.md`, `docs/ai-agents/README.md` and `llms.txt`.
- Every YAML example still loads, and every link works.
- Screenshots show what the release looks like.

### Try it on real devices

The tests draw the cards in one browser on a computer, in a made-up home. Three places they can't reach are worth ten minutes each while a release is in beta, in a home with real devices or a test one.

**Safari on an iPhone, and the Home Assistant app on it**

- Open a device from the Devices card. The pop-up comes up from the bottom. Pulling it down from its top closes it, and so does the swipe back from the edge of the screen, without leaving the dashboard.
- On a Light card, dragging the bar sideways sets the brightness. A swipe up or down that starts on the bar scrolls the dashboard and leaves the light as it was.
- On a dashboard with [tabs at the bottom](docs/dashboards/phones.md#tabs-at-the-bottom), the bar stays clear of the home indicator, and the last card scrolls into view above it.
- On a To-do card, tap the field. The keyboard comes up, the field stays in view, and Return adds the item.
- On a Weather card, the sky moves by itself, in its place on the card, and nothing is left blank when Low Power Mode stops videos.
- In Halcyon Glass, panels blur what is behind them and scrolling stays smooth.

**A wall tablet in a kiosk app**, such as Fully Kiosk Browser, and best an old one

- Nothing is missing or out of place in its browser, which may be years old. Glass shows solid panels there.
- With the app's storage turned off or cleared, the dashboard, its theme and its tabs still load.
- The [glance screen](docs/dashboards/wall-tablets.md#4-show-a-glance-screen-when-nobody-uses-it) comes up when nobody uses the tablet, and a touch brings the dashboard back without pressing anything.
- Restart Home Assistant with the dashboard open. Once it is back, the cards show current values, cameras show their picture and a to-do list follows a change made on another device, all without a reload.
- Leave it open overnight. In the morning the times are right and a tap answers at once.

**A screen reader**: VoiceOver on an iPhone or a Mac, TalkBack or NVDA

- Move through a dashboard from the top. Every button says a name, and a device says its name and its state.
- Turn a light on and unlock a door. The new state is said once, when the device reports it.
- Open a pop-up. Reading stays inside it, Close can be reached, and after closing you are back on the tile you came from.
- On a Light card, the brightness can be changed, and its value is said.
- On a Camera card, it says that the camera is connecting, and what went wrong when it fails.

Write what you tried, and on what, in the pull request of the stable release. Something that doesn't work is a fix for the next beta. If it has to wait, it gets a line under **Known problems** in [Accessibility](ACCESSIBILITY.md), or under **When something doesn't work** on the card's page.
