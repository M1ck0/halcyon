[Docs](../README.md) › [Getting started](README.md) › Install Halcyon

# Install Halcyon

Halcyon is an integration for Home Assistant. You install it once, and it brings the themes, the cards and the pop-up. You don't add a resource or edit `configuration.yaml`.

## What you need

- **Home Assistant 2026.6 or newer.** The newest release is tested most. On one from before 2026.9, History and Activity keep more of Home Assistant's older layout.
- **A current browser:** Chrome, Edge, Firefox or Safari from the last few years, or the Home Assistant app. Glass and the scroll effects need newer browsers; older ones get a plain, solid version.

## Install it

Pick one of the three ways.

### From the Marketplace (recommended)

No **Marketplace** in your settings? Then your Home Assistant is older than it: use HACS.

1. Go to **Settings > Marketplace** and select **Add from link**. Paste `https://github.com/M1ck0/halcyon` and select **Add**. The first time, Home Assistant asks you to connect a GitHub account.
2. Open **Halcyon** in the Marketplace and select **Install**. Home Assistant then offers to set it up: select **Submit**. If it doesn't, go to **Settings > Devices & services > Add integration > Halcyon**.
3. [Refresh the page](#refresh-the-page).

Halcyon is waiting to join the Marketplace catalog. Once it's in, you can search for it there and you won't need GitHub.

### With HACS

1. Add `https://github.com/M1ck0/halcyon` as a custom repository of the type **Integration**, and install **Halcyon**.
2. Restart Home Assistant.
3. Go to **Settings > Devices & services > Add integration > Halcyon**.
4. [Refresh the page](#refresh-the-page).

### By hand

You don't need a GitHub account for this one.

1. Download the zip from the [latest release](https://github.com/M1ck0/halcyon/releases/latest).
2. Copy its `custom_components/halcyon` folder into the `custom_components` folder of your config.
3. Restart Home Assistant.
4. Go to **Settings > Devices & services > Add integration > Halcyon**.
5. [Refresh the page](#refresh-the-page).

## Refresh the page

A page that was open before you added Halcyon doesn't have its cards yet, and shows "Custom element doesn't exist: halcyon-…" in their place. Refresh it once, on every screen that had Home Assistant open:

- **In a browser:** the refresh button, or F5 (Cmd+R on a Mac).
- **In the Home Assistant app for Mac:** **View > Reload page** in the menu bar.
- **In the app on a phone or tablet:** close the app completely and open it again.

Forgot it? [The setup wizard](../dashboards/setup-wizard.md) refreshes the page itself, once, when you open it on a page without the cards. Other screens still need it.

## Pick a theme

Choose a Halcyon theme from the theme menu in a dashboard's header, or in your profile. The themes and the restyled pages only apply while a Halcyon theme is selected. With any other theme Home Assistant looks stock, and the cards still work.

Next: open **Halcyon setup** in the menu on the left. [The setup wizard](../dashboards/setup-wizard.md) asks a few questions and makes your dashboard. Rather do it yourself? [Build the Home layout](../dashboards/home-layout.md).

## Update it

Install the new version the same way you installed Halcyon. After an update by HACS or by hand, restart Home Assistant. Then refresh the page: each update changes the address of Halcyon's files, so a normal refresh gets the new ones.

The version you have is under **Settings > Devices & services > Halcyon**. [The changelog](../../CHANGELOG.md) says what changed in each release.

## Try the beta

New features come out as beta versions first, a few days before everyone gets them. They're tested, but you may meet a problem before others do. Tell us in an [issue](https://github.com/M1ck0/halcyon/issues) and say which beta you have.

- **Marketplace or HACS:** open **Halcyon**, open the menu with the three dots and select **Redownload**. Turn on **Show beta versions** and pick the newest beta. From then on, updates offer betas as well as stable releases. HACS also has a switch for this on Halcyon's device under **Settings > Devices & services > HACS**. It's disabled at first: enable the entity, then turn it on.
- **By hand:** download the zip from the newest release marked **Pre-release** on the [releases page](https://github.com/M1ck0/halcyon/releases).

To go back, turn **Show beta versions** off. You get the next stable release when it comes out, or redownload the newest stable version now.

## After a Home Assistant update

Your devices, automations and dashboards keep working. Halcyon styles Home Assistant's own pages from the outside and doesn't change any of its files, so a new Home Assistant version can still move things. Then a page may look stock until the next Halcyon release.

Once a week, a test installs Halcyon into a fresh copy of the current Home Assistant and of the beta, to catch those changes early.

## Turn it off

- **Only the restyled Home Assistant pages, for everyone:** turn off **Style Home Assistant's own pages** in the [integration options](../reference/integration-options.md#turn-off-the-page-styling-for-everyone).
- **All of Halcyon, for everyone:** remove the integration under **Settings > Devices & services**. Its scripts and its loading screen are gone from the next page load, without a restart. Its themes stay in the theme menu until Home Assistant restarts.
- **On one browser:** open the browser console, run `localStorage.setItem("halcyon-ui-off", "1")` and reload. Remove that entry to turn it back on.

## Reinstall it

Your dashboards stay when you remove Halcyon. Their cards show "Custom element doesn't exist: halcyon-…" until it runs again:

1. Install Halcyon [the way you like](#install-it).
2. Restart Home Assistant.
3. Go to **Settings > Devices & services**. If **Halcyon** isn't in the list, select **Add integration > Halcyon**. The files alone aren't enough: the cards only load while the integration is there.
4. [Refresh the page](#refresh-the-page).

**To uninstall it cleanly,** remove the integration under **Settings > Devices & services** first, then the files (in the Marketplace, in HACS, or the `custom_components/halcyon` folder), and restart Home Assistant.

Removing the integration also deletes its [options](../reference/integration-options.md), the setup wizard's saved answers, what you marked as known on the Health card, and the record of phone alerts it sent. Themes you made in the [theme editor](../themes/theme-editor.md) stay in Home Assistant's storage and are back when Halcyon is. To be safe, export the ones you want to keep first.

## Related

- [Integration options](../reference/integration-options.md): a theme for one dashboard, Halcyon pop-ups everywhere, and the page styling
- [Common problems](../help/README.md)
