[Docs](../README.md) › [Themes](README.md) › More themes to import

# More themes to import

Three more themes, as files. They aren't installed with Halcyon: download the one you like and import it in the theme editor. Each has a light and a dark mode, and after the import it's in the theme menu like the built-in eleven.

| Theme | What it's like | File |
| --- | --- | --- |
| **Volt** | Near-black panels with an electric lime accent in dark mode, soft grey-green paper in light mode, in the Figtree font, with thin numbers and small capital labels | [halcyon-volt.yaml](gallery/halcyon-volt.yaml) |
| **Breeze** | Sky blue: pale blue panels on a light blue page, or deep navy in dark mode, with large round corners and light type | [halcyon-breeze.yaml](gallery/halcyon-breeze.yaml) |
| **Meadow** | Soft greens with a warm orange for what is on, in the rounded Nunito font | [halcyon-meadow.yaml](gallery/halcyon-meadow.yaml) |

## Volt

<img src="../screenshots/theme-volt.webp" width="720" alt="A dashboard in Halcyon Volt, light and dark: lime tiles and buttons on grey-green paper and on near-black panels">

## Breeze

<img src="../screenshots/theme-breeze.webp" width="720" alt="A dashboard in Halcyon Breeze, light and dark: blue tiles on pale blue and on deep navy panels">

## Meadow

<img src="../screenshots/theme-meadow.webp" width="720" alt="A dashboard in Halcyon Meadow, light and dark: orange tiles on pale green and on dark green panels">

## Import one

1. Open the file from the table above and download it. On GitHub that is the **Download raw file** button at the top right of the file.
2. In Home Assistant, open the theme editor: the **+** after the styles in the theme menu, or the address `/halcyon-themes`. [The theme editor](theme-editor.md#open-it) lists every way in.
3. Press **Import a file** and choose the file. You see what's in it before anything is saved.
4. Press **Import**. The theme is now in the theme menu in a dashboard's header, and in your profile.

You need to be an administrator to import a theme. After that, everyone in the home can pick it.

## Change it, or remove it

An imported theme is yours: open it in [the theme editor](theme-editor.md) to change a colour, the corners or the font, or to delete it. It's kept in Home Assistant's own storage and is in your backups. An update of Halcyon doesn't change it.

The files also work as ordinary Home Assistant theme files: put one in your `themes` folder instead, if you keep your themes there.

## Why these aren't built in

Every built-in theme is checked on every card, in light and dark, with each release. These three pass the same contrast checks today, but they aren't part of the promise that every card reads well in all eleven themes. If one of them shows something that's hard to read, [report it](../help/report-a-problem.md).

## Related

- [The eleven themes](README.md)
- [The theme editor](theme-editor.md): make, change, share and import themes
- [Make your own theme in YAML](your-own-theme.md)
