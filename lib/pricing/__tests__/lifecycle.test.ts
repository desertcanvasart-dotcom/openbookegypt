import { describe, expect, it } from 'vitest'
import { approveLedger, compareWithAutoura, ledgerForDisplay } from '../lifecycle'
import { hiddenTerms } from '../public-lines'
import type { SupplierDisplay } from '../types'
import { APPROVER, BUILDER, draftFor, EXTRAS_SUPPLIER, LUNCH_SUPPLIER, NOW, requestFor, responseFor, SUPPLIERS, type FixtureResponse } from './fixtures'

function show(suppliers: SupplierDisplay[] = SUPPLIERS, now = NOW) {
  const draft = draftFor(2, 'USD', { suppliers })
  const approved = approveLedger({ draft, approvedBy: APPROVER, suppliers, itinerariesEnabled: false, now })
  if (!approved.ok) throw new Error(JSON.stringify(approved.findings))
  // Through JSON, as it will come back from the database.
  const stored: unknown = JSON.parse(JSON.stringify(approved.published))
  const shown = ledgerForDisplay(stored, { now, itinerariesEnabled: false, hiddenTerms: hiddenTerms(draft.lines, suppliers) })
  if (!shown.ok) throw new Error(JSON.stringify(shown.findings))
  return shown.ledger
}

describe('expiry', () => {
  it('is 14 days after approval', () => {
    expect(show().validUntil).toBe('2026-12-15')
  })
  it('is never later than the travel window', () => {
    const approved = approveLedger({ draft: { ...draftFor(), travelTo: '2026-12-10' }, approvedBy: APPROVER, suppliers: SUPPLIERS, itinerariesEnabled: false, now: NOW })
    expect(approved).toMatchObject({ ok: true, published: { validUntil: '2026-12-10' } })
  })
  it('starts only from a draft built in the last 2 days', () => {
    const at = (now: string) => approveLedger({ draft: draftFor(), approvedBy: APPROVER, suppliers: SUPPLIERS, itinerariesEnabled: false, now: new Date(now) })
    expect(at('2026-12-03T09:30:00Z')).toMatchObject({ ok: true, published: { validUntil: '2026-12-17' } })
    expect(at('2026-12-03T09:30:01Z')).toMatchObject({ ok: false, findings: [{ rule: 'STATE', message: expect.stringContaining('more than 2 days old') }] })
  })
})

describe('what may be shown', () => {
  it('carries no staff, supplier or Autoura id', () => {
    const output = JSON.stringify(show())
    for (const secret of [BUILDER, APPROVER, LUNCH_SUPPLIER.id, LUNCH_SUPPLIER.name, EXTRAS_SUPPLIER.id, EXTRAS_SUPPLIER.name, 'a0000004-0000']) {
      expect(output).not.toContain(secret)
    }
    expect(show().lines[3]).toMatchObject({ label: 'Lunch, set menu', supplierName: null })
  })

  it('shows a supplier rate with no permission step', () => {
    const extras = show().lines[4]
    expect(extras).toMatchObject({ label: 'Water, parking and tolls', basis: 'supplier', amountCents: 500, supplierName: null })
  })

  it('names a supplier only where staff chose to', () => {
    const ledger = show([{ supplierId: LUNCH_SUPPLIER.id, showByName: true, label: null }])
    expect(ledger.lines[3]).toMatchObject({ label: 'Lunch at Fixture Garden Restaurant', supplierName: LUNCH_SUPPLIER.name })
    expect(JSON.stringify(ledger)).not.toContain(LUNCH_SUPPLIER.id)
  })
})

it('withholds anything unreadable instead of throwing', () => {
  const ctx = { now: NOW, itinerariesEnabled: false, hiddenTerms: [] }
  for (const bad of [null, undefined, {}, 'x', { lines: [] }]) expect(ledgerForDisplay(bad, ctx).ok).toBe(false)
})

describe('the hourly comparison with Autoura', () => {
  const compare = (change: (r: FixtureResponse) => void) => {
    const body = responseFor(2, 'USD')
    change(body)
    return compareWithAutoura(draftFor(), body, requestFor(2, 'USD'))
  }
  const change = (lineKey: string, label: string, cause: string) => ({ result: 'changed', changes: [{ lineKey, label, cause }] })
  const guide = 'Egyptologist guide, full day'

  it('finds nothing when nothing changed', () => {
    expect(compare(() => {})).toEqual({ result: 'same' })
    expect(compare((r) => (r.lines[0]!.rate_updated_at = '2026-11-20T12:02:00+02:00'))).toEqual({ result: 'same' })
  })

  it('reports a new rate, and an edited one at the same figure', () => {
    const dearer = { original: { currency: 'USD', unit_rate: '70.00' }, unit_rate: '70.00', amount: '70.00' }
    expect(compare((r) => Object.assign(r.lines[1]!, dearer))).toEqual(change('guide', guide, 'rate'))
    expect(compare((r) => (r.lines[1]!.rate_updated_at = '2026-12-01T08:00:00Z'))).toEqual(change('guide', guide, 'rate'))
  })

  it('ignores an exchange-rate move, but not a rate change on the same day', () => {
    const move = (r: FixtureResponse) => {
      r.lines[0]!.fx!.rate = '0.02100000'
      Object.assign(r.lines[0]!, { unit_rate: '14.70', amount: '29.40' })
    }
    expect(compare(move)).toEqual({ result: 'same' })
    const both = compare((r) => {
      move(r)
      r.lines[0]!.original.unit_rate = '750.00'
    })
    expect(both).toEqual(change('entry', 'Giza plateau entry', 'rate'))
  })

  it('reports added and removed lines', () => {
    expect(compare((r) => r.lines.splice(1, 1))).toEqual(change('guide', guide, 'removed'))
    expect(compare((r) => r.lines.push({ ...r.lines[1]!, line_key: 'guide-2' }))).toEqual(change('guide-2', guide, 'added'))
  })

  it('fails, and reports no change, on an answer it cannot trust', () => {
    expect(compare((r) => (r.complete = false)).result).toBe('failed')
    expect(compare((r) => (r.margin_applied = true)).result).toBe('failed')
    expect(compareWithAutoura(draftFor(), '<html>', requestFor(2, 'USD')).result).toBe('failed')
  })
})
