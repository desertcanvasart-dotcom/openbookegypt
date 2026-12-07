import { formatDate } from '@/lib/pricing/dates'

/** Travels with every price: when it was priced and the last day it stands. */
export function DateStamp({ pricedOn, validUntil }: { pricedOn: string; validUntil: string }) {
  return (
    <p className="obe-date-stamp tabular inline-block rounded-tag border border-violet px-8 py-4 text-overline text-violet uppercase">
      <span className="whitespace-nowrap">
        Priced <time dateTime={pricedOn}>{formatDate(pricedOn)}</time> ·
      </span>{' '}
      <span className="whitespace-nowrap">
        Valid until <time dateTime={validUntil}>{formatDate(validUntil)}</time>
      </span>
    </p>
  )
}
