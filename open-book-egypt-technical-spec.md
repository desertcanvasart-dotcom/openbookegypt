# Open Book Egypt: Technical Specification

**Version:** 2 (9 November 2026)
**What changed from v1.1:** Open Book now has its **own pricing system inside the Open Book app**. It no longer depends on Autoura and makes no changes to Autoura. Autoura is not integrated in v2 (section 13 explains why and what stays manual).
**Pattern:** a custom-built website, plus a staff admin, plus a pricing service, in one Next.js app.
**Operator / data owner:** Capital Travel Service (ETAA 2179)
**Companion documents:** Pilot Brief (v3) · Site Silo and Internal Linking (v1.1) · Design System

---

## 1. Architecture in one paragraph

Open Book is one Next.js application with three parts:
- **The public site** (renders, never calculates).
- **A staff admin** where Capital's team keeps rates and builds products.
- **A pricing service** that turns rates into **approved, versioned ledgers**.

**Supabase** holds the pricing data, ledgers, quotes and enquiries. **Sanity** holds editorial content. A price is calculated **once, on the server, when a staff member builds a ledger**. A second person approves it, and the approved ledger is frozen as a snapshot. The public site, the PDF and every quote show that snapshot and nothing else. Every page view re-checks the snapshot's arithmetic, and a ledger that fails is withdrawn. This keeps the property that mattered in v1: **the price a traveller sees, downloads and is quoted is the same frozen record, provably consistent.**

```
 Staff admin (/admin, signed in)                         Sanity
  suppliers · tariffs · rate lines · FX                    trip stories, guides,
  products (components + quantity rules)                   places, policies,
        │                                                  service standards
        ▼                                                         │
 Pricing service (server only)                                    │
  build ledger → integrity check → draft                          │
  approve (second person) → frozen snapshot                       │
        │                                                         │
        ▼ Supabase: ledgers (approved, versioned)                 │
        └──────────────► Public site (Next.js) ◄──────────────────┘
                          renders snapshots · re-checks · never calculates
                                  │
                                  ▼ enquiry (source + ledger version)
                     Supabase enquiries + email to Capital's operations inbox
                     → staff build a custom quote in /admin → PDF + /quote/[token]
```

---

## 2. Who owns what

| Concern | Owner | Notes |
|---|---|---|
| Suppliers, tariffs, rate lines, FX references | Supabase, edited in `/admin` | Entered and maintained by Capital staff (section 13: relation to Autoura) |
| The 13% fee | One code constant, `FEE_RATE = 0.13` | Changing it needs a code release and a dated public notice. Never editable in the admin. |
| Products (which components, in what quantities) | Supabase, edited in `/admin` | Linked to Sanity by `productId` |
| Ledger calculation | Pricing service (server) | The only code that multiplies or adds money |
| Approved ledgers | Supabase, immutable snapshots | A change creates a new version and never edits an old one |
| Custom quotes | Supabase, built in `/admin` | Same engine and the same snapshot rule as published ledgers |
| Enquiries, survey responses | Supabase + email notification | Source tagging and ledger version stored on each enquiry |
| Trip stories, guides, places, policies, service standards | Sanity | Never holds a price, inclusion, duration or cancellation term |
| Disclosure permissions register | Supabase (a flag per rate line) + reference copy in Sanity | The flag decides how each line is displayed |
| Presentation, SEO, analytics | Next.js site | |

---

## 3. Pricing model

### 3.1 What a rate line is (the pilot brief section 2 definitions, made concrete)

Every rate line has a **basis type**, and the basis type decides what the figure means:

| Basis type | Figure entered | Evidence stored |
|---|---|---|
| `government` | The official published price (entrance fees, permits) | Official source URL + the date checked |
| `capital_tariff` | Capital's **standard published agency tariff** for services it runs itself (guides, vehicles, handling, assistance) for the stated dates and conditions | Tariff version reference (e.g. `CTS-2026-W`) + validity |
| `supplier` | What Capital pays the supplier **after any rebate or commission** Capital receives for that booking | Contract or invoice reference; rebate treatment noted |

**Rules:**
- **One rate per line for every traveller.** The admin holds one figure per line, the rate Capital sets for international visitors. No nationality or residence rates are entered, stored or shown.
- **Currency:** each line is entered in its own currency (EGP or EUR), with a stored FX reference (source + date) used to convert to EUR when a ledger is built. The FX rate used is frozen into the ledger.
- **Validity:** each line has `valid_from` / `valid_to`. A line with no validity covering a ledger's travel window can't be used: the build fails and says which line.
- **Disclosure:** each `supplier` line carries `disclosure: named | combined` from the permissions register. `combined` lines are shown under a generic label ("Lunch, set menu") and never with the supplier's name.

### 3.2 Products: components and quantity rules

A product is a list of **components**, each pointing to a rate line and a **quantity rule**:

| Quantity rule | Means | Example |
|---|---|---|
| `per_person` | × travellers | Entrance tickets, lunch |
| `per_group` | × 1, whatever the group size | Guide, fixed parking |
| `per_vehicle` | × vehicles needed, by a **vehicle band table** (1–2 pax: sedan line; 3–7: minivan line; 8–14: van line) | Private vehicle and driver |
| `per_room` | × rooms needed (Phase B) | Hotel nights |
| `per_unit` | × a fixed number stated on the component | Felucca hire ×1 |

A product also states:
- the **group sizes** it is sold for (pilot: 1–6);
- its **travel-date windows** (for example 1 Dec–28 Feb);
- its **status** per line (`confirmed` / `provisional`), as shown on the ledger.

### 3.3 Building a ledger (the only calculation)

`buildLedger(productId, pax, window)` runs on the server. For each component:
1. Find the rate line valid for the whole window. If none, fail and name the line.
2. Convert to EUR with the stored FX reference. Round to the cent, half-up.
3. `quantity = rule(pax)`; `amount = round(quantity × unitRateEUR)`.

Then:
- `subtotal = Σ amounts`
- `feeAmount = round(subtotal × FEE_RATE)`, computed once on the subtotal
- `total = subtotal + feeAmount`

The result carries its inputs: rate-line ids and versions, tariff reference, FX source and date, the window, pax, `builtBy`, `builtAt` and a content `version` hash.

A ledger is built for **every group size × every window** of a product. That is the set the public page's traveller selector and date note switch between.

### 3.4 Approval and snapshots

| State | Who | What happens |
|---|---|---|
| `draft` | Editor builds it | Visible only in `/admin`, with a side-by-side diff against the current approved version |
| `approved` | **A different person** with the Approver role | Frozen. It becomes the published ledger for that product × pax × window and sets `validUntil` (the price expiry shown on the page) |
| `superseded` | Automatic | When a newer version is approved. Kept for audit and for reproducing old quotes |
| `withdrawn` | Approver, or automatically on an integrity failure or expiry | The page shows the "price being updated" notice (section 4) |

**When a rate changes:**
- Editing a rate line never changes an approved ledger.
- The admin flags every approved ledger that uses the changed line as **stale**.
- The editor rebuilds those ledgers, and the approver approves the new versions.
- A daily job emails the list of stale and expiring ledgers (expiring within 14 days) to operations.

### 3.5 Custom quotes

For an enquiry that doesn't match a published ledger (different dates, group size or extras), staff build a **quote** in `/admin`:
- Same engine. Components come from existing products or individual rate lines, and the same rules apply.
- Quotes need the same approval as ledgers.
- An approved quote gets a reference, a version, an expiry, a PDF and a private link, `/quote/[token]` (noindex).

A quote is a snapshot. Rate changes after approval never change it.

---

## 4. Integrity rules (enforced at build, at approval, and again at render)

| # | Rule | Check |
|---|---|---|
| R1 | Lines add up | `Σ lines.amount === subtotal`, to the cent |
| R2 | Line arithmetic | `quantity × unitRate === amount` (after the agreed rounding) for every line |
| R3 | The published fee | `feeRate === FEE_RATE` and `feeAmount === round(subtotal × FEE_RATE)` |
| R4 | Total | `subtotal + feeAmount === total` |
| R5 | Not expired | `validUntil > now` |
| R6 | FX stated | Every converted line names its FX source and date; the FX date is within the agreed maximum age |
| R7 | Disclosure respected | A `combined` line carries no supplier name (checked against the supplier list) |
| R8 | Government lines checkable | Every `government` line has an official source URL |
| R9 | Phase gating | Itinerary products can't be approved or shown unless `PHASE_B_ITINERARIES` is on (after the pilot brief section 4 legal sign-off) |
| R10 | Approval | A ledger or quote is displayed only if its approver differs from its builder |
| R11 | Rates in date | Every source rate line was valid for the ledger's window when it was built |

**When a check fails, the price comes down but the page stays up.**
- R1–R8 or R10 fails at render, or R5 at expiry: the ledger is withdrawn and the page stays live and indexable.
- The ledger block is replaced by "This price is being updated. Request a dated, itemised quote."
- The quote button stays.
- The `Offer` is dropped from structured data.
- Operations get an alert.

**Copy lint (CI, on Sanity content, admin labels and site strings):**
- **Fails the build on:**
  - `net cost`, `our cost`, `real cost`, `true cost`;
  - `unforgettable`, `tailor-made`, `hidden gem`, `once-in-a-lifetime`, `exclusive deal`;
  - urgency patterns ("only N left").
- **Warns on:** `cost` near a price element.

---

## 5. Supabase data model

All tables have row-level security, `created_at` and `updated_at`, and an `audit_log` trigger on every write.

| Table | Key columns |
|---|---|
| `staff` | `id` (auth user), `name`, `role` (`editor` / `approver` / `admin`) |
| `suppliers` | `id`, `name`, `kind`, `contract_ref`, `notes` |
| `fx_references` | `id`, `source` (e.g. "CBE official"), `from_ccy`, `to_ccy` (EUR), `rate`, `rate_date` |
| `tariffs` | `id`, `ref` (e.g. `CTS-2026-W`), `valid_from`, `valid_to`, `document_url` |
| `rate_lines` | `id`, `label`, `basis_type`, `supplier_id?`, `tariff_id?`, `official_url?`, `currency`, `unit_rate`, `unit` (person / group / vehicle / room / unit), `valid_from`, `valid_to`, `disclosure` (named / combined), `display_label` (for combined), `rebate_note?`, `version` |
| `vehicle_bands` | `rate_line_id` (one per vehicle class), `min_pax`, `max_pax` |
| `products` | `id`, `slug` (permanent), `type` (day_tour / itinerary), `status`, `min_pax`, `max_pax`, `sanity_id` |
| `product_components` | `product_id`, `rate_line_id` or `vehicle_band_group`, `quantity_rule`, `fixed_qty?`, `line_status` (confirmed / provisional), `sort` |
| `product_windows` | `product_id`, `travel_from`, `travel_to` |
| `ledgers` | `id`, `product_id`, `pax`, `window_id`, `version` (hash), `state`, `lines` (jsonb snapshot), `subtotal`, `fee_rate`, `fee_amount`, `total`, `currency`, `fx` (jsonb), `tariff_ref`, `built_by`, `built_at`, `approved_by`, `approved_at`, `valid_until`, `withdrawn_reason?` |
| `quotes` | same snapshot columns as `ledgers` + `enquiry_id`, `reference`, `token` (random, unguessable), `travellers`, `dates`, `notes` |
| `enquiries` | `id`, `product_id?`, `pax`, `dates`, `name`, `email`, `whatsapp?`, `message`, `source`, `utm` (jsonb), `referrer`, `landing_page`, `ledger_version?`, `consent`, `status` |
| `survey_responses` | `enquiry_id`, `influence`, `unclear`, `booked` |
| `audit_log` | `table`, `row_id`, `action`, `before`, `after`, `by`, `at` |

**Money columns:** `numeric(12,2)`. All arithmetic is done in integer cents in the pricing service.

---

## 6. Staff admin (`/admin`)

**Access:** Supabase Auth with email magic link, plus required second-factor for Approvers. No public sign-up. `/admin` is noindex and excluded from robots.txt.

| Screen | Does |
|---|---|
| **Rates** | List, filter and edit rate lines; show which products use each line; flag lines expiring within 30 days; show validity gaps |
| **Suppliers, tariffs, FX** | Maintain the references rate lines point to; record the official FX rate with its date |
| **Disclosure register** | Per supplier line: named or combined, and the evidence (contract clause or written consent) |
| **Products** | Components, quantity rules, vehicle bands, group sizes, windows, line status; preview the ledger for any pax and window |
| **Ledgers** | Build all ledgers for a product → review the drafts (with a diff against the approved version) → approve (Approver only, never one's own) → withdraw |
| **Stale & expiring** | Ledgers affected by rate changes or close to expiry, with one-click rebuild to draft |
| **Enquiries** | The inbox of website enquiries with source and ledger version, status, and a "Build quote" action |
| **Quotes** | Build, approve, send (PDF + private link), copy a quote as a template |
| **Audit** | Who changed which rate or approved which ledger, and when |

The admin uses the design system components and needs no visual polish beyond clarity, but every money figure in it follows the same formatting and tabular-number rules as the public site.

---

## 7. Public site structure

The structure, URLs and linking follow the **Site Silo (v1.1)**. Pilot routes:

| Route | Content | Data |
|---|---|---|
| `/` | The headline, one live ledger, three entry points | Sanity + one approved ledger |
| `/day-tours/` | Day tours hub | Supabase products (published) + Sanity summaries |
| `/day-tours/[slug]/` | Tour page (section 8) | Supabase product + approved ledgers + Sanity `tripStory` |
| `/journeys/…` | Phase B only; not built before the legal sign-off | Same |
| `/pricing/` + `/pricing/[explainer]/` | How pricing works and the price explainers | Sanity; worked examples from approved ledgers; fee figure from `FEE_RATE` |
| `/service/…` | Standards and remedies, booking and protection, reviews | Sanity; reviews from verified bookings (`enquiries.status = travelled`) |
| `/about/`, `/about/guides/[name]/` | Operator, licence, people, guides | Sanity |
| `/enquire/`, `/enquire/received/` | Enquiry form and confirmation (noindex) | Supabase `enquiries` |
| `/quote/[token]/` | A traveller's approved quote (noindex, robots-excluded) | Supabase `quotes` |
| `/admin/…` | Staff admin (noindex, auth) | Supabase |

EN first, with hreflang-ready routing (`/es`, `/ja` later).

---

## 8. Tour page anatomy

1. **Hero:** title, duration, one photo, and the total for the default group size, with a traveller selector (1–6) and the travel window. The selector switches between **approved ledgers**. It never recalculates.
2. **The trip (warm register):** the Sanity story, the guide's profile, and why this route and this order.
3. **Key facts:** duration, private service, pickup area, walking demands, access.
4. **The ledger:** an always-visible table with these columns: Component · Basis · Operator rate.
   - Then: operator subtotal; the fee row ("Booking and service fee · 13% of operator subtotal"); total payable ("Payment processing included").
   - Footer: travellers, dates, price date, valid until, FX source and date, tariff reference, ledger reference and version, and "Operator rates include the operator's earnings."
   - `combined` lines are labelled; `provisional` lines are tagged; government lines link to the official source.
5. **Not included:** each item with its typical cost.
6. **Non-refundable items:** listed before the enquiry button, if any.
7. **If something goes wrong:** a summary of the remedies, linking to `/service/standards/`.
8. **Enquire** (section 10) and **download the ledger (PDF)** (section 9).

The ledger is server-rendered HTML in a real `<table>`. Below 560px the Basis column folds under each component name; it is never an accordion.

---

## 9. PDF ledger and quote PDF

Both are generated server-side with `@react-pdf/renderer` from the same snapshot object as the page.
- **Public tour PDF:** `/api/ledger-pdf/[ledgerId]` (noindex, robots-excluded).
- **Quote PDF:** generated on approval and stored.

**Contents:**
- Capital's licence number and address, the tariff reference, FX source and date.
- Ledger or quote reference and version, generation timestamp, valid until.
- Footer on the public PDF: "This is a published price, not a booking confirmation."

---

## 10. Enquiries and measurement

**Form fields:**
- name, email, WhatsApp (optional), product, travellers, preferred dates, notes, consent
- hidden: `source`, `utm_*`, `referrer`, `landingPage`, `ledgerVersion`, `pax`

**Submission (server action):**
1. Validate.
2. Insert into `enquiries`.
3. **Email a notification to Capital's operations mailbox** with the full enquiry and an `/admin` link. If that mailbox feeds Autoura's inbox, enquiries arrive there as ordinary emails, with no integration.
4. Show the confirmation page with the response time from the service standards.

**Spam:** Cloudflare Turnstile and a honeypot field.

**Source values:** `t2e` (Travel2Egypt links tagged `?src=t2e`), `organic`, `referral`, `paid`, `direct`.

**Pilot survey:** a two-question email sent after each quote to people who booked *and* people who didn't. The link carries the enquiry id, and the answers are stored in `survey_responses`.

**Analytics:** Plausible or GA4 with consent. Events:
- `ledger_viewed`
- `pax_changed`
- `ledger_pdf_downloaded`
- `pricing_page_viewed`
- `enquiry_started`
- `enquiry_submitted`

---

## 11. Payments

- **No on-site checkout in the pilot.**
- Day tours: pay on the day, or a small deposit by payment link. Itineraries (Phase B): deposit and balance by payment link.
- Payment links come from the operation's EUR gateway and are issued manually by staff, with the amount taken from the approved quote.
- The site never handles card data.

---

## 12. Structured data

Tour pages carry `TouristTrip` + `Offer` + `CompoundPriceSpecification`. The price components and total are taken from the approved ledger for the default group size and current window.
- `priceValidUntil` = the ledger's `validUntil`.
- `eligibleQuantity` = pax.

The full schema per page type is in the Site Silo, section 4. Also:
- `Organization` / `TravelAgency` for Capital, with the ETAA licence as `identifier`.
- `BreadcrumbList` on every page.
- `Person` for guides.
- `Article` for explainers.

No value is typed in by hand. The `Offer` is dropped whenever the ledger is withdrawn.

---

## 13. Relation to Autoura

**Decision (9 Nov 2026): no Autoura changes and no integration in v2.** Open Book's pricing model (itemised operator rates + a disclosed fee) is unique to this one brand. Autoura's Publish module deliberately publishes one total rate per tour, with the company's house margin, so Open Book keeps its own pricing.

**What this means in practice:**

| Area | How it works |
|---|---|
| Rates | Capital staff maintain Open Book's rate lines in `/admin`. **Risk: double entry and drift** from the rates Capital keeps in Autoura for other brands. **Mitigation:** every rate line has a validity date and an evidence reference; a monthly reconciliation task (an admin report listing every line with its last check date) is an operations duty; the stale-ledger workflow forces review when a line changes. |
| Enquiries | Stored in Open Book and emailed to Capital's operations mailbox. If that mailbox is connected to Autoura's inbox, enquiries appear there as normal emails. |
| Bookings and operations | Once a traveller pays, staff enter the booking into Autoura (or Capital's normal operating workflow) by hand, referencing the Open Book quote. Open Book is not the operations system. |
| Future | If Open Book proves itself and volume grows, revisit a read-only import of rate data from Autoura. Until then, no coupling. |

---

## 14. Stack and hosting

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 15 (App Router), TypeScript strict | Same as the portfolio |
| Database / auth | Supabase (Postgres, Auth, RLS, storage for PDFs) | Pricing, ledgers, quotes, enquiries, staff |
| API | Server actions for the public site; tRPC for the admin | Portfolio convention |
| CMS | Sanity (dataset `openbook-production`) | Editorial only |
| Validation | Zod on every boundary; integrity rules R1–R11 as pure functions shared by the pricing service and the renderer | |
| Rendering | Static generation + on-demand revalidation by tag (`product:{id}`) when a ledger is approved or withdrawn; an hourly job withdraws expired ledgers and revalidates | |
| Styling | Tailwind with the design system tokens | |
| PDF | `@react-pdf/renderer` | |
| Email | Transactional provider (Postmark or Resend) for notifications, quotes and the survey | |
| Forms | Server actions, Turnstile, honeypot | |
| Hosting | Railway (as with Sillage) or Vercel | Ask before setting up |
| Monitoring | Sentry, uptime checks, a daily integrity and expiry report to operations | |
| CI | Typecheck, lint, copy lint, unit tests (pricing engine, rules R1–R11), e2e tests (build → approve → publish → withdraw), Lighthouse budget | |

**Performance budget:** LCP < 2.0s on 4G, CLS < 0.05, JS < 120KB on tour pages. Ledger prices are in server-rendered HTML.

**Accessibility:** WCAG 2.1 AA. The traveller selector is operable by keyboard. The ledger uses real table semantics. All price text meets 4.5:1 contrast.

**Security:**
- RLS on every table, and the service role is used only server-side.
- Approver second-factor; the rule that the approver differs from the builder is enforced in the database (a check constraint plus a trigger), not only in the UI.
- Quote tokens are 128-bit random.
- The audit log is append-only.

---

## 15. Sanity content model

- **`tripStory`**
  - Fields: `productId`, `slug`, `intro`, `body`, `highlights`, `photos[]`, `guide` → `guide`, `seoTitle`, `seoDescription`.
  - Never holds a price, inclusion, duration or cancellation term.
- **`guide`**
  - Fields: name, photo, languages, licence, specialisms, biography.
  - Only real, Capital-approved people.
- **`place`**
  - Fields: name, short trip-specific context (≤150 words), `travel2egyptUrl`, `officialFeeUrl`, photos.
- **`policyPage`**: how pricing works, booking and protection, privacy, terms.
- **`serviceStandards`**
  - Standards and `remedies[]` (situation, immediate action, knock-on services, traveller's choice).
  - `equivalenceCriteria`.
- **`disclosureRegister`**: a reference copy for editors.
- **`siteSettings`**: headline, operator details, contact, payment-terms text. The fee figure is **not** here.

**Schema guard:** editorial text rejects currency symbols followed by numbers.

---

## 16. Build plan for Phase A (day tours)

| Step | Work | Depends on |
|---|---|---|
| 1 | Supabase schema, RLS, audit log, staff roles; pricing engine with unit tests (quantity rules, vehicle bands, FX, rounding, R1–R11) | Rounding rule and FX source agreed |
| 2 | Admin: rates, suppliers, tariffs, FX, disclosure register, products, ledger build / approve / withdraw, stale & expiring | Step 1 |
| 3 | Capital enters the rate lines and builds the 3 day tours; ledgers approved by a second person | Capital term sheet; disclosure register |
| 4 | Sanity schemas and content: 3 trip stories, guides, policies, service standards | Capital sign-off on standards |
| 5 | Public site per the silo: tour pages, hubs, pricing explainers, service, about, enquire | Steps 2–4 |
| 6 | PDFs, structured data, sitemaps, `llms.txt`, analytics, source tagging, enquiry email, survey | Step 5 |
| 7 | Quotes: build, approve, send, `/quote/[token]` | Steps 2, 6 |
| 8 | QA: every product × pax × window rendered and checked against its approved snapshot; an e2e test of rate change → stale → rebuild → approve → page updates; expiry → withdrawn → page stays; accessibility audit | Steps 1–7 |
| 9 | Launch day tours. The Phase B flag stays off. | Pilot brief Phase A checklist |

**Launch blocker:** every displayed total equals its approved snapshot to the cent, every snapshot passes R1–R11, and every approved ledger has two different people as builder and approver.

---

## 17. Decisions to confirm

1. The rounding rule (half-up to the cent at line level; fee rounded once on the subtotal).
2. The FX reference source and its maximum age (for example the CBE official rate, no older than 7 days).
3. The price validity period for approved ledgers (for example 14 days, renewed by re-approval).
4. Who at Capital holds the Editor and Approver roles. They must be at least two people.
5. Whether **Tips** are a ledger line or listed as "not included" with a typical amount.
6. The operations mailbox for enquiry notifications, and whether it is connected to Autoura's inbox.
7. Hosting: Railway or Vercel.
