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

## Waiting on the owner

1. **Supabase keys.** The owner is creating a new Supabase project for Open Book and will put its keys in `.env.local` in the project folder (never in chat). This unblocks milestone M2 (database).
2. **The three day tours entered in Capital's Autoura account** (Giza and Sphinx, Saqqara and Dahshur, Luxor West Bank), so the worked example can use real figures (OI-07).
3. The other open decisions in `docs/open-items.md`. The ones needed during Gate 2: OI-03 (Capital's `rates_currency` in Autoura), OI-06 (FX maximum age, proposed 2 days), OI-11 (tips), OI-12 (heading style and headline placement), OI-20 (Lucide icons), OI-36 (proposals awaiting a yes).

## Next steps, in order

1. **M4 Autoura endpoint A1 (+ A2 official link field)**: re-read Autoura first (OI-47), then a generic, read-only endpoint in `autoura-saas`, delivered as a pull request there, never merged by us (rule G16).
2. **M2 Database** once `.env.local` has the Supabase keys: schema, RLS, the two-person approval functions and triggers, audit log, migrations. Then the parts of M3 that need it: saving ledgers, the hourly check and expiry jobs, alerts and the daily email.
3. **M5 Ledger component** (can start now on the fixtures), then the Gate 2 review: test results, the flow from an Autoura rate to an approved ledger, and the ledger at 1440px and 390px (with an Impeccable audit as a report).

## Notes for whoever resumes

- The Autoura code was read from a temporary clone; clone `desertcanvasart-dotcom/autoura-saas` again before M4.
- Ask before pushing each commit; the owner has approved every push so far, one at a time.
