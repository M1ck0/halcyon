[Docs](../README.md) › [Dashboards](README.md) › Simple mode

# Simple mode

For family and guests: the dashboard without the buttons that change things they shouldn't need.

<img src="../screenshots/simple-mode.webp" width="640" alt="The same dashboard twice: with the add, search and edit buttons and Settings in the sidebar, and in simple mode with only the theme button left">

> **This is for convenience, not security.** Simple mode only hides buttons. Anyone can turn it off in the same place, type a page's address or use a keyboard shortcut. Home Assistant has no permissions per person either: every account can control every device. Don't rely on it to keep someone away from a lock or an alarm.

## Turn it on

Open the theme menu (the palette button in the dashboard's header), press **More settings** and choose one beside **Simple mode**:

| Choice | Where it counts |
| --- | --- |
| **This device** | In this browser or app, whoever signs in. For a wall tablet or a guest phone |
| **My account** | On every device you sign in on with this account. For a family member: sign in as them once and choose it |
| **Off** | Everything is back |

On a device that was already open, **My account** counts after a reload.

## What it hides

- The add, search, Assist and edit buttons in the dashboard's header. The theme button stays, so you can turn simple mode off again.
- **Settings** in the sidebar.
- [Arrange my home](arrange-my-home.md) in the theme menu. A page that was arranged before stays that way.
- The buttons at the top of a device's window in Home Assistant, such as settings and history.
- **All settings** in Halcyon's pop-ups, and **More** beside the apps of a TV. A link you named yourself with `footer` stays.
- **I know about this**, and the links to settings, in the list of the [Health card](../cards/health.md).
- The button to Home Assistant's **Activity** page on the [Today card](../cards/today.md).
- The **Repairs** and **Updates** rows on a phone's [Welcome card](phones.md#the-welcome-card-on-a-phone).

Devices work as before, and links you put on a card yourself stay. If a dashboard is already in edit mode, its buttons show until you are done.

## For more than convenience

- Give each person an account of their own, and leave **Administrator** off under **Settings > People**. Home Assistant then keeps them out of most settings and from editing dashboards, with or without simple mode.
- Give guests a dashboard with only the devices they need. This doesn't lock the others, it only leaves them out of view.

## Related

- [Wall tablets](wall-tablets.md): hide the sidebar too
- [Phones](phones.md)
