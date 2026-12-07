# 02 · Build plan

*Gate 1 deliverable. Written 27 Nov 2026. Phase A only: the three day tours. Nothing for journeys is built.*

---

## 1. Route map

Reconciled from the silo (§2.1), tech spec (§7) and AI-readability file. Lowercase, hyphenated, trailing slash. Parameters never create indexable URLs.

### 1.1 Indexable pages (16 + guide profiles)

| Route | Page | Data | Schema |
|---|---|---|---|
| `/` | Home: headline, one live ledger (Spread), three products, entry points | Sanity `siteSettings` + one approved ledger | `WebSite`, `Organization` (brand), `TravelAgency` (Capital) |
| `/day-tours/` | Day-tours hub | `products` + Sanity summaries + approved ledgers for the default group | `ItemList` of `TouristTrip`, `BreadcrumbList` |
| `/day-tours/giza-pyramids-sphinx-private/` | Product | product + approved ledgers + Sanity `tripStory` | `TouristTrip` + `Offer` + `CompoundPriceSpecification`, `BreadcrumbList` |
| `/day-tours/saqqara-dahshur-private/` | Product | same | same |
| `/day-tours/luxor-west-bank-private/` | Product | same | same |
| `/pricing/` | How pricing works (hub) | Sanity + worked examples from approved ledgers + `FEE_RATE` | `WebPage`, `BreadcrumbList` |
| `/pricing/whats-in-a-private-day-tour-price/` | Explainer (cluster lead) | Sanity + approved ledgers | `Article`, `BreadcrumbList` |
| `/pricing/operator-rates/` | Explainer | Sanity | `Article`, `BreadcrumbList` |
| `/pricing/booking-and-service-fee/` | Explainer | Sanity + `FEE_RATE` | `Article`, `BreadcrumbList` |
| `/pricing/exchange-rates-and-price-dates/` | Explainer | Sanity + the FX source from ledgers | `Article`, `BreadcrumbList` |
| `/service/` | Service hub | Sanity | `WebPage`, `BreadcrumbList` |
| `/service/standards/` | Standards and remedies | Sanity `serviceStandards` | `WebPage`, `BreadcrumbList` |
| `/service/booking-and-protection/` | Payment, cancellation, protection | Sanity `policyPage` | `WebPage`, `BreadcrumbList` |
| `/service/reviews/` | Verified reviews | Sanity reviews tied to travelled enquiries (C20) | `WebPage`; `Review` only for genuine reviews (no self-serving stars) |
| `/about/` | Operator and people | Sanity | `AboutPage`, `TravelAgency` with licence as `identifier` once verified |
| `/about/guides/[guide-name]/` | Guide profile, one per real, Capital-approved guide | Sanity `guide` | `ProfilePage` + `Person` |

### 1.2 Utility routes (not in the silo)

| Route | Indexing | Notes |
|---|---|---|
| `/enquire/` | noindex, not in sitemaps (proposed) | The form. `?product=` pre-fills it; canonical stays `/enquire/`. |
| `/enquire/received/` | noindex | Confirmation with the quote response time from the standards. |
| `/quote/[token]/` | noindex (`X-Robots-Tag`), token-protected | C21. |
| `/api/ledger-pdf/[ledgerId]` | noindex (`X-Robots-Tag`) | Published ledgers only. |
| `/api/quote-pdf/[token]` | noindex, token-protected | |
| `/privacy/`, `/terms/` | indexable, not in the silo | Sanity `policyPage`. Text from Capital, not drafted by me. |
| `/admin/…` | noindex, sign-in required | Staff admin. |
| `/sitemap.xml`, `/sitemap-products.xml`, `/sitemap-pricing.xml`, `/sitemap-pages.xml`, `/robots.txt`, `/llms.txt` | | Generated from real routes. |

Not built: `/journeys/…`, `/destinations/…`, `/plan/`, any language prefix. Routing is ready for `/es/` and `/ja/` later.

### 1.3 Admin (`/admin`)

| Screen | Does |
|---|---|
| Products | Link to an Autoura tour and tier, group sizes, windows, provisional lines, preview from Autoura |
| Ledgers | Build all (pax × window × basis) → review drafts with a diff → approve (the other person, 2FA) → withdraw |
| Stale and expiring | Ledgers Autoura has changed under, or close to expiry, with one-click rebuild |
| Supplier display | Optional, per Autoura supplier: show by name, replacement label (G18) |
| Enquiries | Inbox with source, currency, ledger version, Autoura delivery status, "Build quote" |
| Quotes | Build from A1, approve, send (PDF + private link), sent-to-Autoura status |
| Alerts and Autoura health | Failed calls, last successful check, contract version |
| Audit | Who built, approved or withdrew what, and when |

---

## 2. Currency by country (G7)

- **Choosing the currency (G14):** Eurozone countries get € (EU-passport rates); the UK gets £; everyone else gets US$ (other-nationality rates). The list of Eurozone countries is a config value. The visitor's country comes from a country header: Railway does not add one, so this needs Cloudflare in front of the Railway service (`CF-IPCountry`) or an IP-to-country lookup in middleware (OI-41).
- **Switching:** a visible "Prices in: € / £ / US$" control sets a cookie. It is a link that works without JavaScript.
- **Rendering:** middleware rewrites each request internally to a currency variant (`/_c/eur/…`, `/_c/gbp/…`, `/_c/usd/…`). All three variants are statically generated and revalidated by tag. Visitors and crawlers never see the internal path; the canonical is the clean URL.
- **Search engines:** crawlers get the variant for their country like any visitor, so the page is consistent with what people in that country see. The JSON-LD `Offer` is in the currency shown. The two currencies are not treated as separate pages.
- **Enquiries and quotes** record the currency shown. A quote is built in the traveller's currency and basis, confirmed by staff (the passport is checked before booking).

---

## 3. Sanity schemas (editorial only)

Dataset `openbook-production`. No price, inclusion, duration or cancellation term in any schema. A custom validation rule rejects a currency symbol or code next to a number (`€12`, `US$12`, `12 EUR`, `EGP 700`) in every text and Portable Text field.

| Type | Fields |
|---|---|
| `tripStory` | `productSlug` (must match a `products.slug`), `intro` (quote line), `body`, `highlights[]`, `dayLine[]` (approximate time, place, ≤150 words, optional ledger line ref), `photos[]` (with alt text), `guide` → `guide`, `pairsWith[]` → `tripStory`, `travel2egyptUrl`, `seoTitle`, `seoDescription` |
| `guide` | name, slug, photo, languages, licence (as supplied), specialisms, biography, `approvedByCapital` (must be true to publish) |
| `place` | name, ≤150-word trip context, `travel2egyptUrl`, photos |
| `explainer` | title, slug (fixed list of four), intro answer, body, `exampleProducts[]`, author → `person`, published and modified dates |
| `policyPage` | title, slug, body, last reviewed date |
| `serviceStandards` | standards, `remedies[]` (situation, immediate action, knock-on services, traveller's choice), `equivalenceCriteria`, `quoteResponseHours`, figures marked as signed off or not |
| `review` | traveller first name and country, trip, date travelled, text, `enquiryId` (must be a travelled enquiry), consent |
| `person` | for authors of explainers: name, role, bio |
| `siteSettings` | headline, tagline, operator details (name, address, licence, verified flag), contact, payment-terms text, share image. **No fee figure.** |

Anything marked "not signed off" or "not verified" is not rendered on a live page (no bracketed placeholders, design system "Voice").

---

## 4. Components

From the design system, built natively with the `obe-` class prefix and the tokens exactly. The Ledger is built first.

| Component | Notes for this build |
|---|---|
| `Ledger` | Renders `lines_public` + totals of one approved snapshot; re-runs R1–R12; renders the price-withdrawn Notice on any failure. Line numbers, basis line, DateStamp, fee row on `violet-soft`, double rule, footer (FX rate, source and date, ledger version, the operator-rate sentence per OI-02). Each line's Autoura reference and updated date sit in its Basis cell (`01` §6.4). Basis folds under the label below 560px. *Built (M5)*; see it on made-up figures at `/preview/ledger`, which production does not serve. |
| `TravellerSelector` | Native radio group 1–6. *As built (M5):* every size's ledger is in the HTML and CSS shows the one selected, so it works without JavaScript and needs no `?pax=N` links. Never recalculates. |
| `Spread`, `RuledHeading`, `DateStamp`, `LeaderList`, `DayLine` | As specified. |
| `Button`, `StatusTag`, `Notice`, `Field`, `KeyFacts`, `TourCard` | As specified. |
| `SiteHeader`, `SiteFooter` | Footer legal line per C2 and OI-02. No Journeys link. |
| `CurrencySwitch` *(new, needs approval)* | "Prices in: € / £ / US$". Three quiet links, current one underlined, `aria-current`. Required by G7; the design system has no component for it. |
| `Breadcrumbs` *(new, needs approval)* | Visible breadcrumbs required by the silo §6.4; the design system does not define them. Proposed: `body-sm`, `ink-muted`, `›` separators, links underlined. |
| Admin: `DataTable`, `DiffView`, `AlertList` | Admin only, built from the same tokens; no visual polish beyond clarity (tech spec §6). |

Icons: Lucide at stroke 1.75, 16px (recommended by the design system, to confirm, OI-20).

---

## 5. Structured data plan

One JSON-LD graph per page, serialised safely (`<` escaped), with stable `@id`s on the production origin:

- `#brand` — `Organization` "Open Book Egypt" (the brand and website).
- `#operator` — `TravelAgency` "Capital Travel Service", address and licence `identifier` **only once verified** (OI-13).
- `#website` — `WebSite`, publisher `#brand`. No `SearchAction` (there is no site search).
- Travel Digital Era appears only in the role the owner confirms (OI-14).

| Page type | Types | Values from |
|---|---|---|
| Tour | `TouristTrip` (name, description from the trip story, `itinerary` as `ItemList` of `TouristAttraction`s, `provider` → `#operator`), `Offer` (`price` = total, `priceCurrency` = the currency shown, `priceValidUntil` = `valid_until`, `eligibleQuantity` = default pax, `availability`), `priceSpecification` = `CompoundPriceSpecification` with one `UnitPriceSpecification` per line plus the fee, `BreadcrumbList` | The approved ledger for the default group and current window, in the currency shown. **Dropped entirely** when that ledger is withdrawn. |
| Hubs | `CollectionPage` + `ItemList`, `BreadcrumbList` | Products and their approved ledgers |
| Explainers | `Article` (headline, author, image, real published and modified dates, `about`), `BreadcrumbList` | Sanity |
| About | `AboutPage`, `#operator` | Sanity |
| Guide | `ProfilePage` + `Person` (`jobTitle`, `knowsLanguage`, `worksFor` → `#operator`) | Sanity |
| Reviews | `Review` only for genuine reviews, with `itemReviewed` → `#operator`; no `AggregateRating` | Sanity |
| FAQ blocks | Visible Q&A only; `FAQPage` only where valid; no promise of rich results | Sanity |

Tests: every graph parses, uses only real schema.org types and properties, and every price in the JSON-LD equals the price in the HTML (same snapshot field). Validator output (Schema.org Validator, Rich Results Test) is recorded at Gate 3.

---

## 6. Crawling, robots, sitemaps and `llms.txt`

- **robots.txt:** allow all public routes; disallow `/admin/` only. Quotes and PDFs are protected by tokens and `X-Robots-Tag: noindex` (C21). Named groups for Googlebot, Bingbot and OAI-SearchBot repeat the private disallows.
- **Training crawlers:** a policy for GPTBot, ClaudeBot, Google-Extended and CCBot is **the owner's decision** (OI-19). Until then, nothing is added for them.
- **Sitemaps:** `sitemap.xml` index → products, pricing, pages. Products' `lastmod` = the latest ledger approval or withdrawal. No priorities or change frequencies.
- **`llms.txt`:** brand and tagline, what Open Book is, the hubs, products and explainers with one line each, the operator-rate definition (per OI-02), the fee, the operator relationship as confirmed, contact, and an update date. No instructions to assistants. No `llms-full.txt` in Phase A.
- **Previews and staging:** `noindex` on every non-production host, enforced by an environment check.

---

## 7. Milestones

Estimates are in working days for me, assuming answers and access arrive when needed. They are estimates, not commitments; waiting on approvals or Autoura data is not counted.

| Gate | Milestone | Contents | Estimate | Depends on |
|---|---|---|---|---|
| 2 | M1 Scaffold | Git repository, Next.js 15 + TypeScript strict, Tailwind theme from `DESIGN.md`, fonts self-hosted, `DESIGN.md` at the root, lint, typecheck, copy lint in CI, Playwright CLI and Impeccable (shown before install) | 2 | OI-15 (repository), OI-16 (hosting) |
| 2 | M2 Data | Supabase schema, RLS, approval functions and triggers, audit log, migrations, fixtures | 2 | OI-17 (Supabase project) |
| 2 | M3 Pricing service | Integrity rules, cents arithmetic, A1 client with Zod, build, approval, stale check, expiry, alerts; unit tests reproducing §12 of `01` to the cent and every R-rule failure | 3 | — |
| 2 | M4 Autoura A1 (+ A2) | The endpoint in Autoura, shown as a diff for approval, with tests | 2 | Owner's yes on A1/A2 |
| 2 | M5 Ledger component | `Ledger`, `DateStamp`, `StatusTag`, `Notice`, `TravellerSelector`; screenshots at 1440px and 390px | 2 | M3 |
| 2 | Gate 2 review | Test results, the flow from an Autoura rate to an approved ledger, the ledger at both widths | — | — |
| 3 | M6 Admin | Products, ledgers, stale and expiring, supplier display, alerts, audit | 3 | M3 |
| 3 | M7 Public pages | All routes in §1.1 and §1.2, components, currency switch, Sanity schemas and studio | 5 | Sanity project, content (OI-21 onwards) |
| 3 | M8 Enquiries and quotes | Form, Turnstile, honeypot, Autoura webhook, quote build/approve/PDF/token, survey email, A4 proposal | 3 | Email provider, Autoura brand mapping and secret |
| 3 | M9 Search and AI | JSON-LD, sitemaps, robots, `llms.txt`, metadata, share image, analytics with consent | 2 | Production origin, analytics choice |
| 3 | Gate 3 review | Every page at desktop and mobile, the quote flow, validator output | — | — |
| 4 | M10 Verification | Snapshot-equals-display checks, two-person checks, end-to-end tests (rate change, expiry, Autoura down), Lighthouse, axe and keyboard pass, `03-launch-readiness.md` | 3 | Real Capital data in Autoura |

**Total: about 27 working days of build**, plus review time at each gate.
