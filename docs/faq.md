# Questions people ask

Short answers, each with a link to the guide that has the rest.

- [Do the cards work without a Halcyon theme?](#do-the-cards-work-without-a-halcyon-theme)
- [Do I need card-mod or other custom cards?](#do-i-need-card-mod-or-other-custom-cards)
- [Can I mix Halcyon cards with other cards?](#can-i-mix-halcyon-cards-with-other-cards)
- [Do I have to edit YAML?](#do-i-have-to-edit-yaml)
- [Does it work with YAML-mode dashboards?](#does-it-work-with-yaml-mode-dashboards)
- [Can each person have their own theme?](#can-each-person-have-their-own-theme)
- [Can a wall tablet have its own look?](#can-a-wall-tablet-have-its-own-look)
- [Which Home Assistant versions and browsers does it need?](#which-home-assistant-versions-and-browsers-does-it-need)
- [What happens after a Home Assistant update?](#what-happens-after-a-home-assistant-update)
- [Will it slow down a big home?](#will-it-slow-down-a-big-home)
- [There's no card for my device. What now?](#theres-no-card-for-my-device-what-now)
- [Does it work with HACS?](#does-it-work-with-hacs)
- [How do I turn it off?](#how-do-i-turn-it-off)

## Do the cards work without a Halcyon theme?

Yes. The cards work with any theme and look their best with a Halcyon one. The restyled Home Assistant pages only apply while a Halcyon theme is selected; with any other theme, Home Assistant looks stock.

## Do I need card-mod or other custom cards?

No. There's nothing else to install. Every Halcyon card takes `look` for its colours, corners and spacing, and `css` for anything else. See [Options every card takes](cards.md#options-every-card-takes).

## Can I mix Halcyon cards with other cards?

Yes. Home Assistant's own cards, such as `heading` and `tile`, sit next to Halcyon cards and take the Halcyon theme. The ready-made dashboards take any card as a block too.

## Do I have to edit YAML?

No. Every card has a visual editor with nearly every option, colours included, and the ready-made dashboards have a short form. You don't edit `configuration.yaml` either. YAML is there when you want it: **Show code editor** under any card. See [The visual editor](visual-editor.md).

## Does it work with YAML-mode dashboards?

Yes. The integration loads Halcyon's scripts on every page by itself, so you don't add a resource. Write the cards as `type: custom:halcyon-...-card`, as in the [example layouts](layouts.md).

## Can each person have their own theme?

Yes. Each person picks a style, light or dark, and gradients on or off from the theme menu in the dashboard header. Home Assistant keeps the choice on their account, so it follows them to every device. To give one dashboard the same theme for everyone, set it in the integration's options (see [Install](../README.md#install)).

## Can a wall tablet have its own look?

Sign it in as its own user and pick a theme there. Add `?kiosk` to the dashboard's address to hide the sidebar and the header's buttons.

## Which Home Assistant versions and browsers does it need?

Home Assistant 2026.12 or newer, in a browser that runs Home Assistant's current frontend: Chrome, Edge, Firefox and Safari from the last few years, and the Home Assistant apps. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

## What happens after a Home Assistant update?

Your devices, automations and dashboards keep working. Halcyon styles Home Assistant's own pages from the outside without changing its files, so a new version can still move things, and a page may look stock until the next Halcyon release. A test installs Halcyon into the current Home Assistant and the beta every week, to catch that early.

## Will it slow down a big home?

Halcyon is built to keep the cost low. It loads as three small scripts and a style sheet that your browser keeps until they change, and each card redraws only when one of its own devices changes, not on every change in the house. How fast a dashboard feels still depends on the device showing it and how much is on the page: a busy page with live cameras and videos on an old tablet does more work than a page of tiles.

## There's no card for my device. What now?

Use the [Adaptive card](device-panels.md). Pick the device and it builds a panel from what Home Assistant knows about it: the main control, readings as tiles, settings as rows, and alerts. Then change anything it picked.

## Does it work with HACS?

Yes. Add `https://github.com/M1ck0/halcyon` as a custom repository of the type **Integration**. The Marketplace, and a zip from the latest release, work too. See [Install](../README.md#install).

## How do I turn it off?

For everyone, remove the integration under **Settings > Devices & services**. On one browser, run `localStorage.setItem("halcyon-ui-off", "1")` in the browser console and reload; remove that entry to turn it back on.

Something not answered here? Ask in [Discussions](https://github.com/M1ck0/halcyon/discussions/categories/q-a), or see [When a card doesn't work](reporting-problems.md).
