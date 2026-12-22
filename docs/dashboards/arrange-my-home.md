[Docs](../README.md) › [Dashboards](README.md) › Arrange my home

# Arrange my home

On a ready-made dashboard, each person can move and hide the blocks and pin their favourite devices at the top. It takes no YAML, no edit mode and no administrator rights, and nobody else's page changes.

<img src="../screenshots/arrange-my-home.webp" width="480" alt="The Arrange my home panel with four pinned devices, the blocks of the page below them, each with buttons to move and hide it, and the buttons Usual layout and Done">

## Open it

1. Press the palette button in the dashboard's header, then **More settings**.
2. Press **Arrange my home**.

It is there on the two [ready-made dashboards](README.md#ready-made-dashboards), Halcyon and Halcyon Home, while they fill themselves in. See [When it isn't there](#when-it-isnt-there).

## What you can do

| To | Do this |
| --- | --- |
| Move a block | Drag it by the dots on the left, with a mouse or a finger, or press the arrows |
| Hide a block, or show it again | Press the eye |
| Pin a device | Press **Pin a device** and search by its name or its room. Pinned devices are one block at the top of the page |
| Unpin a device | Press the crossed-out pin |
| Keep it | Press **Done** |
| Forget the changes you just made | Close the panel without **Done**. If the page loads again by itself first, they are back when you open the panel |
| Go back to the layout everyone starts with | Press **Usual layout**, then **Done**. It also unpins your devices |

On the Halcyon dashboard every room is a block of its own.

## What happens later

- **The page keeps filling itself in.** Only your changes are kept, not a copy of the page. A new device appears where it always would, and a new room or block comes after the one it follows in the usual layout.
- **What you hid stays hidden.** If a room, block or pinned device goes away, it is skipped, and it is back in its place when it returns.
- **It follows you.** Your arrangement is kept on your Home Assistant account, for each dashboard, so it is the same on your phone and your computer. A page that is already open shows a change made on another device after a reload. If you arrange the same dashboard on two devices at once, the last **Done** counts.
- **A shared account shares one arrangement.** Everyone who uses the wall tablet's account sees, and can change, the same one. Give the tablet or a person their own account to keep them apart.

> **Hiding is for a tidy page, not for security.** A hidden block or device can still be found and used in other places. Don't rely on it to keep someone away from a lock or an alarm.

## On a wide screen

A phone shows the blocks one under the other, exactly in your order. On a wide screen they sit side by side: from left to right, then down, also in your order. Halcyon groups them so that each row fills the width and ends about level. So a block can get wider or narrower when you move or hide one, and blocks next to it can change column.

- You choose the order, not the column or the size. For that, an administrator can choose **Take control** in the dashboard's edit form.
- On the Halcyon dashboard cards set their own height, so rows end only roughly level.
- On a tablet held upright, Home Assistant fits the rows into two columns, so some end unevenly.
- Pinned devices are always at the top.

## When it isn't there

- **The dashboard has cards of its own.** The panel works only while a ready-made dashboard fills itself in: not after **Take control**, not on a dashboard from [the setup wizard](setup-wizard.md), and not on one you made yourself. There, an administrator can edit the cards.
- **[Simple mode](simple-mode.md) is on.** It hides the panel, so a guest doesn't rearrange the page by accident. What was arranged before stays.
- **The dashboard is in edit mode.** Press **Done** in the header first.

## When something doesn't work

- **You see the usual layout for a moment, or until a reload.** Home Assistant took longer than two seconds to answer, or didn't. The page doesn't wait for it. Your arrangement isn't lost.
- **You hid everything, and the usual page shows.** An empty page would be of no use. With a device pinned, only the pinned devices show.
- **A block has no eye.** It holds the theme menu on a phone ([`phone_head`](phones.md#the-welcome-card-on-a-phone)), and without it you couldn't open this panel again. You can still move it.
- **Your own order is gone while you edit the dashboard's settings.** They are everyone's, so the page shows the usual layout until you close them. **Take control** writes that one out, not yours.

## Related

- [Dashboard options](dashboard-options.md): change the layout for everyone
- [Simple mode](simple-mode.md)
- [Wall tablets](wall-tablets.md)
