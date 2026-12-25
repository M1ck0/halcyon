[Docs](../README.md) › [Themes](README.md) › The theme editor

# The theme editor

Make a look of your own with colour pickers and sliders, and watch it on real cards while you do. No YAML. Save it and it's in the theme list, share it as a file, or import one from someone else.

<img src="../screenshots/theme-editor.webp" width="720" alt="The theme editor: colours and other settings on the left, and a made-up home with real cards on the right that shows each change">

## Open it

You need to be an administrator. There are three ways in:

- The **+** after the styles in the theme menu, in the header of a Halcyon dashboard. [Simple mode](../dashboards/simple-mode.md) hides it.
- **Settings > Devices & services > Halcyon > Configure > Theme editor**.
- The address `/halcyon-themes`.

## Make a theme

1. Pick a theme under **Start a new theme from**. The one you pick stays as it is.
2. Give it a name.
3. Change what you like. The preview follows at once, and nobody else sees it.
4. Press **Save**, then **Use it now** if you want it yourself. Everyone else finds it in the theme menu, and in their profile.

The preview shows a made-up home, never your own devices, and its buttons do nothing. Switch it between **Light** and **Dark**, and between **Phone** and **Desktop**. Colours belong to the mode you're looking at, so set them in both.

It has seven parts. When you change a setting, it moves to the part that shows it:

| Part | What's in it |
| --- | --- |
| **Home** | Welcome, weather, devices, heating, a light, security, a player and a dialog |
| **Rooms** | Every kind of device, a room, house modes, a vacuum, people and an agenda |
| **Numbers** | Energy, a sensor, heating and cooling, a reading tile of each kind, and a map and rings in the theme's fixed colours |
| **Skies** | The drawn sky for each time of day and kind of weather, and a big player |
| **More cards** | Right now, health, today at home, a to-do list, energy tips, network, shutters, a remote, favourites, a diagram and a page |
| **Pop-ups** | Halcyon's pop-ups for a light, heating, a player, a vacuum, a sensor, a fan, curtains and a lock |
| **Menu** | Home Assistant's menu with its number badge, a settings page and a dialog |

The one card that isn't there is the Camera card: it needs a real camera, and the picture covers the card.

| To | Do this |
| --- | --- |
| Take back a step | **Undo**, or Ctrl+Z (Cmd+Z on a Mac). **Redo** brings it back |
| Put one setting back | The round arrow beside it |
| Put everything back | **Reset all changes**, back to the last save |
| Stop and go on later | Just leave. The page keeps your changes in this browser and offers them the next time |

## What you can change

| Part | What's in it |
| --- | --- |
| **Main colours** | The accent, things that are on and a glow around them, the open tab, and the text on each |
| **Page and cards** | The page, what is [behind the cards](#a-background-behind-the-cards), cards, tiles inside cards, lines, and the shade behind an open dialog. Cards, tiles and lines can be see-through |
| **Text** | Main, second and quiet text |
| **Letters** | The font of the text, of headings and of big numbers, how thick they are, the space between letters in headings, and small labels in capitals |
| **Corners, lines and shadows** | How round, the ends of buttons and chips, round buttons, how thick the lines are, and depth: none, a thin outline, a soft shadow or raised |
| **Spacing** | Room inside cards, between tiles and between cards, and the size of everything on Halcyon's cards |
| **Style and glass** | The finer touches of a built-in style, the shine on buttons, showing less, and blur |
| **Status colours** | Good, warning, problem and the other fixed colours |
| **Charts, tips and heating** | The colours of charts and of tips on cards: good, take a look, bad, cold and so on. Heating and cooling have their own |
| **Coloured reading tiles** | One colour for all of them, or one for each kind: temperature, humidity, power, wind and so on |
| **Colours for kinds of device** | Heating, fans, vacuums, media and locks, and lights in their own colour |
| **Skies, photos and players** | The drawn skies, the shade over photos, the forecast's panel, and a player without a picture |
| **Home Assistant's menu and header** | Their backgrounds, and the menu's text and icons. The open page has the colours of **The open tab** |
| **Advanced** | Every other setting in the theme, and a few it leaves out, by the name they have in the file. Empty a field you filled in to leave the setting out again |

A few settings belong to one style, and are switched off with a note in the others: the blur and how solid dialogs are work only in **Glass**, which also draws its own light behind the cards, and **Dot** has one thickness of letters. A larger **Size of everything** makes a card's content bigger, not the card, so one with a set height can lose its last row: make that card taller. If you use your device's own font, it may have fewer steps of thickness than the slider.

Colours that belong together move together. With a new accent, its hover colour, links, switches and Home Assistant's own `primary-color` follow. A setting your theme leaves out shows what the cards use without it, so a theme you saved with an older Halcyon looks the same until you change something.

## A background behind the cards

Under **Page and cards**, choose what **Behind the cards** shows, in light and dark together:

- **Plain**: only the page's colour.
- **Soft light from the top** or **in two corners**: made from your theme's own colours. It follows when you change them.
- **A picture**: put the file in Home Assistant's `www` folder and type its address. `www/beach.jpg` is `/local/beach.jpg`. Addresses on other websites don't work, so nothing is loaded from outside your home.

A picture isn't inside an exported theme file, only its address. Send the picture along when you share the theme. The page can't check text that lies right on a picture.

## Text that is hard to read

The page checks your text against what it's on, in light and in dark. When the contrast is under 4.5 to 1 it lists the text under **Hard to read**, and **Fix** makes that text darker or lighter until it reads. It's advice: you can save anyway. It can't check text on a photo or a gradient.

## Your themes

| Button | What it does |
| --- | --- |
| **Use it now** | Changes to it, for you only. The one you use says so |
| **Edit** | Opens it. A new name renames it, and people who picked it have to pick it again |
| **Duplicate** | Starts a new theme from it |
| **Export** | Downloads it as a file |
| **Delete** | Asks first. People who use it go back to the standard theme |

Halcyon's eleven themes and the themes in your own files can't be changed or deleted here. Start a new one from them instead.

## Share a theme

**Export** gives you an ordinary Home Assistant theme file with every value in it. It works in a Home Assistant without Halcyon too: put it in the `themes` folder. **Made by** is optional. It's kept in the file as `halcyon-author`, and the theme editor and the theme menu show it under the name. If you share a theme, put your name there, so whoever imports it knows who made it.

```yaml
Halcyon Harbour:
  halcyon-author: Ana
  halcyon-round: "0.6"
  modes:
    light:
      halcyon-accent: "#c2410c"
      primary-color: "#c2410c"
```

## Community themes

Under your themes is **Community themes**. Press **Show community themes** and the editor asks GitHub for the list of the themes in [the gallery](gallery.md), at the version of Halcyon you have installed. Each shows its colours, who made it and **Community theme**, or **Made by Halcyon, not built in**. **Import** goes through the same window as a file from disk: you see what's in the theme before anything is saved.

Nothing is asked from the internet until you press the button, and only `raw.githubusercontent.com` is asked, with no cookies and no referrer. [Privacy and data](../reference/privacy-and-data.md) lists it. If the list can't be loaded, for example without internet, download the file from [the gallery](gallery.md) and use **Import a file**. A theme's picture is a separate download, linked on its card.

## Import a theme

Press **Import a file** and choose a `.yaml` file: one from this page, one of the [community themes](gallery.md), or any Home Assistant theme file. You see what's in it before anything is saved.

- **You already have a theme with that name:** choose to keep both, replace yours or skip it.
- **The name is one of Halcyon's, or in your own theme files:** the imported one gets a new name.
- **A setting isn't safe, or isn't a theme setting:** it's left out, and you see which. That includes anything that would load from another website.

A file can be 512 KB at most and hold 50 themes. An ordinary theme keeps its name, works everywhere in Home Assistant, and shows Home Assistant's own settings in the editor. Only themes named "Halcyon " and something are in Halcyon's theme menu and style Home Assistant's pages; pick the others in your profile.

## Where themes are kept

In Home Assistant's own storage, in `.storage/halcyon.themes`, so they're in your backups. An update of Halcyon doesn't change them. Your `configuration.yaml` and theme files are never written to. If you remove Halcyon, export the themes you want to keep first.

## When something doesn't work

- **There's no + in the theme menu.** You aren't an administrator, or Simple mode is on.
- **A file can't be read.** The message names the line where the problem is. If the file points to others with `!include` or `!secret`, import the file that has the theme itself.
- **A saved theme isn't in Halcyon's theme menu.** Its name doesn't start with "Halcyon ". Give it a name that does, or pick it in your profile.

## Related

- [Make your own theme in YAML](your-own-theme.md): short themes, and the name of each setting
- [Style one card](card-style.md)
- [The eleven themes](README.md)
- [Community themes](gallery.md): Volt, Breeze, Meadow and nine in clear glass, each with its maker named
