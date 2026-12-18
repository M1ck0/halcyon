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

- **Something is broken:** open an issue with the [Card or page problem](https://github.com/M1ck0/halcyon/issues/new?template=bug_report.yml) form. [When a card doesn't work](docs/reporting-problems.md) shows what to collect.
- **A question, or an idea for a card, theme or device panel:** start a thread in [Discussions](https://github.com/M1ck0/halcyon/discussions). For anything bigger than a small fix, agree on the idea there before you write code, so your work doesn't go to waste.
- **A security problem:** report it privately, as [SECURITY.md](SECURITY.md) explains. Don't open a public issue.
- **A device that doesn't work with a card,** such as a remote's key names: say in the issue what works from Developer tools > Actions, and the next release can know it for everyone.
- **Screenshots of your dashboard** go in [Show and tell](https://github.com/M1ck0/halcyon/discussions/categories/show-and-tell).

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Where things live

Everything that ships is in `custom_components/halcyon`:

| File | What it does |
| --- | --- |
| `__init__.py` | Serves the files, loads the themes, adds the scripts to every page, fills in short themes, patches the start page |
| `config_flow.py`, `strings.json`, `translations/en.json` | The integration's setup and its options (pop-ups everywhere, a theme per dashboard) |
| `const.py` | The version, the static path and the option names |
| `themes.py` | The rules for short themes (`halcyon-extends`), plain Python with no Home Assistant imports |
| `pihole.py` | The `halcyon/pihole_stats` command that the ad blocking blocks read |
| `start_page.py` | The loading screen colours |
| `themes/halcyon.yaml` | All ten themes. The comment at the top lists every token |
| `frontend/halcyon-cards.js` | Every card, the pop-up, the device panels, the two dashboard layouts and `Halcyon.report()` |
| `frontend/halcyon-ui.css` | Home Assistant's own pages, and the rules that are different for each style |
| `frontend/halcyon-ui.js` | Hands each block of `halcyon-ui.css` to the elements it names; also marks the open dashboard and kiosk mode |
| `frontend/halcyon-theme-menu.js` | The theme menu in each dashboard header |
| `frontend/fonts`, `frontend/weather` | Bundled fonts and the weather videos |

Outside it:

- `tests/check_files.py` checks the theme file and the style sheet, `tests/test_themes.py` tests short themes, and `tests/install_test.py` installs Halcyon into a real Home Assistant.
- `tests/check_docs.py` checks the docs against the code: every link and anchor, every YAML example (each card loads in the real `halcyon-cards.js`, run in Node by `tests/cards_node.mjs`), and `docs/card-reference.json`.
- `.github/workflows/validate.yml` runs all of that, plus hassfest and the HACS check.
- `docs/` holds the guides. [docs/README.md](docs/README.md) lists them.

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
- **The style sheet** (`halcyon-ui.css`): refresh the page.
- **The themes** (`halcyon.yaml`): run **Reload themes** under Developer tools > YAML.
- **Python** (`*.py`): restart Home Assistant.

A card that can't draw says why in its place, and the browser console warns about option names that are one or two letters off. Keep the console open while you work.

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

The docs (needs PyYAML and Node). If you changed a card's options, first run `node tests/card_reference.mjs` to update `docs/card-reference.json`, and add the option to the card's table in [docs/ai-agents.md](docs/ai-agents.md):

```bash
python3 tests/check_docs.py
```

The install test, in a fresh Home Assistant (needs Docker). It is slower; CI runs it on stable and beta for every pull request, so running it yourself is optional. The steps are in the `install` job of `.github/workflows/validate.yml`.

## House rules

- **CSS first, as little JavaScript as possible.** If a style rule can do it, use the rule. JavaScript is for data and behaviour, not for looks.
- **No load-in or size animations.** Cards appear at their final size. Short transitions on hover, press and state changes are fine. Anything that moves on its own, like the weather videos, must stop when "reduce motion" is on.
- **No new dependencies.** Halcyon ships as plain files with nothing to install: no build step, no npm packages, no Python requirements, no card-mod.
- **Read colours and sizes from tokens** (`var(--halcyon-accent)` and so on), never from fixed values, so every theme and your own themes follow.
- **Readable in all ten themes,** light and dark: text at 4.5:1 contrast or more (3:1 for large text), buttons with a name screen readers can say, and controls you can reach with a keyboard. [Accessibility](ACCESSIBILITY.md) has the full list and the problems we still know about.
- **A card redraws only when its own entities change.** List them in `_deps()`.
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
6. A row in the table in [docs/cards.md](docs/cards.md), and the card count in the README, `docs/cards.md` and `docs/home-layout.md`.
7. Try it in at least Modern, Glass, Condensed and Minimal, in light and dark, on a phone-sized screen.

### A device panel block, or a new kind of device

1. A device's blocks come from `_<domain>Blocks(s)` (such as `_climateBlocks`), or `_genericBlocks(s)` for any other kind. Each returns an object from block name to HTML. A block that works on any device goes in the `own` map in the control card's draw code instead.
2. The default order for a kind of device is in `CTL_SECTIONS`.
3. Add the block's name to the `sections` options in the Adaptive card's `getConfigForm()`, so the visual editor offers it.
4. Add a row to the blocks table in [docs/device-panels.md](docs/device-panels.md).
5. Panels fill themselves in from what Home Assistant knows about the device. Find readings and modes from the device's own entities and attributes, never from a brand's entity names, so the panel works with other brands too.

### A new built-in theme

1. A block in `themes/halcyon.yaml` named `Halcyon <Name>`, with `modes: light:` and `dark:` that set the same tokens. `check_files.py` fails when one mode sets a token the other doesn't. A dark-only theme, like Night, has only `dark:`.
2. If it changes more than colours, give it its own `halcyon-style` value and put its rules in `halcyon-ui.css` under `@container style(--halcyon-style: <value>)`.
3. Add the name to `NAMES` in `frontend/halcyon-theme-menu.js`, and to the list at the top of `halcyon.yaml`.
4. Add it to the theme list and the count in the README, and redo the screenshots that show all themes.

A theme for yourself doesn't need any of this: see [Make your own](docs/customise.md).

### Styling a page of Home Assistant

`halcyon-ui.css` is split into blocks, each headed with the elements it goes into:

```css
/*@ ha-dialog, ha-bottom-sheet */
.surface { border-radius: calc(28px * var(--halcyon-round, 1)); }
```

`halcyon-ui.js` puts each block into the shadow root of those elements. `/*@ * */` goes into every shadow root and `/*@ *-card */` into every card's. Every header needs its tag and a closing `*/`, every comment must close, and the braces in a block must match; `check_files.py` checks all three.

Rules that only apply in one style go inside `@container style(--halcyon-style: <value>)`. The styling applies only while a Halcyon theme is selected, so with any other theme Home Assistant must look stock.

### A new option for the integration

1. The option name goes in `const.py`, and the form in `config_flow.py`.
2. Its label and description go in `strings.json` and in `translations/en.json`. Keep the two files the same.
3. Document it under Install in the README.

## Docs and the changelog

- Every change a user can notice gets a line in the **Unreleased** section of [CHANGELOG.md](CHANGELOG.md), under the heading that fits. Say what changed for the user, then the option names.
- Update the guide that covers the part you changed. [docs/README.md](docs/README.md) lists them all. The README itself stays short: it links to the guides instead of holding the detail.
- Screenshots come from a demo home with made-up devices, never your own. They're WebP files in `docs/screenshots/`.
- Two working notes for the maintainer live in `docs/` but stay out of the docs index: [Making Halcyon easier to work with](docs/improvements.md) and [Halcyon on low-power devices](docs/low-power.md).

## Pull requests

`main` is protected: nobody pushes to it directly, and nobody force-pushes it.

1. Fork the repository, or make a branch if you have access, and keep one change per pull request.
2. Run the checks above.
3. Open the pull request against `main`. Say what changed and why, how you tested it (Home Assistant version, browsers, themes), and add a before and after screenshot for anything visible.
4. All five checks must pass before it can be merged: `hassfest`, `hacs`, `files`, `install (stable)` and `install (beta)`.

By contributing you agree that your work is released under the project's [MIT licence](LICENSE).

## Releases

For the maintainer:

1. Set the new version in `custom_components/halcyon/const.py` (`VERSION`) and in `custom_components/halcyon/manifest.json` (`version`).
2. In CHANGELOG.md, rename **Unreleased** to the version and the date, such as `## 1.3.0 (2027-01-10)`, and start a new empty **Unreleased** section.
3. Merge to `main` through a pull request.
4. Tag it `vX.Y.Z` and publish a GitHub release named "Halcyon X.Y.Z", with that version's changelog section as the notes. HACS and the Marketplace pick up the new release from there.

Use a patch version (1.2.1) for fixes only, and a minor version (1.3.0) when you add options, cards or themes.

Before you tag a release, check the docs:

- Versions match in `const.py`, `manifest.json`, the changelog and any guide that names one.
- Every new option, card or block is in its guide, and in the option tables of [For AI agents](docs/ai-agents.md).
- Renamed or retired names (such as `halcyon-control-card`) are explained where people will look for them.
- The card count and the theme list agree in the README, `docs/cards.md`, `docs/home-layout.md` and `docs/ai-agents.md`.
- Every YAML example still loads, and every link works.
- Screenshots show what the release looks like.
