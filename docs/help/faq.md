[Docs](../README.md) › [Help](README.md) › Questions people ask

# Questions people ask

Short answers, each with a link to the page that has the rest. If something is broken, start at [Common problems](README.md#common-problems).

## Do the cards work without a Halcyon theme?

Yes. The cards work with any theme and look their best with a Halcyon one. The restyled Home Assistant pages only apply while a Halcyon theme is selected; with any other theme, Home Assistant looks stock.

## Do I need card-mod or other custom cards?

No. There's nothing else to install. Every Halcyon card takes `look` for its colours, corners and spacing, and `css` for anything else. See [Options every card takes](../cards/shared-options.md).

## Can I mix Halcyon cards with other cards?

Yes. Home Assistant's own cards, such as `heading` and `tile`, sit next to Halcyon cards and take the Halcyon theme. The ready-made dashboards take any card as a block too.

## Do I have to edit YAML?

No. Every card has a visual editor with nearly every option, colours included, and the ready-made dashboards have a short form. You don't edit `configuration.yaml` either. YAML is there when you want it: **Show code editor** under any card. See [The visual editor](../dashboards/visual-editor.md).

## Does it work with YAML-mode dashboards?

Yes. The integration loads Halcyon's scripts on every page by itself, so you don't add a resource. Write the cards as `type: custom:halcyon-...-card`, as in the [example layouts](../dashboards/example-layouts.md).

## Can each person have their own theme?

Yes. Each person picks a style and light or dark from the theme menu in the dashboard header, and gradients on or off under its **More settings**. Home Assistant keeps the choice on their account, so it follows them to every device. To give one dashboard the same theme for everyone, set it in the [integration options](../reference/integration-options.md).

## How are numbers, dates and times written?

As your Home Assistant profile says: its language, its **Number format** (21.5 or 21,5, and how thousands are grouped) and its **Time format** (12 or 24 hours). The same person sees the same on every device. Change them under your name at the bottom of the sidebar. A few cards also take a `locale` for days and times.

## Can a wall tablet have its own look?

Sign it in as its own user and pick a theme there. Add `?kiosk` to the dashboard's address to hide the sidebar and the header's buttons, or choose **Hide the header buttons** in the theme menu, under **More settings**, to hide only the buttons.

## Which Home Assistant versions and browsers does it need?

Home Assistant 2026.6 or newer, in a browser that runs Home Assistant's current frontend: Chrome, Edge, Firefox and Safari from the last few years, and the Home Assistant apps. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

Halcyon also works where a browser keeps nothing between visits: a private window, a kiosk app with storage turned off, or a tablet with a full disk. There it only forgets what it would keep in that browser, such as the glance screen and simple mode for that device, and Home Assistant's own pages get their look a moment later on each load.

## What happens after a Home Assistant update?

Your devices, automations and dashboards keep working. Halcyon styles Home Assistant's own pages from the outside without changing its files, so a new version can still move things, and a page may look stock until the next Halcyon release. A test installs Halcyon into the current Home Assistant and the beta every week, to catch that early.

## Will it slow down a big home?

Halcyon is built to keep the cost low. It loads as four scripts and a style sheet, about 205 KB compressed in all, or about 165 KB over HTTPS, where browsers can take a smaller kind of copy. Most of that is the file with the cards. The Adaptive card, which most pop-ups are made of, is in a file of its own of about 58 KB, which comes once the page is up. Six cards that many pages do without, such as Canvas and Diagram, have files of their own too, which load only on a page that has one. The visual editors are in a file of their own too, about 90 KB more, which loads the first time you open one. Your browser keeps them all until they change. Each card redraws only when one of its own devices changes, not on every change in the house, and a card that is off the screen waits until you scroll near it. The weather videos load and play only while their card is near the screen, and not at all with "reduce motion" on. How fast a dashboard feels still depends on the device showing it and how much is on the page: a busy page with live cameras and videos on an old tablet does more work than a page of tiles. [Performance](../reference/performance.md) has the numbers for a low-end phone and tablet, and what makes a slow screen faster.

## Does it do anything while no dashboard is open?

Very little. It keeps what you said you [know about](../cards/health.md#i-know-about-this) up to date. If you turn on the [phone alerts](../cards/health.md#phone-alerts), it also watches your safety sensors, locks and the devices that share their hub, and sends a message when one is offline. It doesn't ask your devices for anything, and sends nothing unless you turn that on.

## There's no card for my device. What now?

Use the [Adaptive card](../adaptive-card/README.md). Pick the device and it builds a panel from what Home Assistant knows about it: the main control, readings as tiles, settings as rows, and alerts. Then change anything it picked.

## Does it work with HACS?

Yes. Add `https://github.com/M1ck0/halcyon` as a custom repository of the type **Integration**. The Marketplace, and a zip from the latest release, work too. See [Install](../getting-started/install.md).

## How AI is used

Halcyon is made with the help of AI tools, for styling, research and docs. I decide what gets built and what goes into each release, and the code goes through automated tests before a release. If something doesn't work, please [open an issue](https://github.com/M1ck0/halcyon/issues).

## How do I turn it off?

To turn off only the restyled Home Assistant pages for everyone, use the [integration options](../reference/integration-options.md#turn-off-the-page-styling-for-everyone). To turn off all of it, remove the integration under **Settings > Devices & services**: its scripts and its loading screen are gone from the next page load, without a restart, and its themes stay in the theme menu until Home Assistant restarts. On one browser, run `localStorage.setItem("halcyon-ui-off", "1")` in the browser console and reload; remove that entry to turn it back on.

## Related

- [Common problems](README.md#common-problems)
- [Ask in Discussions](https://github.com/M1ck0/halcyon/discussions/categories/q-a)
