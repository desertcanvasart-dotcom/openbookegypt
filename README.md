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

Every host except production sends `noindex` (set `SITE_ENV=production` only on the live service).
