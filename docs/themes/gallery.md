[Docs](../README.md) › [Themes](README.md) › Community themes

# Community themes

These themes are files, and most of them are made by people in the community, not by Halcyon's maintainer. They aren't installed with Halcyon: download the one you like and import it in the theme editor. Each has a light and a dark mode, and after the import it's in the theme menu like the built-in eleven.

**Who made what.** The **By** column names the maker. The same name is in the file as `halcyon-author`, so the theme editor shows it under the theme's name, and so does the tooltip in the theme menu. A community theme isn't part of Halcyon's own checks: see [Why these aren't built in](#why-these-arent-built-in).

**What a theme file can do.** It holds colours, sizes, fonts and the address of a picture, and nothing else. When you import, Halcyon refuses anything that isn't a plain value, and you see what's in the file before anything is saved. A theme file can't run code. It is plain text, so you can read it first.

| Theme | By | What it's like | File |
| --- | --- | --- | --- |
| **Volt** | Halcyon | Near-black panels with an electric lime accent in dark mode, soft grey-green paper in light mode, in the Figtree font, with thin numbers and small capital labels | [halcyon-volt.yaml](gallery/halcyon-volt.yaml) |
| **Breeze** | Halcyon | Sky blue: pale blue panels on a light blue page, or deep navy in dark mode, with large round corners and light type | [halcyon-breeze.yaml](gallery/halcyon-breeze.yaml) |
| **Meadow** | Halcyon | Soft greens with a warm orange for what is on, in the rounded Nunito font | [halcyon-meadow.yaml](gallery/halcyon-meadow.yaml) |
| **Teal** | Coasting24 | Clear glass with fine light edges over a pale page, or graphite glass in dark mode, with a teal accent, in the Figtree font | [halcyon-teal.yaml](gallery/halcyon-teal.yaml) |
| **Sage** | Coasting24 | The same glass in soft green | [halcyon-sage.yaml](gallery/halcyon-sage.yaml) |
| **Lavender** | Coasting24 | The same glass in violet | [halcyon-lavender.yaml](gallery/halcyon-lavender.yaml) |
| **Amber** | Coasting24 | The same glass in warm gold | [halcyon-amber.yaml](gallery/halcyon-amber.yaml) |
| **Blue** | Coasting24 | The same glass in blue | [halcyon-blue.yaml](gallery/halcyon-blue.yaml) |
| **Peach** | Coasting24 | The same glass in a soft peach | [halcyon-peach.yaml](gallery/halcyon-peach.yaml) |
| **Dune** | Coasting24 | The same glass over a page that runs from water to sand: aqua for what is on, sand for the menu | [halcyon-dune.yaml](gallery/halcyon-dune.yaml) |
| **Cloud** | Coasting24 | The same glass over pale pastels: ice blue for what is on, a dusty peach for the menu | [halcyon-cloud.yaml](gallery/halcyon-cloud.yaml) |
| **Apricot** | Coasting24 | The same glass over cream, apricot and rose: apricot for what is on, rose for the menu | [halcyon-apricot.yaml](gallery/halcyon-apricot.yaml) |

## Volt

<img src="../screenshots/theme-volt.webp" width="720" alt="A dashboard in Halcyon Volt, light and dark: lime tiles and buttons on grey-green paper and on near-black panels">

## Breeze

<img src="../screenshots/theme-breeze.webp" width="720" alt="A dashboard in Halcyon Breeze, light and dark: blue tiles on pale blue and on deep navy panels">

## Meadow

<img src="../screenshots/theme-meadow.webp" width="720" alt="A dashboard in Halcyon Meadow, light and dark: orange tiles on pale green and on dark green panels">

## Teal, Sage, Lavender, Amber, Blue and Peach

<img src="../screenshots/theme-coasting24.webp" width="380" alt="The same cards in Halcyon Teal, Sage, Lavender, Amber and Blue, light and dark: see-through panels with fine light edges, and tiles that are on in the accent colour">

These six are one look in six colours (Peach is in the picture further down). Things that are on are tinted glass, not a solid colour, and the Welcome card is a sheet of the accent colour in place of a sky.

Each has a picture for the light mode, a lake between hills in the theme's colour. A theme file can't bring a picture along, so it's a second download:

1. Download the picture that goes with your theme: [Teal](gallery/halcyon-teal.webp), [Sage](gallery/halcyon-sage.webp), [Lavender](gallery/halcyon-lavender.webp), [Amber](gallery/halcyon-amber.webp), [Blue](gallery/halcyon-blue.webp) or [Peach](gallery/halcyon-peach.webp).
2. Put it in Home Assistant's `www` folder, next to `configuration.yaml`, and keep its name. `www/halcyon-teal.webp` is `/local/halcyon-teal.webp`, where the theme looks for it. If you have just made the `www` folder, restart Home Assistant once.

Without the picture you see a soft light in the accent colour. For a picture of your own, change its address in `halcyon-page` in the file before you import it. It is drawn blurred, as in every theme with the glass style. The dark mode has no picture.

## Dune, Cloud and Apricot

<img src="../screenshots/theme-coasting24-palettes.webp" width="380" alt="The same cards in Halcyon Peach, Dune, Cloud and Apricot, light and dark: see-through panels with fine light edges over a page in soft colours, and tiles that are on in the theme's main colour">

The same glass, with a small palette in place of one accent. What is on has one colour, and the menu and the chosen tab have a second. Charts, heating and cooling, and the coloured reading tiles take theirs from the same palette. The page is a soft blend of its colours, so there is no picture to download.

## Import one

The quickest way is the theme editor's own tab: **Show community themes**, then **Import** on the one you like. See [Community themes in the editor](theme-editor.md#community-themes). Or by hand:

1. Open the file from the table above and download it. On GitHub that is the **Download raw file** button at the top right of the file.
2. In Home Assistant, open the theme editor: the **+** after the styles in the theme menu, or the address `/halcyon-themes`. [The theme editor](theme-editor.md#open-it) lists every way in.
3. Press **Import a file** and choose the file. You see what's in it before anything is saved.
4. Press **Import**. The theme is now in the theme menu in a dashboard's header, and in your profile.

You need to be an administrator to import a theme. After that, everyone in the home can pick it.

## Change it, or remove it

An imported theme is yours: open it in [the theme editor](theme-editor.md) to change a colour, the corners or the font, or to delete it. It's kept in Home Assistant's own storage and is in your backups. An update of Halcyon doesn't change it.

The files also work as ordinary Home Assistant theme files: put one in your `themes` folder instead, if you keep your themes there.

## Why these aren't built in

Every built-in theme is checked on every card, in light and dark, with each release. These themes pass the same contrast checks when they are added, but they aren't part of the promise that every card reads well in all eleven themes, and the community themes aren't tested again with each release. If one of them shows something that's hard to read, [report it](../help/report-a-problem.md).

## Related

- [The eleven themes](README.md)
- [Share a theme](theme-editor.md#share-a-theme): how to give your own theme to someone else, with your name on it
- [The theme editor](theme-editor.md): make, change, share and import themes
- [Make your own theme in YAML](your-own-theme.md)
