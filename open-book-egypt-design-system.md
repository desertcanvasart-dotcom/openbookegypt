# Open Book Egypt: Design System

**Version:** 3 (19 November 2026). Version 2 replaced the original ivory, sand, midnight and terracotta palette with Graphite and renamed the colour tokens. Version 3 replaces the serif heading face (Lora) with Instrument Sans.
**Companion to:** Pilot Brief (v3) · Technical Specification (v2) · Site Silo (v1.1) · Coder opening prompt (v3)
**Governs:** colour, type, spacing, components, voice, ledger presentation, accessibility, brand boundaries.

**The colour values here replace the token block in the old master prompt (v2) and the "Visual identity to preserve" table in the AI-readability prompt.** Heading styles keep the master prompt's sizes and weights but are now set in Instrument Sans, not Lora. Spacing, radius and layout values are unchanged.

---

# Part 1: Brand book

Open Book Egypt sells private tours in Egypt with every component priced at the operator's rate, one disclosed 13% booking and service fee, and a total. The design has one job: make that price easy to believe and the trip easy to want. Tagline: **Your Egypt trip. Every line explained.** Home headline: **See exactly what you're paying for in Egypt.**

## The idea: one open book, two pages

Every screen is built from two registers that never blend.

| | Story register | Ledger register |
|---|---|---|
| Says | The trip: route, guide, places, why this order | The price, policies, service standards |
| Typeface | Instrument Sans (`display`, `h1`, `h2`, `h3`, `quote`) | Inter (`body`, `label`, `overline`, `price`, `price-total`) |
| Ground | `paper` | `surface-raised` (records) and `mist` (the right page of a Spread) |
| Language | Warm, specific, vivid | Precise, numerical, plain |
| Never contains | A currency figure | An adjective where a number will do |

Put the story on the left or first, the ledger on the right or second. The traveller should picture the morning before reading the price.

## Signature devices

These five things are what make a page recognisably Open Book Egypt. Use all of them; do not add others.

1. **The Spread.** The hero of the home page and every tour page is two facing pages joined by a 1px `graphite` spine: story left on `paper`, price summary right on `mist`. One per page.
2. **The ruled page.** Sections open with a RuledHeading: a `line` hairline, an `overline` label in a 120px margin column, then the title. Pages read as ruled sheets, not stacked cards. Do not wrap sections in boxes.
3. **The double rule.** A 3px double `graphite` rule sits above "You pay", as an accountant rules off a total. It appears once per ledger and nowhere else on the site. Never use it as decoration.
4. **Violet means disclosed.** `violet` and `violet-soft` mark only what other sites leave out: the fee row, the DateStamp, the times in a DayLine. Never use violet for buttons, links, headings, icons or illustration.
5. **Numbered and dated.** Every ledger line has a two-digit line number; every price has a DateStamp ("Priced 9 Nov 2026 · Valid until 23 Nov 2026"). Story text refers to prices by line number ("line 04"), never by amount.

## Colour

- Page ground is `paper`. White (`surface-raised`) is reserved for records: the ledger, quotes, cards, inputs.
- Headings, the wordmark, primary buttons and the focus ring are `graphite`. Body text and every price are `ink`. Secondary text is `ink-muted`.
- `mist` is for ledger column headers and the right page of a Spread; `mist-soft` for neutral notices and image placeholders.
- `violet` is the one accent. It is 6.3:1 on `paper` and 5.7:1 on `violet-soft`, so it works as text at any size, but it is never a fill for buttons or large areas.
- Links are `link` (the same value as `graphite`), always underlined. Links are never violet.
- `line` is for hairlines only; it is below 3:1 and never carries meaning alone. Control borders and dot leaders are `line-strong` (at least 3.2:1 on every light ground).
- Status pairs: `confirmed` on `confirmed-bg`, `provisional` on `provisional-bg`, `unavailable` on `unavailable-bg`, `error` on `error-bg`. Status always carries an icon and a word.
- `graphite` is a ground only in the SiteFooter. There, text is `on-graphite`, accents are `mist`, focus is `focus-ring-inverse`, and `violet` is not used (2.6:1).
- There is one theme. No dark mode, no gradients, no tints beyond the tokens. No beige, cream or gold anywhere: the neutrals are cool greys.

## Type

- Two sans faces, no serif anywhere. Instrument Sans 500 and 600 for headings, plus italic 500 for `quote` only. Inter 400, 500 and 600 for text and figures. Set `display`, `h1` and `h2` with -0.02em tracking and `h3` with -0.01em. Both load from Google Fonts with `display=swap`; self-host them in production.
- One `h1` per page. `display` is for the home headline only.
- Amounts are always Inter, `price` or `price-total`, `ink`, with `font-variant-numeric: tabular-nums`, right-aligned in tables. Never set an amount in Instrument Sans (its numerals are not used for money), in colour, or larger than `price-total` (20px). The price is stated, not shouted.
- `overline` is uppercase with 0.08em tracking and is the only uppercase on the site.
- Story text is capped at `prose` (680px). Lead paragraphs use `body-lg`.
- Sentence case everywhere, including buttons and headings.

## Space and layout

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections are `space-96` apart on desktop, `space-64` on mobile.
- Page width `container` (1200px); ledger `ledger-width` (760px); story `prose` (680px).
- From 960px, RuledHeading labels and DayLine times sit in the `margin-column` (120px) and content aligns to its right edge. Below that the margin stacks above.
- Controls are `control-height` (44px).
- Radii: `radius-tag` 4 for tags and stamps, `radius-control` 6 for buttons, inputs and notices, `radius-card` 10 for cards, the ledger, images and Spread pages.
- `shadow-sm` is the only elevation, on cards and the ledger. Separate everything else with hairlines.

## Tour page order

Spread (title, story, price summary, TravellerSelector) → The trip (story, DayLine, guide) → KeyFacts → The ledger → Not included (LeaderList) → Non-refundable items (Notice) → If something goes wrong (summary, link to service standards) → Enquire and Download the ledger (PDF).

The Ledger is always visible, in server-rendered HTML, in a real table. Never an accordion.

## Money

- en-GB, EUR, two decimals, thousands comma: €1,284.00. One shared formatter.
- Every displayed price states its basis: traveller count and travel dates. No bare "from" prices.
- No crossed-out prices, no "save", no countdowns, no "only N left", no per-person teaser when the price is per group.
- When a ledger is withdrawn, show the Notice "This price is being updated. Request a dated, itemised quote." The page and the enquiry button stay.

## Imagery

- Photographs of the actual places on the route, in daylight, with the human scale visible: a guide, a path, a doorway. One hero photograph per tour, 3:2, `radius-card`.
- No stock montages, no drone-sunset clichés, no colour grading towards orange, no text over photographs. Photographs supply all the warmth on the page, so choose them in natural daylight colour.
- No pharaonic ornament: no hieroglyph borders, ankhs, papyrus textures, pyramids as icons or gold. The brand's Egypt is the real place, not the souvenir.
- Guide portraits are real, Capital-approved people, photographed plainly.
- Until photographs are supplied, use a `mist-soft` block labelled as a placeholder. Never generate or borrow an image.

## Iconography

- One line-icon set at 16px with a 1.75 stroke, `currentColor`, always beside a word. Lucide at stroke-width 1.75 fits this; treat that choice as a recommendation to confirm.
- Icons are for status and actions only (check, clock, slash, minus, info, alert, download, arrow). No decorative icons, no emoji, no illustrated feature rows.
- There is no logo file. The wordmark is "Open Book Egypt" in Instrument Sans 600, `graphite`, plain type. Do not draw a mark.

## Motion

- Almost none. Background colour changes on buttons and the TravellerSelector ease over 120ms.
- When the traveller count changes, the ledger swaps at once: no counting-up numbers, no slide. A changing figure must never look animated into place.
- No parallax, no scroll-triggered reveals, no carousels. Honour `prefers-reduced-motion`.

## Voice

- Ledger register: precise, numerical, plain. "Booking and service fee · 13% of operator subtotal." "Valid until 23 Nov 2026."
- Story register: warm, specific, vivid, in the second person. Name the place, the hour and the person.
- Banned everywhere: unforgettable, tailor-made, hidden gem, once-in-a-lifetime, exclusive deal, and any urgency.
- Never describe a price as "cost", "net cost", "our cost", "real cost" or "true cost". Say "operator rate" and state that operator rates include the operator's earnings.
- Buttons are verb plus object: "Request a dated quote", "Download the ledger (PDF)", "See every line". Link text names its destination: "our service standards", "what a private day tour price is made of".
- Dates are "9 Nov 2026". Times are 24-hour. Ranges use "to".
- No bracketed placeholders on live pages.

## Accessibility

- WCAG 2.2 AA. Text is at least 4.5:1 on its ground; borders, icons and focus rings at least 3:1.
- Focus is always visible: `focus-ring` on light grounds, `focus-ring-inverse` on `graphite`.
- Status, selection and errors are never shown by colour alone.
- The ledger is a `<table>` with a caption and header associations. Dates and times use `<time>`.
- Everything works by keyboard, including the TravellerSelector (a native radio group).

## Boundaries with sister brands

- Not Sillage Égypte: no curation language, no named-access claims, no dark luxury grounds, no gold.
- Not Travel2Egypt: no monument history beyond about 150 words per stop; link out for the rest.
- 13% is a stated fee, never a logo, a badge or a headline graphic.

---

# Part 2: Tokens

## Colour

| Token | Value | Use |
|---|---|---|
| `paper` | #F6F6F4 | Page ground everywhere. The story register sits directly on it. |
| `surface-raised` | #FFFFFF | The ledger register only: the ledger table, quote sheets, cards and form inputs. White means 'this is a record'. |
| `mist` | #E7E7EA | Ledger column headers, the right-hand page of a Spread, accent text on graphite (14.3:1). |
| `mist-soft` | #F0F0F1 | Neutral notices, image placeholders, the Included tag ground. |
| `graphite` | #17191E | Brand ink: wordmark, headings, primary buttons, focus ring, the double total rule, the footer ground. 16.3:1 on paper. |
| `graphite-hover` | #2A2D35 | Hover and pressed state of graphite fills. |
| `on-graphite` | = paper | Text and icons on graphite fills (16.3:1). |
| `violet` | #5A3FD1 | The disclosure colour and the only accent: the fee row label, the date stamp and its border, margin times. 6.3:1 on paper, 6.9:1 on surface-raised, 5.7:1 on violet-soft, 5.6:1 on mist. Never a button fill, a link or a heading. Not used on graphite (2.6:1). |
| `violet-soft` | #ECE8FB | Ground of the fee row and nothing else in a ledger. |
| `ink` | #1F2228 | Body copy and every price figure, on paper (14.7:1), surface-raised, mist and violet-soft. |
| `ink-muted` | #5C6068 | Secondary text, basis lines, line numbers, ledger footer, on paper (5.8:1), surface-raised (6.3:1), mist-soft (5.5:1) and mist (5.1:1). |
| `link` | = graphite | Inline links on paper and surface-raised. Always underlined; the underline is what marks a link. |
| `line` | #DEDEE2 | Hairlines between rows and sections. Decorative only: it is below 3:1, so it never carries meaning alone. |
| `line-strong` | #7C808A | Control borders (inputs, selector) and dot leaders. 3.7:1 on paper, 4.0:1 on surface-raised, 3.2:1 on mist. |
| `confirmed` | #2E6A4C | Confirmed status text and icon, on confirmed-bg (5.4:1). Always with the icon and the word. |
| `confirmed-bg` | #E4EFE8 | Ground of the Confirmed tag. |
| `provisional` | #7A4E0C | Provisional status text and icon, on provisional-bg (6.3:1). Always with the icon and the word. Amber appears only as this status. |
| `provisional-bg` | #FFF1C2 | Ground of the Provisional tag and the price-withdrawn notice. |
| `unavailable` | #5F656B | Unavailable and Not included status text and icon, on unavailable-bg (4.9:1). |
| `unavailable-bg` | #EAEAEC | Ground of the Unavailable and Not included tags. |
| `error` | #A12E2E | Form errors, text and icon, on error-bg (5.8:1) and as an input border. |
| `error-bg` | #F8E4E1 | Ground of error notices. |

### Renamed from version 1

| Version 1 | Version 2 |
|---|---|
| `ivory` #FAF7F1 | `paper` #F6F6F4 |
| `sand` #E9DDC9 | `mist` #E7E7EA |
| `sand-soft` #F2EADC | `mist-soft` #F0F0F1 |
| `midnight` #142D40 | `graphite` #17191E |
| `midnight-hover` #0E2131 | `graphite-hover` #2A2D35 |
| `on-midnight` | `on-graphite` |
| `terracotta` #B65F46 and `terracotta-ink` #984A33 | `violet` #5A3FD1 (one token; it passes as text at any size) |
| `terracotta-soft` #F5E6DF | `violet-soft` #ECE8FB |
| `charcoal` #263238 | `ink` #1F2228 |
| `ink-muted` #56616A | `ink-muted` #5C6068 |
| `link` #1F4E73 | `link` = graphite |
| `line` #D9CDB8 | `line` #DEDEE2 |
| `line-strong` #8C8272 | `line-strong` #7C808A |
| `provisional-bg` #F6EAD3 | `provisional-bg` #FFF1C2 |
| `unavailable-bg` #ECEBE7 | `unavailable-bg` #EAEAEC |

## Type

Instrument Sans 500/600 + italic 500 for headings (tracking -0.02em on display, h1, h2; -0.01em on h3). Inter 400/500/600 for text and figures.

| Style | Family | Size / line | Weight | Use |
|---|---|---|---|---|
| `display` | Instrument Sans | 48/56 | 600, +0.08em uppercase | Home headline only. |
| `h1` | Instrument Sans | 40/48 | 600, +0.08em uppercase | Page title, one per page. |
| `h1-mobile` | Instrument Sans | 32/40 | 600, +0.08em uppercase | h1 below 640px. |
| `h2` | Instrument Sans | 30/38 | 600, +0.08em uppercase | Section titles inside a RuledHeading. |
| `h3` | Instrument Sans | 23/31 | 500, +0.08em uppercase | Card titles, sub-sections. |
| `quote` | Instrument Sans | 20/30 | 500 italic | Pull quotes and the one-line trip intro. The only italic. |
| `h4` | Inter | 18/26 | 600 | Headings inside records and forms. |
| `body-lg` | Inter | 18/30 | 400 | Lead paragraph of a trip story. |
| `body` | Inter | 16/26 | 400 | Default text. |
| `body-sm` | Inter | 14/22 | 400 | Basis lines, ledger footer, hints. |
| `label` | Inter | 14/20 | 600 | Field labels, status tags, column headers. |
| `overline` | Inter | 12/16 | 600, +0.08em uppercase | Uppercase. Margin labels, date stamps, key-fact terms. |
| `price` | Inter | 16/24 | 500 | Every amount. Tabular numerals, right-aligned, ink. |
| `price-total` | Inter | 20/28 | 600 | The 'You pay' figure only, once per ledger. |

## Spacing

| Token | Value | Use |
|---|---|---|
| `space-4` | 4px | Icon to word inside a tag. |
| `space-8` | 8px | Tag padding, the spine gap of a Spread on mobile. |
| `space-12` | 12px | Ledger cell padding, vertical. |
| `space-16` | 16px | Ledger cell padding, horizontal; card padding on mobile. |
| `space-24` | 24px | Card padding, gap between a heading and its content. |
| `space-32` | 32px | Gap between blocks inside a section. |
| `space-48` | 48px | Each page of a Spread, inner padding. |
| `space-64` | 64px | Between sections on mobile. |
| `space-96` | 96px | Between sections on desktop. |

## Radius

| Token | Value | Use |
|---|---|---|
| `radius-tag` | 4px | Status tags, date stamps. |
| `radius-control` | 6px | Buttons, inputs, notices, the traveller selector. |
| `radius-card` | 10px | Cards, the ledger, images, Spread pages. |

## Shadow and focus

| Token | Value | Use |
|---|---|---|
| `shadow-sm` | 0 1px 2px rgba(23,25,30,.08) | The only elevation. Cards and the ledger. |
| `focus-ring` | 0 0 0 2px #F6F6F4, 0 0 0 4px #17191E | Keyboard focus on paper, mist and white grounds. |
| `focus-ring-inverse` *(added)* | 0 0 0 2px #17191E, 0 0 0 4px #F6F6F4 | Keyboard focus inside graphite areas (footer), where the standard ring disappears. |

## Layout

| Token | Value | Use |
|---|---|---|
| `container` | 1200px | Maximum page width. |
| `prose` | 680px | Maximum width of story text. |
| `ledger-width` | 760px | Maximum width of a ledger. |
| `margin-column` *(added)* | 120px | The left margin column that holds overline labels and times, from 960px up. |
| `control-height` | 44px | Height of every button, input and selector cell. |
| `ledger-fold` *(added)* | 560px | Below this width the Basis column folds under the component name. |

---

# Part 3: Components

Class prefix `obe-`. Reference CSS and live previews are in the published design system.

## From the master prompt

### Button

Three weights of action, all 44px high (`control-height`) with `radius-control`. Use **primary** (`graphite` fill, `on-graphite` text) once per screen, for the enquiry. Use **secondary** (1px `graphite` border) for the ledger PDF and other record actions. Use **quiet** (underlined `graphite` text) for navigation that sits beside a button.

You provide: the label, an optional 16px line icon before the label, and `href` or `onClick`.

- Write the label as verb plus object: "Request a dated quote", "Download the ledger (PDF)". Never "Book now", "Submit" or "Learn more".
- Never fill a button with `violet`. Violet marks disclosure, not action.
- Focus is always the `focus-ring` shadow, never the browser outline alone.
- A disabled button states why in its own label; it never just greys out.

### StatusTag

A word and an icon that say where an arrangement stands. Five values only: Confirmed, Provisional, Unavailable, Included, Not included.

You provide: the `status`. The tag supplies its own icon, word and colour pair.

- Status is never colour alone. The icon and the word are part of the component and cannot be removed.
- Confirmed and Provisional use their own colour pairs (`confirmed` on `confirmed-bg`, `provisional` on `provisional-bg`). Included is deliberately neutral (`ink` on `mist-soft`) so that green always means "confirmed" and nothing else.
- In a ledger, tag only the lines that are provisional. An untagged line is confirmed; say so once in the ledger footer.
- Do not invent further statuses ("Popular", "Limited"). Those are urgency devices and the brand bans them.

### Ledger

The itemised price, and the centre of every tour page: each component at the operator's rate, the operator subtotal, the 13% booking and service fee, and the total. It renders an approved ledger snapshot and never calculates.

You provide: one approved snapshot (lines with label, basis, quantity, amount, status and disclosure; subtotal; fee; total; traveller count; travel window; price date; valid-until; FX source and date; tariff reference; ledger reference and version). The component re-runs integrity rules R1 to R11 before rendering; if any fails it renders the price-withdrawn Notice instead.

Structure, in this order:

1. **Head**: "The ledger", the basis line (travellers and travel dates), and the DateStamp.
2. **Table**: a real `<table>` with a `<caption>`, column headers on `mist`, and three columns: Component, Basis, Operator rate. Each line carries a two-digit line number in `ink-muted` so a traveller can refer to "line 03".
3. **Operator subtotal** row.
4. **Fee row** on `violet-soft`, label in `violet`: "Booking and service fee", then "13% of operator subtotal". This is the only violet ground on the page.
5. **Total row** under a 3px double `graphite` rule: "You pay", then "Payment processing included", figure in `price-total`.
6. **Footer**: exchange-rate source and date, tariff reference, ledger reference and version, then the sentence "Operator rates include the operator's earnings."

Rules:

- Always visible. Never an accordion, a tab, a tooltip or a "show breakdown" link.
- Server-rendered HTML. No amount is fetched or formatted by client script.
- Amounts are `price` style, `ink`, tabular numerals, right-aligned, formatted en-GB EUR with two decimals (€1,284.00) by the one shared formatter.
- Maximum width `ledger-width` (760px), on `surface-raised` with `radius-card` and `shadow-sm`.
- Below `ledger-fold` (560px) the Basis column folds under the component name in `body-sm` `ink-muted`.
- A `combined` line shows its generic label and never a supplier name. A `provisional` line carries the Provisional StatusTag. A government line's basis links to the official source.
- The double rule appears exactly once, above "You pay".
- Never label any figure "cost", "net cost", "our cost", "real cost" or "true cost".

The figures in this preview are a layout fixture, not real rates.

### TourCard

A tour in a list: photograph, type and duration, title, one sentence from the trip story, then the price with its basis and DateStamp.

You provide: the product (title, slug, duration), one photograph at 3:2, one sentence from the trip story, and the approved ledger for the default group size and current window.

- The price line always states its basis: traveller count and travel dates, joined to the amount by a dotted leader. Never "from €…".
- The title is the link. The whole card is not a single link, so the text can be selected and the DateStamp can be read.
- The italic line is story register: no numbers with currency signs, no banned words.
- With no valid approved ledger, replace the price line with "Price being updated" and keep the card and its link.
- Cards sit three across at 1200px, on `surface-raised` with `radius-card` and `shadow-sm`. No hover lift, no badge, no rating stars.

### KeyFacts

The five practical facts of a tour, between two hairlines: duration, private service, pickup area, walking demands, access.

You provide: up to five term and value pairs. Values come from the product record in Supabase, never from editorial text.

- It is a `<dl>`. Terms are `overline` in `ink-muted`; values are `body` at weight 500 in `ink`.
- Facts only. No price, no rating, no "best for" claims.
- Keep each value to one line at 1200px. If a fact needs a sentence, it belongs in the trip story.

### Field

A labelled input for the enquiry form and the staff admin. 44px high, 1px `line-strong` border, `radius-control`, on `surface-raised`.

You provide: the label, the input type and name, an optional hint, and an optional error message.

- The label is always visible above the input. Never a placeholder used as a label.
- Mark optional fields in the label ("WhatsApp (optional)"). Do not mark required fields with an asterisk alone.
- An error shows three ways at once: a 2px `error` border, an alert icon, and a sentence saying how to fix it. The input gets `aria-invalid` and `aria-describedby`.
- Hints say what happens next, in the ledger register: "We reply with a dated, itemised quote."

### Notice

A plain statement inside the page: something the traveller needs to know before going on. Three tones: neutral (`mist-soft`), provisional (`provisional-bg`), error (`error-bg`). Each has an icon and starts with a bold phrase.

You provide: the tone, the bold lead phrase, one or two sentences, and an optional button.

- **Price withdrawn.** When a ledger fails an integrity rule or expires, the Ledger is replaced by the provisional Notice with exactly this text: "This price is being updated. Request a dated, itemised quote." The enquiry button stays. The page stays.
- **Combined line.** Where a supplier rate cannot be itemised, the neutral Notice says so under the ledger.
- **Non-refundable items.** Listed in a neutral Notice above the enquiry button, before the traveller commits.
- No dismiss button, no auto-hide, no toast. A notice is part of the record.
- Corners `radius-control`, no border, no coloured left edge.

### SiteHeader

The wordmark, four links and one button, on `paper` above a `line` hairline.

You provide: the current section. The links are fixed: Day tours, How pricing works, Service, About. The button goes to `/enquire/`.

- The wordmark is the name set in Instrument Sans 600, `graphite`, in plain type. There is no logo file yet; do not draw one.
- The current section is underlined (2px, offset 6px), not recoloured.
- Not sticky. The page is a document, and the ledger needs the full height on mobile.
- Below 720px the links move into a menu opened by a button labelled "Menu" (a word, not only an icon).
- "Journeys" is added to the nav only when Phase B is live. No "coming soon" entry.

### SiteFooter

The closing page: `graphite` ground, `on-graphite` text, `mist` for headings and the legal line. The only dark area on the site.

You provide: the operator line (name, place, and the licence wording once verified), and the link lists, which mirror the silo: Trips, Pricing, Service.

- The trust pages (standards, protection, reviews, the operator) are full links here, never small print.
- Links are `on-graphite`, underlined in `mist`. Focus uses `focus-ring-inverse`; the standard ring is invisible on `graphite`.
- Never use `violet` on `graphite`: it is 2.6:1. Use `mist` for accents.
- The legal line always carries "Prices in EUR. Operator rates include the operator's earnings."
- No newsletter box, no social icon row, no payment-card logos (there is no on-site checkout).

## Added: signature and supporting components

### Spread

The open book. Two facing pages joined at a spine: the trip on the left page (`paper`, story register), its price on the right page (`mist`, ledger register). It is the hero of the home page and of every tour page, and it is the one layout that belongs only to this brand.

You provide: for the left page, an overline (type and place), the `h1`, one `quote` sentence and a short paragraph from the approved trip story, plus an optional photograph. For the right page, the approved ledger summary for the default group size: component count and operator subtotal, the fee, the total, the travel window and the DateStamp.

- The left page never shows a number with a currency sign. The right page never uses an adjective.
- The spine is a 1px `graphite` line. Below 800px the pages stack, story first, and the spine becomes a horizontal rule.
- The right page summarises; it does not replace the Ledger. Its button goes to the full Ledger on the same page ("See every line").
- The fee is always its own row, labelled in `violet`. The total sits under the double rule.
- When there is no valid approved ledger, the right page shows the price-withdrawn Notice and the enquiry button. The left page is unchanged.
- One Spread per page.

Bracketed text and figures in this preview are fixtures.

### RuledHeading

How every section opens: a `line` hairline across the full width, an `overline` label in the margin column, the `h2` title, and (for priced sections) a DateStamp at the right. Pages read as ruled sheets rather than stacked cards.

You provide: the margin label (one or two words), the title, and an optional DateStamp.

- The margin label names the kind of content: "The trip", "The ledger", "Not included", "If something goes wrong". It repeats across pages so travellers learn where things are.
- From 960px the label sits in the `margin-column` (120px); below 720px it stacks above the title.
- One RuledHeading per section, `space-96` above it on desktop and `space-64` on mobile.
- The hairline is single. The double rule belongs to the total and to nothing else.

### DateStamp

The small violet-outlined stamp that travels with every price: when it was priced and until when it holds. It is the brand line "every line of your trip, priced and dated" made visible.

You provide: `pricedOn` and `validUntil` from the approved ledger snapshot, or a ledger reference and version. Dates render in `<time>` elements with machine-readable `datetime`.

- A price never appears without a DateStamp within the same block: on the ledger head, on a TourCard, in the Spread.
- Text is `violet` in the `overline` style with tabular numerals; the border is 1px `violet`; corners `radius-tag`.
- Dates are written "9 Nov 2026". Never relative ("today", "2 days left"): that reads as a countdown.
- Never use the stamp shape for marketing labels.

### TravellerSelector

A row of radio cells, 1 to 6, that switches the page between approved ledgers. It never recalculates anything.

You provide: the group sizes the product is sold for, the selected size, and the approved ledger for each size.

- It is a native radio group inside a `<fieldset>` with the legend "Travellers": arrow keys move, and each cell is 44px square.
- The selected cell is `graphite` with `on-graphite` text and is also underlined, so selection is not shown by colour alone.
- Changing it swaps the whole Ledger, the hero total and the DateStamp together. The URL and the canonical do not change.
- If a size has no valid approved ledger, its cell stays selectable and the Ledger shows the price-withdrawn Notice. Do not disable or hide the cell.

### LeaderList

A price-list row: a label, a dotted leader, an amount. Use it wherever amounts appear outside the ledger: "Not included" items with their typical amounts, non-refundable items, and the price line on a TourCard.

You provide: a list of items, each with a label, an optional one-line note, and an amount string.

- The leader is a 2px dotted `line-strong` line; the amount is `price` style with tabular numerals.
- The leader meets 3:1 on `paper`, `surface-raised`, `mist-soft` and `mist`.
- "Not included" amounts are written "typically €12" or "€9 per person". Never "from".
- A LeaderList is not a ledger. It has no subtotal and no fee, and it must not be styled to look like one.

The bracketed amounts in this preview are placeholders for real figures.

### DayLine

The sequence of a day, set like a ruled page: the time in the margin column in tabular numerals, the place in the `h3` style, a short paragraph beside it. It gives the story the same order and precision as the ledger without putting any prices in it.

You provide: an ordered list of stops, each with an approximate time, a place name and up to about 150 words of trip-specific context.

- Times are `violet`, 24-hour, in `<time>` elements. Mark them as approximate once, above the list.
- No amounts here. Where a stop has a priced component, refer to its ledger line number ("line 04").
- Each stop is separated by a `line` hairline. No icons, no connecting dots, no timeline spine.
- Below 560px the time stacks above the place name.

Bracketed text in this preview stands in for approved trip-story content.

---

# Part 4: Additions, conflicts and open items

## What this document adds beyond the master prompt

- The Graphite palette, replacing the original colours.
- `focus-ring-inverse`: the standard focus ring disappears on the graphite footer.
- `margin-column` (120px) and `ledger-fold` (560px, already a rule in the tech spec, now a token).
- Six components: Spread, RuledHeading, DateStamp, TravellerSelector (specified in tech spec section 8 but missing from the component list), LeaderList, DayLine.
- Two neutral status values, Included and Not included, required by master prompt rule 6 but given no colours there.
- Line numbers on ledger rows.

## Contrast figures (computed, WCAG 2)

| Pair | Ratio | Result |
|---|---|---|
| graphite on paper | 16.25 | passes |
| ink on paper / mist / violet-soft | 14.73 / 12.91 / 13.28 | passes |
| ink-muted on paper / white / mist-soft / mist | 5.83 / 6.31 / 5.54 / 5.11 | passes |
| violet on paper / white / violet-soft / mist | 6.33 / 6.85 / 5.71 / 5.55 | passes at any text size |
| violet on graphite | 2.57 | **fails**: use mist on graphite |
| mist on graphite | 14.25 | passes |
| confirmed / provisional / unavailable / error on their grounds | 5.43 / 6.34 / 4.91 / 5.83 | passes |
| line-strong on paper / white / mist-soft / mist | 3.65 / 3.95 / 3.47 / 3.20 | passes for borders (3:1) |

## Conflicts between the source documents

1. **Colours and heading face.** The old master prompt (v2) and the AI-readability prompt both list the original ivory, sand, midnight and terracotta values and Lora for headings, and the AI-readability prompt calls them the "visual identity to preserve". They are replaced by this document. The coder opening prompt (v3) already makes the design system the authority for visual design.
2. **Headline and tagline.** The pilot brief gives the headline "See exactly what you're paying for in Egypt." The AI-readability prompt gives the tagline "Your Egypt trip. Every line explained." This document uses the first as the home headline and the second as the tagline. Confirm.
3. **WCAG version.** The master prompt and tech spec say WCAG 2.1 AA; the AI-readability prompt says 2.2 AA. This document targets 2.2 AA, which includes 2.1.
4. **Performance targets.** The tech spec says LCP under 2.0s and CLS under 0.05; the AI-readability prompt says LCP 2.5s and CLS 0.1. The two should agree.
5. **Pilot scope wording.** The AI-readability prompt describes the pilot as three day tours and two itineraries; the master prompt forbids any journey page before Phase B. The header and footer here show no Journeys link until Phase B.
6. **The 13% in the footer and Spread.** The AI-readability prompt says not to hard-code an unapproved fee into public claims; the brief and tech spec fix 13%. Components here show 13% as fixture copy taken from `FEE_RATE`.

## Open items

- No logo or wordmark file exists. The wordmark is plain Instrument Sans 600 until one is commissioned.
- No photographs are supplied. With a grey palette, photographs carry all the warmth, so they matter more than before.
- Icon set: Lucide at 1.75 stroke is recommended, not confirmed.
- Licence wording for the footer ("ETAA 2179") is to be verified before it is published as verified.
- FX source, tariff reference format and ledger reference format shown in previews are fixtures.
- All amounts in previews are layout fixtures (subtotal €160.00, fee €20.80, total €180.80), not real rates.
- Font hosting: self-host the fonts in production for the LCP budget.
