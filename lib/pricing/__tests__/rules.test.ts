import { describe, expect, it } from 'vitest'
import { buildLedger } from '../build'
import { approveLedger, ledgerForDisplay } from '../lifecycle'
import { hiddenTerms } from '../public-lines'
import type { RenderContext } from '../rules'
import type { Finding, LedgerDraft, PublishedLedger } from '../types'
import { APPROVER, buildInput, BUILDER, draftFor, LUNCH_SUPPLIER, NOW, responseFor, SUPPLIERS, type FixtureResponse } from './fixtures'

// Every rule is broken by changing one thing in the 2-traveller US$ ledger.

const rules = (findings: Finding[]) => [...new Set(findings.map((f) => f.rule))]

function atBuild(change: (r: FixtureResponse) => void) {
  const body = responseFor(2, 'USD')
  change(body)
  const built = buildLedger(buildInput(2, 'USD', { body }))
  return built.ok ? { saved: true, rules: rules(built.blockers) } : { saved: false, rules: rules(built.findings) }
}

function atApproval(change: (d: LedgerDraft) => void = () => {}, over: Partial<Parameters<typeof approveLedger>[0]> = {}) {
  const draft = structuredClone(draftFor())
  change(draft)
  const result = approveLedger({ draft, approvedBy: APPROVER, suppliers: SUPPLIERS, itinerariesEnabled: false, now: NOW, ...over })
  return result.ok ? [] : rules(result.findings)
}

function atRender(change: (l: PublishedLedger) => void = () => {}, over: Partial<RenderContext> = {}) {
  const draft = draftFor()
  const approved = approveLedger({ draft, approvedBy: APPROVER, suppliers: SUPPLIERS, itinerariesEnabled: false, now: NOW })
  if (!approved.ok) throw new Error(JSON.stringify(approved.findings))
  const ledger = structuredClone(approved.published)
  change(ledger)
  const shown = ledgerForDisplay(ledger, {
    now: NOW,
    itinerariesEnabled: false,
    hiddenTerms: hiddenTerms(draft.lines, SUPPLIERS),
    ...over,
  })
  return shown.ok ? [] : rules(shown.findings)
}

it('the untouched ledger passes at build, approval and render', () => {
  expect(atBuild(() => {})).toEqual({ saved: true, rules: [] })
  expect(atApproval()).toEqual([])
  expect(atRender()).toEqual([])
})

describe('at build', () => {
  it.each<[string, string, (r: FixtureResponse) => void]>([
    ['R2', 'a wrong amount', (r) => (r.lines[0]!.amount = '28.01')],
    ['R2', 'a unit rate that is not the conversion', (r) => Object.assign(r.lines[1]!, { unit_rate: '61.00', amount: '61.00' })],
    ['R6', 'a converted line with no exchange rate', (r) => Object.assign(r.lines[0]!, { fx: null, original: { currency: 'EGP', unit_rate: '14.00' } })],
    ['R6', 'an exchange rate that is too old', (r) => (r.lines[0]!.fx!.rate_date = '2026-11-28')],
    ['R6', 'an exchange rate from the future', (r) => (r.lines[0]!.fx!.rate_date = '2026-12-02')],
    ['R6', 'an exchange rate from another currency', (r) => (r.lines[0]!.fx!.from = 'GBP')],
    ['R6', 'an exchange rate into another currency', (r) => (r.lines[0]!.fx!.to = 'EUR')],
    ['R11', 'a rate that ends inside the window', (r) => (r.lines[1]!.valid_to = '2027-02-27')],
    ['R11', 'a rate that starts inside the window', (r) => (r.lines[1]!.valid_from = '2026-12-02')],
    ['R11', 'an entrance fee with no validity', (r) => (r.lines[0]!.valid_to = null)],
    ['R12', 'a margin', (r) => (r.margin_applied = true)],
    ['R12', 'a seasonal premium', (r) => (r.season_premium_applied = true)],
  ])('%s: refuses %s', (rule, _name, change) => {
    expect(atBuild(change)).toEqual({ saved: false, rules: [rule] })
  })

  it.each<[string, string, (r: FixtureResponse) => void]>([
    ['R7', 'a label that names a supplier staff keep back', (r) => (r.lines[4]!.label = 'Water from Fixture Sundries Company')],
    ['R8', 'an entrance fee with no official link', (r) => (r.lines[0]!.official_url = null)],
    ['R8', 'an official link that is not a web address', (r) => (r.lines[0]!.official_url = 'javascript:alert(1)')],
  ])('%s: saves the draft but blocks approval on %s', (rule, _name, change) => {
    expect(atBuild(change)).toEqual({ saved: true, rules: [rule] })
  })

  it('accepts an exchange rate exactly two days old', () => {
    expect(atBuild((r) => (r.lines[0]!.fx!.rate_date = '2026-11-29'))).toEqual({ saved: true, rules: [] })
  })

  it('R9: refuses an itinerary', () => {
    const { product } = buildInput()
    const built = buildLedger(buildInput(2, 'USD', { product: { ...product, type: 'itinerary' } }))
    expect(built.ok ? [] : rules(built.findings)).toEqual(['R9'])
  })
})

describe('at approval', () => {
  it.each<[string, (d: LedgerDraft) => void]>([
    ['R1', (d) => Object.assign(d, { subtotalCents: 16300, feeCents: 2119, totalCents: 18419 })],
    ['R2', (d) => (d.lines[0]!.unitRateCents = 1401)],
    ['R3', (d) => Object.assign(d, { feeCents: 2107, totalCents: 18307 })],
    ['R4', (d) => (d.totalCents = 18307)],
    ['R6', (d) => (d.lines[0]!.fx!.rateDate = '2026-11-01')],
    ['R7', (d) => (d.linesPublic[3]!.label = 'Lunch at Fixture Garden Restaurant')],
    ['R8', (d) => (d.lines[0]!.officialUrl = null)],
    ['R9', (d) => (d.productType = 'itinerary')],
    ['R11', (d) => (d.lines[1]!.validTo = '2027-01-31')],
    ['R12', (d) => (d.marginApplied = true)],
  ])('%s blocks it', (rule, change) => {
    expect(atApproval(change)).toContain(rule)
  })

  it('R5: blocks a window that has already ended', () => {
    expect(atApproval(undefined, { now: new Date('2027-03-01T00:00:00Z') })).toEqual(['R5'])
  })

  it('R10: blocks the person who built it', () => {
    expect(atApproval(undefined, { approvedBy: BUILDER })).toEqual(['R10'])
    expect(atApproval(undefined, { approvedBy: '' })).toEqual(['R10'])
  })

  it('R7: blocks a draft built before staff changed how a supplier is shown', () => {
    expect(atApproval(undefined, { suppliers: [{ ...SUPPLIERS[0]!, label: 'Lunch' }] })).toEqual(['R7'])
  })
})

describe('on every render', () => {
  it.each<[string, string, (l: PublishedLedger) => void]>([
    ['R1', 'lines that do not add up', (l) => Object.assign(l, { subtotalCents: 16300, feeCents: 2119, totalCents: 18419 })],
    ['R2', 'a wrong line', (l) => (l.lines[0]!.unitRateCents = 1401)],
    ['R3', 'a fee one cent out', (l) => Object.assign(l, { feeCents: 2107, totalCents: 18307 })],
    ['R3', 'another fee rate', (l) => (l.feeRate = 0.12)],
    ['R4', 'a wrong total', (l) => (l.totalCents = 18307)],
    ['R5', 'no expiry', (l) => (l.validUntil = null)],
    ['R6', 'a conversion with no exchange rate', (l) => Object.assign(l.lines[0]!, { fx: null, original: { currency: 'EGP', unitRateCents: 1400 } })],
    ['R6', 'an exchange rate with no source', (l) => (l.lines[0]!.fx!.source = ' ')],
    ['R7', 'a supplier name in a label', (l) => (l.lines[3]!.label = 'Lunch, FIXTURE garden-restaurant')],
    ['R7', 'a supplier id', (l) => (l.lines[3]!.reference = LUNCH_SUPPLIER.id)],
    ['R7', 'a supplier staff keep back', (l) => (l.lines[3]!.supplierName = LUNCH_SUPPLIER.name)],
    ['R8', 'no official link', (l) => (l.lines[0]!.officialUrl = null)],
    ['R9', 'an itinerary', (l) => (l.productType = 'itinerary')],
    ['R10', 'one person in both roles', (l) => (l.approvedBy = l.builtBy)],
    ['R10', 'no approver', (l) => (l.approvedBy = null)],
    ['R11', 'a rate that ends inside the window', (l) => (l.lines[1]!.validTo = '2027-01-31')],
    ['R12', 'a margin', (l) => (l.marginApplied = true)],
    ['STATE', 'a withdrawn ledger', (l) => (l.state = 'withdrawn')],
    ['STATE', 'a fractional amount', (l) => (l.totalCents = 18306.5)],
    ['STATE', 'an extra field', (l) => Object.assign(l.lines[0]!, { supplierId: 'x' })],
  ])('%s: withholds the price on %s', (rule, _name, change) => {
    expect(atRender(change)).toEqual([rule])
  })

  it('R5: shows the price through its last day and not after', () => {
    expect(atRender(undefined, { now: new Date('2026-12-15T23:59:59Z') })).toEqual([])
    expect(atRender(undefined, { now: new Date('2026-12-16T00:00:00Z') })).toEqual(['R5'])
  })
})
