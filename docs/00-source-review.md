# 00 · Source review

*Gate 1 deliverable. Written 27 Nov 2026. No application code exists yet.*

This document lists what each source document requires, every conflict between them (with a proposed resolution), and the decisions the owner made at Gate 0. Open items and placeholders are tracked in [`open-items.md`](open-items.md).

---

## 1. Documents read

| Document | Version in the folder | Notes |
|---|---|---|
| `open-book-egypt-coder-opening-prompt.md` | 3.1 (19 Nov 2026) | Governing instruction. Wins on the source of prices. |
| `open-book-egypt-master-prompt.md` | 2 | Superseded by the opening prompt. Used for its stack, component and gate lists. |
| `open-book-egypt-vision.md` (Pilot Brief) | 3 (9 Nov 2026) | Business, legal and integrity rules. |
| `open-book-egypt-technical-spec.md` | 2 (9 Nov 2026) | Its "no Autoura" parts are out of date. |
| `open-book-egypt-design-system.md` | **3** (19 Nov 2026) | The opening prompt calls it v2. v3 is treated as current (Instrument Sans headings, Graphite palette). |
| `DESIGN.md` | alpha | Short form of the design system. The full document wins where they differ. |
| `open-book-egypt-site-silo.md` | 1.1 (9 Nov 2026) | Structure, URLs, linking, lifecycle. |
| `open-book-egypt-ai-readable-website-coder-prompt.md` | 9 Nov 2026 | Search, structured data, crawlers, `llms.txt`. |

Also read, read-only: the Autoura code (`desertcanvasart-dotcom/autoura-saas`, `main` at `f8f15ce`, 25 Nov 2026). Findings are in [`01-pricing-and-autoura.md`](01-pricing-and-autoura.md) §2.

---

## 2. Owner decisions at Gate 0 (27 Nov 2026)

These amend the source documents. Where a document disagrees, the decision wins.

| # | Decision | Amends |
|---|---|---|
| G1 | Rates come from **Autoura** (Capital Travel Service's account). Nobody types a rate into Open Book. | Tech spec §2, §3, §5, §6, §13; master prompt §2 |
| G2 | Open Book reads rates through a **new read-only Autoura endpoint**. Its exact code is shown to the owner before it is merged. | Opening prompt §1 (access question) |
| G3 | **No change to Autoura and nothing written back to it** without the owner's explicit yes on the exact change. | Opening prompt Q10, Q11 |
| G4 | Website **enquiries** go to Autoura's existing website-lead webhook (approved). | Tech spec §10 step 3 |
| G5 | **Custom quotes** are built and approved in Open Book from Autoura rates, then sent to Autoura so the booking starts there. **Bookings** live only in Autoura. | Tech spec §3.5, §13 |
| G6 | Autoura converts mixed currencies (EGP, USD, EUR) with its **daily exchange-rate feed**. Open Book shows one currency per page view. | Pilot brief §2 (FX source "to be decided") |
| G7 | **Display currency follows the visitor's country:** € for Eurozone visitors, US$ for everyone else. The payment gateway takes both. Formats: `€1,284.00` and `US$1,284.00`. | Pilot brief §10; tech spec §3.1; design system "Money"; master prompt tokens |
| G8 | Rates **sometimes differ by passport** (EU passport vs other nationalities). Exactly how this maps to the two currencies is open item OI-01. | Tech spec §3.1 ("no nationality rates") |
| G9 | There are **no supplier commissions or rebates**. The 13% booking and service fee is Open Book's markup, paid by the customer on top of Autoura's figures. | Pilot brief §2 (commission treatment) |
| G10 | The site says **"operator rate"**, never "cost". | Confirms pilot brief §2, design system "Voice" |
| G11 | **Approvers:** Mr. Hussein and Adham of Capital. Either may build or approve, but never both on the same ledger or quote. | Tech spec §17 item 4 |
| G12 | Everything rate-related, **including the reference printed under a line, comes from Autoura**. The "tariff reference" becomes Autoura's rate reference plus the date it last changed. | Pilot brief §2, tech spec §3.1 (`capital_tariff` evidence) |
| G13 | Real Capital data from Autoura may be used as **test fixtures**. | Opening prompt §3 rule 5 |

**Added 27 Nov 2026, after Gate 1:**

| # | Decision | Amends |
|---|---|---|
| G14 | **Three display currencies:** Eurozone visitors see EU-passport rates in €; **UK visitors see £**; everyone else sees other-nationality rates in US$. Autoura converts every rate into the quotation currency itself. | G7, OI-01 |
| G15 | **Operator rates include the operator's earnings.** Each line shows the figure Autoura records; the last line before the total is the 13% fee. The terms and conditions explain that all rates are operator rates and include the operator's earnings. | C12, OI-02 |
| G16 | **Changes to Autoura are approved in advance** when they are generic (usable by any company on Autoura, not built only for Capital) and do not contradict, delete or change any function already in use. | G3 |
| G17 | Code lives on GitHub under the `desertcanvasart-dotcom` account. Hosting is **Railway**. Open Book gets its **own new Supabase project**. | OI-15, OI-16, OI-17 |

**Added 7 Dec 2026, during Gate 2:**

| # | Decision | Amends |
|---|---|---|
| G18 | **Supplier rates are shown without supplier permission.** Suppliers give the owner their rates with their margin included, so the owner controls how they are used. No permission evidence, no combined lines. (Supplier names stay off the site unless staff choose to show one; the owner has not asked for names.) | Pilot brief §3 and its checklist; opening prompt §1 (confidential rates); tech spec §3.1, R7; design system "Combined line"; C19 |
| G19 | **A price is valid for 14 days, counted from its approval.** | Tech spec §17.3, OI-05, OI-45 |
| G20 | **Exchange-rate moves never flag or change an approved price.** Only a change to the rate itself does. | `01` §7, OI-46 |
| G21 | **A draft more than 2 days old cannot be approved.** It has to be built again, so old rates never go live. | `01` §5.2, OI-50 |

---

## 3. Requirements by document

Short form. The documents themselves remain the reference; this list is what the build is checked against.

### 3.1 Opening prompt (v3.1)

- Prices are calculated once, on the server, frozen and versioned. Public pages, PDFs and quotes never calculate and never read Autoura at page-view time.
- A second person approves every ledger and quote, enforced in the database.
- `FEE_RATE = 0.13` is one code constant, applied once to the operator subtotal, never editable, never applied on top of a margin.
- R1 to R11 are re-checked on every render.
- Fail closed on the price, never on the page: the notice "This price is being updated. Request a dated, itemised quote.", the page stays live and indexable, the `Offer` is dropped, the team is alerted.
- Autoura unreachable or returning something unexpected: the last approved snapshot stays until it expires.
- No confidential supplier rate reaches the browser in any form.
- Wording lint in CI. Phase gating (`PHASE_B_ITINERARIES=false`). No unexplained "from" prices. Status never colour alone. No invented facts. WCAG 2.2 AA. Design tokens only.
- Stack: Next.js 15 App Router, TypeScript strict, Tailwind, Supabase, Sanity (editorial only), tRPC (admin), server actions (public), Zod, `@react-pdf/renderer`, Postmark or Resend, Turnstile + honeypot, Sentry, Plausible or GA4 with consent. Exact dependency versions. Ask before choosing hosting.
- Tools at Gate 2, each shown before installing: `@playwright/cli`, Impeccable (reviewer only), `DESIGN.md` at the repository root. No other design skills.
- Gates 0 to 4, stopping at each. A running `docs/open-items.md`.

### 3.2 Pilot brief (v3)

- **Promise:** each component at the operator's rate, one disclosed 13% fee (payment processing included), the total.
- **Operator rate:** for Capital's own services, Capital's standard published agency tariff for the same service, dates and conditions; for third parties, what Capital pays after rebates and commissions; for government fees, the official published price. See conflict C12.
- **Disclosure:** no third-party commercial rate is shown without permission. A disclosure register with permission evidence per supplier item. Fallback: a combined line saying it is combined for confidentiality, or leave the product out.
- **Package-travel law:** day tours launch first, after a lawyer confirms they fall outside the package rules per target market. Itineraries wait for legal advice. No EU entity in the itinerary sales chain. Payment terms: day tours pay on the day or a small deposit.
- **Voice:** two registers (prices and policies plain and numerical; the trip warm and specific). Banned words. Supporting lines: "Every line of your trip, priced and dated." and "Operator rates, our 13% fee, nothing hidden."
- **Page:** trip story, ledger (Line, Basis, Operator rate, subtotal, fee, You pay, FX and dates), not included with typical amounts, confirmed vs provisional, what happens if something goes wrong, a PDF quote.
- **Service standards and remedies** table, with figures to be signed off by Capital.
- **Measurement:** source tags, sales touches per quote, the two-question survey to bookers and non-bookers.
- **Pre-launch checklist** for Phase A (term sheet, FX source, disclosure register, gateway fees, economics, standards figures, lawyer, survey and tagging).

### 3.3 Technical specification (v2), as amended by G1 to G13

- One Next.js app: public site (renders, never calculates), staff admin, pricing service.
- Ledger built per product × traveller count × travel window (and now × currency, see G7).
- Quantity rules: per person, per group, per vehicle (by vehicle band), per room, per unit.
- Ledger states: draft, approved, superseded, withdrawn. Stale flag when a source rate changes. A daily email of stale and expiring ledgers.
- Custom quotes: same engine, same approval, reference, version, expiry, PDF, `/quote/[token]` (noindex).
- R1 to R11 (§4), with the copy lint list.
- Supabase tables with RLS, `created_at`/`updated_at`, an append-only audit log. Money in integer cents in code, `numeric(12,2)` in the database.
- Admin with magic-link sign-in and a second factor for Approvers. noindex, not in robots.
- Tour page anatomy (§8), ledger as a real `<table>`, Basis column folds under 560px, never an accordion.
- PDFs from the same snapshot object. Public PDF footer "This is a published price, not a booking confirmation."
- Enquiry fields and hidden fields, source values, survey, analytics events.
- No on-site checkout. Payment links issued manually by staff.
- Structured data from the approved ledger only.
- Sanity content model (§15) with the currency-figure guard.
- Performance: LCP < 2.0 s on 4G, CLS < 0.05, JS < 120 KB on tour pages.

### 3.4 Design system (v3) and `DESIGN.md`

- Graphite palette, one violet accent for disclosure only. Instrument Sans headings, Inter text and figures. Tokens for type, spacing, radius, shadow, focus, layout.
- Five signature devices: the Spread, the ruled page, the double rule above "You pay", violet means disclosed, numbered and dated lines.
- Fifteen components: Button, StatusTag, Ledger, TourCard, KeyFacts, Field, Notice, SiteHeader, SiteFooter, Spread, RuledHeading, DateStamp, TravellerSelector, LeaderList, DayLine.
- Money formatting by one shared formatter, tabular numerals, right-aligned, never larger than `price-total`.
- Imagery rules (real places, daylight, placeholders until supplied), Lucide at 1.75 stroke (recommended), almost no motion, WCAG 2.2 AA.

### 3.5 Site silo (v1.1)

- Pilot tree: home; `/day-tours/` + 3 products; `/pricing/` + 4 explainers; `/service/` + 3 pages; `/about/` + guide profiles; utility routes (noindex).
- About 16 indexable pages at launch. Growth stages B to F, each with a trigger; product URLs never move.
- URL rules (lowercase, hyphens, trailing slash, permanent slugs, no indexable parameters).
- Primary search targets per page (hypotheses to validate). Schema per page type.
- Boundary with Travel2Egypt (history, guides, market prices stay there). Required internal links per page type. Descriptive anchors. Visible and structured breadcrumbs.
- Lifecycle: an expired or failing ledger keeps the page live; paused and retired product rules; sitemaps split by folder with `lastmod` from ledger versions; `llms.txt`.

### 3.6 AI-readability prompt

- Primary content in the initial HTML. Semantic landmarks, tables with captions, labelled forms, `<time>`.
- Shared metadata utilities, absolute canonicals, Open Graph with a 1200 × 630 share image.
- One connected JSON-LD graph with stable `@id`s, real schema.org types only, values matching visible content.
- Entity model separating the Open Book Egypt brand, Capital Travel Service (operator) and Travel Digital Era (confirmed role only).
- robots.txt and sitemaps generated from real routes. Search crawlers allowed; a training-crawler policy proposed for decision, not silently chosen.
- A concise `llms.txt`, no instructions to assistants.
- WCAG 2.2 AA, Core Web Vitals (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75), Lighthouse 90+ on mobile, honestly reported.
- A final handoff with the evidence of each check.

---

## 4. Conflicts and proposed resolutions

The precedence order is the opening prompt's §2. **Each resolution below is a proposal awaiting the owner's approval** unless marked *Decided*.

| # | Conflict | Sources | Proposed resolution |
|---|---|---|---|
| C1 | Autoura integration vs "no Autoura integration, rates entered in `/admin`". | Opening prompt §1 vs tech spec §13, silo header, master prompt §2 | *Decided* (opening prompt, G1). The tech spec's Rates, Suppliers, Tariffs and FX admin screens and tables are dropped. |
| C2 | EUR only vs €, £ and US$ by visitor country. | Pilot brief §10, tech spec §3.1, design system "Money", footer legal line vs G7, G14 | *Decided* (G7, G14). One shared formatter handles all three. The footer legal line becomes "Prices shown in your country's currency: euros, pounds or US dollars. Operator rates include the operator's earnings." |
| C3 | Ivory, sand, midnight, terracotta palette and Lora headings vs Graphite and Instrument Sans. | Master prompt tokens, AI-readability "visual identity to preserve" vs design system v3 | Design system v3 wins (opening prompt §2). |
| C4 | **Inside the design system:** the type table gives `display`, `h1`, `h2`, `h1-mobile` and `h3` as "600, +0.08em uppercase", but the prose says headings use -0.02em (h3 -0.01em), sentence case everywhere, and `overline` is the only uppercase on the site. `DESIGN.md` agrees with the prose. | Design system Part 2 type table vs Part 1 "Type" and `DESIGN.md` | Follow the prose and `DESIGN.md`: sentence case, negative tracking. The table looks like a copy error. **Needs the owner's confirmation.** |
| C5 | The opening prompt names the design system v2; the file is v3. | Opening prompt §2 table vs design system header | Treat v3 as current. |
| C6 | WCAG 2.1 AA vs 2.2 AA. | Master prompt, tech spec §14 vs opening prompt, design system, AI-readability | 2.2 AA (it includes 2.1). |
| C7 | LCP < 2.0 s and CLS < 0.05 vs LCP ≤ 2.5 s and CLS ≤ 0.1. | Tech spec §14 vs AI-readability §10 | Build to the stricter tech spec budget (2.0 s, 0.05, 120 KB JS), and report against both. INP ≤ 200 ms added from the AI-readability file. |
| C8 | Pilot is "three day tours and two itineraries" vs no journey pages before Phase B. | AI-readability §9 vs opening prompt §3 rule 2, silo §7 | Phase A only. No journey pages, placeholders or nav entries. |
| C9 | Headline vs tagline. | Pilot brief §5 vs AI-readability §1 | As the design system proposes: headline "See exactly what you're paying for in Egypt." on the home page; tagline "Your Egypt trip. Every line explained." in metadata, `llms.txt` and the footer. **Needs confirmation.** |
| C10 | "Extend the existing stack; do not build a pricing platform; a spreadsheet is enough" vs a full pricing service, admin and approval flow. | AI-readability §2, §6 vs opening prompt, tech spec | The AI-readability file was written for an existing repository; there is none. The opening prompt and tech spec win. The pricing service stays small because Autoura supplies the rates. |
| C11 | 13% "proposed, subject to approved commercial terms" vs a fixed 13% constant. | AI-readability §1 vs opening prompt, pilot brief, tech spec | `FEE_RATE = 0.13` as a constant. Who receives the fee is still open (OI-10), and the site must not state a split until it is agreed. |
| C12 | **What the operator rate includes.** The pilot brief has the site say "Operator rates include the operator's earnings." The owner first described the Autoura figures as what Capital pays. | Pilot brief §2, design system "Voice", Ledger footer vs G9 | *Decided* (G15): operator rates include the operator's earnings. The sentence stays in the ledger footer and the footer legal line, and the terms and conditions explain it in full. |
| C13 | Commission deducted or shown as its own line vs no commissions. | Pilot brief §2 vs G9 | *Decided*: no supplier commission line. The ledger has no commission row. |
| C14 | One rate per line, no nationality rates vs passport-based rates. | Tech spec §3.1 vs G8 | *Decided* in principle (G8); the mapping is OI-01. Ledgers are built per currency basis; each page view shows one. |
| C15 | Tariff reference (`CTS-2026-W`) on every Capital line vs everything from Autoura. | Pilot brief §2, tech spec §3.1, §5 vs G12 | *Decided* (G12): the line reference is Autoura's rate reference plus its last-changed date. The `tariffs` table is dropped. |
| C16 | Basis types stored per rate line vs rates owned by Autoura. | Tech spec §3.1 vs G1 | The basis is derived from the Autoura rate type: entrance fees are `government`; guides, vehicles, tips and Capital assistance are `capital`; meals, activities and other suppliers are `supplier`. The mapping is a code table, reviewed by the owner. |
| C17 | The official source link for government lines (R8) has no home in Autoura. | Tech spec R8 vs Autoura schema | Proposed Autoura change A2 (an `official_url` field on entrance fees), for the owner's approval. Until then R8 fails and government lines cannot be approved. |
| C18 | R11 (every rate valid for the whole window) vs Autoura transport and tip rates having no validity dates. | Tech spec R11 vs Autoura schema | Proposed: lines with no validity in Autoura are treated as valid until they change; the ledger's own expiry (OI-05) caps the risk, and the hourly check catches changes. The ledger footer does not claim a validity for them. **Needs approval.** Alternative: Autoura change A3 adds validity dates to transport and tips. |
| C19 | Disclosure register in Supabase and Sanity vs supplier data in Autoura. | Tech spec §2 vs G1 | *Decided* (G18): no disclosure register. Open Book keeps only an optional display setting per supplier (show by name, replacement label). |
| C20 | Reviews come from bookings with `status = travelled`, but bookings live in Autoura. | Tech spec §7 `/service/reviews/` vs G5 | Staff mark an enquiry as travelled in Open Book when Autoura shows the trip done; reviews are attached to those. Revisit if Autoura can say it. **Needs approval.** |
| C21 | Quote and PDF routes disallowed in robots.txt **and** noindex vs "don't block a URL in robots while expecting crawlers to read its noindex". | Silo §7, tech spec §6 vs AI-readability §7 | Quotes are protected by a 128-bit token and send `X-Robots-Tag: noindex, nofollow`. They are not disallowed in robots.txt, so the noindex can be read. `/admin` sits behind sign-in and also sends noindex. **Needs approval.** |
| C22 | One canonical URL vs prices that change by visitor country. | Silo §3 vs G7 | The canonical URL stays clean. Pages are cached per currency, never per visitor. JSON-LD carries the `Offer` for the currency the page shows. A visible "Prices in: € / US$" switch lets anyone change it. Details in `02-build-plan.md` §5. |
| C23 | The design system SiteHeader has four links and one button; the silo adds no Journeys link before Phase B. | Design system vs silo | No conflict once C8 is applied. Recorded for completeness. |
| C24 | `/how-pricing-works` (master prompt example) vs `/pricing/`. | Master prompt §0 vs silo §2 | `/pricing/` (silo). The nav label stays "How pricing works". |
| C25 | Travel2Egypt links to Open Book products in the silo vs Sillage Égypte having no cross-links. | Silo §5 | Not a conflict. Recorded so the build adds no Sillage link. |
| C26 | Master prompt accessibility rules (terracotta below 24 px, ivory on terracotta). | Master prompt §1 rule 8 | Obsolete with the Graphite palette; replaced by the design system's contrast table. |
| C27 | Tips: a ledger line or "not included". | Tech spec §17 item 5; Autoura prices tips | Open (OI-11). Autoura can price tips, so either is possible. |

---

## 5. What the Autoura findings change in the tech spec

For the record, these parts of tech spec v2 are replaced:

- §2 and §5: `suppliers`, `fx_references`, `tariffs`, `rate_lines` and `vehicle_bands` are not Open Book tables. Their data comes from Autoura per build.
- §3.2: quantity rules and vehicle bands are applied by Autoura's engine; Open Book records the quantity and rule Autoura returns and checks the arithmetic.
- §3.4: "editing a rate line" becomes "Autoura reports a different figure"; the stale workflow is otherwise unchanged.
- §6: the Rates, Suppliers, Tariffs and FX screens are dropped. Products, Ledgers, Stale and expiring, Enquiries, Quotes, Disclosure register and Audit stay.
- §13: replaced entirely by `01-pricing-and-autoura.md`.
