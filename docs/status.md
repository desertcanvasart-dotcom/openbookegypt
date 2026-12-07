# Where we stopped

*Last updated 7 Dec 2026. Read this first when work resumes.*

## Where we are

**Gate 2 (Foundations), in progress.** Gates 0 and 1 are approved.

| Gate | Status |
|---|---|
| 0 · Autoura questions | Done. Owner confirmed the integration summary. |
| 1 · Audit and plan | Done and approved. `docs/00`, `01`, `02`, `open-items.md`. |
| 2 · Foundations | **In progress** (below). |
| 3 · Pages and content | Not started. |
| 4 · Verification | Not started. |

## Gate 2: done

- GitHub repository `desertcanvasart-dotcom/openbookegypt` (public, owner's choice), `main` pushed. CI (typecheck, lint, copy lint, tests, build) passes.
- Next.js 15.5 + TypeScript strict + Tailwind 4 with only the `DESIGN.md` tokens; fonts self-hosted; `noindex` on every non-production host.
- Copy lint with 21 tests.
- Review tools installed as approved: Playwright CLI 0.1.25 (+ Chromium) and Impeccable skill-v4.11.1 (skill folder only, no hooks, not committed). Screenshot test at 1440px and 390px worked.
- `CLAUDE.md` with the project rules.
- **M3 Pricing service** (`lib/pricing/`), the parts that need no database: cents arithmetic and the shared money formatter, the A1 response schema and client, ledger build, public lines (`lines_public`), rules R1–R12, approval checks, the display gate and the comparison with Autoura. Tests reproduce `01` §12 to the cent and break every rule. The figures are the made-up ones; no real Autoura answer has been read yet.
- **M4 Autoura endpoint A1 and official link A2**: built and proposed in [autoura-saas pull request 982](https://github.com/desertcanvasart-dotcom/autoura-saas/pull/982), **not merged**. Open Book's client and contract match it: nine answers produced by the endpoint's own code from made-up rates (1, 2 and 6 travellers in €, £ and US$) were read and built without a refusal. Not yet tried with a real token or Capital's rates.
- **M5 Ledger component** (`components/`): `Ledger`, `DateStamp`, `StatusTag`, `Notice`, `TravellerSelector`, with tests, on the made-up figures at `/preview/ledger`. Checked at 1440px and 390px, by keyboard and without JavaScript. The Impeccable detector found nothing to fix: it dislikes Inter (required by the design system) and dates that repeat because the fixture's dates coincide.
- **M2 Database**: tables, access rules, two-person approval, freeze and audit log (`supabase/migrations/`), and the code that saves, approves and reads ledgers (`lib/db/`). 44 database tests run on an embedded Postgres, in CI too. **Not applied to the real Supabase project yet** (OI-17), so `lib/db/client.ts` and `lib/db/ledgers.ts` have not run against Supabase's API.

## Waiting on the owner

1. **Supabase keys** in `.env.local`, with the names in `.env.example` (OI-17). The file was not there on 7 Dec 2026.
2. **Autoura pull request 982**: merge it, apply migration 513, and make Open Book's token (OI-48).
3. **The three day tours entered in Capital's Autoura account** (Giza and Sphinx, Saqqara and Dahshur, Luxor West Bank), so the worked example can use real figures (OI-07). Entrance fees, guides, meals and activities need validity dates covering the travel window; entrance fees need their official link; water needs Capital's own figure.
4. The other open decisions in `docs/open-items.md`. The ones needed during Gate 2: OI-03 (Capital's `rates_currency` in Autoura), OI-06 (FX maximum age, proposed 2 days), OI-11 (tips), OI-12 (heading style and headline placement), OI-20 (Lucide icons), OI-36 (proposals awaiting a yes).

## Next steps, in order

1. **Live check of A1** (OI-04) once OI-48 and the tours are done, then replace the made-up figures.
2. **Apply the migration** once `.env.local` exists and try the flow with two test accounts. Then the rest of M3: the hourly check and expiry jobs, alerts and the daily email.
3. **Gate 2 review**: the ledger at both widths (OI-49), test results, and the flow from an Autoura rate to an approved ledger, which needs M2 and the live check.

## Notes for whoever resumes

- The Autoura code was read from a temporary clone; clone `desertcanvasart-dotcom/autoura-saas` again before changing it. Its CI uses Node 22; on Node 20 one of its tests (`job-runs-outcome`) fails, on `main` too.
- Branches build on each other: `m4-autoura-endpoint` starts from `m3-pricing-service` (pull request 1), `m5-ledger` from `m4-autoura-endpoint` (pull request 3), and `m2-database` from `m5-ledger` (pull request 4).
- Ask before pushing each commit; the owner has approved every push so far, one at a time.
