# Security

## Reporting a problem

If you find a security problem in Halcyon, please don't open a public issue. Report it privately instead: open the [Security tab](https://github.com/M1ck0/halcyon/security) and select **Report a vulnerability**.

Please include what you found, how to reproduce it, and which Halcyon and Home Assistant versions you use. You'll get a reply within a few days. Once it's fixed, a new release goes out, and the report is credited to you if you want.

## What Halcyon reads and sends

[What Halcyon reads, stores and sends](docs/reference/privacy-and-data.md) lists everything that reaches beyond the cards: the Pi-hole login you give it, what it keeps in Home Assistant, and the few sites a card can ask. Something that isn't on that page is worth a report.

## Supported versions

Fixes go into the latest release. Update to it before reporting.

## What counts

Anything that lets a page, a device name, an entity state, an attribute, a card's settings (such as an example copied from a forum), an answer from another service or a theme run code or show content that it shouldn't, anything that exposes tokens, keys, locations or other private data, and anything in the CI workflows that could be abused. A card that looks wrong is a normal bug: open an issue for that.
