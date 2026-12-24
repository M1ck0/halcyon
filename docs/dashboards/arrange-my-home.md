[Docs](../README.md) › [Dashboards](README.md) › Arrange my home

# Arrange my home

On a Halcyon dashboard, ready-made or built card by card, each person can move and hide what is on the page and pin their favourite devices at the top. It takes no YAML, no edit mode and no administrator rights, and nobody else's page changes.

<img src="../screenshots/arrange-my-home.webp" width="350" alt="The Arrange my home panel with four pinned devices, the blocks of the page below them, each with buttons to move and hide it, and the buttons Usual layout and Done">

## Open it

1. Press the palette button in the dashboard's header, then **More settings**.
2. Press **Arrange my home**.

It is there on every dashboard with the palette button: the two [ready-made dashboards](README.md#ready-made-dashboards), one from [the setup wizard](setup-wizard.md), and one you built yourself with at least one Halcyon card on it. A few kinds of page can't be arranged, see [When it isn't there](#when-it-isnt-there).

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

On the ready-made Halcyon dashboard every room is a block of its own.

## On a dashboard you built yourself

The panel arranges the page that is open, so each page (tab) of the dashboard has its own arrangement.

<img src="../screenshots/arrange-my-home-sections.webp" width="350" alt="The Arrange my home panel on a page with sections: the section Living room is open and lists its four cards, each with buttons to move and hide it, and the first section is hidden">

- **On a page with sections** the list has your sections, by their heading. Press a section's name to see its cards, and move or hide those too. A card stays in its section: it can't be moved to another one.
- **On a page without sections**, the older kind with cards in columns, the list has the cards. The order runs through the columns as Home Assistant fills them, and pinned devices are the first card.
- **Sections keep their width.** Home Assistant puts them side by side in the new order, so on a wide screen a gap can appear beside a wide section.
- **Badges, the page's header and footer, and the cards inside a stack** can't be arranged one by one.

Your dashboard's configuration isn't changed, only what each person sees. In edit mode everyone sees the page as it was built, so you always edit the real one.

Cards have no fixed name in Home Assistant, so Halcyon knows a card by its type and its device or title, and a section by its heading. When an administrator changes one of those, or a page's address, it counts as new: it is shown again, in its usual place, and you can hide or move it once more. Of several cards of the same type for the same device, the first is the first one on the page.

## What happens later

- **New things still appear.** Only your changes are kept, not a copy of the page. A new device, room, section or card comes after the one it follows in the usual layout.
- **What you hid stays hidden.** If a room, block or pinned device goes away, it is skipped, and it is back in its place when it returns.
- **It follows you.** Your arrangement is kept on your Home Assistant account, for each dashboard (and each page of one you built yourself), so it is the same on your phone and your computer. A page that is already open shows a change made on another device after a reload. If you arrange the same dashboard on two devices at once, the last **Done** counts.
- **A shared account shares one arrangement.** Everyone who uses the wall tablet's account sees, and can change, the same one. Give the tablet or a person their own account to keep them apart.

> **Hiding is for a tidy page, not for security.** A hidden block or device can still be found and used in other places. Don't rely on it to keep someone away from a lock or an alarm.

## On a wide screen

This is about the two ready-made dashboards. A phone shows the blocks one under the other, exactly in your order. On a wide screen they sit side by side: from left to right, then down, also in your order. Halcyon groups them so that each row fills the width and ends about level. So a block can get wider or narrower when you move or hide one, and blocks next to it can change column.

- You choose the order, not the column or the size. For that, an administrator can choose **Take control** in the dashboard's edit form.
- On the Halcyon dashboard cards set their own height, so rows end only roughly level.
- On a tablet held upright, Home Assistant fits the rows into two columns, so some end unevenly.
- Pinned devices are always at the top.

## When it isn't there

- **There is no palette button.** Halcyon leaves a dashboard without any Halcyon card alone. Add one, or turn on **Style every dashboard** in the [integration options](../reference/integration-options.md).
- **The page is a single card** (Home Assistant's Panel layout), or its layout comes from another add-on, such as layout-card.
- **[Simple mode](simple-mode.md) is on.** It hides the panel, so a guest doesn't rearrange the page by accident. What was arranged before stays.
- **The dashboard is in edit mode.** Press **Done** in the header first.

## When something doesn't work

- **You see the usual layout for a moment, or until a reload.** Home Assistant took longer than two seconds to answer, or didn't. The page doesn't wait for it. Your arrangement isn't lost.
- **You hid everything, and the usual page shows.** An empty page would be of no use. With a device pinned, only the pinned devices show.
- **A block has no eye.** It holds the theme menu on a phone ([`phone_head`](phones.md#the-welcome-card-on-a-phone)), and without it you couldn't open this panel again. You can still move it.
- **Your own order is gone while you edit the dashboard or its settings.** They are everyone's, so the page shows the usual layout until you are done. **Take control** writes that one out, not yours, and from then on the dashboard is one you built yourself: everyone starts with its usual layout and can arrange it again.

## Related

- [Dashboard options](dashboard-options.md): change the layout for everyone
- [Simple mode](simple-mode.md)
- [Wall tablets](wall-tablets.md)
