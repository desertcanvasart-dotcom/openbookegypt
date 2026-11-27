// Scaffold home page (Gate 2). The real home page — Spread, live ledger and
// entry points — is built at Gate 3 (docs/02-build-plan.md §1.1). Every
// non-production host sends noindex (next.config.ts).
export default function HomePage() {
  return (
    <main className="mx-auto max-w-page px-16 py-64">
      <p className="font-heading text-h3 text-graphite">Open Book Egypt</p>
      <h1 className="mt-24 max-w-prose text-h1-mobile sm:text-h1">
        See exactly what you&rsquo;re paying for in Egypt.
      </h1>
      <p className="mt-16 max-w-prose text-body-lg text-ink-muted">Your Egypt trip. Every line explained.</p>
    </main>
  )
}
