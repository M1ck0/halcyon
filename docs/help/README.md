[Docs](../README.md) › Help

# Help

Find what you see in the table. If it isn't there, look at the page of the card: most have **When something doesn't work** near the end.

## Pages in this section

| Page | What it answers |
| --- | --- |
| [Questions people ask](faq.md) | Themes, card-mod, YAML, other cards, updates, browsers and speed |
| [Report a problem](report-a-problem.md) | What do I collect before I open an issue, and where does it go? |

## Common problems

| What you see | What to do |
| --- | --- |
| No Halcyon themes in the theme menu or your profile | The integration isn't set up yet. Go to **Settings > Devices & services > Add integration > Halcyon**, then refresh the page. |
| "Custom element doesn't exist: halcyon-…" in place of a card | This page hasn't loaded Halcyon's scripts. Right after installing, that is a page that was already open: [refresh it](../getting-started/install.md#refresh-the-page) (in the Home Assistant app for Mac, **View > Reload page**). After a reinstall, Halcyon may not be running yet: [restart Home Assistant and check that the integration is there](../getting-started/install.md#reinstall-it). If the message stays, reload without the cache ([how](report-a-problem.md#before-you-open-an-issue)). |
| "Error loading the dashboard strategy: Timeout waiting for strategy element ll-strategy-dashboard-halcyon-home to be registered" | Home Assistant didn't get Halcyon's dashboard layouts in time. Check that the integration is set up and that you restarted Home Assistant after installing or updating it, then reload without the cache ([how](report-a-problem.md#before-you-open-an-issue)). If it stays, open the browser console and look for a red error that names `halcyon_static`. |
| My other dashboards take Halcyon's colours too | The theme in your profile colours every page. [Give only your Halcyon dashboard the theme](../reference/integration-options.md#keep-halcyons-colours-off-your-other-dashboards). |
| The cards look plain, or Home Assistant's own pages look stock | A Halcyon theme isn't selected. Pick one from the theme menu in the dashboard header. The cards work with any theme, but look their best with a Halcyon one. |
| A page looks stock right after a Home Assistant update | Home Assistant may have moved something Halcyon styles. Your dashboards keep working; the next Halcyon release catches up. If it doesn't, [open an issue](report-a-problem.md). |
| An option seems to do nothing | Open the browser console. Halcyon warns about option names that are one or two letters off, and about an entity of the wrong kind. |
| A card says why it can't draw, such as "Pick a weather entity" | A required option is missing, or the entity isn't in Home Assistant. Open the card's editor and pick it there. |
| "Halcyon … card could not be loaded" in place of a card or in a pop-up | A few cards come in files of their own, and this one's didn't arrive, for example because the connection dropped or Home Assistant was starting. The card tries again by itself. If the message stays, reload the page. |
| "Halcyon was updated" in place of a card | The page was open while Halcyon got a new version. Press **Reload** in the card. |
| Something clashes with card-mod or another custom card | Halcyon needs neither: each card takes `look` and `css`. Take the other card or card-mod off the page and see if the problem goes away. |
| You want Halcyon off on one screen only | Run `localStorage.setItem("halcyon-ui-off", "1")` in that browser's console and reload. |
| A wall tablet forgets the glance screen or simple mode for that device after a reload | Its browser keeps nothing between visits: a private window, a kiosk app with storage turned off, or a full disk. Halcyon works there, but can't remember what it keeps in that browser. Turn storage on in the kiosk app, or free some space. |

## Problems with one thing

| What isn't working | Go to |
| --- | --- |
| Your own pop-up doesn't show | [When your pop-up doesn't change](../popups/not-showing.md) |
| A TV's arrows, titles or keyboard | [Set up your TV](../devices/tv.md#when-something-doesnt-work) |
| ADB on an Android TV | [Set up ADB](../devices/android-tv-adb.md#when-something-doesnt-work) |
| A camera shows a message in place of its picture | [Camera card](../cards/camera.md#when-something-doesnt-work) |
| A favourite doesn't play | [Favourites card](../cards/favorites.md#when-something-doesnt-work) |
| An entity is in the wrong place on an Adaptive card | [Why is it there?](../adaptive-card/entities.md#why-is-it-there) |
| The bar at the bottom of a phone | [Phones](../dashboards/phones.md) |
| A keyboard, a screen reader, zoom or colours | [Accessibility](../../ACCESSIBILITY.md) |

## Ask someone

Use [Discussions](https://github.com/M1ck0/halcyon/discussions): [Q&A](https://github.com/M1ck0/halcyon/discussions/categories/q-a) for questions, [Ideas](https://github.com/M1ck0/halcyon/discussions/categories/ideas) for a card, a theme or a kind of device you miss. Issues are for things that are broken.

## Related

- [Install Halcyon](../getting-started/install.md): updating, and turning it off
- [Changelog](../../CHANGELOG.md): what each release fixed
