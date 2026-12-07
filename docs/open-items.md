# Open items

*Running list. Started 27 Nov 2026 at Gate 1. Every placeholder, missing input or decision needed, with where it comes from. Nothing marked open here is published as fact.*

**Status:** `open` · `answered` (decision recorded, see the note) · `blocked` (waiting on someone else).

## Decisions needed from the owner

| # | Item | Source | Needed by | Status |
|---|---|---|---|---|
| OI-06 | **FX maximum age** at build. Proposed: 2 days (as Autoura Publish). An exchange rate Capital sets by hand is dated the day it was set, so with this rule a build is refused once it is more than 2 days old. | Tech spec §17.2, R6 | Gate 2 | open |
| OI-10 | **Who receives the 13% fee** (split between Travel Digital Era and Capital). Not stated on the site until agreed. | Pilot brief §2, §8 | Gate 3 (copy) | open |
| OI-11 | **Tips:** a ledger line, or "not included" with a typical amount. | Tech spec §17.5 | Gate 2 | open |
| OI-12 | **Design-system confirmations:** C4 (headings in sentence case with negative tracking, not uppercase) and C9 (headline and tagline placement). | `00` §4 | Gate 2 | open |
| OI-19 | **Training-crawler policy** (GPTBot, ClaudeBot, Google-Extended, CCBot): allow or block. Search crawlers are allowed either way. | AI-readability §7 | Gate 3 | open |
| OI-20 | **Icon set:** Lucide at 1.75 stroke, as the design system recommends. Until confirmed, the six icons needed so far are plain shapes drawn in `components/icon.tsx`; nothing was installed. | Design system "Iconography" | Gate 2 | open |
| OI-41 | **Visitor country on Railway.** Railway adds no country header. Options: Cloudflare in front of the Railway service (gives `CF-IPCountry`, also a CDN), or an IP-to-country database in middleware. Recommendation: Cloudflare. | `02` §2 | Gate 3 | open |
| OI-42 | **Pounds at the payment gateway.** The gateway takes € and US$; does it take £? If not, UK quotes are shown in £ but paid in another currency, which the quote must say. | G14 | Gate 3 | open |
| OI-43 | **Repository visibility.** `desertcanvasart-dotcom/openbookegypt` exists, empty and **public**. Proposed: make it private before the first push (the docs hold commercial terms and Autoura details). | G17 | now | open |
| OI-49 | **Ledger details to confirm** (built as proposed, on made-up figures): "Priced" shows the approval date, the day the 14 days start; the passport basis is stated as "Rates for EU passports" or "Rates for non-EU passports"; the ledger is identified by the first 8 characters of its version, since no reference format is decided; "Payment processing included" comes from the design system and has to be true at the payment gateway (OI-26). | Design system "Ledger" | Gate 2 review | open |
| OI-50 | **How old may a draft be when it is approved?** The 14 days count from approval (G19), so a draft built three weeks ago could still be approved with its old rates and exchange rate. Proposed: refuse a draft more than 2 days old; building again takes one click. Not enforced yet. | `01` §5.2, §7 | Gate 2 | open |
| OI-36 | **Proposals awaiting a yes:** C17 (official link, needs A2), C18 (lines without validity: vehicles, tips, airport and hotel staff, water), C20 (reviews from travelled enquiries), C21 (noindex instead of robots for quotes), C22 (currency variants and canonical), the new `CurrencySwitch` and `Breadcrumbs` components, `/enquire/` noindex. | `00` §4, `02` §1, §4 | Gate 2 | open |

## Autoura

| # | Item | Source | Needed by | Status |
|---|---|---|---|---|
| OI-03 | **Capital's `rates_currency`** in Autoura (NULL means EUR, even though the account bills in USD). Check in Capital's settings or let me read it. | `01` §2 | Gate 2 | open |
| OI-04 | **Live read-only check** against Capital's account once A1 is live (OI-48; there is no staging environment). | `01` §2 | Gate 2 | open |
| OI-07 | **The three day tours entered** in Capital's Autoura account with their rates (Giza and Sphinx, Saqqara and Dahshur, Luxor West Bank). Owner will say when done. | G13 | Gate 2 (real fixtures) | blocked (owner) |
| OI-08 | **Website-lead setup:** a brand mapping `openbookegypt` → Capital's account, and the shared HMAC secret for Open Book. | `01` §3, §9 | Gate 3 | open |
| OI-09 | **Autoura changes:** A1 (read-only lines endpoint), A2 (`official_url` on entrance fees), A3 (validity on transport and tips, optional), A4 (quote intake, Gate 3). Approved in advance if generic and they change no existing function (G16); each goes to Autoura as a pull request, not merged by me. | `01` §3 | Gate 2 (A1, A2) | answered |
| OI-39 | **Parking and tolls in Autoura.** Water is answered: Rates → Fixed costs, per person per sightseeing day, and Capital has to enter its own figure there (Autoura's shared default is not accepted). Parking and tolls have no line of their own that I could find: are they inside Capital's vehicle rates, or should they be a separate line? | `01` §2, §12 | Gate 2 | open |
| OI-48 | **A1 and A2 go live:** merge [autoura-saas pull request 982](https://github.com/desertcanvasart-dotcom/autoura-saas/pull/982), apply migration 513 in Supabase, switch agents on for Capital if they are not, and make a token with `rates:read` and `rates:cost:read` only. The token goes into `.env.local`, never in chat, and expires after 90 days: who replaces it? | `01` §3, §4.1 | Gate 2 | blocked (owner) |

## Accounts and access

| # | Item | Source | Needed by | Status |
|---|---|---|---|---|
| OI-17 | **Supabase project for Open Book:** `.env.local` was not in the project folder on 7 Dec 2026, so nothing is applied yet. Needed there: the names in `.env.example`, including `SUPABASE_DB_URL` (the API keys alone cannot create tables). Then: two-step sign-in switched on, public sign-ups switched off, and accounts for Mr. Hussein and Adham (names and emails entered by the owner in the dashboard). | G17 | Gate 2 (M2) | blocked (owner) |
| OI-18 | **Sanity project**, **email provider** (Postmark or Resend; Autoura uses Resend), **analytics** (Plausible or GA4 with consent), **Sentry**, **Cloudflare Turnstile** keys. | Opening prompt §4 | Gate 3 | open |
| OI-31 | **Production domain** `openbookegypt.com`: confirmed, and who manages its DNS. | AI-readability §4 | Gate 3 | open |
| OI-32 | **Operations mailbox** for enquiry notifications. | Tech spec §17.6 | Gate 3 | open |

## Content and facts (Capital and Travel Digital Era)

| # | Item | Source | Needed by | Status |
|---|---|---|---|---|
| OI-13 | **Licence wording** ("ETAA 2179"): verified designation and record before it is shown as verified. Capital's registered address. | AI-readability §1; design system open items | Gate 3 | open |
| OI-14 | **Travel Digital Era's role**: contracting entity, merchant of record, who receives payment. | AI-readability §1, §9 | Gate 3 | open |
| OI-21 | **Photographs**: one hero per tour (3:2, daylight, real place), guide portraits, share image. Placeholders until then. | Design system "Imagery" | Gate 3 | open |
| OI-22 | **Guide profiles**: real, Capital-approved guides to publish. | Silo §9.5 | Gate 3 | open |
| OI-23 | **Service-standard figures** signed off by Capital: vehicle age, quote response hours, replacement-vehicle minutes, complaint acknowledgement hours, resolution days. | Pilot brief §7 | Gate 3 | open |
| OI-27 | **Product slugs** (permanent): `giza-pyramids-sphinx-private`, `saqqara-dahshur-private`, `luxor-west-bank-private`. | Silo §9.3 | Gate 3 | open |
| OI-28 | **Search targets** validated against Travel2Egypt's Search Console data. | Silo §9.1 | Gate 3 | open |
| OI-29 | **Travel2Egypt pages** that link to Open Book products with `?src=t2e`. | Silo §9.2 | after launch | open |
| OI-30 | **Policy texts**: privacy, terms, cancellation schedule, booking and protection page. | Tech spec §15; pilot brief §4, §7 | Gate 3 | open |
| OI-35 | **Trip stories**: route, the order of the day, why this sequence, per tour; DayLine stops and approximate times. | Pilot brief §6; tech spec §15 | Gate 3 | open |
| OI-37 | **Payment terms** for day tours: pay on the day or a small deposit (amount). | Pilot brief §4 | Gate 3 | open |
| OI-40 | **Not-included items** with typical amounts, per tour. | Pilot brief §6.3 | Gate 3 | open |

## Commercial and legal (launch blockers, not build blockers)

| # | Item | Source | Status |
|---|---|---|---|
| OI-24 | A lawyer confirms day tours fall outside the package-travel rules in each target market (now including the US and the euro area). | Pilot brief §4, §11 | open |
| OI-25 | Capital term sheet signed (rate basis, fee split, channel boundaries, service obligations, pilot thresholds). | Pilot brief §11 | open |
| OI-26 | Real gateway fees for € and US$, effective margin, three-view economics. | Pilot brief §8, §11 | open |
| OI-34 | Pilot thresholds (sample size, duration, contribution, triggers). | Pilot brief §9 | open |

## Answered

| # | Item | Answer | Date |
|---|---|---|---|
| — | Source of rates | Autoura (G1) | 27 Nov 2026 |
| — | Autoura access | New read-only endpoint, A1 (G2) | 27 Nov 2026 |
| — | Commission treatment | No supplier commissions; the 13% is the only markup (G9) | 27 Nov 2026 |
| — | FX source | Autoura's daily feed, ExchangeRate-API (G6) | 27 Nov 2026 |
| OI-01 | Passport basis and currency | Eurozone: EU rates in €; UK: £; others: other-nationality rates in US$. Autoura converts into the quotation currency (G14) | 27 Nov 2026 |
| OI-02 | What the operator rate includes | Operator rates include the operator's earnings; explained in the terms and conditions (G15) | 27 Nov 2026 |
| OI-15 | Repository | GitHub, `desertcanvasart-dotcom` account (G17); visibility is OI-43 | 27 Nov 2026 |
| OI-16 | Hosting | Railway (G17) | 27 Nov 2026 |
| — | Display currency | € / £ / US$ by country; formats `€1,284.00`, `£1,284.00`, `US$1,284.00` (G7, G14) | 27 Nov 2026 |
| — | Editor and approver | Mr. Hussein and Adham; never both on one record (G11) | 27 Nov 2026 |
| — | Custom quotes | Built in Open Book, sent to Autoura; bookings in Autoura (G5) | 27 Nov 2026 |
| — | Real data as fixtures | Allowed (G13) | 27 Nov 2026 |
| OI-05, OI-45 | Price validity | 14 days, counted from approval (G19) | 7 Dec 2026 |
| OI-33, OI-44 | Supplier permissions and disclosure register | Not needed: supplier rates are shown, the owner controls them (G18) | 7 Dec 2026 |
| OI-46 | Exchange-rate moves on approved prices | Ignored; only rate changes are flagged (G20) | 7 Dec 2026 |
| OI-47 | Autoura re-read before A1 | Done at `c29ac3c`; the differences are in `01` §2. A1 sends the rate's service code, and the ledger shows it as the reference | 7 Dec 2026 |
