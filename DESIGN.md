---
version: alpha
name: Open Book Egypt
description: Private tours in Egypt with every line of the price shown. Calm, modern, graphite and cool grey with one violet accent.
colors:
  paper: "#F6F6F4"
  surface-raised: "#FFFFFF"
  mist: "#E7E7EA"
  mist-soft: "#F0F0F1"
  graphite: "#17191E"
  graphite-hover: "#2A2D35"
  on-graphite: "#F6F6F4"
  violet: "#5A3FD1"
  violet-soft: "#ECE8FB"
  ink: "#1F2228"
  ink-muted: "#5C6068"
  link: "#17191E"
  line: "#DEDEE2"
  line-strong: "#7C808A"
  confirmed: "#2E6A4C"
  confirmed-bg: "#E4EFE8"
  provisional: "#7A4E0C"
  provisional-bg: "#FFF1C2"
  unavailable: "#5F656B"
  unavailable-bg: "#EAEAEC"
  error: "#A12E2E"
  error-bg: "#F8E4E1"
typography:
  display:
    fontFamily: Instrument Sans
    fontSize: 48px
    fontWeight: 600
    lineHeight: 56px
    letterSpacing: -0.02em
  h1:
    fontFamily: Instrument Sans
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.02em
  h1-mobile:
    fontFamily: Instrument Sans
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.02em
  h2:
    fontFamily: Instrument Sans
    fontSize: 30px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.02em
  h3:
    fontFamily: Instrument Sans
    fontSize: 23px
    fontWeight: 500
    lineHeight: 31px
    letterSpacing: -0.01em
  quote:
    fontFamily: Instrument Sans
    fontSize: 20px
    fontWeight: 500
    lineHeight: 30px
  h4:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 400
    lineHeight: 30px
  body:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  overline:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.08em
  price:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  price-total:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
rounded:
  tag: 4px
  control: 6px
  card: 10px
spacing:
  "4": 4px
  "8": 8px
  "12": 12px
  "16": 16px
  "24": 24px
  "32": 32px
  "48": 48px
  "64": 64px
  "96": 96px
  container: 1200px
  prose: 680px
  ledger-width: 760px
  margin-column: 120px
  control-height: 44px
  ledger-fold: 560px
components:
  button-primary:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.graphite-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.control}"
    height: "44px"
  ledger:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  ledger-header:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.graphite}"
    typography: "{typography.label}"
  ledger-amount:
    textColor: "{colors.ink}"
    typography: "{typography.price}"
  ledger-fee-row:
    backgroundColor: "{colors.violet-soft}"
    textColor: "{colors.violet}"
  ledger-total:
    textColor: "{colors.ink}"
    typography: "{typography.price-total}"
  date-stamp:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.violet}"
    typography: "{typography.overline}"
    rounded: "{rounded.tag}"
  tag-confirmed:
    backgroundColor: "{colors.confirmed-bg}"
    textColor: "{colors.confirmed}"
    rounded: "{rounded.tag}"
  tag-provisional:
    backgroundColor: "{colors.provisional-bg}"
    textColor: "{colors.provisional}"
    rounded: "{rounded.tag}"
  tag-unavailable:
    backgroundColor: "{colors.unavailable-bg}"
    textColor: "{colors.unavailable}"
    rounded: "{rounded.tag}"
  notice-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.error}"
    rounded: "{rounded.control}"
  notice-neutral:
    backgroundColor: "{colors.mist-soft}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.control}"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  footer:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
---
# Open Book Egypt

This file is the short, machine-readable form of the design system. The full rules, all fifteen components and the contrast figures are in `open-book-egypt-design-system.md`. Where the two differ, that document wins.

## Overview

Open Book Egypt sells private tours in Egypt with every component priced at the operator's rate, one disclosed 13% booking and service fee, and a total. The look is calm, modern and plain: graphite, cool greys, one violet accent. It must not look like a luxury travel brand: no beige, cream, gold or pharaonic ornament.

Every screen has two registers that never blend. The story register (the trip) is set in Instrument Sans on `paper`. The ledger register (prices, policies) is set in Inter on `surface-raised` or `mist`. The story never contains a currency figure. The ledger never uses an adjective where a number will do.

Five signature devices, all required:

1. **The Spread.** The page hero is two facing pages joined by a 1px `graphite` spine: story left on `paper`, price summary right on `mist`.
2. **The ruled page.** Sections open with a `line` hairline and an `overline` label in a 120px margin column. Do not wrap sections in boxes.
3. **The double rule.** A 3px double `graphite` rule sits above "You pay", once per ledger and nowhere else.
4. **Violet means disclosed.** `violet` and `violet-soft` mark only the fee row, the date stamp and itinerary times.
5. **Numbered and dated.** Every ledger line has a two-digit line number. Every price has a date stamp: "Priced 9 Nov 2026 · Valid until 23 Nov 2026".

## Colors

- `paper` is the page ground. `surface-raised` (white) is for records only: the ledger, quotes, cards, inputs.
- `graphite` is headings, the wordmark, primary buttons, the focus ring and the footer ground. `ink` is body text and every price. `ink-muted` is secondary text.
- `mist` is ledger column headers and the right page of a Spread. `mist-soft` is neutral notices and image placeholders.
- `violet` is the only accent. It is never a button fill, a link or a heading, and it is not used on `graphite` (2.6:1).
- Links are `graphite` and underlined.
- `line` is for hairlines only. Control borders and dot leaders use `line-strong`.
- Status always carries an icon and a word: `confirmed`, `provisional`, `unavailable`, `error`, each on its `-bg`.
- One theme. No dark mode, no gradients.

## Typography

- Instrument Sans 500 and 600 for `display`, `h1`, `h2`, `h3`; Instrument Sans italic 500 for `quote` only. Inter 400, 500 and 600 for everything else.
- Amounts are always Inter, `price` or `price-total`, in `ink`, with tabular numerals, right-aligned in tables. Never larger than `price-total`.
- `overline` is uppercase and is the only uppercase on the site. Everything else is sentence case.
- Money is formatted en-GB, EUR, two decimals: €1,284.00.

## Layout

- Page width `container` (1200px). Ledger `ledger-width` (760px). Story text `prose` (680px).
- Sections are 96px apart on desktop, 64px on mobile.
- From 960px, section labels and itinerary times sit in the `margin-column` (120px).
- All controls are `control-height` (44px).
- Below `ledger-fold` (560px), the Basis column of a ledger folds under the component name. The ledger is never an accordion.
- Tour page order: Spread, the trip, key facts, the ledger, not included, non-refundable items, if something goes wrong, enquire.

## Elevation & Depth

One shadow only, `0 1px 2px rgba(23,25,30,.08)`, on cards and the ledger. Everything else is separated by hairlines. Focus is a 2px `paper` gap then a 2px `graphite` ring; inside the footer it is inverted.

## Shapes

`tag` (4px) for status tags and date stamps. `control` (6px) for buttons, inputs and notices. `card` (10px) for cards, the ledger, images and Spread pages. No pills, no circles.

## Components

- **Ledger.** A real table: line number, Component, Basis, Operator rate. Then operator subtotal, the fee row on `violet-soft`, and "You pay" under the double rule. Footer: exchange-rate source and date, tariff reference, ledger reference, and "Operator rates include the operator's earnings." Always visible, server-rendered, never calculated in the browser.
- **Button.** Primary once per screen, for the enquiry. Labels are verb plus object: "Request a dated quote".
- **Date stamp.** Violet outline, `overline` type, beside every price.
- **Status tag.** Icon plus word, five values only: Confirmed, Provisional, Unavailable, Included, Not included.
- **Notice.** When a price is withdrawn, show exactly: "This price is being updated. Request a dated, itemised quote." The page stays.
- The rest (Spread, RuledHeading, TravellerSelector, LeaderList, DayLine, TourCard, KeyFacts, Field, SiteHeader, SiteFooter) are specified in the full design system.

## Do's and Don'ts

- Do state the basis of every price: traveller count and travel dates.
- Do keep the ledger visible at all times.
- Do use real photographs of the places on the route, in daylight. They carry all the warmth on the page.
- Don't write "cost", "net cost", "our cost", "real cost" or "true cost" about a price.
- Don't use "unforgettable", "tailor-made", "hidden gem", "once-in-a-lifetime" or "exclusive deal".
- Don't use crossed-out prices, countdowns, "only N left", or bare "from" prices.
- Don't animate numbers, add scroll effects, parallax or carousels. Colour changes on controls ease over 120ms; nothing else moves.
- Don't use violet for decoration, or the double rule anywhere but the total.
- Don't add colours, fonts, radii or shadows that are not in this file.
- Don't show status, selection or errors by colour alone.
