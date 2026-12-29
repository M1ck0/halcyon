[Docs](../README.md) › Themes

# Themes and styling

Halcyon has eleven themes. Each changes colour, type and shape, and each person picks their own from the theme menu in a dashboard's header.

<img src="../screenshots/home-desktop-dark.webp" width="690" alt="The dashboard in all eleven themes, dark">

## Pages in this section

| Page | What it answers |
| --- | --- |
| [Style one card](card-style.md) | How do I change one card's colours, corners, spacing and text? |
| [The theme editor](theme-editor.md) | How do I make, share or import a theme without YAML? |
| [Community themes](gallery.md) | Are there more themes than the eleven? Volt, Breeze, Meadow and nine in clear glass, as files, with their maker named |
| [Make your own theme in YAML](your-own-theme.md) | How do I start from a Halcyon theme and change only what I want in a file? |
| [Home Assistant's own pages](home-assistant-pages.md) | What happens to the sidebar, Settings and History? |

## The eleven themes

Every theme has a light and a dark mode, except Night, which is dark only.

| Theme | What it's like |
| --- | --- |
| **Modern** | The original Halcyon look |
| **Mono** | Off-white and black, a butter-yellow accent, flat, in the Figtree font |
| **Mission** | Near-black panels with hairline frames and lime, every letter in JetBrains Mono |
| **Tactile** | Soft raised surfaces and pressed-in wells, orange, in the Nunito font |
| **Dot** | White cards and coral red, every letter in the Doto dot-matrix font, with dotted bars |
| **Monochrome** | Black, white and greys only, with no accent colour |
| **Minimal** | Shows the least. Tiles and buttons drop their icons, descriptions and extra numbers, so you see each name and its state |
| **Condensed** | Fits the most on a screen: the least padding, the smallest gaps, nearly square corners and smaller badges |
| **Glass** | Frosted panels over a soft coloured light |
| **Porcelain** | Pale grey panels without outlines on a white page, a navy accent and soft pastels for what is on, in the Figtree font |
| **Night** | Pure black and dimmer, for the night or a wall tablet |

<details><summary>The same in light mode</summary>

<img src="../screenshots/home-desktop-light.webp" width="690" alt="The dashboard in all eleven themes, light">

</details>

<details><summary>On phones</summary>

<img src="../screenshots/home-phone-dark.webp" width="620" alt="The dashboard on phones in all eleven themes, dark">

<img src="../screenshots/home-phone-light.webp" width="620" alt="The dashboard on phones in all eleven themes, light">

</details>

## Pick a theme

Open the theme menu, the palette button in a Halcyon dashboard's header, and choose light or dark and a style. Each style is a small tile in its own colours and corners, and its name shows above the tiles when you point at it or pick it. **Gradients**, on or off, are under **More settings**.

<img src="../screenshots/theme-menu.webp" width="600" alt="The theme menu: light or dark and a tile for each style, and beside it More settings with gradients, simple mode, the glance screen, hiding the header buttons and the setup">

 Nobody else's screen changes. Home Assistant keeps the choice on your account, so it follows you to every device you sign in on. You can also pick a theme in your profile.

| You want | Do this |
| --- | --- |
| Halcyon on one dashboard, and the others left as they are | [Keep Halcyon's colours off your other dashboards](../reference/integration-options.md#keep-halcyons-colours-off-your-other-dashboards) |
| One dashboard in the same theme for everyone | Set it in the [integration options](../reference/integration-options.md) |
| A shared screen with a look of its own | Sign it in as its own user. See [Wall tablets](../dashboards/wall-tablets.md) |
| Scrollbars you can see | Turn on **Show scrollbars** in the [integration options](../reference/integration-options.md#show-or-hide-scrollbars) |
| One card in another colour | [Style one card](card-style.md) |

## Which one to change

- **One card:** its **Style** part, or `look` in YAML.
- **One kind of device, or one tile:** [Colours for each kind and each device](card-style.md#colours-for-each-kind-and-each-device).
- **Everything:** a theme of your own, in [the theme editor](theme-editor.md) or [in YAML](your-own-theme.md).

## Related

- [Install Halcyon](../getting-started/install.md)
- [Accessibility](../../ACCESSIBILITY.md): contrast, motion and screen readers
