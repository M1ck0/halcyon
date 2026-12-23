[Docs](../README.md) › [Reference](README.md) › Performance

# Performance

How long Halcyon takes to load and what it costs while a page is open, on a low-end phone and a low-end tablet, and what you can do to make a slow screen faster.

## How it was measured

**These are not real phones and tablets.** They are Chrome on a fast Mac, slowed down until it scores the same as a slow phone in the benchmark Chrome's own developer tools use for this. That is a fair guide to how long scripts and drawing take. It doesn't copy a weak graphics chip, little memory or a device that gets hot, so a real one can be slower.

| Called here | Slowed to match | Screen | Connection |
| --- | --- | --- | --- |
| Low-end phone | Moto G Power 2022 (15.75 times slower than the Mac) | 390 by 844 | Slow 4G: 1.6 Mbit/s, 150 ms |
| Low-end tablet | The same | 1280 by 800 | Weak Wi-Fi: 10 Mbit/s, 40 ms |
| Mid-range phone | Pixel 5 (4.6 times slower) | 390 by 844 | 9 Mbit/s, 60 ms |

The pages are three from a demo home with made-up devices: **Home** (11 cards), **Ground floor** (24 cards) and **Showcase** (12 large Adaptive cards with photos, the heaviest page there). Each number is the middle one of 5 to 12 runs, with the old and the new version taking turns, on 20 December 2026 with Home Assistant 2026.12.2. "New" is 1.9.0.

## What gets downloaded

| | 1.8.1 | New |
| --- | --- | --- |
| Everything a page needs, compressed | 470 KB | 260 KB |
| The visual editors | included | 45 KB more, the first time you open one |

The browser keeps these files until Halcyon changes. Fonts and weather videos come on top, when a page uses them.

Halcyon has grown since these were measured. With the cards added after 1.9.0, a page needs about 310 KB in 1.11.0 and about 330 KB with what was added after it, and the visual editors are about 60 KB. The times below are those of 1.9.0 and haven't been measured again.

## Until all cards are drawn

**The first visit**, and the first one after an update, when Halcyon's files aren't on the device yet:

| Page | Low-end phone, 1.8.1 | Low-end phone, new |
| --- | --- | --- |
| Home | 5.0 s | **4.3 s** |
| Ground floor | 5.0 s | **4.4 s** |
| Showcase | 5.2 s | **4.5 s** |

**Every visit after that**, with the new version:

| Page | Low-end phone | Low-end tablet | Mid-range phone |
| --- | --- | --- | --- |
| Home | 4.2 s | 2.1 s | 1.1 s |
| Ground floor | 4.2 s | 2.8 s | 1.2 s |
| Showcase | 4.5 s | 3.0 s | 1.2 s |

These are the same as in 1.8.1: the smaller files help only when they have to be downloaded, and on a fast connection the first visit didn't change by more than the runs differ among themselves (about 0.3 s). The time includes Home Assistant starting up, with its own files already on the device.

## While a page is open

Home Assistant tells every card about every change in the house. This is how long all cards on the page together take to look at one change that isn't theirs, in a home with 4000 extra entities. For a smooth screen, everything has to fit in 16 ms.

| Page | Low-end phone, 1.8.1 | Low-end phone, new | Low-end tablet, 1.8.1 | Low-end tablet, new |
| --- | --- | --- | --- | --- |
| Showcase | 7.1 ms | **2.0 ms** | 10.1 ms | **2.3 ms** |
| Home | 3.0 ms | 3.4 ms | 3.0 ms | 3.2 ms |
| Ground floor | 0.3 ms | 0.3 ms | 0.3 ms | 0.4 ms |

The gain is in the Adaptive and Control cards. The small differences on the other two pages are within what the runs differ among themselves.

**With nothing happening**, the processor is busy for this much of the time, with the new version:

| Page | Low-end phone | Low-end tablet |
| --- | --- | --- |
| Home | 2% | 3% |
| Ground floor | under 1% | 4% |
| Showcase | 6% | 36% |

These vary a lot from run to run. Showcase is high because its cards have endless animations in their own `css`, such as a pulsing light. On the tablet more of them are in view at once.

## Make a slow screen faster

- **Leave out endless animations** in a card's [`css`](../themes/card-style.md). They keep the screen busy all the time, as on Showcase above.
- **Split a long page into tabs.** Only the open tab is drawn.
- **Use a still weather card:** `video: false` on the [Weather card](../cards/weather.md) shows a drawn sky. With "reduce motion" on in the device's settings, the videos don't load at all.
- **Use still cameras:** `live: false` on the [Camera card](../cards/camera.md) shows a picture that refreshes every 10 seconds.

Halcyon does some of this by itself: a card redraws only when one of its own devices changes, and cards and videos off the screen wait until you scroll near them.

## Got a real old tablet?

Numbers from real devices are welcome. Post the device, the page and how long it takes in [Discussions](https://github.com/M1ck0/halcyon/discussions).

## Related

- [Wall tablets](../dashboards/wall-tablets.md) and [phones](../dashboards/phones.md)
- [Will it slow down a big home?](../help/faq.md#will-it-slow-down-a-big-home)
- [Changelog](../../CHANGELOG.md)
