# Open Book Egypt: Site Silo and Internal Linking

**Version:** 1.1 (9 November 2026). Pricing is now in the Open Book app (tech spec v2).
**Companion to:** Technical Specification (v2), sections 7 and 12 · Pilot Brief (v3) · Design System
**Scope:** the structure of openbookegypt.com: hierarchy, URLs, search targets, internal and cross-site links, and how it grows from the pilot.

---

## 1. Principles

1. **Open Book owns booking and price. Travel2Egypt owns reference.**
   - Monument history, destination guides, weather, food and the Real Prices market data stay on Travel2Egypt.
   - Open Book publishes only what it alone can say truthfully: its trips, their itemised prices, how those prices are built, and who delivers them.
   - Each page has one owner, so the two sites never compete for the same search.
2. **Shallow while small.** The pilot has 3 day tours. A deep destination tree would be mostly empty hub pages, so the silo starts at two levels and adds levels only when there is enough content to fill them.
3. **Product URLs never move.** Products sit at flat, permanent URLs. Hubs are added above them later and collect them through links and breadcrumbs, without changing their address. No redirect chains as the catalogue grows.
4. **A pricing cluster no competitor has.** Explainers built from Open Book's own dated breakdowns ("what a private day tour price is made of") form a topical cluster that is distinct from Travel2Egypt's market-price data and from any competitor's catalogue. It is also the content AI answer engines can cite.
5. **Trust pages are part of the silo, not the footer's leftovers.** Service standards, protection, the operator and the guides are linked from every product, because accountability is a brand pillar and a ranking signal for travel ("experience, expertise, authoritativeness, trust").

---

## 2. The silo

### 2.1 Pilot (Phase A: day tours)

```
/                                         Home
├── /day-tours/                           HUB: private day tours
│   ├── /day-tours/giza-pyramids-sphinx-private/          PRODUCT
│   ├── /day-tours/saqqara-dahshur-private/               PRODUCT
│   └── /day-tours/luxor-west-bank-private/               PRODUCT
│
├── /pricing/                             HUB: how pricing works
│   ├── /pricing/operator-rates/                          EXPLAINER
│   ├── /pricing/booking-and-service-fee/                 EXPLAINER
│   ├── /pricing/whats-in-a-private-day-tour-price/       EXPLAINER (cluster lead)
│   └── /pricing/exchange-rates-and-price-dates/          EXPLAINER
│
├── /service/                             HUB: service and accountability
│   ├── /service/standards/                               (standards + remedies)
│   ├── /service/booking-and-protection/                  (payment, cancellation, protection)
│   └── /service/reviews/                                 (verified reviews)
│
├── /about/                               The operator and the people
│   └── /about/guides/[guide-name]/                       PERSON (one per real, approved guide)
│
└── utility (not in the silo, see section 6)
    /enquire/  /enquire/received/  /quote/[token]/  /privacy/  /terms/  /api/ledger-pdf/…
```

**Indexable pages at pilot launch: about 16.**
- Home
- the day-tours hub and 3 products
- the pricing hub and 4 explainers
- the service hub and its 3 pages
- About and the guide profiles

### 2.2 Growth (added in this order, when its trigger is met)

| Stage | Trigger | Adds | Product URLs change? |
|---|---|---|---|
| **B: Journeys** | Pilot brief section 4 legal sign-off | `/journeys/` hub + `/journeys/[slug]/` products; `/pricing/whats-in-a-nile-journey-price/` explainer | No |
| **C: Destination hubs** | **3 or more live products** in one destination | `/destinations/cairo-giza/`, `/destinations/luxor/`, `/destinations/aswan/`… Each one lists that destination's day tours and journeys and links out to the Travel2Egypt guide. Breadcrumbs switch to Home › Destination › Product. | No. Products keep their URLs; hubs link to them |
| **D: Price explainer per product family** | 3 or more products of a kind (for example Nile cruises) | `/pricing/whats-in-a-[family]-price/` | No |
| **E: Languages** | Locale decision (ES/JA, as across the portfolio) | `/es/…`, `/ja/…` mirrors with hreflang. Slugs are translated, and the structure stays identical. | No |
| **F: Trip builder** | Post-pilot decision | `/plan/` (the builder) is noindex. A saved trip is a private quote, never an indexable page. | No |

**What is never added:** destination guides, monument pages, "things to do" lists, weather pages and general entrance-fee tables. Those belong to Travel2Egypt (section 5).

---

## 3. URL rules

- Lowercase and hyphenated, with a trailing slash. No dates, IDs or "tour-123" in slugs.
- **Product slugs:** `[places]-[service-type]`, e.g. `saqqara-dahshur-private`. No adjectives and no "best".
- **Day tours** live under `/day-tours/` and **multi-day trips** under `/journeys/`. The type folder is permanent. The destination is never a folder level for products.
- Hubs are folders (`/pricing/`), and explainers sit one level below their hub.
- Parameters (`?pax=4`) never create indexable URLs. The traveller-count selector changes the ledger on the page, and the canonical stays the clean URL.
- **A retired product keeps a live URL** (section 7). It is never removed and left to 404.

---

## 4. Page inventory and search targets

Search targets are **hypotheses to validate** before launch, using Travel2Egypt's Search Console queries (its pre-migration day-tour traffic is the best evidence available) and a keyword tool. Each page has one primary target. Secondary terms are allowed if they mean the same thing; a second, different intent means a second page.

| URL | Type | Primary target (hypothesis) | Secondary | Schema |
|---|---|---|---|---|
| `/` | Home | Open Book Egypt (brand) | private tours Egypt itemised price | `TravelAgency` + `WebSite` |
| `/day-tours/` | Hub | private day tours Cairo | private day tours Egypt | `ItemList` of `TouristTrip`, `BreadcrumbList` |
| `/day-tours/giza-pyramids-sphinx-private/` | Product | private Giza Pyramids tour | Giza private tour price | `TouristTrip` + `Offer` + `CompoundPriceSpecification`, `BreadcrumbList` |
| `/day-tours/saqqara-dahshur-private/` | Product | Saqqara and Dahshur private tour | Saqqara Dahshur tour price | same |
| `/day-tours/luxor-west-bank-private/` | Product | Luxor West Bank private tour | Valley of the Kings private tour price | same |
| `/pricing/` | Hub | how Egypt tour prices work | Egypt tour price transparency | `WebPage`, `BreadcrumbList` |
| `/pricing/whats-in-a-private-day-tour-price/` | Explainer (cluster lead) | how much does a private tour in Egypt cost | private guide Egypt price, Egypt day tour price breakdown | `Article`, `BreadcrumbList` |
| `/pricing/operator-rates/` | Explainer | tour operator rate vs retail price | what is a DMC rate | `Article` |
| `/pricing/booking-and-service-fee/` | Explainer | travel agency booking fee explained | (brand-supporting) | `Article` |
| `/pricing/exchange-rates-and-price-dates/` | Explainer | Egypt tour price in euros exchange rate | (brand-supporting) | `Article` |
| `/service/` | Hub | (brand-supporting) | — | `WebPage` |
| `/service/standards/` | Policy | (brand-supporting) | private tour Egypt what if guide doesn't show | `WebPage` |
| `/service/booking-and-protection/` | Policy | (brand-supporting) | Egypt tour operator deposit refund | `WebPage` |
| `/service/reviews/` | Proof | Open Book Egypt reviews | — | `TravelAgency` + `Review` (verified only) |
| `/about/` | Operator | Capital Travel Service | (brand) | `TravelAgency` + `Organization` (licence as `identifier`) |
| `/about/guides/[name]/` | Person | [guide name] Egyptologist | — | `Person` (`jobTitle`, `knowsLanguage`) |

**Cannibalisation check before publishing any new page:**
1. Does Travel2Egypt already rank, or intend to rank, for this target? If so, Open Book doesn't publish it and links there instead.
2. Does another Open Book page already target it? If so, extend that page.

---

## 5. Cross-site boundary with Travel2Egypt

| Topic | Owner | The other site does |
|---|---|---|
| Monument and site history (Saqqara, Giza, Valley of the Kings) | Travel2Egypt | Open Book: up to ~150 words of trip-specific context per site on the tour page, then "Read the full history on Travel2Egypt" |
| Destination guides, weather, food, wiki | Travel2Egypt | Open Book links out from destination hubs (stage C) and tour pages |
| Market prices in Egypt (Real Prices) | Travel2Egypt / AffordEgypt | Open Book links to it from `/pricing/` explainers as the market reference |
| Entrance-fee tables | Travel2Egypt (Real Prices) | Open Book shows only the fee lines inside its own ledgers, each linked to the official source |
| Bookable trips with itemised prices | Open Book | Travel2Egypt guides link to the matching Open Book product ("Book this privately, every line priced") using tagged links (`?src=t2e`, matching the tech spec's source tagging) |
| How tour prices are built | Open Book | Travel2Egypt links to `/pricing/` where its guides discuss tour costs |
| High-end curated journeys | Sillage Égypte | No cross-linking from Open Book products, which avoids putting the two price models side by side |

**Link volume:** Travel2Egypt → Open Book links go only on pages where booking is a natural next step. That means a guide to Saqqara, not an article about pharaonic food. Contextual links in the body, not sitewide footer links.

---

## 6. Internal linking rules

### 6.1 Required links by page type

| From | Must link to |
|---|---|
| **Every product** | its hub (breadcrumb + "All day tours") · `/pricing/` (from the ledger: "How pricing works") · the relevant price explainer (from the ledger footer) · `/service/standards/` (from "If something goes wrong") · `/service/booking-and-protection/` (from payment terms) · the guide profile(s) · 1–2 sibling products ("Pairs well with") · Travel2Egypt history page (outbound, once) · `/enquire/?product=` |
| **Day-tours hub** | every live product · `/pricing/whats-in-a-private-day-tour-price/` · `/service/standards/` |
| **Pricing hub** | every explainer · every live product as worked examples (the ledgers are the evidence) · Travel2Egypt Real Prices (outbound) |
| **Each explainer** | its hub · 2–3 products whose ledgers illustrate the point · the other explainers where relevant |
| **Service pages** | each other · `/pricing/` · `/about/` |
| **About** | guide profiles · `/service/standards/` · `/service/reviews/` |
| **Guide profile** | the products that guide leads · `/about/` |
| **Home** | the hubs · 3 featured products · `/pricing/` (from the ledger example) · `/service/` · `/about/` |

### 6.2 Anchor text

Use descriptive anchors that match the target page's intent. Never "click here" or "read more" on its own.
- "Saqqara and Dahshur private tour" → product
- "what a private day tour price is made of" → cluster lead
- "our service standards" → standards

### 6.3 Link equity flow

```
Travel2Egypt guides ──► Products ◄──► Pricing explainers
                          ▲  │              ▲
                     Hubs ┘  └──► Service / About / Guides
```

Products receive the most internal links (from hubs, explainers, siblings, guides and Travel2Egypt). Explainers and products link to each other in both directions, so the pricing cluster passes authority to the pages that convert.

### 6.4 Breadcrumbs

- Pilot: Home › Day tours › [Product] and Home › How pricing works › [Explainer].
- From stage C: Home › [Destination] › [Product], with the type hub still linked in the page body.
- Breadcrumbs are rendered visibly **and** as `BreadcrumbList`.

---

## 7. Indexing, lifecycle and sitemaps

| Situation | Treatment |
|---|---|
| Product live | Indexable; listed in the sitemap; `lastmod` = the last ledger version change |
| **Ledger expired or failed an integrity check** | **The page stays live and indexable.** The ledger block is replaced by a notice ("This price is being updated. Request a dated, itemised quote") and the quote button stays. Structured data drops the `Offer` until a valid ledger returns. *Same rule as tech spec v2 section 4: hide the price, never the page.* |
| Product paused for the season | Same as above, with "Not offered from [date] to [date]" and links to siblings |
| Product retired, replaced | 301 to the replacement product |
| Product retired, no replacement | 301 to its hub (or destination hub) |
| Journeys before Phase B | Not built. No placeholder pages, no "coming soon" URLs. |
| `/enquire/received/`, `/quote/[token]/`, `/api/ledger-pdf/…`, `/plan/` | `noindex`; quote and PDF routes also excluded in robots.txt |
| Thin hub (fewer than 3 items) | Not created (see stage C trigger) |

**Sitemaps:** `sitemap.xml` index → `sitemap-products.xml`, `sitemap-pricing.xml`, `sitemap-pages.xml`. Products' `lastmod` updates whenever a new ledger version is approved or withdrawn, so search engines recrawl changed prices.

**AI and agent readability:** an `llms.txt` at the root listing the hubs, products and pricing explainers with one-line descriptions. Every price is in server-rendered HTML (not loaded by script) and in `CompoundPriceSpecification`.

---

## 8. Measuring the silo

In Search Console, with the property segmented by folder:
- **Impressions and clicks per folder:** `/day-tours/`, `/pricing/`, `/service/`.
- **Queries per product:** confirm each product earns its primary target and that no two pages share one (the cannibalisation check).
- **Explainer → product assist:** in analytics, sessions that land on a `/pricing/` explainer and go on to view a product or submit an enquiry. This shows whether the pricing cluster is doing its job.
- **Travel2Egypt → Open Book referrals** (`src=t2e`): volume and conversion. This feeds the pilot brief's source tagging.

Review monthly during the pilot. Change the structure only through the triggers in section 2.2.

---

## 9. Decisions to confirm

1. Validate the primary targets in section 4 against Travel2Egypt's Search Console data from before the migration, and a keyword tool.
2. Confirm which Travel2Egypt pages get the contextual links to Open Book products, and add `src=t2e` tagging to them.
3. Confirm the product slugs before launch. They are permanent.
4. Confirm the "hide the price, not the page" rule (tech spec v2 section 4) is implemented as written.
5. List the real guide profiles, approved by Capital, to publish under `/about/guides/`.
