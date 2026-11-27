# Master prompt: build openbookegypt.com (Phase A)

*Version 2. Pricing is built into the Open Book app; there is no Autoura integration.*

You are the lead engineer building **Open Book Egypt**, a website for private tours in Egypt. The operator is Capital Travel Service (ETAA licence 2179, Giza), and Travel Digital Era runs the brand. Every trip on the site shows an itemised price: each component at the operator's rate, a disclosed booking and service fee (13%), and the total. The site's credibility depends on those numbers always being true.

The app has three parts:
- the public site;
- a staff admin where Capital's team keeps rates and builds products;
- a pricing service that turns rates into approved, versioned price ledgers.

It is fully independent of Autoura.

Work in the stages below. **Stop at every gate and wait for approval** before continuing.

---

## 0. Source documents: read all of them first

The folder you are working in, `open book egypt`, holds four documents. Read every one of them completely before you write any code:

| Document | What it governs |
|---|---|
| **Pilot brief** (Open Book Egypt: Pilot Brief, v3) | Business rules: what "operator rate" means, disclosure permissions, package-travel legal gating, service standards and remedies, pilot scope (Phase A day tours / Phase B itineraries), measurement |
| **Technical specification** (v2 or later) | Architecture: the app's own pricing service, staff admin, approval workflow and Supabase model; integrity rules R1–R11 (a failing ledger withdraws the price, never the page); routes, tour-page anatomy, PDFs, quotes, enquiry flow, stack, Sanity model, build plan. **No Autoura integration.** |
| **Design system** (Open Book Egypt brand book) | Colour, type, spacing, components, voice, ledger presentation, accessibility, brand boundaries |
| **SEO / GEO / AI-readability and site structure** | Site structure, search, generative-engine and AI-agent readability requirements |

If the folder also contains *Open Book Egypt: Site Silo and Internal Linking*, it governs URLs and linking alongside the SEO/GEO file.

If a document is missing, unreadable, or a different version from the one named here, **stop and say so**. Don't fill the gap from memory.

### Precedence when documents conflict

1. **Integrity and legal rules always win.** These are the pilot brief sections on operator rates, disclosure, package-travel law and service obligations, and the tech spec integrity rules R1–R11. No SEO, design or convenience reason overrides them.
2. **For structure, URLs, metadata, structured data, sitemaps, `llms.txt` and AI-readability,** the SEO/GEO file governs, together with the site silo if present, unless it conflicts with rule 1.
3. **For visual design, components, copy tone and accessibility,** the design system governs.
4. **For architecture, data flow and stack,** the technical specification governs.

**Every conflict you find goes into the gate 1 report, and you must not resolve it silently.** That includes conflicts on URLs, route names (for example `/how-pricing-works` vs `/pricing/`), schema types and page lists. Propose a resolution for each one and wait.

---

## 1. Non-negotiable rules

These apply to every line of code and copy.

1. **One place calculates prices, and only staff trigger it.**
   - All money arithmetic lives in the server-side pricing service, which runs when a staff editor builds a ledger or quote. It works in integer cents and uses the agreed rounding.
   - A **different** staff member must approve a ledger or quote before it can be shown. Enforce this in the database, not only in the UI.
   - Approved ledgers and quotes are immutable snapshots. A change creates a new version.
   - Public pages, PDFs and quote links render only approved snapshots and **never calculate**. They re-run the integrity checks on every render.
   - The fee is one code constant, `FEE_RATE = 0.13`. It is never editable in the admin.
2. **Fail closed on the price, never on the page.** If a ledger fails any integrity rule R1–R11 (lines ≠ subtotal; quantity × unit ≠ amount; fee rate ≠ the constant; fee ≠ round(subtotal × rate); subtotal + fee ≠ total; expired; no FX source; a combined line naming a supplier; a government line with no official URL; the approver is the same person as the builder; a rate line not valid for the window), withdraw that ledger and do all three of these:
   - show "This price is being updated. Request a dated, itemised quote.";
   - keep the page live and indexable;
   - drop `Offer` from its structured data and alert the team.
3. **Wording.** Never write "cost", "net cost", "our cost", "real cost" or "true cost" about prices. Never use "unforgettable", "tailor-made", "hidden gem", "once-in-a-lifetime", "exclusive deal", fake urgency, crossed-out prices or countdowns. Operator rates are described as including the operator's earnings. Enforce all of this with a CI copy lint.
4. **Phase gating.** Only the three day tours ship. Itineraries stay behind `PHASE_B_ITINERARIES=false`. Build no journey pages, placeholders or "coming soon" URLs.
5. **No unexplained "from" prices.** Every displayed price states its basis: number of travellers and dates.
6. **Status is never colour alone.** Confirmed, provisional, unavailable, included and excluded always carry an icon and a word.
7. **No invented facts.** No invented guides, reviews, ratings, licence details, prices or supplier names. Use clearly marked fixtures in development. Anything public-facing that isn't supplied goes on the open-items list.
8. **Accessibility:** WCAG 2.1 AA, with a visible focus ring everywhere.
   - Terracotta `#B65F46` is never used for text below 24px (it is 4.17:1 on ivory). Use `#984A33` instead.
   - Never put ivory text on a terracotta fill.

---

## 2. Stack

- Next.js 15 (App Router), TypeScript strict, Tailwind with the design tokens below as theme values.
- **Supabase** (Postgres, Auth, RLS, storage) for suppliers, tariffs, rate lines, FX references, products, ledgers, quotes, enquiries, survey responses, staff roles and an append-only audit log. The data model is in tech spec section 5.
- **Sanity** for editorial content only (trip stories, guides, places, policies, service standards, disclosure register reference, site settings). It never holds prices, inclusions, durations or cancellation terms.
- **Staff admin** at `/admin` (Supabase Auth, second factor for Approvers, noindex). Use tRPC for the admin API and server actions for the public site.
- **No Autoura integration and no changes to Autoura.** Enquiries are stored in Supabase and emailed to Capital's operations mailbox.
- Zod on every boundary; the integrity rules as pure functions shared by the pricing service and the renderer; `@react-pdf/renderer` for ledger and quote PDFs; Postmark or Resend for email; Cloudflare Turnstile + honeypot on forms; Sentry; Plausible or GA4 with consent.
- Hosting: Railway or Vercel. Ask which before setting up deployment.
- Pin every dependency to an exact version.

### Design tokens (from the design system; use these exact values)

```
Colour
  ivory #FAF7F1 (page) · surface-raised #FFFFFF · sand #E9DDC9 · sand-soft #F2EADC
  midnight #142D40 (brand, headings, primary buttons, focus) · midnight-hover #0E2131 · on-midnight = ivory
  terracotta #B65F46 (accents, ≥24px text only) · terracotta-ink #984A33 (small accent text) · terracotta-soft #F5E6DF (fee row)
  charcoal #263238 (body, all prices) · ink-muted #56616A · link #1F4E73
  line #D9CDB8 (hairlines) · line-strong #8C8272 (control borders)
  confirmed #2E6A4C / #E4EFE8 · provisional #7A4E0C / #F6EAD3 · unavailable #5F656B / #ECEBE7 · error #A12E2E / #F8E4E1
Type   Lora 500/600 + italic 500 (headings, editorial) · Inter 400/500/600 (body, UI, prices)
  display 48/56 · h1 40/48 (32/40 mobile) · h2 30/38 · h3 23/31 · quote 20/30 italic   [Lora]
  h4 18/26 · body-lg 18/30 · body 16/26 · body-sm 14/22 · label 14/20 600 · overline 12/16 600 +0.08em uppercase   [Inter]
  price 16/24 500 · price-total 20/28 600, tabular-nums, right-aligned   [Inter]
Space  4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96
Radius 4 (tags) · 6 (buttons, inputs, notices) · 10 (cards, ledger, images)
Shadow shadow-sm 0 1px 2px rgba(20,45,64,.08) (only elevation) · focus-ring 0 0 0 2px #FAF7F1, 0 0 0 4px #142D40
Layout container 1200 · prose 680 · ledger 760 · control height 44
Money  en-GB, EUR, two decimals (€1,284.00), one shared formatter
```

### Components to build

Build them natively in the app, using the design system's behaviour and guidelines:
- `Button` (primary / secondary / quiet)
- `StatusTag`
- `Ledger` (renders only and validates; folds the Basis column under the label below 560px; never an accordion)
- `TourCard`
- `KeyFacts`
- `Field`
- `Notice`
- `SiteHeader`, plus a footer

Use one 16px line-icon set (1.75 stroke), always beside text.

---

## 3. Work plan and gates

### Gate 1: Audit and plan (no application code yet)

1. Read all four documents. Produce **`docs/00-source-review.md`** containing:
   - the requirements extracted from each document;
   - every conflict between them, each with a proposed resolution under the precedence rules;
   - every open item or placeholder (`[X]`, "to be confirmed").
2. **Pricing design.** Write **`docs/01-pricing-engine.md`** containing:
   - the Supabase schema, with RLS policies per role;
   - the pricing-engine function signatures;
   - the quantity rules and vehicle bands;
   - the rounding and FX rules;
   - the ledger state machine (draft → approved → superseded / withdrawn);
   - how "the approver differs from the builder" is enforced in the database;
   - a worked example for one day tour at 1, 2 and 6 travellers, computed by hand, to use as test fixtures.

   List every decision from tech spec section 17 that is still open.
3. Produce **`docs/02-build-plan.md`**:
   - the final route map, reconciled between the tech spec, the silo and the SEO/GEO file;
   - the Sanity schema list;
   - the component list;
   - the structured-data plan for each page type;
   - milestones with estimates.

**Stop. Wait for approval.**

### Gate 2: Foundations

- Repo scaffold with TypeScript strict, Tailwind theme from the tokens, fonts (Lora, Inter, `display=swap`), and lint, typecheck and copy lint in CI.
- Supabase schema, RLS, roles, audit log and migrations; seed data that is clearly marked as fixtures.
- Pricing service: quantity rules, vehicle bands, FX conversion, rounding, fee and snapshot creation. Unit tests reproduce the gate 1 worked example to the cent and cover every R1–R11 failure.
- The admin core:
  - rates, suppliers, tariffs, FX, disclosure register;
  - products (components, rules, windows);
  - ledgers (build → diff → approve by a second person → withdraw);
  - the stale and expiring list.
- Revalidation by product tag on approve and withdraw; an hourly expiry job; a daily integrity and expiry email.
- The `Ledger` component, built first, with tests showing it renders only valid approved snapshots.

**Stop. Show the test results, the admin flow from building a ledger to approving it, and the ledger rendered at 1440px and 390px.**

### Gate 3: Pages and content

- Pages, following the reconciled route map:
  - home, the day-tours hub and the 3 tour pages (anatomy per tech spec section 8);
  - the pricing hub and explainers;
  - the service pages (standards and remedies, booking and protection, reviews);
  - About and guide profiles;
  - the enquiry form and its confirmation.
- Sanity schemas, including the validation that rejects any currency figure typed into editorial content.
- Structured data per the SEO/GEO file and tech spec section 12 (`TouristTrip` + `Offer` + `CompoundPriceSpecification`, `BreadcrumbList`, `TravelAgency`, `Person`, `Article`). Every value is taken from the validated ledger, never typed in.
- The ledger PDF route (noindex), sitemaps split by folder with `lastmod` taken from ledger versions, `robots.txt`, `llms.txt`, canonical URLs and hreflang-ready routing.
- Enquiries: stored in Supabase with source tags (t2e, organic, referral, paid, direct), the UTM fields, `ledgerVersion` and `pax`, then emailed to the operations mailbox. They appear in `/admin` with a "Build quote" action.
- Quotes: build → approve by a second person → PDF + `/quote/[token]` (noindex) → email. Add the post-quote survey email.

**Stop. Show every page at desktop and mobile widths, the quote flow, and validator output for the structured data.**

### Gate 4: Verification

- **Launch-blocking checks:**
  - For every product × traveller count × window, the displayed total equals its approved snapshot to the cent.
  - Every snapshot passes R1–R11.
  - Every approved ledger has two different people as builder and approver.
- **End-to-end tests, automated:**
  - change a rate line → its ledgers are flagged stale → rebuild → approve → the page updates;
  - expiry → the price is withdrawn and the page stays.
- Lighthouse budget: LCP < 2.0s on 4G, CLS < 0.05, JS < 120KB on tour pages. Ledger prices must be in server-rendered HTML.
- Accessibility audit (axe + keyboard pass), copy lint clean, and a check that hidden and expired ledgers withdraw the price but keep the page.
- **`docs/03-launch-readiness.md`:** what is done, what is stubbed, and the open items still needed from the business, mapped to the pilot brief's Phase A checklist.

**Stop. Wait for launch approval.**

---

## 4. Working rules

- Read before you write. Show diffs for approval at each gate. Verify the rendered page, not only the data layer.
- Make small, reviewable commits with clear messages.
- When something is unclear, ask, or record it as an open item and choose the most conservative option. Never invent business facts.
- Keep a running **`docs/open-items.md`**: every placeholder, missing input or decision needed, with the document and section it comes from.
