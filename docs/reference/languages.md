[Docs](../README.md) › [Reference](README.md) › Languages

# Languages

The cards and the pop-up speak the language set in your Home Assistant profile, if Halcyon has it. Anything not translated yet shows in English.

| Language | File |
| --- | --- |
| English | The `EN` table at the top of [halcyon-cards.js](../../custom_components/halcyon/frontend/halcyon-cards.js) |
| German | [de.json](../../custom_components/halcyon/frontend/languages/de.json) |

Each person sees their own language, so one dashboard can be in German for one and in English for another. A regional language uses its main one: `de-CH` shows German.

## What is translated

- The Welcome, Weather, Room, Climate, Media, Favourites, People, Security, Light, Agenda, Vacuum, Devices and Remote cards.
- The pop-up's own buttons, and its page for updates.

These are still in English: the Adaptive card's device panels (most pop-ups for a single device use them), the Energy and Network cards, a few setup messages, the theme menu and the card editors.

Names of devices and states such as "Locked" come from Home Assistant, which translates them itself. Words you write in a card's options stay as you wrote them.

## Add a language

You need no tools besides a text editor.

1. Copy [de.json](../../custom_components/halcyon/frontend/languages/de.json) to a file named after the language's code in Home Assistant, such as `fr.json` or `pt-BR.json`, in the same folder.
2. Translate the text on the right of each line. The English for each one is in the `EN` table, under the same key.
3. Add the code to `LANGUAGES`, just below that table: `const LANGUAGES = ["de", "fr"];`
4. Add a row to the table at the top of this page.
5. Check your file with `python3 tests/check_languages.py`, then open a pull request.

You don't have to finish it in one go. Leave out a line you're unsure of, and it shows in English.

### Rules for the texts

- **Keep the `{names}`.** `"{n} on"` becomes `"{n} an"`: the card fills in the number. You can move one to another place in the sentence, or leave it out.
- **One and many.** A key that ends in `.one` or `.other` is picked by its number. If your language has more forms, add them with the endings `.few`, `.many`, `.two` or `.zero`.
- **Keep it short.** Most texts sit on a button or a small tile.
- **No `<`, `>`, `&` or straight double quotes (`"`)** inside a text. Use your language's own quotation marks.
- **`compass`** is the eight wind directions from north, clockwise, with a space between them.

## When something doesn't work

- **A card is still in English:** check your language under your profile in Home Assistant, then whether the card is in the list above.
- **Your new file doesn't show:** check that its code is in `LANGUAGES`, reload Halcyon, then refresh the page.

## Related

- [Contributing](../../CONTRIBUTING.md)
- [Build your own card](build-a-card.md)
