import { PRICE_UPDATING_NOTICE } from '@/lib/pricing/config'
import { formatDate } from '@/lib/pricing/dates'
import { ledgerForDisplay } from '@/lib/pricing/lifecycle'
import { formatMoney, type LedgerCurrency } from '@/lib/pricing/money'
import type { RenderContext } from '@/lib/pricing/rules'
import type { DisplayLedger, PublicLine } from '@/lib/pricing/types'
import { DateStamp } from './date-stamp'
import { Notice } from './notice'
import { StatusTag } from './status-tag'

interface LedgerProps {
  /** One approved ledger as stored, or null when there is none. */
  snapshot: unknown
  context: RenderContext
}

/**
 * The itemised price. Checks the snapshot against R1 to R12, then shows its
 * figures as they are; it never calculates one. If any check fails, the notice
 * takes its place. Server-rendered and always visible.
 *
 * Below 560px the Basis column folds under the component. The rows become
 * grids there, which makes some browsers forget the table, so the roles are
 * stated.
 */
export function Ledger({ snapshot, context }: LedgerProps) {
  const result = ledgerForDisplay(snapshot, context)
  if (!result.ok) return <PriceUpdatingNotice />
  const { ledger } = result
  const { currency } = ledger
  const travellers = count(ledger.pax, 'traveller')
  const headingId = `ledger-${ledger.version.slice(0, 12)}`

  return (
    <section
      aria-labelledby={headingId}
      className="obe-ledger max-w-ledger overflow-hidden rounded-card bg-surface-raised shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-x-24 gap-y-12 p-16 fold:p-24">
        <div>
          <h2 id={headingId} className="font-sans text-h4">
            The ledger
          </h2>
          <p className="mt-4 text-body-sm">
            {travellers}, travelling <Day date={ledger.travelFrom} /> to <Day date={ledger.travelTo} />
          </p>
          <p className="text-body-sm text-ink-muted">
            {ledger.passportBasis === 'eu' ? 'Rates for EU passports' : 'Rates for non-EU passports'}
          </p>
        </div>
        <DateStamp pricedOn={ledger.approvedAt.slice(0, 10)} validUntil={ledger.validUntil} />
      </header>

      <table role="table" className="w-full text-left max-fold:block">
        <caption className="sr-only">
          Every line of the price for {travellers}, then the booking and service fee and the total
        </caption>
        <thead role="rowgroup" className="max-fold:block">
          <tr role="row" className="bg-mist text-label text-graphite max-fold:flex max-fold:justify-between">
            <th role="columnheader" scope="col" className="px-16 py-8 font-semibold fold:pl-24">
              Component
            </th>
            <th role="columnheader" scope="col" className="px-16 py-8 font-semibold max-fold:sr-only">
              Basis
            </th>
            <th role="columnheader" scope="col" className="px-16 py-8 text-right font-semibold whitespace-nowrap fold:pr-24">
              Operator rate
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-fold:block">
          {ledger.lines.map((line) => (
            <Line key={line.number} line={line} currency={currency} />
          ))}
        </tbody>
        <tfoot role="rowgroup" className="max-fold:block">
          <Sum label="Operator subtotal" cents={ledger.subtotalCents} currency={currency} className="border-t border-line-strong" />
          <Sum
            label="Booking and service fee"
            note={`${Math.round(ledger.feeRate * 100)}% of operator subtotal`}
            cents={ledger.feeCents}
            currency={currency}
            className="bg-violet-soft"
            labelClassName="text-violet"
          />
          <Sum
            label="You pay"
            note="Payment processing included"
            cents={ledger.totalCents}
            currency={currency}
            className="border-t-3 border-double border-graphite"
            total
          />
        </tfoot>
      </table>

      <Footer ledger={ledger} />
    </section>
  )
}

/** In place of any price that cannot be shown. The wording is fixed. */
function PriceUpdatingNotice() {
  const [lead, ...rest] = PRICE_UPDATING_NOTICE.split(/(?<=\.) /)
  return (
    <div className="max-w-ledger">
      <Notice tone="provisional" lead={lead!}>
        {rest.join(' ')}
      </Notice>
    </div>
  )
}

const ROW = 'align-top max-fold:grid max-fold:grid-cols-[minmax(0,1fr)_auto]'

function Line({ line, currency }: { line: PublicLine; currency: LedgerCurrency }) {
  return (
    <tr role="row" className={`border-t border-line ${ROW}`}>
      <th role="rowheader" scope="row" className="px-16 pt-12 font-normal fold:pb-12 fold:pl-24">
        <span className="flex gap-8">
          <span className="tabular w-24 shrink-0 text-ink-muted">{String(line.number).padStart(2, '0')}</span>
          <span>
            <span className="block font-medium">{line.label}</span>
            {line.supplierName && <span className="block text-body-sm text-ink-muted">{line.supplierName}</span>}
            {line.status === 'provisional' && (
              <span className="mt-4 block">
                <StatusTag status="provisional" />
              </span>
            )}
          </span>
        </span>
      </th>
      <td
        role="cell"
        className="px-16 py-12 text-body-sm text-ink-muted max-fold:col-span-2 max-fold:row-start-2 max-fold:pt-4 max-fold:pl-48"
      >
        <span className="tabular block text-ink">{quantity(line, currency)}</span>
        <span className="block">
          <Basis line={line} />
        </span>
        <span className="block">
          Ref {line.reference}, updated <Day date={line.rateUpdatedAt.slice(0, 10)} />
        </span>
      </td>
      <td role="cell" className="tabular px-16 pt-12 text-right text-price whitespace-nowrap max-fold:pl-0 fold:pr-24">
        {formatMoney(line.amountCents, currency)}
      </td>
    </tr>
  )
}

function Basis({ line }: { line: PublicLine }) {
  switch (line.basis) {
    case 'government':
      return line.officialUrl ? <a href={line.officialUrl}>Government price, official source</a> : 'Government price'
    case 'capital':
      return 'Capital Travel Service operator rate'
    case 'supplier':
      return 'Supplier rate'
  }
}

/** "2 travellers × US$14.00 (EGP 700.00)": how the amount is made up, as stored. */
function quantity(line: PublicLine, currency: LedgerCurrency): string {
  const unit = formatMoney(line.unitRateCents, currency)
  const original = line.fx ? ` (${formatMoney(line.original.unitRateCents, line.original.currency)})` : ''
  switch (line.quantityRule) {
    case 'per_person':
      return `${count(line.quantity, 'traveller')} × ${unit}${original}`
    case 'per_group':
      return `Per group${original}`
    case 'per_vehicle': {
      const type = line.vehicleType ? `, ${line.vehicleType}` : ''
      return `${count(line.quantity, 'vehicle')}${type}${line.quantity > 1 ? ` × ${unit}` : ''}${original}`
    }
    case 'per_unit':
      return `${line.quantity} × ${unit}${original}`
  }
}

interface SumProps {
  label: string
  note?: string
  cents: number
  currency: LedgerCurrency
  className: string
  labelClassName?: string
  total?: boolean
}

function Sum({ label, note, cents, currency, className, labelClassName = '', total = false }: SumProps) {
  return (
    <tr role="row" className={`${className} ${ROW}`}>
      <th role="rowheader" scope="row" colSpan={2} className="px-16 py-12 font-normal fold:pl-24">
        <span className={`block ${total ? 'text-price-total' : 'font-semibold'} ${labelClassName}`}>{label}</span>
        {note && <span className="block text-body-sm">{note}</span>}
      </th>
      <td
        role="cell"
        className={`tabular px-16 py-12 text-right whitespace-nowrap max-fold:pl-0 fold:pr-24 ${total ? 'text-price-total' : 'text-price'}`}
      >
        {formatMoney(cents, currency)}
      </td>
    </tr>
  )
}

function Footer({ ledger }: { ledger: DisplayLedger }) {
  const rates = new Map(ledger.lines.flatMap(({ fx }) => (fx ? [[Object.values(fx).join(), fx] as const] : [])))
  const provisional = ledger.lines.some((l) => l.status === 'provisional')
  return (
    <footer className="space-y-4 border-t border-line p-16 text-body-sm text-ink-muted fold:p-24">
      {[...rates].map(([key, fx]) => (
        <p key={key} className="tabular">
          Exchange rate: 1 {fx.from} = {trimZeros(fx.rate)} {fx.to}, {fx.source}, <Day date={fx.rateDate} />.
        </p>
      ))}
      <p>{provisional ? 'Lines without a Provisional tag are confirmed.' : 'Every line is confirmed.'}</p>
      <p className="tabular">Ledger version {ledger.version.slice(0, 8)}.</p>
      <p>Operator rates include the operator&rsquo;s earnings.</p>
    </footer>
  )
}

function Day({ date }: { date: string }) {
  return (
    <time dateTime={date} className="whitespace-nowrap">
      {formatDate(date)}
    </time>
  )
}

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? '' : 's'}`
}

/** "0.020000000000" → "0.02". Only the text is shortened, never the value. */
function trimZeros(rate: string): string {
  return rate.replace(/\.?0+$/, '')
}
