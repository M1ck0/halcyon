# Accessibility

Halcyon changes how your Home Assistant looks: the themes, the cards, the pop-up and the restyle of Home Assistant's own pages. A nicer look is no use if it makes your home harder to control. So everyone should be able to read Halcyon's text and use every control, whether you use a mouse, a keyboard, a touch screen, a screen reader or zoom.

This page says what we aim for, what works today, what doesn't yet, and how to tell us when something gets in your way.

## What we aim for

We work towards [WCAG 2.2](https://www.w3.org/TR/WCAG22/) at level AA. That's a goal that guides the work, not a claim that every part of Halcyon has been tested against it.

In practice that means:

- **Text you can read.** In all eleven themes, light and dark, text should have a contrast of at least 4.5:1, or 3:1 for large text. We checked every theme there was against that for 1.3.0, on dashboards, Home Assistant's own pages, the pop-up and Home Assistant's dialogs.
- **Colour shouldn't be the only clue.** A tile that's on also says "On", and a lock says "Locked" or "Unlocked" next to its dot.
- **Everything should work without a mouse.** Controls should be real buttons you can reach with Tab and press with Enter or Space, with a ring in the theme's accent around the focused one. A few don't yet, see below.
- **Controls have names.** Buttons that show only an icon carry a name a screen reader can say, such as "Power", "Raise" or "Close".
- **Nothing moves on its own when you ask it not to.** With "reduce motion" on in your system, the weather videos and the storm effect stop, and cards no longer shrink when you press them.
- **Halcyon doesn't take over Home Assistant's own accessibility.** It restyles Home Assistant's pages but leaves their controls, labels and keyboard handling in place.

## What works today

- **The Home layout by keyboard.** We tabbed through it in December 2026: every control on the Welcome, Devices, Climate, Energy, Camera and Security cards can be reached and has a name. A focused device tile shows a ring, Enter opens its pop-up (a large tile is a group of two buttons, its switch and its name, so a screen reader can tell them apart), Escape closes it, and focus goes back to the tile you came from. On the Climate card, the − and + buttons set the temperature.
- **The card editor:** every field can be reached with Tab, and the colour fields and preview size switch have names screen readers read out. See [Keyboard and screen readers](docs/dashboards/visual-editor.md#keyboard-and-screen-readers) in the editor guide.
- **Brightness by keyboard.** On the Light card and in the pop-up for a light, Tab to the bar. The arrow keys move it 5%, Page Up and Page Down 20%, End makes the light fully bright and Home turns it off. A screen reader says the light's name and the value.
- **Colours have names.** The colour buttons of a light are called Warm white, Soft white, White, Blue, Purple and Pink.
- **What you change is announced.** When you turn something on, unlock a door or set a temperature, a screen reader hears the new state once the device reports it, such as "Front door: Unlocked".
- **A camera's status is announced.** On the Camera card, a screen reader hears that the camera is connecting, and what went wrong if it fails. **Retry** is a button you can reach with Tab.
- **You keep your place.** A card that redraws because something changed leaves the keyboard on the button you were on.

## Known problems

These are the barriers we know about. If one of them stops you, open an issue and we'll move it up.

- **Screen readers haven't had a full test.** Names and roles are in place, but nobody has walked through a whole dashboard with VoiceOver, NVDA or TalkBack yet. If you use one, your notes would help a lot.
- **Some changes aren't said aloud.** Only what you change yourself is, so a light someone else turns on stays quiet. Starting a favourite or an app isn't announced either.
- **High contrast and forced colours modes** (such as Windows Contrast themes) haven't been tested. Some tiles may lose their edges.
- **Glass themes** put text over a blurred background. It meets the contrast goal in our checks, but if it's still hard to read, Halcyon Modern and Halcyon Mono use solid colours.
- **Not every card has had a keyboard pass.** We've checked the cards in the Home layout. The others are built the same way, but haven't been tried one by one yet.

## Where it should work

Halcyon runs inside Home Assistant 2026.6 or newer. It's meant to work in:

- **Browsers:** current versions of Chrome, Edge, Firefox and Safari, on a computer, tablet or phone.
- **The Home Assistant apps** for iOS and Android.
- **Assistive technology:** we test with the keyboard. Browser zoom and screen readers (VoiceOver, NVDA, JAWS, TalkBack) should work, but haven't been tested in full yet.

Older browsers get a plain, solid version of the Glass theme and no scroll effects, which doesn't change what you can do.

## Tell us about a barrier

If something in Halcyon is hard or impossible for you to use, please [open an accessibility issue](https://github.com/M1ck0/halcyon/issues/new?template=accessibility.yml). Reports like this are some of the most useful we get.

It helps to know:

- what you were trying to do and what got in the way,
- which card, pop-up or page it was, and which theme,
- your device, browser or app, and any assistive technology you use, with versions if you know them,
- a screenshot or recording, only if you're happy to share one.

You don't need to tell us about a disability or a diagnosis, and you don't need to know any accessibility terms. "I can't reach the volume with Tab" is a great report.

### How serious it is

When we sort reports, we use these four levels. You don't have to pick one, we'll do it.

- **Blocks you:** you can't do something at all, such as turning a light off.
- **Hard:** you can do it, but only with a lot of effort or a workaround.
- **Annoying:** it works, but it's confusing or inconsistent.
- **Small:** a detail that barely gets in the way.

### What happens next

Halcyon is a small project with one maintainer, so these are promises we can keep:

- You'll get a reply within a few days, with thanks and what we think comes next.
- If there's a workaround, we'll tell you while the fix is on its way.
- We aim to fix anything that blocks you in the next release. Other problems are fixed in order of how much they get in the way.
- If a fix takes longer than we said, we'll say why in the issue.
- When it's fixed, we may ask you to try it before we close the issue.
- Fixes are listed in the [changelog](CHANGELOG.md).

If the problem is in Home Assistant itself rather than in Halcyon, we'll tell you and point you to the right place to report it.

## For contributors

Every change to something you can see should keep Halcyon usable for everyone. Before you open a pull request:

- **Try it with the keyboard.** Tab to every new control, press it with Enter or Space, and check that the focus ring shows and the order makes sense.
- **Give it a name.** Use a real `<button>` or `<input>`, and give icon-only buttons an `aria-label`.
- **Check the contrast** in all eleven themes, light and dark: 4.5:1 for text, 3:1 for large text and for icons that carry meaning.
- **Don't rely on colour alone.** Add a word or an icon.
- **Respect reduced motion.** Anything that moves on its own must stop under `prefers-reduced-motion: reduce`.
- **In the docs,** give every image alt text that says what it shows, and keep headings in order.

The [pull request template](.github/pull_request_template.md) has these as a checklist, and [Contributing](CONTRIBUTING.md) has the house rules they come from.

## Who looks after this

The maintainer, [@M1ck0](https://github.com/M1ck0), reads every accessibility report, keeps the list of known problems above up to date, and checks this page with each release.

## Feedback on this page

If something here is unclear or wrong, or you have an idea for how Halcyon could be easier to use, open an issue or a pull request, or start a thread in [Discussions](https://github.com/M1ck0/halcyon/discussions).

Last reviewed for Halcyon 1.4.0, December 2026.
