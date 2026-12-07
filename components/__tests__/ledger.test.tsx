import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PRICE_UPDATING_NOTICE } from '@/lib/pricing/config'
import { APPROVER, BUILDER, CONFIRMED, draftFor, EXTRAS_SUPPLIER, LUNCH_SUPPLIER, NOW, SUPPLIERS } from '@/lib/pricing/__tests__/fixtures'
import { approveLedger } from '@/lib/pricing/lifecycle'
import { hiddenTerms } from '@/lib/pricing/public-lines'
import type { LineStatus, PublishedLedger, SupplierDisplay } from '@/lib/pricing/types'
import { Ledger } from '../ledger'
import { TravellerSelector } from '../traveller-selector'

interface Options {
  pax?: number
  currency?: 'EUR' | 'USD'
  suppliers?: SupplierDisplay[]
  lineStatus?: Record<string, LineStatus>
  now?: Date
  change?: (ledger: PublishedLedger) => void
}

function html({ pax = 2, currency = 'USD', suppliers = SUPPLIERS, lineStatus = CONFIRMED, now = NOW, change }: Options = {}) {
  const draft = draftFor(pax, currency, { suppliers, lineStatus })
  const approved = approveLedger({ draft, approvedBy: APPROVER, suppliers, itinerariesEnabled: false, now: NOW })
  if (!approved.ok) throw new Error(JSON.stringify(approved.findings))
  const snapshot = structuredClone(approved.published)
  change?.(snapshot)
  return renderToStaticMarkup(
    <Ledger snapshot={snapshot} context={{ now, itinerariesEnabled: false, hiddenTerms: hiddenTerms(draft.lines, suppliers) }} />,
  )
}
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replaceAll(' ,', ',').replaceAll(' .', '.')

describe('the ledger', () => {
  it.each([
    [1, 'USD', ['US$136.00', 'US$17.68', 'US$153.68']],
    [2, 'USD', ['US$162.00', 'US$21.06', 'US$183.06']],
    [6, 'EUR', ['€264.80', '€34.42', '€299.22']],
  ] as const)('shows the approved figures for %i in %s', (pax, currency, figures) => {
    const sums = html({ pax, currency }).split('<tfoot')[1]!
    expect(sums.match(/(US\$|€)[\d,.]+\d/g)).toEqual(figures)
  })

  it('states travellers, dates, passports, price date, validity and exchange rate', () => {
    const shown = text(html())
    for (const part of [
      '2 travellers, travelling 1 Dec 2026 to 28 Feb 2027',
      'Rates for non-EU passports',
      'Priced 1 Dec 2026 · Valid until 15 Dec 2026',
      '2 travellers × US$14.00 (EGP 700.00)',
      '1 vehicle, sedan',
      'Ref ENT-FIXTURE, updated 20 Nov 2026',
      '13% of operator subtotal',
      'Exchange rate: 1 EGP = 0.02 USD, ExchangeRate-API, 1 Dec 2026.',
      'Operator rates include the operator',
    ]) expect(shown).toContain(part)
    expect(text(html({ currency: 'EUR' }))).toContain('Rates for EU passports')
    expect(text(html({ pax: 1 }))).toContain('1 traveller × US$14.00')
  })

  it('links a government price to its official source', () => {
    expect(html()).toContain('<a href="https://tickets.example/giza">')
  })

  it('has one double rule and one violet row', () => {
    expect(html().match(/border-double/g)).toHaveLength(1)
    expect(html().match(/bg-violet-soft/g)).toHaveLength(1)
  })

  it('tags only provisional lines', () => {
    expect(html()).not.toContain('obe-status-tag')
    expect(text(html())).toContain('Every line is confirmed.')
    const one = html({ lineStatus: { ...CONFIRMED, lunch: 'provisional' } })
    expect(one.match(/obe-status-tag/g)).toHaveLength(1)
    expect(text(one)).toContain('Lines without a Provisional tag are confirmed.')
  })

  it('never shows staff, a supplier id, or a supplier name staff keep back', () => {
    const markup = html()
    for (const secret of [BUILDER, APPROVER, LUNCH_SUPPLIER.id, LUNCH_SUPPLIER.name, EXTRAS_SUPPLIER.id, EXTRAS_SUPPLIER.name, 'a0000004-0000']) {
      expect(markup).not.toContain(secret)
    }
    const named = html({ suppliers: [{ supplierId: LUNCH_SUPPLIER.id, showByName: true, label: null }] })
    expect(named).toContain(LUNCH_SUPPLIER.name)
    expect(named).not.toContain(LUNCH_SUPPLIER.id)
  })
})

describe('when the price cannot be shown', () => {
  it.each<[string, Options]>([
    ['it has expired', { now: new Date('2026-12-16T00:00:00Z') }],
    ['the total is a cent out', { change: (l) => (l.totalCents += 1) }],
    ['it was withdrawn', { change: (l) => (l.state = 'withdrawn') }],
    ['one person built and approved it', { change: (l) => (l.approvedBy = l.builtBy) }],
  ])('the notice replaces it: %s', (_why, options) => {
    const markup = html(options)
    expect(text(markup).trim()).toBe(PRICE_UPDATING_NOTICE)
    expect(markup).not.toMatch(/<table|US\$/)
  })

  it('the notice also stands in for a missing ledger', () => {
    const markup = renderToStaticMarkup(<Ledger snapshot={null} context={{ now: NOW, itinerariesEnabled: false, hiddenTerms: [] }} />)
    expect(text(markup).trim()).toBe(PRICE_UPDATING_NOTICE)
  })
})

it('offers the group sizes as one native radio group', () => {
  const markup = renderToStaticMarkup(<TravellerSelector name="travellers" sizes={[1, 2, 3]} selected={2} />)
  expect(markup).toContain('<legend')
  expect(markup.match(/type="radio"/g)).toHaveLength(3)
  expect(markup.match(/name="travellers"/g)).toHaveLength(3)
  expect(markup.match(/checked=""/g)).toHaveLength(1)
})
