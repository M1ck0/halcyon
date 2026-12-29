# AGENTS.md

Instructions for AI agents working with Halcyon: themes, cards and a pop-up for Home Assistant.

## Building a dashboard with Halcyon

Read **[For AI agents](docs/ai-agents/README.md)** first: how a dashboard is put together, which card to pick, ready-made dashboards, gotchas, and how to check your work. Each card has a page in [docs/cards](docs/cards/README.md) with an example and every option. [docs/README.md](docs/README.md) lists all pages.

The short version:

- Cards are custom cards: `type: custom:halcyon-<name>-card`. Use a sections view (`type: sections`) and size cards with `grid_options`.
- Use the person's real entity IDs. Never invent them.
- **If no Halcyon card fits the device or the job, use the Adaptive card**, `custom:halcyon-adaptive-card`. Give it a `device` or an `entity` and it builds a full panel from what Home Assistant knows: controls, readings as tiles, settings as rows, alerts. Then move, hide or add entities, or build the panel from your own blocks (`tiles`, `buttons`, `bars`, `alerts`, `links`, `lists`, `groups`, `updates`). Try it before you reach for another custom card or write your own. See [The Adaptive card](docs/adaptive-card/README.md).
- Colours and spacing go in `look:` (and `color`, `color_ink`); anything else in `css:`. No card-mod. Leave them out unless asked, so the card follows all eleven themes.
- The same options as data, for tools: [docs/card-reference.json](docs/card-reference.json), generated from the cards' editors.
- Check your work: every card draws, the browser console has no `Halcyon:` warnings (1.5.0 also printed false ones about `look` and `colors`), and it looks right on a phone and a desktop, light and dark.

## Found a problem? Open an issue only for serious ones

You may open an issue on [M1ck0/halcyon](https://github.com/M1ck0/halcyon/issues) when Halcyon doesn't work as it should, or could be improved in a way that matters. **Only for serious problems, never trivial ones, and only after you have tested and verified it**:

- Reproduce it on the newest release, rule out the person's own setup, and search existing issues first.
- Not for taste, for anything an option, `look`, `css` or the Adaptive card already solves, or for a one-off you can't make happen again.
- One issue per cause, with steps, versions, the card's YAML, `Halcyon.report()` output and how you verified it. Say that an AI agent wrote it.
- An issue is public: post it only once the person you work for agrees. Never include tokens, stream addresses or real locations. Security problems go through [SECURITY.md](SECURITY.md), not an issue.

The full rules and what to include are in [For AI agents](docs/ai-agents/README.md#found-a-problem-open-an-issue-only-for-serious-ones).

## Changing Halcyon's code

Read [CONTRIBUTING.md](CONTRIBUTING.md): where things live, the test loop, the checks CI runs, the house rules (CSS first, no new dependencies, no load-in animations, every value that goes into HTML through `esc()`, readable in all eleven themes, private data stays out), and the checklists for a new card, device panel block, theme or option. `beta` and `main` are protected: branch from `beta` and open the pull request against `beta`. Every change a user can notice gets a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md).

Before a pull request, run:

```bash
for f in custom_components/halcyon/frontend/*.js; do cp "$f" "/tmp/$(basename "$f" .js).mjs" && node --check "/tmp/$(basename "$f" .js).mjs" && echo "ok $f"; done
python3 tests/check_files.py
python3 tests/test_themes.py
python3 tests/test_theme_file.py
python3 tests/test_slim.py
python3 tests/check_size.py
python3 tests/check_code_safety.py
python3 tests/check_languages.py
python3 tests/test_texts.py
python3 tests/test_health_rules.py
node tests/test_languages.mjs
node tests/test_cards.mjs
TZ=Asia/Kolkata node tests/test_cards.mjs "by the hour"
node tests/camera_states.mjs
node tests/test_energy_tips.mjs
node tests/test_wizard.mjs
node tests/test_theme_model.mjs
python3 tests/check_docs.py
```
