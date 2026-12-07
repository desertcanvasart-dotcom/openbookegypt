# Open Book Egypt

Private day tours in Egypt with every line of the price shown: each component at the operator's rate from Autoura, one disclosed 13% booking and service fee, and the total.

## Where things are

| What | Where |
|---|---|
| The owner's source documents | `open-book-egypt-*.md` at the root |
| Design tokens and rules (read automatically by design tools) | `DESIGN.md` |
| Source review, conflicts and decisions | `docs/00-source-review.md` |
| Pricing and the Autoura integration | `docs/01-pricing-and-autoura.md` |
| Routes, content model, components, milestones | `docs/02-build-plan.md` |
| Everything still missing | `docs/open-items.md` |

## Commands

Node 22 (see `.nvmrc`).

| Command | Does |
|---|---|
| `npm run dev` | Local server at http://localhost:3000 |
| `npm run check` | Typecheck, lint, copy lint and unit tests (what CI runs, before the build) |
| `npm run lint:copy` | Fails on banned wording in site copy; warns on "cost" |
| `npm run build` | Production build |

The ledger on made-up figures: http://localhost:3000/preview/ledger (not served when `SITE_ENV=production`).

## Database

`supabase/migrations/` holds the schema and the rules that protect a price. `npm test` runs them on an embedded Postgres (PGlite), so no Docker or Supabase account is needed. Connection settings: copy `.env.example` to `.env.local`.

## Review tools

| Tool | Version | How it is used |
|---|---|---|
| Playwright CLI (`@playwright/cli`) | 0.1.25 (dev dependency) | Screenshots at 1440px and 390px before anything is shown: `NO_UPDATE_NOTIFIER=1 npx playwright-cli open http://localhost:3000`, then `resize 1440 900` and `screenshot --filename=.playwright-cli/shots/home-1440.png`. One-time browser: `npx playwright-cli install-browser chromium`. Its optional agent skill is **not** installed. |
| Impeccable | skill-v4.11.1 (`.claude/skills/impeccable/`, not committed) | Reviewer only: `audit`, `critique` and `polish` as reports. No hooks, no agents, and never `init`, `document`, `extract`, `generate`, `shape` or `live`. The design system wins over its suggestions. To reinstall, copy `.claude/skills/impeccable/` from the `skill-v4.11.1` tag of `pbakaus/impeccable`; its engine (0.1.31) downloads on first run and is checked against `scripts/engine-checksums.txt`. |

Every host except production sends `noindex` (set `SITE_ENV=production` only on the live service).
