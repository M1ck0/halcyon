[Docs](../README.md) › [Reference](README.md) › Languages

# Languages and your own texts

The cards and the pop-up speak the language set in your Home Assistant profile, if Halcyon has it. You can change any text, or add a whole language, with a file of your own, and you don't have to wait for a new release.

| Language | File |
| --- | --- |
| English | [en.json](../../custom_components/halcyon/frontend/languages/en.json) |
| German | [de.json](../../custom_components/halcyon/frontend/languages/de.json) |

Each person sees their own language, so one dashboard can be in German for one and in English for another. A regional language uses its main one: `de-CH` shows German.

## Change a text

1. In your Home Assistant config folder, next to `configuration.yaml`, make a folder `halcyon`, and in it a folder `translations`.
2. In that folder, make a file named after your language, such as `en.json` or `de.json`.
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

It prints every key with the text your cards show now, yours included, ready to copy into a file.

## Use a language Halcyon doesn't have

1. Copy [en.json](../../custom_components/halcyon/frontend/languages/en.json) to `halcyon/translations` in your config folder, and name it after the language's code in Home Assistant, such as `fr.json` or `pt-BR.json`.
2. Translate the text on the right of each line. Leave the key on the left as it is.
3. Refresh the page.

You don't have to finish it in one go. A line you leave out shows in English. For a regional language such as `pt-BR`, Halcyon reads `pt.json` first and puts `pt-BR.json` on top.

### Rules for the texts

- **Keep the `{names}`.** `"{n} on"` becomes `"{n} an"`: the card fills in the number. You can move one to another place in the sentence, or leave it out.
- **One and many.** A key that ends in `.one` or `.other` is picked by its number. If your language has more forms, add them with the endings `.few`, `.many`, `.two` or `.zero`.
- **Keep it short.** Most texts sit on a button or a small tile.
- **No `<`, `>`, `&` or straight double quotes (`"`)** inside a text. Use your language's own quotation marks.
- **`compass`** is the eight wind directions from north, clockwise, with a space between them.

## Share your language

If your file is useful to others, send it in, and the next release has it for everyone:

1. Add the file to `custom_components/halcyon/frontend/languages`.
2. Add its code to `LANGUAGES`, just below the English texts in `halcyon-cards.js`: `const LANGUAGES = ["de", "fr"];`
3. Add a row to the table at the top of this page.
4. Check it with `python3 tests/check_languages.py`, then open a pull request. [Contributing](../../CONTRIBUTING.md#pull-requests) has the steps.

If pull requests are new to you, post the file in [Discussions](https://github.com/M1ck0/halcyon/discussions) instead.

## What is translated

- The Welcome, Weather, Room, Climate, Media, Favourites, People, Security, Light, Agenda, Vacuum, Devices and Remote cards.
- The pop-up's own buttons, and its page for updates.
- The glance screen on wall tablets.

These are still in English, and a file can't change them yet: the Adaptive card's device panels (most pop-ups for a single device use them), the Energy and Network cards, a few setup messages, the theme menu and the card editors.

Names of devices and states such as "Locked" come from Home Assistant, which translates them itself. Words you write in a card's options stay as you wrote them.

## When something doesn't work

- **Your text doesn't show:** open the browser console. One line that starts with "Halcyon: your own texts" says what is wrong, such as a missing comma or a key that no card uses. Until it's fixed, the cards show Halcyon's own texts.
- **Nothing in the console either:** check that the file's name matches the language in your Home Assistant profile, and that the text is on a card in the list above. If you've just updated Halcyon, restart Home Assistant once.
- **A card is still in English:** check your language under your profile in Home Assistant, then the list above.

## Related

- [JavaScript](javascript.md)
- [Contributing](../../CONTRIBUTING.md)
