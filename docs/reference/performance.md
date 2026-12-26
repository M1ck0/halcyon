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

The connection is slowed outside the browser, by a small program between it and Home Assistant that lets only so many bytes through each second and delays them. Files and Home Assistant's live data then cost what they weigh on the wire. Chrome's own setting for a slow connection counts the live data unpacked, at more than four times its weight, which makes the low-end phone look about 2 s slower than it is.

The pages are three from a demo home with made-up devices: **Home** (11 cards), **Ground floor** (24 cards) and **Showcase** (12 large Adaptive cards with photos, the heaviest page there). Each time is the middle one of five visits, with 1.9.0 and 1.12.0 taking turns in the same browser, on 23 December 2026 with Home Assistant 2026.12.3.

Earlier versions of this page gave other times. They were measured another way, in a smaller demo home, and don't compare with these.

## What gets downloaded

| | 1.9.0 | 1.12.0 | 1.13.0 | 1.13.1 | 1.15.0 | 1.15.1 |
| --- | --- | --- | --- | --- | --- | --- |
| Everything a page needs, compressed | 260 KB | 325 KB | 340 KB | 345 KB | 350 KB | 205 KB |
| The same over HTTPS | 260 KB | 325 KB | 260 KB | 265 KB | 265 KB | 165 KB |
| The Adaptive card and most pop-ups, once the page is up | Included | Included | Included | Included | Included | 58 KB more, 51 KB over HTTPS |
| The visual editors, the first time you open one | 47 KB more | 57 KB more | 57 KB more, 49 KB over HTTPS | The same | 98 KB more, 81 KB over HTTPS | 93 KB more, 79 KB over HTTPS |

A page needs four scripts and a style sheet. The browser keeps them until Halcyon changes. Fonts come on top (20 KB on Home, 105 KB on Showcase, which uses four), and weather pictures and videos when a page has them. The setup wizard and the theme editor are files of their own, loaded only when you open them.

**The Adaptive card has a file of its own** since 1.15.1. Most pop-ups are one, so every page gets it, but it doesn't hold up the page: it comes about two seconds after Halcyon has started, or with your first touch if that is sooner. A page with Adaptive cards on it asks for it together with the rest. If you open a pop-up while the file is still on its way, it has its name and its close button at once, and the panel follows.

**Six more cards have one too**, which only a page with that card loads:

| Card | Compressed | Over HTTPS |
| --- | --- | --- |
| [Canvas](../cards/canvas.md) | 35 KB | 31 KB |
| [Diagram](../cards/diagram.md) | 13 KB | 11 KB |
| [Energy tips](../cards/energy-tips.md) and [Network](../cards/network.md) | 9 KB each | 9 and 8 KB |
| [To-do](../cards/todo.md) | 6 KB | 5 KB |
| [Page](../cards/page.md) | 4 KB | 4 KB |

The first time you open a page with one of these cards, or with an Adaptive card, that card shows up a moment after the others. From then on the browser knows which of these files the page needs and asks for them together with the rest. It also gets the ones your other pages need, a few seconds after the page is up, so going there takes no longer than before.

**Over HTTPS** a browser can take a file packed with brotli, which comes out about a quarter smaller than with gzip. Since 1.13.0, Halcyon keeps such a copy of each file next to the gzip one, and Home Assistant sends it to the browsers that ask for it, as it does with its own files. Browsers ask over HTTPS only: through Home Assistant Cloud, or at your own address that starts with `https://`. That is how most people reach their home from outside, where a connection is most likely to be slow. Over plain `http://` on your home network they get the gzip copies, as before.

The brotli copies are made a few seconds after Home Assistant has started, once after each update. They need the brotli module, which Home Assistant OS and the Home Assistant container have. Without it, every browser gets the gzip copies.

A check that runs on every change to Halcyon fails when a page would download more than 205 KB before it draws, so it can't grow unnoticed.

On every visit, Home Assistant also sends the home itself over its live connection: about 140 KB on the wire in the demo home. Halcyon's themes are about 15 KB of that.

## Until all cards are drawn

From opening the address until the last card has its content. That includes Home Assistant starting up, with its own files already on the device: its page frame is there after about 3 s on the two low-end devices and after 0.9 s on the mid-range phone.

**The first visit**, and the first one after an update, when Halcyon's files aren't on the device yet:

| Page | Low-end phone | Low-end tablet | Mid-range phone |
| --- | --- | --- | --- |
| Home | 3.8 s | 3.5 s | 1.1 s |
| Ground floor | 3.7 s | 3.6 s | 1.1 s |
| Showcase | 4.1 s | 4.1 s | 1.1 s |

**Every visit after that:**

| Page | Low-end phone | Low-end tablet | Mid-range phone |
| --- | --- | --- | --- |
| Home | 3.5 s | 3.5 s | 1.0 s |
| Ground floor | 3.7 s | 3.5 s | 1.0 s |
| Showcase | 4.1 s | 4.0 s | 1.1 s |

A first visit takes about as long as a later one, even on slow 4G. A slow device spends most of the time starting Home Assistant, and Halcyon's files come in meanwhile. That is also why 1.12.0, with 65 KB more to download than 1.9.0, is hardly slower here: measured side by side, it takes under 0.1 s longer on a first visit and the same after that.

**A faster device on a slow connection** is where the download shows. The mid-range phone on the slow 4G above:

| Page | First visit, 1.9.0 | First visit, 1.12.0 | Every visit after that |
| --- | --- | --- | --- |
| Home | 2.6 s | 2.9 s | 2.0 s |
| Ground floor | 2.6 s | 2.9 s | 2.0 s |
| Showcase | 2.7 s | 3.0 s | 2.2 s |

There the first visit waits for the file with the cards, which takes 2.6 s to arrive, and the 65 KB that came after 1.9.0 cost 0.3 s of it.

**Over HTTPS, the brotli copies take most of that wait back.** The same phone on the same slow 4G, measured the same way on 24 December 2026, with the cards that came with 1.13.0 in both:

| Page | First visit, gzip copies | First visit, brotli copies |
| --- | --- | --- |
| Home | 3.0 s | 2.6 s |
| Ground floor | 3.0 s | 2.7 s |
| Showcase | 3.1 s | 2.8 s |

On the low-end phone the two are the same (3.8 s on Home and on Ground floor), since it spends its time starting Home Assistant, not waiting for files.

**The smaller download of 1.15.1** saves about 0.3 seconds more on that slow 4G, right after an update, when Halcyon's files have to come again. Old and new were measured side by side on a small page on 26 December 2026, with the brotli copies and a fast processor in both:

| Page | The first card, compared with before |
| --- | --- |
| With none of the cards that have their own file | 0.3 s sooner |
| With Adaptive cards | 0.2 s sooner |
| With Adaptive cards, the first time this browser shows the page | 0.1 s sooner |
| With a Canvas card | 0.1 s sooner |
| With a Canvas card, the first time this browser shows the page | 0.15 s later |

On weak Wi-Fi the difference is under 0.1 s each way, and on every visit after that there is none: the files are already on the device.

A device's pop-up opens as fast as before from about a second after the first card. Opened the moment the first card shows, on that slow 4G and right after an update, its panel can take up to 0.9 s to come.

## While a page is open

Home Assistant tells every card about every change in the house. This is how long all cards on the page together take to look at one change that isn't theirs, in a home with 4000 extra entities. For a smooth screen, everything has to fit in 16 ms.

| Page | Low-end phone | Low-end tablet |
| --- | --- | --- |
| Showcase | 3.1 ms | 3.6 ms |
| Home | 2.9 ms | 2.2 ms |
| Ground floor | 0.3 ms | 0.3 ms |

Each is the average of 240 changes. 1.9.0 took the same: the two are closer together than two runs of one version, which differ by up to a millisecond.

**With nothing happening**, the processor is busy for this much of the time:

| Page | Low-end phone | Low-end tablet |
| --- | --- | --- |
| Home | about 1% | 1 to 2% |
| Ground floor | under 1% | under 1% |
| Showcase | 15% | 20% |

1.9.0 was within 1% of these. Showcase is high because its cards have endless animations in their own `css`, such as a pulsing light. On the tablet more of them are in view at once.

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
