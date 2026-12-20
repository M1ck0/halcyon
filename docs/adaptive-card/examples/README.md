[Docs](../../README.md) › [Adaptive card](../README.md) › Examples

# Adaptive card examples

Thirteen Adaptive cards, twelve from the Halcyon demo home and one for a Bambu Lab printer, each with its own look. They use only the Adaptive card and the YAML inside it: no other cards and no card-mod. Pick one, copy its YAML and change the entity IDs to your own.

<table>
<tr>
<td width="25%" valign="top"><a href="family-car.md"><img src="../../screenshots/showcase-car.webp" width="200" alt="Family car"></a><br><b>Family car</b></td>
<td width="25%" valign="top"><a href="solar-roof.md"><img src="../../screenshots/showcase-solar.webp" width="200" alt="Solar roof"></a><br><b>Solar roof</b></td>
<td width="25%" valign="top"><a href="heat-pump.md"><img src="../../screenshots/showcase-heat-pump.webp" width="200" alt="Heat pump"></a><br><b>Heat pump</b></td>
<td width="25%" valign="top"><a href="living-room.md"><img src="../../screenshots/showcase-living-room.webp" width="200" alt="Living room"></a><br><b>Living room</b></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="bedroom.md"><img src="../../screenshots/showcase-bedroom.webp" width="200" alt="Bedroom"></a><br><b>Bedroom</b></td>
<td width="25%" valign="top"><a href="wine-cellar.md"><img src="../../screenshots/showcase-wine-cellar.webp" width="200" alt="Cave à vin"></a><br><b>Cave à vin</b></td>
<td width="25%" valign="top"><a href="laundry.md"><img src="../../screenshots/showcase-laundry.webp" width="200" alt="Laundry"></a><br><b>Laundry</b></td>
<td width="25%" valign="top"><a href="3d-printer.md"><img src="../../screenshots/showcase-3d-printer.webp" width="200" alt="3D printer"></a><br><b>3D printer</b></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="pool.md"><img src="../../screenshots/showcase-pool.webp" width="200" alt="Pool"></a><br><b>Pool</b></td>
<td width="25%" valign="top"><a href="sauna.md"><img src="../../screenshots/showcase-sauna.webp" width="200" alt="Sauna"></a><br><b>Sauna</b></td>
<td width="25%" valign="top"><a href="garden.md"><img src="../../screenshots/showcase-garden.webp" width="200" alt="Garden"></a><br><b>Garden</b></td>
<td width="25%" valign="top"><a href="garage-and-gate.md"><img src="../../screenshots/showcase-garage.webp" width="200" alt="Garage & gate"></a><br><b>Garage & gate</b></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="bambu-lab-printer.md"><img src="../../screenshots/showcase-bambu-printer.webp" width="200" alt="Bambu Lab printer"></a><br><b>Bambu Lab printer</b></td>
</tr>
</table>

## Pages in this section

| Page | What it shows |
| --- | --- |
| [Family car](family-car.md) | An electric car on its charger |
| [Solar roof](solar-roof.md) | Solar panels, the house battery and the grid |
| [Heat pump](heat-pump.md) | A heat pump without a climate entity |
| [Living room](living-room.md) | Underfloor heating |
| [Bedroom](bedroom.md) | An air conditioner |
| [Cave à vin](wine-cellar.md) | A wine cellar cooler |
| [Laundry](laundry.md) | A washer, dryer and dishwasher on one card |
| [3D printer](3d-printer.md) | A 3D printer |
| [Bambu Lab printer](bambu-lab-printer.md) | A Bambu Lab printer with its camera and AMS, from ha-bambulab |
| [Pool](pool.md) | A pool heater and its water |
| [Sauna](sauna.md) | A sauna heater |
| [Garden](garden.md) | Watering zones and a robot mower |
| [Garage & gate](garage-and-gate.md) | A garage door, gate, locks and a camera |

## Before you copy one

- **The pictures** are on the demo home under `/local/showcase/`. Put your own in Home Assistant's `www` folder and change `picture` to match, or upload one in the editor. See [Your own picture](../picture.md).
- **Pop-ups** are under `popups:` at the end of each card's YAML, in the card's look. [Your own pop-ups](../../popups/your-own.md) explains the options.
- **Pop-ups belong to the page, not the card.** When two cards on one page set a pop-up for the same entity, the later one wins on both. So a reading that two of these cards share (the solar power, the car's charging power, the heat pump's power, the outside temperature) has its pop-up in one card only. When you copy a single card, add those back if you want them.
- **Corners.** `look: { corners: ... }` sets the pop-up's own corners, and a short `css` line gives its tiles, icons, buttons and bars the same corners as the card's.

The photo credits are on each card's page. The screenshots are shared on the same terms as the photo in each one.

## Related

- [The Adaptive card](../README.md)
- [Style one card](../../themes/card-style.md)
