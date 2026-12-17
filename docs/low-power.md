# Halcyon on low-power devices

Status: proposal, nothing built yet. Written 2026-12-16 from a read of the `readable-themes` working tree.

## Why

A user wrote that they like the Modern style but would not run it on a jailbroken Echo Show, because web pages already use a lot of its CPU. Old tablets, cheap Android wall panels and the Echo all have the same profile: four slow ARM cores, 1 to 2 GB of memory, a weak GPU and a WebView that may be years old. Halcyon should have a way to run well on them without the owner giving up the look on the devices that can afford it.

Home Assistant's own frontend is heavy before Halcyon adds anything. So the first number to take on a weak device is the stock HA theme on the same dashboard. Halcyon can only remove its own share.

## What costs the most

Ranked by how much it probably costs on a weak device. "Measure" marks the ones where the order is a guess until someone runs it on real hardware.

1. **Blur on top of moving video (welcome and weather cards, every theme).** The welcome card's `.glass` panel, `.panel` and every `.chip` use `backdrop-filter: blur(10px to 14px)`, hard coded, over a looping sky video. The browser has to re-blur that area on every video frame, forever, even when nobody looks at the screen. This is the one thing that keeps the page from ever going idle, and it is in Modern too. Most likely the main reason the user's Echo struggled.
2. **The looping sky videos themselves.** `wx-*.mp4`, 110 KB to 1.2 MB each, `autoplay loop`, in the welcome and weather cards. Hardware decode helps, but compositing the video under rounded, clipped, translucent layers is still steady GPU work. The storm clip adds an endless opacity animation. There is already a still `.jpg` for every clip and a `prefers-reduced-motion` rule that hides the video.
3. **Glass blur on every card and pop-up (Glass themes).** `ha-card` gets `blur(18px) saturate(1.6)`, dialogs `blur(30px)`, Halcyon pop-up sheets `blur(44px) saturate(1.9) brightness(1.05)`, menus and drawers too. Each blurred card is its own offscreen pass, redone whenever anything under it or inside it changes. Over the fixed gradient field this is cheap-looking on a Mac and expensive on a Mali GPU. Measure: how bad it is depends on whether the WebView composites on the GPU at all.
4. **Blur in every theme outside Glass.** The phone tab bar (`#tabbar.bottom-bar`, 18px), the sticky header in card pickers (14px), the floating date in the logbook (10px) and the media card's secondary buttons (12px). Small areas, but they apply with Modern too.
5. **Whole-card redraws.** `HalcyonCard._paint` builds a signature from the card's entities and only redraws when it changes, which is good. But a redraw replaces the card's whole `innerHTML`, re-creates every `ha-state-icon` and re-attaches the ResizeObserver. A card that follows a power, bandwidth or media position sensor that updates every second rebuilds its DOM every second, and the browser re-lays out and repaints the whole card, shadows included. Measure: count redraws per minute on the owner's real dashboards.
6. **Large soft shadows and filters.** Tactile gives each card two 20 to 24px shadows; dialogs and menus have `0 30px 80px`; active tiles and some icons use `filter: drop-shadow`; Monochrome puts `filter: grayscale(1)` on every card, which renders each card offscreen. Painted once these are fine; combined with item 5 they are repainted often.
7. **Start-up.** `halcyon-cards.js` is 468 KB and is parsed on every page load, including 21 visual editors and the pop-up that a wall panel never or rarely uses. `halcyon-ui.css` is 103 KB, parsed into about 80 constructed sheets, then every shadow root on the page is walked twice (`requestAnimationFrame` and after 1.5 s). One-time cost, but on an Echo it could be a second or more, and kiosk panels reload. Measure.
8. **Dot style masks.** Dotted sliders, bars and rings are `mask` with repeated `radial-gradient`s, some with `mask-composite`. Only the Dot themes; costs repaint, not idle time.
9. **The universal sheet and container queries.** The `/*@ * */` block (transitions and scrollbars) goes into every shadow root, and the look is switched with `@container style(--halcyon-style: ...)`. Both add a little to every style recalculation. Probably small. Size container queries in the cards cost a layout pass on resize, which a wall panel rarely does.
10. **Fonts and timers.** Modern and Night use system fonts. Mono, Mission, Tactile and Dot load one self-hosted variable font each, once, with `font-display: swap`. Timers are light: welcome every 5 s and camera every 10 s (both cheap when nothing changed), the TV progress bar every 1 s, the open pop-up every 400 ms.

A compatibility note that comes before speed: the theme switch (`@container style(...)`), kiosk mode and `color-mix()` all need Chrome 111 or newer. If the Echo's browser runs an older WebView, part of Halcyon simply does not apply there, kiosk included. Checking the version is the first thing to do on the device.

## Recommended design

One switch, CSS first, the same shape as kiosk.

- **How to turn it on: `?lite` in the address.** `halcyon-ui.js` already turns `?kiosk` into `<html data-halcyon-kiosk>` and keeps the flag in the address as the panel moves between pages. Lite would do exactly the same with `data-halcyon-lite`, and one `:root` rule turns that into `--halcyon-lite: 1`. Every lite rule then sits under `@container style(--halcyon-lite: 1)`, like the kiosk rules. About ten lines of JS, the rest is CSS.
- **It combines freely with kiosk.** `?kiosk&lite` on the Echo, `?kiosk` alone on a good tablet, `?lite` alone on an old phone. Kiosk does not imply lite, because a strong wall tablet should keep the full look.
- **No automatic switching of the look.** `navigator.hardwareConcurrency` is 4 or 8 on fast and slow devices alike, `deviceMemory` exists only in Chrome and is rounded, and a frame-time probe at load time measures HA starting up more than the device. A page that changes its look by guessing would surprise people and be hard to report. The one automatic signal Halcyon should honour is `prefers-reduced-motion`, which already stops the video; lite and reduced motion should share the "still" rules.
- **Not a separate theme.** Ten lite copies of the themes would double the list to forty light and dark entries, and a theme cannot stop a video or skip a redraw. Lite keeps the chosen theme and only changes how expensive it is to draw. This also matches the owner's earlier decision that kiosk is decided by the address, not by an integration option.
- **Per dashboard option: later, if asked.** A `lite_dashboards` option like `dashboard_themes` would be easy, but a dashboard is not the slow part, the device is. The address is the device.

## What lite changes

| Area | Lite | Where |
|---|---|---|
| Blur | `backdrop-filter: none` everywhere (a `blur(0)` still creates the layer, so the token `--halcyon-blur: 0` is not enough) | CSS, plus the hard-coded welcome and media card blurs, which should move to the token first |
| Glass surfaces | Solid fill from the existing `halcyon-glass-fill` token, close to opaque | CSS |
| Glass field | A flat page colour, or one gradient on the page itself instead of the fixed layer that is 280px larger than the screen | CSS |
| Shadows | Card, tile and dialog shadows become a 1px ring or none; no `drop-shadow` glows | theme tokens under the lite query |
| Monochrome | Greyscale from the theme's colours instead of `filter: grayscale(1)` on each card | CSS, open question |
| Dot | Plain bars instead of masked dots, Doto font kept | CSS, open question |
| Motion | No transitions, no storm flash, no sky video: the existing `.jpg` still is shown instead | the reduced-motion rules, plus two lines in the welcome and weather cards so they never create the `<video>` |
| Text over the sky | The chip and panel fills get darker (about 70% instead of 42 to 46%), because without blur a bright still could push white text below AA | CSS |
| Redraws | Coalesce redraws to at most one every 2 s per card in lite; the TV progress bar keeps moving in place | one check in `HalcyonCard._paint` |
| Camera | Snapshot every 30 s instead of 10 s; live MJPEG only after a tap | camera card |
| Start-up | Load the pop-up and the visual editors on first use with `import()` | for everyone, not only lite |

What lite keeps: layout, sizes, colours, fonts, every card and every function. It is the same dashboard, drawn flat and still. No new load-in or size animations, nothing new in JS beyond the flag, the video check and the redraw throttle.

Contrast: lite removes translucency, so in most places contrast only gets better. The two places to check are the sky chips (above) and Glass surfaces, whose text colours were tuned against the blurred mix. `tests/test_themes.py` already checks theme pairs; lite should add the solid glass fill and the darker sky fill as pairs to the same check, so AA holds by test rather than by eye.

Cheap wins worth doing for everyone, lite or not: move the welcome card's hard-coded blurs to `--halcyon-blur`, pause the sky video when the page is hidden (`visibilitychange`) or the card is off screen, and split the pop-up and editors out of the main file.

## How to test without the device

- **Chrome DevTools, Performance panel, CPU 6x or 20x slower.** Record 30 s of the dashboard doing nothing, then 30 s with a pop-up open and a scroll. Compare stock HA theme, Modern, Modern `?lite`, Glass, Glass `?lite`.
- **CPU throttling does not slow the GPU,** so blur looks cheap on a Mac. Start a separate Chrome with `--disable-gpu` (software compositing) to see the blur and video cost the way a weak panel does. Rendering tab: Paint flashing, Layer borders and the frame rendering stats.
- **Performance monitor** (DevTools, More tools): CPU usage, style recalcs per second and layouts per second while idle. A still dashboard should sit near zero; anything that keeps ticking shows up here.
- **A frame-time probe** pasted into the console: a `requestAnimationFrame` loop for 10 s that reports the median and 95th percentile frame time and the count of frames over 50 ms, plus a `PerformanceObserver` for long tasks during reload.
- **An old Android WebView** in the Android emulator (an API 28 or 30 image with its bundled WebView) mostly answers the compatibility question: does the look apply at all below Chrome 111.

## What to measure on the Echo

1. The browser and WebView version (`navigator.userAgent`), `navigator.hardwareConcurrency` and `navigator.deviceMemory`.
2. Idle CPU with the dashboard open and untouched for two minutes, through `adb shell top` if the device allows adb, for: stock HA theme, Modern, Modern `?lite`, and the same with the welcome card removed. This separates HA's cost, Halcyon's cost and the video's cost.
3. A Performance trace through `chrome://inspect` over adb, if remote debugging works on that browser.
4. Time from reload to a usable dashboard, and the frame probe while scrolling and opening a pop-up.
5. Whether the device runs warm or the screen lags touches after an hour on the welcome card.

## Owner's answers (2026-12-16)

Nothing is built yet; these settle the design for when it is.

1. Browser on the Echo: unknown. The user only said web pages use a lot of its CPU and that Halcyon is a browser landing page until they find a stronger device. Still to find out: the browser and its WebView version.
2. Name: `?lite` stays.
3. Tactile, Dot and Monochrome lose their heavy effects in lite only where measurement shows they are too heavy.
4. The redraw throttle is lite only.
5. Yes: split the pop-up and editors out of the main file, as its own change first.
6. The sky video stays as an option. In lite the welcome and weather cards always show the still picture, never the video, which removes cost 2 and most of cost 1 above on low-end devices. (Corrected 2026-12-17: an earlier note said the video goes for everyone.)
