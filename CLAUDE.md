# Open Book Egypt: rules for working in this repository

Private day tours in Egypt. Every trip shows each component at the operator's rate, one disclosed 13% booking and service fee, and the total. The site's credibility depends on those numbers always being true.

The owner is Faris. When something is unclear, ask; never invent a business fact. Record anything missing in `docs/open-items.md`.

## Read first

| Topic | Document |
|---|---|
| Decisions that override the source documents (G1–G21) and every conflict | `docs/00-source-review.md` |
| How prices travel from Autoura to an approved ledger | `docs/01-pricing-and-autoura.md` |
| Routes, content model, components, milestones | `docs/02-build-plan.md` |
| What is still missing | `docs/open-items.md` |
| Visual rules and tokens | `DESIGN.md` (the full `open-book-egypt-design-system.md` wins) |
| The owner's original instructions | `open-book-egypt-coder-opening-prompt.md` and the other `open-book-egypt-*.md` files |

Work in gates and stop at each one for the owner's approval (opening prompt §6).

## Prices

- **Rates come only from Autoura** (Capital Travel Service's account), read through the read-only endpoint A1. Nobody types a rate into Open Book.
- **A price is calculated once, on the server, by staff, then frozen.** Public pages, PDFs and quotes render approved snapshots only. They never calculate and never call Autoura at page-view time.
- **`FEE_RATE = 0.13` is one code constant**, applied once to the operator subtotal. Never editable in an admin screen, never applied to a figure that contains a margin.
- **Money is integer cents.** No floats in money code. Unit rates are rounded half-up to the cent before multiplying; the fee is rounded half-up once.
- **Two different people:** the person who builds a ledger or quote never approves it. Enforced in the database, not only the interface. Approvers: Mr. Hussein and Adham.
- **Integrity rules R1–R12** (`docs/01` §10) run at build, at approval and on every render.
- **Fail closed on the price, never on the page.** On any failure or expiry, show exactly "This price is being updated. Request a dated, itemised quote.", keep the page live and indexable, drop the `Offer` from structured data, and alert the team.
- **Currency by visitor country:** Eurozone → EU-passport rates in €; UK → £; everyone else → US$. Formats `€1,284.00`, `£1,284.00`, `US$1,284.00`, from one shared formatter.
- **Every price states its basis** (travellers and dates) and carries a DateStamp. No bare "from" prices, no crossed-out prices, no countdowns.
- **Supplier rates are shown, and need no supplier permission** (G18). Supplier ids, and the names of suppliers staff have not chosen to show, never reach the browser in any form: HTML, JSON-LD, API responses, PDFs, `llms.txt`. Public output is built only from `lines_public`.
- **An approved price stands for 14 days from approval** (G19). Exchange-rate moves never flag or change it (G20). A draft more than 2 days old cannot be approved (G21).

## Autoura

- Autoura's code is `desertcanvasart-dotcom/autoura-saas`. It is not this repository.
- A change to Autoura is allowed without asking only if it is **generic** (usable by any company on Autoura, not built for Capital alone) and it **does not contradict, delete or change** any function already in use. Deliver it as a pull request to Autoura. **Never merge it yourself.**
- Never invent an Autoura table, field, endpoint or behaviour. Read the code, or ask.
- Open Book never writes rates or bookings to Autoura. It sends enquiries (existing website-lead webhook) and approved quotes (A4, once approved). Anything else written back needs the owner's yes.

## Words

- Never "cost", "net cost", "our cost", "real cost" or "true cost" about prices. Say **"operator rate"**. Operator rates include the operator's earnings.
- Banned everywhere: unforgettable, tailor-made, hidden gem, once-in-a-lifetime, exclusive deal, and any urgency ("only 3 left", "hurry", "limited time").
- Two registers that never mix. **The trip:** warm, specific, second person, never a currency figure. **Prices and policies:** precise, numerical, no adjectives where a number will do.
- Buttons are verb plus object ("Request a dated quote"), never "Book now", "Submit" or "Learn more". Dates are "9 Nov 2026"; times are 24-hour.
- `npm run lint:copy` enforces the banned list. A banned phrase can never be waved through with `copy-lint-ignore`.
- No invented guides, reviews, ratings, licence details, prices, photos or supplier names. No bracketed placeholders on a live page. Development fixtures are clearly marked as made up.

## Design

- Use only the tokens in `app/globals.css` (copied from `DESIGN.md`). Tailwind's defaults are cleared on purpose: `p-16` is 16px, `text-h1` is the h1 style. Do not add colours, fonts, radii, shadows or components the design system does not define without asking.
- Violet marks disclosure only (the fee row, the DateStamp, DayLine times). Never on buttons, links, headings or the graphite footer.
- The double rule appears once, above "You pay". The ledger is always visible, a real `<table>`, server-rendered, never an accordion.
- Status is never colour alone: always an icon and a word. Visible focus ring everywhere. WCAG 2.2 AA.
- Almost no motion: 120ms colour changes only. No parallax, carousels or animated numbers.
- **Impeccable** (`.claude/skills/impeccable/`) is a reviewer only: `audit`, `critique` and `polish` as reports. Never `init`, `document`, `extract`, `generate`, `shape` or `live`, and never its hooks. The design system wins over its suggestions; report any conflict.
- No other design skills, and no DESIGN.md from another brand.

## Scope

- Phase A only: three day tours (Giza and Sphinx, Saqqara and Dahshur, Luxor West Bank). Itineraries stay behind `PHASE_B_ITINERARIES=false`. No journey pages, placeholders, nav entries or "coming soon" URLs.
- Product URLs are permanent. Parameters never create indexable URLs.
- Travel2Egypt owns monument history and destination guides: at most about 150 words of trip context per stop here, then link out.

## Working

- Before showing a page, open it in a real browser and look at it at 1440px and 390px (Playwright CLI, see `README.md`). Verify the rendered page, not only the data.
- `npm run check` (typecheck, lint, copy lint, tests) must pass before a commit; CI also builds.
- Pin every dependency to an exact version. Show the owner any third-party tool's files before installing it, and never let one install hooks.
- Small commits with clear messages. Commit or push only when the owner asks or the gate work calls for it.
- Secrets live in `.env.local` (never committed, never pasted in chat). Every non-production host sends `noindex`.
