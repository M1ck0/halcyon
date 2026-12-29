[Docs](../README.md) › [Reference](README.md) › Languages

# Languages and your own texts

The cards and the pop-up come in English. Want them in another language, or with other words? You provide the texts yourself, in a file in your config folder. You don't have to wait for a new release, and updates leave your file alone.

Each person sees the file for the language in their own Home Assistant profile, so one dashboard can be in French for one and in English for another.

## Change a text

1. In your Home Assistant config folder, next to `configuration.yaml`, make a folder `halcyon`, and in it a folder `translations`.
2. In that folder, make a file named after your language, such as `en.json` or `fr.json`.
3. Write only the texts you want to change, each as `"key": "text"`:

```json
{
  "greet.morning": "Morning, sunshine",
  "popup.all_settings": "More",
  "nothing_playing": "It's quiet"
}
```

4. Refresh the page. There's no need to restart Home Assistant.

Your texts win over Halcyon's, and everything you leave out stays as it is. The file is yours, so an update of Halcyon doesn't touch it. It counts for everyone in your home who uses that language.

### Find the key of a text

Open [en.json](../../custom_components/halcyon/frontend/languages/en.json) and search for the text. Or open the [browser console](../help/report-a-problem.md#collect-the-details) on a dashboard and run:

```js
Halcyon.strings()
```

It prints every key with the text your cards show now, yours included, ready to copy into a file. The setup wizard's texts, which start with `wizard.`, the print page's, which start with `print.`, and the phone alerts', which start with `alerts.`, are only in `en.json`. So are the [quips](../cards/welcome.md#quips), which start with `quips.`, unless the page has a card that shows them.

## Use another language

1. Copy [en.json](../../custom_components/halcyon/frontend/languages/en.json) to `halcyon/translations` in your config folder, and name it after the language's code in Home Assistant, such as `fr.json` or `pt-BR.json`.
2. Translate the text on the right of each line. Leave the key on the left as it is.
3. Refresh the page.

You don't have to finish it in one go. A line you leave out shows in English, and so does a text that a later release of Halcyon adds, until you add it to your file. For a regional language such as `pt-BR`, Halcyon reads `pt.json` first and puts `pt-BR.json` on top.

Want to help others with the same language? Post your file in [Discussions](https://github.com/M1ck0/halcyon/discussions), so they can copy it.

### Rules for the texts

- **Keep the `{names}`.** The card fills in `{n}` with a number and `{name}` with a name. You can move one to another place in the sentence, or leave it out.
- **One and many.** A key that ends in `.one` or `.other` is picked by its number. If your language has more forms, add them with the endings `.few`, `.many`, `.two` or `.zero`.
- **Keep it short.** Most texts sit on a button or a small tile.
- **No `<`, `>`, `&` or straight double quotes (`"`)** inside a text. Use your language's own quotation marks.
- **Quips** (`quips.`): two stars before and after a word make it bold.
- **`compass`** is the eight wind directions from north, clockwise, with a space between them.

## What you can translate

- The cards' own words: titles, buttons, notices, hints, and what a device is doing, such as "Heating" or "Cleaning". That includes [the Adaptive card](../adaptive-card/README.md)'s device panels, which most pop-ups for a single device use, the Energy page and the Network card.
- The pop-up's own buttons, and its page for updates.
- The glance screen on wall tablets.
- [The setup wizard](../dashboards/setup-wizard.md), and the names it gives to pages and buttons.
- [The theme editor](../themes/theme-editor.md).
- [The page that prints an automation](print-an-automation.md).
- [Phone alerts](../cards/health.md#phone-alerts), and the setup wizard's notice and its place in the menu. See [below](#phone-alerts-and-the-setup-wizards-notice) for which file they read.

These are still in English, and a file can't change them yet:

- The card editors, which are the forms behind **Edit card**, with the Canvas card's editor, and the cards' names and descriptions where you pick a card.
- Titles that Halcyon writes into a card or a dashboard it builds for you, such as "Data used". Once they are there they are yours: change them in the card's options.
- A message that says what a card still needs, such as "Pick a device", and what Halcyon writes in the browser console.
- The theme menu.

Some words are Home Assistant's, which translates them itself: names of devices, states such as "Locked", and what a sensor measures, such as "Temperature" on a tile of a device panel. A mode or an option that a device names itself, such as a water heater's "Eco plus", shows as the device reports it. Words you write in a card's options stay as you wrote them.

### Phone alerts and the setup wizard's notice

Halcyon writes these with no page open, so there is no profile to ask. They use the file for the language of Home Assistant itself, which is under **Settings > System > General**. In a home where Home Assistant is in German and one person's profile is in English, the alerts read `de.json`.

- A phone alert reads the file each time it is sent, so a change counts at once. Its keys start with `alerts.`.
- The wizard's place in the menu (`wizard.title`) is read when Home Assistant starts, so restart it once. The notice after a new install (`wizard.notice.`) is written before you can have a file, so it is in your words only if the file was there first.

## When something doesn't work

- **Your text doesn't show:** open the browser console. One line that starts with "Halcyon: your own texts" says what is wrong, such as a missing comma or a key that no card uses. Until it's fixed, the cards show the English texts.
- **Nothing in the console either:** check that the file's name matches the language in your Home Assistant profile, and that the text is on a card in the list above. If you've just updated Halcyon, restart Home Assistant once.
- **A card is still in English:** check that you have a file for your language, then your language under your profile in Home Assistant, then the list above.

## Related

- [JavaScript](javascript.md)
- [Contributing](../../CONTRIBUTING.md)
