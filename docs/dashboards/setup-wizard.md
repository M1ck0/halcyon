[Docs](../README.md) › [Dashboards](README.md) › The setup wizard

# The setup wizard

Answer a few questions and you get a finished dashboard with your own devices on it. You don't write any YAML, and you don't need to know anything about Home Assistant.

<img src="../screenshots/setup-wizard.webp" width="820" alt="The setup wizard asking what you have at home, with tiles for lights, plugs, heating, TV and more">

## Open it

Right after you [install Halcyon](../getting-started/install.md), **Halcyon setup** is in the menu on the left. You need to be an administrator, because it can connect devices and make dashboards.

Pick one of two forms:

- **Simple:** a few easy questions. Halcyon chooses the rest. Best for most people.
- **Detailed:** the same questions, and you also choose what goes on each page and what each button does.

You can switch between them at the top of the page at any moment. Your answers are kept, so you can close the page and carry on later.

## What it asks

| Step | What you do | Form |
| --- | --- | --- |
| Your devices | Tap everything you have at home. What Home Assistant already knows is ticked. Untick a kind to leave it off the dashboard | Both |
| Connect | Pick the brand and follow its questions. See [Connect your devices](#connect-your-devices) | Both |
| Rooms | Add your rooms and pick one for each device. Not sure which light is which? Tap the lamp and it blinks. Tap the eye to leave a device off. Devices that already have a room are folded away under it | Both |
| Home page | Change names, pick the devices on the home page and their order, and which weather, temperature, thermostat, camera and meter to show | Detailed |
| Modes | Choose the one-tap buttons: Home, Movie, Good night and Away. Detailed also asks what each one switches | Both |
| Pages | Choose the pages | Detailed |
| Look | Tap one of [the ten themes](../themes/README.md) and the page changes at once. Pick light, dark or automatic | Both |
| Finish | Pick [a layout](#pick-a-layout), see it with your real devices, then press **Make my dashboard** | Both |

## Connect your devices

What Home Assistant found on your network by itself is at the top: tap it to add it. Below it is what isn't connected yet: open a kind of device and tap its brand. What works already is folded away under **Already connected**, where you can add another brand. A window asks that brand's questions, and tells you first what to have ready, such as the button on a Hue Bridge.

- **Your brand isn't there?** Type its name under **My brand isn't listed**. It searches everything Home Assistant can connect to.
- **No app, or it came with a small USB stick?** Look on the box for Matter, Zigbee, Z-Wave or HomeKit, and pick that.
- **A brand asks for a developer key.** A few, such as Spotify, need one before you can sign in. The wizard says so and opens Home Assistant's own page for it.
- **Phones** need the Home Assistant app and a sign-in for each person. The wizard shows the steps.

You can skip any of them and come back later.

## Pick a layout

The last step has up to five layouts for the home page. Tap one and the preview below changes at once.

<img src="../screenshots/setup-wizard-layouts.webp" width="820" alt="Five layouts to pick from, each with a small drawing: Everything at a glance, Room by room, Big buttons, Wall tablet and Cameras first">

| Layout | What it puts first | Good for |
| --- | --- | --- |
| Everything at a glance | The greeting, your main devices, energy and a camera, with the weather, modes and climate beside them | Most homes |
| Room by room | A card for each room. The Rooms page becomes All devices | Homes with devices in many rooms |
| Big buttons | The mode buttons and your main devices, large, with one camera and the thermostat | Children, guests and anyone who wants less |
| Wall tablet | A big clock, your main devices, modes and the thermostat in three columns | [A tablet on the wall](wall-tablets.md) |
| Cameras first | A live camera, locks and the alarm at the top, then the other cameras | Keeping an eye on the home |

A layout you have nothing for isn't shown: Room by room needs a device in a room, and Cameras first needs a camera. The other pages are the same in every layout. To change to another one later, [run the setup again](#run-it-again).

## What you get

- **A dashboard of ordinary cards**, laid out like [the Home layout](home-layout.md). Press the pencil and [change any of them](visual-editor.md).
- **A page for what you have:** Home, Rooms, Cameras, Vacuum, Media, Energy and Network. A page with nothing to show is left out. On a [phone](phones.md) the first five are buttons at the bottom.
- **Every device on the Rooms page.** Its list fills itself in, so a device you connect later shows up there without running the setup again.
- **The mode buttons:** a dropdown helper called House mode, and a script for each button that you can change under **Settings > Automations & scenes > Scripts**. They switch lights, TVs and speakers, and fans. Heating only changes if you ask for it in the detailed form. Smart plugs are never switched, because a fridge may be on one.

If you already have a dropdown helper with "mode" in its name, the wizard offers to use yours.

It also puts each device in the room you picked, sets the look for everyone at home, and makes the dashboard the first page when Home Assistant opens. You can turn off those last two.

## Run it again

New device, or a different idea? Run the setup again at any time, with your answers filled in. You don't have to go through all of it: the first page has a button for each step, such as Rooms, Look or Layout, and **Finish now** takes you from any step to the end.

To open it:

- press the **palette button** at the top of your dashboard, then **Set up my dashboard**
- or open **Settings > Devices & services > Halcyon**, open its options, and follow the link
- or go to `/halcyon-setup` on your Home Assistant address

On the last page you can also keep **Halcyon setup** in the menu on the left.

Nothing of yours gets lost:

- It only changes the dashboard it made. Your other dashboards stay as they are.
- If you changed that dashboard yourself, it asks first: keep yours and make a new one beside it, or replace it.
- **Put my previous dashboard back**, on the first page, brings back the version from before the last run.
- A mode script you changed yourself is left alone.

## Good to know

- Simple mode hides the palette button's setup row, so family and guests don't see it. People who aren't administrators don't see it either.
- The wizard's texts can be [changed or translated](../reference/languages.md) like the cards' texts. Questions from a brand come from Home Assistant, in your own language.
- If you remove Halcyon, its saved answers go too. The dashboard and the mode scripts stay until you delete them.

## Related

- [Build the Home layout](home-layout.md): the same dashboard, step by step yourself
- [The visual editor](visual-editor.md): change a card
- [Dashboard options](dashboard-options.md): the ready-made dashboards that build themselves
