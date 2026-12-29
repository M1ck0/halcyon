[Docs](../README.md) › [Cards](README.md) › Ready-made setups

# Ready-made setups

Ordinary Halcyon cards with the settings already filled in, as you see them on the Home layout and the example pages. Search for a name under **Add card**. It fills in what it can from your own devices, and saves as the card in the last column, so you can change anything after.

| Name in Add card | What you get | Saves as |
| --- | --- | --- |
| Halcyon All devices | The **All devices** section of the Home layout: large tiles, three to a row, no room tabs or search | [Devices](devices.md) |
| Halcyon Home greeting | The Home layout's greeting, with your TVs under **Continue watching** | [Welcome](welcome.md) |
| Halcyon Wall clock | A big clock with the date, for a wall tablet | [Welcome](welcome.md) |
| Halcyon Compact weather | Today's weather without the next five days | [Weather](weather.md) |
| Halcyon Network totals | Speed now and data used today, this week and this month | [Network](network.md) |
| Halcyon Network page | A whole page about your network | [Network](network.md) |
| Halcyon Ad blocking | Pi-hole's numbers, chart and top lists | [Adaptive](../adaptive-card/README.md) |
| Halcyon Ad blocking page | The same, as a page with pause buttons and the busiest devices beside it | [Page](page.md) |
| Halcyon Server | CPU, memory and disk from the System Monitor integration, and updates waiting | [Adaptive](../adaptive-card/README.md) |
| Halcyon Server page | The server on the left and your network on the right | [Page](page.md) |

These names aren't card types. In YAML, write the card in the last column with the settings you want.

## What they need

- **Data used** needs sensors that count bytes and have "today", "week" or "month" in their ID, such as the ones the Utility Meter helper makes.
- **Ad blocking** needs the Pi-hole integration and Pi-hole 6. The top lists come from Pi-hole itself, using the address and app password you enter in Halcyon's options, under **Pi-hole**: [what Halcyon reads from Pi-hole](../reference/privacy-and-data.md#pi-hole-the-lists-the-integration-doesnt-have).
- If a device is missing, the card says what to pick.

## Related

- [Cards](README.md)
- [Dashboard options](../dashboards/dashboard-options.md): whole ready-made dashboards
