# Setting up ADB for an Android TV

Some favourites and TV buttons in Halcyon work through **ADB** (Android Debug Bridge). ADB is a way for another device on your network, here Home Assistant, to send commands to an Android TV, a Google TV or a Fire TV: open an app, open a YouTube link, press a button.

You only need this if the card's editor says so (**Needs ADB** on the Favourites card, or a missing **ADB debugging on the TV** under [What this card needs](visual-editor.md#what-this-card-needs)), or if you want links to open on a TV that has no other player that can do it. Many TVs work without it: see [Do I need ADB?](tv.md#do-i-need-adb)

It takes about ten minutes and you do it once per TV.

## Contents

- [What you need](#what-you-need)
- [1. Give the TV a fixed address](#1-give-the-tv-a-fixed-address)
- [2. Turn on developer options](#2-turn-on-developer-options)
- [3. Turn on debugging](#3-turn-on-debugging)
- [4. Add the TV to Home Assistant](#4-add-the-tv-to-home-assistant)
- [5. Allow Home Assistant on the TV](#5-allow-home-assistant-on-the-tv)
- [6. Pick the player in the card](#6-pick-the-player-in-the-card)
- [When it doesn't work](#when-it-doesnt-work)
- [Is it safe?](#is-it-safe)

## What you need

- The TV and Home Assistant on the same network.
- The TV's remote, and a few minutes in front of the TV: it asks you to confirm once.
- Access to your router's settings, for step 1. You can skip that step, but the connection breaks when the TV gets a new address.

## 1. Give the TV a fixed address

Home Assistant finds the TV by its IP address, so that address should not change.

1. On the TV, find its address:
   - **Android TV and Google TV:** Settings > Network & Internet > your network. Look for **IP address**.
   - **Fire TV:** Settings > My Fire TV > About > Network.
2. In your router's settings, find the list of connected devices (often called DHCP or LAN) and reserve that address for the TV. Each router names this differently; look for **DHCP reservation**, **static lease** or **fixed IP**.

Write the address down. It looks like `192.168.1.42`.

## 2. Turn on developer options

Developer options are hidden until you unlock them.

- **Android TV and Google TV:** Settings > System > About. Scroll to **Android TV OS build** (or **Build**) and press OK on it seven times. The TV says "You are now a developer".
- **Fire TV:** Settings > My Fire TV > About. Press OK on the TV's name (the first line) seven times.

On some TVs the menus are named a little differently, for example Settings > Device Preferences > About. Look for the line with the build number.

## 3. Turn on debugging

Go back one step and open the new **Developer options** menu.

- **Android TV and Google TV:** switch on **USB debugging**. Despite the name it also allows debugging over the network. If your TV also has **Network debugging** or **ADB over network**, switch that on as well.
- **Fire TV:** switch on **ADB debugging**.

Leave **Wireless debugging** alone if you see it. That is a newer kind of pairing that uses a code and a changing port, and Home Assistant's integration doesn't use it.

## 4. Add the TV to Home Assistant

1. In Home Assistant, go to **Settings > Devices & services > Add integration**.
2. Search for **Android Debug Bridge** and pick it.
3. Fill in:
   - **Host:** the TV's address from step 1.
   - **Port:** `5555` (already filled in).
   - Leave the ADB server fields empty.
4. Select **Submit**, and look at the TV straight away.

## 5. Allow Home Assistant on the TV

The TV shows **Allow USB debugging?** with a long code (the fingerprint of Home Assistant's key).

1. Tick **Always allow from this computer**.
2. Select **OK**.

If you miss it, the setup fails after a short while. Select Submit again and the TV asks again.

Home Assistant now has a new media player for the TV. Its name usually ends in **ADB** or is the TV's name.

## 6. Pick the player in the card

Open the Favourites card's editor (or the card where the note showed) and pick the new player as the target or speaker. The **Needs ADB** note stays as a reminder while that player is picked; it doesn't mean something is wrong.

Try a favourite. The first command can take a few seconds while Home Assistant connects.

## When it doesn't work

- **The TV never asks to allow.** Switch USB debugging (or ADB debugging) off and on again, restart the TV, then add the integration again.
- **"Unable to connect".** Check the address on the TV again. If it changed, set up the reservation from step 1, then use the new address.
- **It worked, then stopped after a while.** Many TVs switch the network off in deep standby. Look for **Network standby**, **Wake on LAN** or **Stay connected to network** in the TV's settings (on Google TV often under System > Power & Energy) and switch it on.
- **It stopped after a TV update.** Updates sometimes switch debugging off. Do step 3 again; you may have to allow Home Assistant again too.
- **You pressed Deny by mistake.** In Developer options, choose **Revoke USB debugging authorisations**, then add the integration again and allow it this time.
- **Links open, apps don't.** Some apps need their own name on the TV, not a link. Pick the app in the favourite's **Or open an app on the TV** field instead.

## Is it safe?

ADB gives full control of the TV to every device you allowed. That's why the TV asks first, and why you should only allow Home Assistant.

- Only tick **Always allow** for a prompt you expected, right after you added the integration.
- If you ever see the prompt when you didn't expect it, select **Deny**.
- To take back every permission you gave, open Developer options and choose **Revoke USB debugging authorisations**. Home Assistant then has to be allowed again.
- Switching debugging off stops ADB completely. The ADB player in Home Assistant then shows as unavailable until you switch it back on. The ADB remote always reads "unknown", so it can't tell you.

If you'd rather not use ADB at all: on Android TV and Google TV, the **Android TV Remote** integration also opens apps and links, without developer options. See [Apps and TVs](favorites.md#apps-and-tvs) for what each kind of player can do.
