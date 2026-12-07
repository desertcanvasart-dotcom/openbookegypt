import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Ledger } from '@/components/ledger'
import { Notice } from '@/components/notice'
import { ForSize, PricesBySize, TravellerSelector } from '@/components/traveller-selector'
import { APPROVER, CONFIRMED, draftFor, NOW, SUPPLIERS } from '@/lib/pricing/__tests__/fixtures'
import { approveLedger } from '@/lib/pricing/lifecycle'
import { hiddenTerms } from '@/lib/pricing/public-lines'
import type { LineStatus } from '@/lib/pricing/types'

// The ledger on the made-up figures of docs/01 §12, for review before real
// rates exist. Not found on the production site.

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Ledger preview (made-up figures)', robots: { index: false, follow: false } }

const SIZES = [1, 2, 3, 4, 5, 6]
/** Left without an approved ledger, to show what a visitor sees then. */
const MISSING = 5

function example(pax: number, currency: 'EUR' | 'USD', lineStatus: Record<string, LineStatus>) {
  const draft = draftFor(pax, currency, { lineStatus })
  const approved = approveLedger({ draft, approvedBy: APPROVER, suppliers: SUPPLIERS, itinerariesEnabled: false, now: NOW })
  return {
    snapshot: approved.ok && pax !== MISSING ? approved.published : null,
    context: { now: NOW, itinerariesEnabled: false, hiddenTerms: hiddenTerms(draft.lines, SUPPLIERS) },
  }
}

const EXAMPLES = [
  { currency: 'USD', title: 'US dollars, every line confirmed', lineStatus: CONFIRMED },
  { currency: 'EUR', title: 'Euros, lunch provisional', lineStatus: { ...CONFIRMED, lunch: 'provisional' } },
] as const

export default function LedgerPreviewPage() {
  if (process.env.SITE_ENV === 'production') notFound()
  return (
    <main className="mx-auto max-w-page px-16 py-48">
      <h1 className="text-h1-mobile sm:text-h1">Ledger preview</h1>
      <div className="mt-24 max-w-ledger">
        <Notice tone="neutral" lead="Made-up figures.">
          These are not real rates, suppliers or links. Size {MISSING} has no approved ledger on purpose.
        </Notice>
      </div>
      {EXAMPLES.map(({ currency, title, lineStatus }) => (
        <div key={currency} className="mt-64">
          <h2 className="mb-24 text-h3">{title}</h2>
          <PricesBySize>
            <TravellerSelector name={`travellers-${currency}`} sizes={SIZES} selected={2} />
            <div className="mt-24 space-y-24">
              {SIZES.map((pax) => (
                <ForSize key={pax} pax={pax}>
                  <Ledger {...example(pax, currency, lineStatus)} />
                </ForSize>
              ))}
            </div>
          </PricesBySize>
        </div>
      ))}
    </main>
  )
}
