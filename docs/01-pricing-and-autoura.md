# 01 · Pricing and Autoura

*Gate 1 deliverable. Written 27 Nov 2026, updated 7 Dec 2026. The pricing service (§6, §10) is built except the parts that need the database. A1 and A2 are built and wait for the owner to merge them in [autoura-saas pull request 982](https://github.com/desertcanvasart-dotcom/autoura-saas/pull/982); §4 describes them as built.*

How a rate travels from Autoura to an approved, frozen ledger, and what happens when Autoura changes a rate, returns something unexpected, or cannot be reached.

---

## 1. The flow in one picture

```
 AUTOURA (Capital Travel Service's account)            OPEN BOOK
 ──────────────────────────────────────────            ─────────────────────────────────────────────
 rate tables (entrance fees, guides, transport,        /admin  "Build ledgers" (editor: Hussein or Adham)
 meals, tips, activities…) + daily FX feed                  │
          │                                                 ▼
          ▼                                         pricing service (server only)
 pricing engine — prices each line, NO margin   ◄── GET  lines for tour × pax × window × basis
          │                                         (read-only key, server to server)
          ▼                                                 │  checks the response (Zod + R-rules)
 A1  read-only Open Book endpoint  ──────────────►          │  adds FEE_RATE once, in integer cents
                                                            ▼
                                                    ledger: draft ──approve (the OTHER person)──► approved
                                                            │                                     (frozen)
                                                            ▼                                        │
 website-lead webhook (exists)  ◄── enquiries ───── public site renders the approved snapshot ◄─────┘
 A4 quote intake (proposed)     ◄── approved quotes   never calculates, never calls Autoura
 bookings (Autoura only)
```

Four rules hold throughout:

1. **Autoura owns the figures.** Open Book stores the figures only inside frozen snapshots, as a record of what was approved.
2. **Open Book owns the fee, the arithmetic check and the approval.** `FEE_RATE = 0.13` is applied once, to a subtotal that contains no margin.
3. **The public site never talks to Autoura.** It reads approved snapshots from Supabase.
4. **A failure in Autoura never changes a published price.** The approved price stays until it expires; then the price is withdrawn and the page stays.

---

## 2. What Autoura has today

Read from the Autoura code (`main` at `f8f15ce`, 25 Nov 2026), and re-read for A1 at `c29ac3c` (7 Dec 2026). The code shows the structure; it does not show Capital's actual data.

**What the second reading changed:**

- Autoura now has a general API for agents (`/api/v1`) with its own tokens, permissions and call limit. A1 is one more read-only call in it, so no new key system was needed.
- Water is priced by the engine on its own, per person per sightseeing day, from Rates → Fixed costs (`fixed_daily_costs`). Autoura has a shared default of 2.00; A1 reports that as a hole, because it is not the company's own rate.
- Autoura's quotes round meals to whole units. A1 sends the rate exactly as typed.
- The engine also marks a tour incomplete when a *larger* group has no vehicle rate. A1 counts only gaps that affect the group size asked for.
- Airport staff, hotel staff and fixed-cost rates have no validity dates either (C18).

| Topic | What exists | Consequence for Open Book |
|---|---|---|
| Stack and hosting | Next.js, Supabase (Postgres, RLS, multi-tenant by `tenant_id`), Railway. Migrations applied by hand. | Open Book reads through an endpoint, not the database (G2). |
| Outside access | No general API. The Publish data feed (`/api/publish/feed/v1`, Bearer key, read-only) returns one price per person **with the house margin included**. | The feed cannot be used: it has no components and includes a margin. Hence change A1. |
| Rates | 13 rate tables (`entrance_fees`, `guide_rates`, `transportation_rates`, `meal_rates`, `tipping_rates`, `activity_rates`, `accommodation_rates`, `nile_cruises`, `flight_rates`, `train_rates`, `sleeping_train_rates`, `airport_staff_rates`, `hotel_staff_rates`). Stable UUID per row; `updated_at`; `is_active`. | Each ledger line can cite the Autoura table, row id and `updated_at`. |
| Change log | `rate_audit_log`, written by a trigger on all 13 tables, with old and new values. | Gives the last-changed date for the line reference (G12) and a history to reproduce old figures. |
| The engine | `lib/auto-pricing-service.ts`. Every line is priced at the rate first (`unitCost`, `quantity`, `lineTotal`); the house margin (`tenants.default_margin_percent`, else 25%) and any seasonal premium are added afterwards, on the total. Missing or fuzzy rates are recorded as holes and mark the result `complete: false`; the engine never invents a figure. | The figures Open Book needs exist inside the engine, before margin. A1 returns them and never applies the margin or premium. |
| Lines per group size | The engine's line list (`services`) is for a 2-traveller reference; other group sizes get totals only (`paxPricingTable`). | A1 runs the engine once per traveller count, so every ledger has its own lines. |
| Vehicles | One transport row per route and vehicle, with `capacity_min` / `capacity_max`; the engine picks the smallest vehicle whose band fits the group. | Vehicle bands live in Autoura. Open Book records the vehicle Autoura chose. |
| Quantity rules | Entrance fees and meals per person; guides per group (half or full day); airport and hotel assistance flat, per person or per unit; activities by `pricing_type`. | Mapped to Open Book's `per_person` / `per_group` / `per_vehicle` / `per_unit` (§4.3). |
| Passport | Hotels, cruises and entrance fees keep an EU-passport figure and an other-nationality figure; a non-EU traveller pays the non-EU figure when one is entered, else the EU figure (`lib/rates/passport-rate.ts`). | A1 takes a `basis` parameter (`eu` / `other`). Eurozone → `eu` in €; UK → `other` in £; everyone else → `other` in US$ (G14). |
| Currency | Each rate row can be in its own currency (`rate_currency`: EUR, USD, GBP, EGP). The tenant's run currency is `tenants.rates_currency` (**NULL means EUR**). Capital's account bills in USD (`default_currency`), but its `rates_currency` is not visible in code. | OI-03: confirm Capital's `rates_currency`. A1 converts into the requested ledger currency itself, so this matters only for reading Capital's own screens correctly. |
| FX | `exchange_rates`, refreshed daily from ExchangeRate-API (exchangerate-api.com), EUR as the hub; a company can override a rate. `source`, `api_fetched_at`, `set_by`, `set_at` are stored. Publish refuses rates older than 2 days. | The ledger prints "ExchangeRate-API, [date]" (or "Capital Travel Service, [date]" for a manual override). |
| Validity | Entrance fees, guides, meals, activities: `rate_valid_from` / `rate_valid_to`. Hotels and cruises: dated periods. **Transport and tips: no validity dates.** | R11 cannot be checked for transport and tips as things stand (C18). |
| Evidence | No basis type, no official source link, no disclosure flag. Suppliers carry `default_commission_rate` (unused here, G9). Contracts can be uploaded (`supplier_contracts`). | Basis derived from the table (C16). Official link: change A2. Supplier rates need no permission (G18). |
| Enquiries in | `POST /api/webhooks/website-lead`: HMAC-signed (`X-Autoura-Signature`), routed by a `brand` key to a company through `concierge_brand_mappings`; files a lead, an enquiry row, a client note and a bell notice, once per external reference. Has a dry-run header. | Use as is (G4). Needs a brand mapping for Open Book and the shared secret (Autoura data, not code). |
| Quotes in | No outside route creates a quote. `b2c_quotes` holds `total_cost`, `margin_percent`, `selling_price`, `currency`, `cost_breakdown` (JSON), `valid_until`, `status`. | A4 would be a new route (§3). |
| Test environment | No staging environment in the repo. Publish was tested on a made-up "Autoura Sandbox" company created by a seed script. | Tests run against fixtures and a recorded A1 response; a live check uses Capital's account read-only (OI-04). |

---

## 3. Autoura changes

The owner approved in advance (G16) any change that is **generic** (usable by any company on Autoura, not built only for Capital) and that does **not contradict, delete or change** a function already in use. Every change below is designed to that rule: new routes and new nullable columns only. Each goes to Autoura as a pull request for review; I do not merge it.

| # | Change | Why | Size |
|---|---|---|---|
| **A1** | A read-only endpoint returning a tour's lines before margin, for one traveller count, travel window, passport basis and currency (§4). Generic: any company can use it with a token from its own settings, which opens only that company's data. | Approved in principle (G2). | **Built, awaiting merge** ([autoura-saas pull request 982](https://github.com/desertcanvasart-dotcom/autoura-saas/pull/982)). One route; the engine can now name the rate row behind each line, off unless asked for. No table changes. |
| **A2** | A nullable `official_url` column on `entrance_fees`, with an input in the rate form, returned by A1. | R8: every government line must link to its official source. | **Built, awaiting merge** (same pull request). Migration 513, applied by hand; a form field and a CSV column. |
| **A3** *(optional)* | `rate_valid_from` / `rate_valid_to` on `transportation_rates` and `tipping_rates`. | R11 for vehicles and tips. Alternative in C18: no change, the ledger expiry caps the risk. | One migration, form fields, engine read. |
| **A4** *(later, Gate 3)* | An HMAC-signed route that files an approved Open Book quote as an Autoura `b2c_quotes` row (status "accepted by Open Book", lines in `cost_breakdown`, `margin_percent = 13`), so the booking starts from it. | G5. | One route, tests. Proposed in detail at Gate 3. |

**Autoura data the owner's team sets up (no code change):**

- the three day tours in Capital's account, with their rates;
- a `concierge_brand_mappings` row mapping the brand key `openbookegypt` to Capital's account, and the HMAC secret shared with Open Book;
- an official source link for each entrance fee used, once A2 is merged and migration 513 applied;
- validity dates covering the travel window on every entrance fee, guide, meal and activity rate used (R11);
- Capital's own water figure in Rates → Fixed costs;
- agents switched on for Capital, and a token for Open Book (§4.1).

---

## 4. Data contract: A1

### 4.1 Request

```
GET /api/v1/rates/tours/<Autoura tour template id>/lines
      ?tier=<tier key>                  the tier the product is sold at
      &pax=<1..6>                        Autoura accepts up to 100
      &from=<YYYY-MM-DD>&to=<YYYY-MM-DD> the travel window
      &basis=eu|other                    passport basis (OI-01)
      &currency=USD|EUR|GBP              the ledger currency
Authorization: Bearer aut_agent_<secret> server to server only
```

The token is made in Autoura by an owner or admin (Settings › AI agents), with the permissions `rates:read` and `rates:cost:read` and nothing else. It is shown once and **expires after 90 days**, so it has to be replaced before then. One token may make 120 calls a minute. Any parameter not listed is refused.

### 4.2 Response (200)

Everything below is inside `data`: `{ "data": { … } }`.

```jsonc
{
  "contract_version": 1,
  "generated_at": "2026-12-01T09:14:03Z",
  "company": { "id": "…", "name": "Capital Travel Service" },
  "tour": { "id": "…", "name": "Giza and Sphinx", "updated_at": "…" },
  "request": { "tier": "standard", "pax": 2, "from": "2026-12-01", "to": "2027-02-28", "basis": "other", "currency": "USD" },
  "complete": true,              // false ⇒ Open Book refuses to build
  "holes": [],                   // what could not be stated: { "message": "…", "day_number": 1 }
  "margin_applied": false,       // MUST be false; Open Book rejects anything else
  "season_premium_applied": false,
  "lines": [
    {
      "line_key": "d1-entrance-<rate id>",   // stable across calls for the same component
      "day_number": 1,
      "kind": "entrance",                     // entrance | guide | transport | meal | tipping | activity | assistance | water
      "rate_table": "entrance_fees",
      "rate_id": "uuid",
      "rate_updated_at": "2026-11-20T10:02:00Z",  // null if Autoura has none ⇒ Open Book refuses
      "service_code": "ENT-…",                // the rate's own code, or null
      "label": "Giza plateau entry",
      "supplier": { "id": "uuid", "name": "…" } ,  // null for Capital's own and government lines
      "quantity_rule": "per_person",          // per_person | per_group | per_vehicle | per_unit
      "quantity": 2,
      "vehicle": null,                        // e.g. { "type": "sedan", "capacity_min": 1, "capacity_max": 2 }
      "original": { "currency": "EGP", "unit_rate": "700.00" },
      "fx": { "from": "EGP", "to": "USD", "rate": "0.020000000000", "source": "ExchangeRate-API", "rate_date": "2026-12-01", "set_by": null },
      "unit_rate": "14.00",                   // in the ledger currency, half-up to the cent
      "amount": "28.00",                      // quantity × unit_rate, exact
      "valid_from": "2026-01-01", "valid_to": "2026-12-31",  // null where Autoura has none (C18)
      "official_url": "https://…"             // entrance fees, after A2
    }
  ]
}
```

- Money is sent as **decimal strings**, never floats.
- `unit_rate` is the original rate converted with the stated FX rate and rounded half-up to the cent. `amount` is `quantity × unit_rate` with no further rounding. Open Book checks both (R2).
- No subtotal, fee or total is sent. Open Book computes them.
- No margin, no seasonal premium, no tour-leader add-on, no optional extras.
- Errors are `{ "error": { "code": "…", "message": "…" } }`.
- **Holes** (`complete: false`), besides a missing rate: hotel nights, cruises, tickets and land packages (not itemised by A1 yet, so Phase B needs more work there); a guide priced from the roster instead of a guide rate; water with no figure of the company's own; a missing exchange rate; a vehicle with no capacity; a rate with more than two decimals; a rate that changed during the call.
- `fx.rate_date` is the day the feed was read, or, where the company set its own exchange rate, the day it was set. That can be older than the maximum age (OI-06).

### 4.3 Errors

| Status | Meaning | Open Book does |
|---|---|---|
| 400 | Bad id or parameters | Build fails with Autoura's message. |
| 401 / 403 | Bad, expired or revoked token, a missing permission, or agents switched off for the company | Build fails; alert "Autoura key rejected", with Autoura's reason. |
| 404 | Unknown tour or tier | Build fails with Autoura's message. |
| 429 | More than 120 calls in a minute | Build fails; try again in a minute. |
| 200 with `complete: false` | A rate is missing or fuzzy | Build fails and lists the holes, so Capital knows what to add in Autoura. |
| 5xx, timeout (10 s), invalid JSON, schema mismatch | Autoura unreachable or unexpected | Build fails; nothing changes on the site (§8). |

### 4.4 Rules Open Book enforces on every response

The response is parsed with a strict Zod schema; anything unknown or missing fails the build. On top of that:

- `margin_applied` and `season_premium_applied` are `false`.
- `request` echoes the parameters asked for exactly.
- Every converted line has `fx` with a source and a `rate_date` no older than the FX maximum age (OI-06; proposed 2 days, matching Autoura Publish).
- Every line has a `rate_id` and `rate_updated_at`.
- Lines are unique by `line_key`.

---

## 5. Open Book schema (Supabase)

**Built (M2)** in `supabase/migrations/`, except `quotes`, `enquiries` and `survey_responses`, which come with Gate 3. Tested on an embedded Postgres; not yet applied to the real project (OI-17).

All tables: RLS on, nothing can be deleted, and every write to the tables staff or the approval flow change goes to `audit_log`. Money columns are **integer cents** (`subtotal_cents`, `fee_cents`, `total_cents`), as in the code.

| Table | Key columns | Notes |
|---|---|---|
| `staff` | `id` (auth user), `name`, `role` (`editor_approver` / `admin`), `active` | Hussein and Adham are `editor_approver`: each can build and approve, never both on one record. |
| `products` | `id`, `slug` (permanent), `type` (`day_tour`; `itinerary` behind the Phase B flag), `status` (`live` / `paused` / `retired`), `autoura_tour_id`, `autoura_tier`, `min_pax`, `max_pax` (1, 6), `default_pax` (2), `sanity_id` | The link to Autoura is one id and a tier. |
| `product_windows` | `product_id`, `travel_from`, `travel_to` | e.g. 1 Dec 2026 to 28 Feb 2027. |
| `product_line_status` | `product_id`, `line_key`, `status` (`confirmed` / `provisional`) | Provisional tags are Open Book's call, kept per component. |
| `supplier_display` | `autoura_supplier_id`, `show_by_name` (bool, default false), `label?` | Optional, one row per supplier (G18). Without a row the line shows Autoura's label and the rate, unnamed. |
| `ledgers` | `id`, `product_id`, `window_id`, `pax`, `basis` (`eu` / `other`), `currency` (`EUR` / `GBP` / `USD`), `version` (content hash), `state`, `stale` (bool), `stale_reason?`, `lines` (jsonb, internal), `lines_public` (jsonb, display only), `subtotal`, `fee_rate`, `fee_amount`, `total`, `fx` (jsonb), `autoura_response` (jsonb, as received), `autoura_contract_version`, `built_by`, `built_at`, `approved_by?`, `approved_at?`, `valid_until?`, `withdrawn_reason?`, `withdrawn_at?` | One row per version. See §6 for states. |
| `quotes` | the ledger snapshot columns + `enquiry_id`, `reference`, `token_hash`, `travellers`, `dates`, `extras`, `notes`, `sent_at?`, `autoura_quote_id?` | Same build and approval rules. Token stored only as a hash. |
| `enquiries` | as tech spec §5 + `currency_shown`, `country`, `autoura_lead_ref?`, `autoura_sent_at?`, `autoura_error?` | Stored first, then sent to Autoura (§9). |
| `survey_responses` | `enquiry_id`, `influence`, `unclear`, `booked` | As tech spec. |
| `autoura_checks` | `id`, `ledger_id`, `checked_at`, `result` (`same` / `changed` / `failed`), `detail` (jsonb) | One row per hourly comparison (§7). |
| `alerts` | `id`, `kind`, `subject_id`, `message`, `created_at`, `resolved_at?` | Shown in `/admin`, emailed to operations. |
| `audit_log` | `table`, `row_id`, `action`, `before`, `after`, `by`, `at` | Append-only: no UPDATE or DELETE for any role. |

**`lines` vs `lines_public`:** `lines` keeps everything Autoura sent (supplier ids and names, rate ids) for audit. `lines_public` is made at build and holds only what may be shown: every rate, but no supplier id, and a supplier's name only where `show_by_name` is on. The public site, PDFs, JSON-LD and `llms.txt` read **only** `lines_public` and the totals.

### 5.1 Row-level security

| Table | anon | Staff (active, second factor passed) | The server's key |
|---|---|---|---|
| `ledgers` | none | select; approve and withdraw only through the functions, approvers only | select; insert drafts; withdraw a failing or expired price; set `stale`. **Cannot approve.** |
| `products`, `product_windows`, `product_line_status`, `supplier_display` | none | select, insert, update | select |
| `autoura_checks`, `alerts` | none | select; resolve alerts | select, insert; resolve alerts |
| `audit_log` | none | select | select (rows are written by triggers) |
| `staff` | none | select (own record without the second factor) | select |
| `quotes`, `enquiries` | *Gate 3* | | |

- **Drafts are saved by the server, not by a person's own sign-in.** Otherwise staff could type a rate in through the API. `built_by` records who asked for the build.
- **Only `editor_approver` approves** (Mr. Hussein and Adham, G11). An `admin` reads and edits settings but cannot approve.
- **Staff are added in the Supabase dashboard**, not through the site, so nobody can give themselves the role.

The public site never uses the anon key for prices. It reads approved snapshots on the server, through one view, `published_ledgers`, which exposes `lines_public` and the totals of approved, non-withdrawn, non-expired ledgers only. The view also gives the server the supplier ids and names to keep hidden (`hidden_terms`), so it can check the page (R7); they are never sent to a browser.

### 5.2 Approval enforced in the database

The rules are triggers on `ledgers`, so they hold for every caller, including the server's key and a hand-written UPDATE in the dashboard:

- **Insert:** always a draft, by active staff, with R1 to R4 checked again. It replaces the earlier draft of the same price.
- **Figures:** never change after the insert.
- **Draft → approved:** the caller is an approver, has passed a second factor, and is not the builder; no open problems (`blockers`) were saved with the draft; no supplier on it has been given another display since the build; it is not an itinerary; it was built in the last 48 hours (G21). The database sets the approver, the time and `valid_until` itself.
- **Approved → superseded** when its replacement is approved, in the same transaction; **approved → withdrawn** with a reason. Nothing comes back.
- At most one approved ledger and one draft per product, window, group size and currency.

`approve_ledger(id)` and `withdraw_ledger(id, reason)` are for approvers. `withdraw_failed_ledger`, `expire_ledgers` and `set_ledger_stale` are for the server. `supabase/__tests__` covers each refusal. The same rules will apply to `quotes`.

The owner of the Supabase project can still switch a trigger off in the dashboard. No database rule can prevent that, so dashboard access should stay with as few people as possible.

---

## 6. Building a ledger

### 6.1 What is built

A product is priced for every **traveller count** (1 to 6) × every **travel window** × every **currency basis**. The bases are € (`eu`), £ (`other`) and US$ (`other`), so with one window that is 6 × 3 = 18 ledgers per product, 54 for the three tours.

### 6.2 Steps (`buildLedgers(productId)`, server only, triggered by staff)

For each pax × window × basis:

1. Call A1. On any error, record it, skip this ledger, and carry on with the others.
2. Validate the response (§4.4). Fail on anything unexpected.
3. For each line, recompute `amount = quantity × unit_rate` in cents and compare with Autoura's (R2).
4. `subtotal = Σ amount` (cents).
5. `fee = round_half_up(subtotal × 13 / 100)` (cents), computed **once**, on the subtotal: `fee = (subtotal_cents × 13 + 50) div 100`.
6. `total = subtotal + fee`.
7. Attach: the basis label per line (§6.4), the line status from `product_line_status`, how each supplier is shown, the FX record, Autoura's contract version and the raw response.
8. Run R1 to R11. Save as `draft` with its content hash and a diff against the current approved version.

### 6.3 Rounding and currency

- **Conversion:** Autoura's FX rate, applied by Autoura to the **unit rate**, rounded half-up to the cent. The ledger records the original figure, currency, FX rate, source and date for every converted line.
- **Line amounts:** quantity × unit rate, exact in cents (no further rounding).
- **Fee:** once, on the subtotal, half-up to the cent.
- **No float arithmetic** anywhere in Open Book's money code. Strings from Autoura are parsed straight into integer cents.
- **Display:** one shared formatter. `€1,284.00` and `US$1,284.00`, two decimals, thousands comma, tabular numerals.

### 6.4 Basis and reference per line (G12, C16)

| Autoura table | Basis shown | Reference shown under the line |
|---|---|---|
| `entrance_fees` | Government price | Official source link (A2) · Autoura ref `ENT-…` · updated 20 Nov 2026 |
| `guide_rates`, `transportation_rates`, `tipping_rates`, `airport_staff_rates`, `hotel_staff_rates`, `fixed_daily_costs` (water) | Capital Travel Service operator rate | Autoura ref · updated date |
| `meal_rates`, `activity_rates`, other supplier tables | Supplier rate | Autoura ref · updated date; supplier name only if `show_by_name` |

The Autoura ref is the rate's own service code where it has one, else the first 8 characters of its id.

---

## 7. Ledger state machine

```
             build (editor)
   ─────────────────────────────►  draft
                                     │  approve (the other person, 2FA, all checks pass)
                                     ▼
   superseded ◄── newer version ── approved ──── expiry, failed render check, ──►  withdrawn
                  approved            │          or an approver's decision
                                      │
                                      └─ stale = true (flag, not a state): Autoura now reports
                                         different figures; price stays up until valid_until
```

| State | Shown on the site? |
|---|---|
| `draft` | No. `/admin` only, with the diff. |
| `approved` | Yes, while `valid_until` is in the future and every render check passes. |
| `approved` + `stale` | Yes, unchanged. The admin shows it in "Stale and expiring" with the differences. |
| `superseded` | No. Kept for audit and to reproduce old quotes. |
| `withdrawn` | No. The page shows the price-withdrawn notice. |

**`valid_until`** = the earliest of: approval date + 14 days (G19), the end of the travel window, and the earliest `valid_to` of any line.

**Jobs:**

- **Hourly Autoura check.** For every approved ledger, call A1 with the same parameters and compare the lines (by `line_key`: quantity, the rate in its original currency, `rate_updated_at`). Exchange-rate moves are ignored (G20). Any other difference sets `stale` and raises an alert; a failure is recorded in `autoura_checks` and changes nothing.
- **Hourly expiry.** Ledgers past `valid_until` → `withdrawn` (reason "expired"); the product's pages are revalidated.
- **Daily email** to operations: stale ledgers, ledgers expiring within 3 days, failed checks, and any Autoura failure in the last 24 hours.

---

## 8. When things go wrong

| Situation | What happens | What the traveller sees |
|---|---|---|
| A rate changes in Autoura | The hourly check marks the affected ledgers stale and alerts. Staff rebuild; the other person approves; the page revalidates. | The approved price, until the new one is approved or the old one expires. |
| Autoura is unreachable | Builds and checks fail and are logged; an alert after 3 failed checks in a row. No ledger changes state. | The approved price, until it expires. |
| Autoura returns something unexpected (schema mismatch, margin flag true, unknown contract version) | Treated as unreachable for that call, with a specific alert. Nothing is built from it. | As above. |
| A ledger expires | Withdrawn automatically; alert. | "This price is being updated. Request a dated, itemised quote." The page, its enquiry button and its indexing stay. The `Offer` leaves the JSON-LD. |
| A ledger fails a render check (R1 to R8, R10) | Withdrawn on the spot; alert. | As above. |
| No approved ledger for a traveller count | The TravellerSelector cell stays selectable. | The notice for that count only. |

---

## 9. Quotes, enquiries and write-back

- **Enquiries:** the server action validates, stores the enquiry in Open Book, then posts it to Autoura's website-lead webhook (HMAC, brand `openbookegypt`, the enquiry id as the external reference so a retry never files it twice). If Autoura is down, the enquiry is kept and retried every 15 minutes for 24 hours, then alerted. The traveller's confirmation never waits on Autoura.
- **Custom quotes (G5):** built in `/admin` from A1 with the traveller's real group size, dates and basis, plus any extras Autoura prices. Same rules, same approval. An approved quote gets a reference, version, expiry, PDF and `/quote/[token]`. After approval it is sent to Autoura (A4, once approved), which keeps Autoura's quote id on the Open Book record.
- **Bookings:** made in Autoura from that quote. Open Book never creates or changes a booking.
- **Rates:** never written back.

---

## 10. Integrity rules R1 to R11, as built

| # | Check | Checked at |
|---|---|---|
| R1 | `Σ lines.amount = subtotal`, to the cent | build, approve, render |
| R2 | `quantity × unit_rate = amount` for every line | build, approve, render |
| R3 | `fee_rate = FEE_RATE` and `fee_amount = round_half_up(subtotal × FEE_RATE)` | build, approve, render |
| R4 | `subtotal + fee_amount = total` | build, approve, render |
| R5 | `valid_until > now` | approve, render, hourly |
| R6 | Every converted line names its FX source and date, and the FX date was within the maximum age at build | build, approve, render |
| R7 | `lines_public` carries no supplier id, and no supplier name that staff have not chosen to show (G18) | build, approve, render |
| R8 | Every government line has an official source URL | build, approve, render |
| R9 | Itinerary products cannot be approved or shown unless `PHASE_B_ITINERARIES` is on | approve, render |
| R10 | `approved_by` is set and differs from `built_by` | approve, render |
| R11 | Every line's Autoura validity covers the whole window (lines with no validity: see C18) | build, approve |
| R12 *(added)* | Autoura reported `margin_applied = false` and `season_premium_applied = false` | build |

**As built (M3, `lib/pricing/`):**

- A failure of R1–R4, R6, R9, R11 or R12 at build refuses the ledger: no draft is saved. R7 and R8 failures are kept with the draft and block its approval, because staff can put them right.
- `lines_public` is made at build, so the approver sees exactly what will be published. Approval makes it again from the current supplier settings and refuses if it differs.
- Each quantity is also checked against the group size (per person = travellers, per group = 1, the vehicle seats the group). Lines priced for the wrong group size would otherwise add up perfectly.
- A guide or vehicle line that names a supplier is labelled a supplier rate, not a Capital rate.
- Missing validity dates are accepted only for the tables where Autoura keeps none: `transportation_rates`, `tipping_rates`, `airport_staff_rates`, `hotel_staff_rates` and `fixed_daily_costs` (C18, proposed).
- A line nobody has marked confirmed is provisional.
- `valid_until` is a date, inclusive, ending at midnight UTC.

The rules are pure functions in one module, shared by the pricing service, the approval function's pre-check, the renderer and the PDF.

---

## 11. Supplier names and ids

Supplier rates are public (G18). What stays private is who the supplier is, unless staff choose to show the name.

- Supplier names and ids live only in `ledgers.lines`, `quotes.lines` and `autoura_response`, which RLS limits to staff.
- Everything public (HTML, JSON-LD, PDFs, `llms.txt`, server action responses) is built from `lines_public`.
- A test renders every page type and PDF with a fixture containing a supplier not shown by name and fails if its name or id appears anywhere in the output.

---

## 12. Worked example (test fixtures)

**These figures are made up.** They exist only to fix the arithmetic for the unit tests. They are replaced by Capital's real Autoura figures once the three tours are entered (G13).

**Product:** Giza and Sphinx, private day tour. **Window:** 1 Dec 2026 to 28 Feb 2027.

**FX fixture** (Autoura's hub is EUR): 1 EUR = 1.0800 USD; 1 EUR = 54.0000 EGP. So 1 USD = 50 EGP.

**Autoura rates (fixture):**

| Line | Autoura table | Rule | Original rate |
|---|---|---|---|
| 01 Giza plateau entry | `entrance_fees` | per person | EGP 700.00 |
| 02 Egyptologist guide, full day | `guide_rates` | per group | USD 60.00 |
| 03 Private vehicle and driver | `transportation_rates` | per vehicle: sedan for 1–2, minivan for 3–7 | USD 45.00 / USD 65.00 |
| 04 Lunch | `meal_rates` | per person | EGP 600.00 |
| 05 Water, parking and tolls | water is `fixed_daily_costs`, per person; parking and tolls to confirm (OI-39) | per group | EGP 250.00 |

### 12.1 US$ ledgers (basis `other`)

Unit rates: 01 US$14.00 · 02 US$60.00 · 03 US$45.00 / US$65.00 · 04 US$12.00 · 05 US$5.00

| Travellers | 01 | 02 | 03 | 04 | 05 | Operator subtotal | Fee (13%) | You pay |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 × 14.00 = 14.00 | 60.00 | sedan 45.00 | 1 × 12.00 = 12.00 | 5.00 | **US$136.00** | US$17.68 | **US$153.68** |
| 2 | 2 × 14.00 = 28.00 | 60.00 | sedan 45.00 | 2 × 12.00 = 24.00 | 5.00 | **US$162.00** | US$21.06 | **US$183.06** |
| 6 | 6 × 14.00 = 84.00 | 60.00 | minivan 65.00 | 6 × 12.00 = 72.00 | 5.00 | **US$286.00** | US$37.18 | **US$323.18** |

### 12.2 € ledgers (basis `eu`, assuming the same figures converted; see OI-01)

Unit rates, each converted and rounded half-up: 01 €12.96 (700 ÷ 54 = 12.9629…) · 02 €55.56 (60 ÷ 1.08 = 55.5555…) · 03 €41.67 (45 ÷ 1.08 = 41.6666…) / €60.19 (65 ÷ 1.08 = 60.1851…) · 04 €11.11 (600 ÷ 54 = 11.1111…) · 05 €4.63 (250 ÷ 54 = 4.6296…)

| Travellers | 01 | 02 | 03 | 04 | 05 | Operator subtotal | Fee (13%) | You pay |
|---|---|---|---|---|---|---|---|---|
| 1 | 12.96 | 55.56 | 41.67 | 11.11 | 4.63 | **€125.93** | €16.37 (16.3709) | **€142.30** |
| 2 | 25.92 | 55.56 | 41.67 | 22.22 | 4.63 | **€150.00** | €19.50 | **€169.50** |
| 6 | 77.76 | 55.56 | 60.19 | 66.66 | 4.63 | **€264.80** | €34.42 (34.424) | **€299.22** |

### 12.3 Extra fixtures for the edge cases

- **Half-up on the fee:** subtotal €12.50 → fee 1.625 → **€1.63**.
- **Rounding before multiplying:** line 04 at 6 travellers is 6 × €11.11 = €66.66, not 6 × 11.1111 = €66.67. Autoura's amount must match the first; a response with €66.67 fails R2.
- **Failures:** one fixture per rule R1 to R12, each changing exactly one value of the 2-traveller US$ ledger (for example, a fee of US$21.07 fails R3; a lunch line naming a supplier who is not shown by name fails R7; the same staff id as builder and approver fails R10).

The arithmetic above was checked with exact decimal arithmetic, not by hand.

---

## 13. Decisions still open for this document

From [`open-items.md`](open-items.md): OI-01 (passport basis and currency), OI-02 (what the operator rate includes), OI-03 (Capital's `rates_currency`), OI-06 (FX maximum age), OI-11 (tips), plus the owner's yes on A1 to A4 and on C17, C18 and C20.
