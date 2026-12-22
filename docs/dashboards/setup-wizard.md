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
| Your devices | Tap everything you have at home. What Home Assistant already knows is ticked. Untick a kind to leave it off the dashboard. Not sure? Press **I don't know, look for me**. It ticks what is already connected and what it finds on your network | Both |
| Connect | Pick the brand and follow its questions. See [Connect your devices](#connect-your-devices) | Both |
| Rooms | Add your rooms and pick one for each device. Not sure which light is which? Tap the lamp and it blinks. Tap the eye to leave a device off. Devices that already have a room are folded away under it. Long names with a brand or model in them get [a shorter one](#shorter-names) if you like | Both |
| Home page | Change names, pick the devices on the home page and their order, and which weather, temperature, thermostat, camera and meter to show | Detailed |
| Modes | Choose the one-tap buttons: Home, Movie, Good night and Away. **Try it** switches your devices for 10 seconds and puts them back. Detailed also asks what each one switches | Both |
| Pages | Choose the pages | Detailed |
| Look | Tap one of [the eleven themes](../themes/README.md) and the page changes at once. Pick light, dark or automatic | Both |
| Finish | Pick [a layout](#pick-a-layout), see it with your real devices, choose whether [what matters now](#what-matters-now) and [whether everything still works](#whether-everything-still-works) are at the top, then press **Make my dashboard** | Both |

## Connect your devices

What Home Assistant found on your network by itself is at the top: tap it to add it. Below it is what isn't connected yet: open a kind of device and tap its brand. What works already is folded away under **Already connected**, where you can add another brand. A window asks that brand's questions, and tells you first what to have ready, such as the button on a Hue Bridge.

- **Your brand isn't there?** Type its name under **My brand isn't listed**. It searches everything Home Assistant can connect to.
- **No app, or it came with a small USB stick?** Look on the box for Matter, Zigbee, Z-Wave or HomeKit, and pick that.
- **A brand asks for a developer key.** A few, such as Spotify, need one before you can sign in. The wizard says so and opens Home Assistant's own page for it.
- **Phones** need the Home Assistant app and a sign-in for each person. The wizard shows the steps.

You can skip any of them and come back later.

### When it doesn't connect

The window then shows what to check for that brand, such as the Wi-Fi, the button on the bridge or which password it wants. Try again, or press **Skip, remind me later**. The brand then waits at the top of the Connect step, and when you finish you also get a reminder in Home Assistant's notifications.

## Shorter names

Some devices arrive with a name like "Hue Color + White A19 4F2C". On the Rooms step, open **names could be shorter** to see a plain name for each, such as "Kitchen light". Switch on the ones you like, or press **Use all of them**. Only your dashboard uses these names. The names in Home Assistant and in the devices' own apps stay as they are.

## Try a button

**Try it** on the Modes step really switches the devices of that button. After 10 seconds they go back to how they were, also if you close the page. A film or song that was playing may not start again by itself. Smart plugs are never switched.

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

## What matters now

At the top of the home page is the [Right now card](../cards/right-now.md): a door left open, a leak, an appliance that is nearly done, how many lights are on. With nothing going on it is one calm line. On a phone it is under the greeting, and in the Wall tablet layout under the clock.

It leaves out what the greeting beside it shows already, such as what is playing, and the devices you left off the dashboard. If you have nothing it could tell you about, it isn't there.

Don't want it? Turn off **Show what matters now at the top** on the last page; the preview shows the difference. A dashboard you made before stays as it is until you [run the setup again](#run-it-again).

## Whether everything still works

Beside it is the [Health card](../cards/health.md): "Everything is working", or how many things need a look. It tells you when a device is offline or a battery runs low, and a tap says what to try.

The two share one row, so a quiet home has one line and not two. On a phone, and in the Wall tablet layout, each has half of it. A smoke, gas or leak sensor that is offline is only in what matters now; the Health card then says that everything *else* is working. The greeting on a phone leaves low batteries to it.

Turn it off with **Show whether everything still works** on the last page. The setup doesn't turn on [phone alerts](../cards/health.md#phone-alerts).

## What you get

- **A dashboard of ordinary cards**, laid out like [the Home layout](home-layout.md). Press the pencil and [change any of them](visual-editor.md).
- **A page for what you have:** Home, Rooms, Cameras, Vacuum, Media, Energy and Network. A page with nothing to show is left out. On a [phone](phones.md) the first five are buttons at the bottom.
- **Every device on the Rooms page.** Its list fills itself in, so a device you connect later shows up there without running the setup again.
- **The mode buttons:** a dropdown helper called House mode, and a script for each button that you can change under **Settings > Automations & scenes > Scripts**. They switch lights, TVs and speakers, and fans. Heating only changes if you ask for it in the detailed form. Smart plugs are never switched, because a fridge may be on one.

If you already have a dropdown helper with "mode" in its name, the wizard offers to use yours.

It also puts each device in the room you picked, sets the look for everyone at home, and makes the dashboard the first page when Home Assistant opens. You can turn off those last two.

## On your phone

The last page shows a square to scan with your phone's camera. It opens your dashboard there, and you sign in with your own name and password. The phone has to be on your Wi-Fi, unless you opened Home Assistant at an address that also works outside. For every day, get the app called Home Assistant from the App Store or Google Play.

## The first time you open it

Up to four short tips point at the main parts of your new dashboard: your devices, the mode buttons, the pages and the palette button. Each person sees them once. To see them again, open the setup and press **Show the tips again**.

<img src="../screenshots/setup-wizard-tips.webp" width="420" alt="A tip under the Modes card: One tap for the whole home">

## A new device later

When you connect something new, your dashboard asks which room it is in. Pick one and press **Add it**:

- It goes on the card of that room. A camera or player goes on its own page too.
- Nothing else on the dashboard changes, also if you changed the dashboard yourself.
- **Leave it off** keeps it off the dashboard, also out of what matters now. The cross asks again tomorrow.
- With more than four new devices it opens the Rooms step of the setup instead.

Only administrators see this, and not in simple mode or on a wall tablet in kiosk mode.

## Run it again

New device, or a different idea? Run the setup again at any time, with your answers filled in. You don't have to go through all of it: the first page has a button for each step, such as Rooms, Look or Layout, and **Finish now** takes you from any step to the end.

To open it:

- press the **palette button** at the top of your dashboard, then **More settings** and **Set up my dashboard**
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
