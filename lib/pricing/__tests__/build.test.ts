import { describe, expect, it, vi } from 'vitest'
import type { FetchLines } from '../autoura-client'
import { buildLedger, buildProductLedgers } from '../build'
import { formatMoney } from '../money'
import { buildInput, BUILDER, CONFIRMED, draftFor, NOW, PRODUCT, responseFor, SUPPLIERS, WINDOW, type FixtureResponse } from './fixtures'

describe('the worked example, to the cent (docs/01 §12)', () => {
  it.each([
    [1, 'USD', [1400, 6000, 4500, 1200, 500], 'US$136.00', 'US$17.68', 'US$153.68'],
    [2, 'USD', [2800, 6000, 4500, 2400, 500], 'US$162.00', 'US$21.06', 'US$183.06'],
    [6, 'USD', [8400, 6000, 6500, 7200, 500], 'US$286.00', 'US$37.18', 'US$323.18'],
    [1, 'EUR', [1296, 5556, 4167, 1111, 463], '€125.93', '€16.37', '€142.30'],
    [2, 'EUR', [2592, 5556, 4167, 2222, 463], '€150.00', '€19.50', '€169.50'],
    [6, 'EUR', [7776, 5556, 6019, 6666, 463], '€264.80', '€34.42', '€299.22'],
  ] as const)('%i travellers in %s', (pax, currency, amounts, subtotal, fee, total) => {
    const built = buildLedger(buildInput(pax, currency))
    if (!built.ok) throw new Error(JSON.stringify(built.findings))
    const { draft } = built
    expect(built.blockers).toEqual([])
    expect(draft.lines.map((l) => l.amountCents)).toEqual(amounts)
    expect(formatMoney(draft.subtotalCents, currency)).toBe(subtotal)
    expect(formatMoney(draft.feeCents, currency)).toBe(fee)
    expect(formatMoney(draft.totalCents, currency)).toBe(total)
  })
})

describe('what a build refuses', () => {
  const refuse = (change: (r: FixtureResponse) => void, pax = 2, currency: 'EUR' | 'USD' = 'USD') => {
    const body = responseFor(pax, currency)
    change(body)
    const built = buildLedger(buildInput(pax, currency, { body }))
    if (built.ok) throw new Error('the build was accepted')
    return built.findings
  }

  it.each<[string, (r: FixtureResponse) => void, RegExp]>([
    ['an unknown field', (r) => Object.assign(r, { house_margin: '25' }), /house_margin/],
    ['a missing field', (r) => Reflect.deleteProperty(r.lines[0]!, 'rate_id'), /rate_id/],
    ['a rate with no date', (r) => (r.lines[0]!.rate_updated_at = null), /rate_updated_at/],
    ['money as a number', (r) => Object.assign(r.lines[0]!, { amount: 28 }), /amount/],
    ['another contract version', (r) => (r.contract_version = 2), /contract_version/],
    ['an unpriced component', (r) => Object.assign(r, { complete: false, holes: [{ kind: 'meal', message: 'No lunch rate in Giza.' }] }), /No lunch rate in Giza/],
    ['holes on a "complete" answer', (r) => r.holes.push({ message: 'A hole' }), /A hole/],
    ['another tour', (r) => (r.tour.id = '10000000-0000-4000-8000-000000000009'), /another tour/],
    ['another group size', (r) => (r.request.pax = 3), /another pax/],
    ['another passport basis', (r) => (r.request.basis = 'eu'), /another basis/],
    ['another currency', (r) => (r.request.currency = 'GBP'), /another currency/],
    ['no lines', (r) => (r.lines = []), /no lines/],
    ['a repeated line', (r) => (r.lines[1]!.line_key = 'entry'), /repeated/],
    ['a rate of zero that is not an entrance fee', (r) => (r.lines[1]!.original.unit_rate = '0.00'), /is zero/],
    ['a vehicle that is too small', (r) => (r.lines[2]!.vehicle!.capacity_max = 1), /does not seat 2/],
    ['a line of the wrong kind', (r) => (r.lines[1]!.kind = 'meal'), /does not match kind/],
  ])('%s', (_name, change, message) => {
    const findings = refuse(change)
    expect(findings.every((f) => f.rule === 'RESPONSE')).toBe(true)
    expect(findings.map((f) => f.message).join('\n')).toMatch(message)
  })

  it('lines priced for 2 travellers on a ledger for 6', () => {
    const findings = refuse((r) => (r.lines = responseFor(2, 'USD').lines), 6)
    expect(findings.map((f) => f.message).join('\n')).toMatch(/priced for 2 travellers, not 6/)
  })

  it('rounding after multiplying (6 × 11.1111 = 66.67)', () => {
    expect(refuse((r) => (r.lines[3]!.amount = '66.67'), 6, 'EUR').map((f) => f.rule)).toContain('R2')
  })

  it('anything that is not an object', () => {
    for (const body of [null, 'oops', [], 7]) expect(buildLedger(buildInput(2, 'USD', { body })).ok).toBe(false)
  })
})

it('accepts an entrance that is free', () => {
  const body = responseFor(2, 'USD')
  Object.assign(body.lines[0]!, { original: { currency: 'EGP', unit_rate: '0.00' }, unit_rate: '0.00', amount: '0.00' })
  expect(draftFor(2, 'USD', { body }).subtotalCents).toBe(13400)
})

it('accepts water from Fixed costs, which has no validity dates, as an operator rate', () => {
  const body = responseFor(2, 'USD')
  Object.assign(body.lines[4]!, {
    kind: 'water',
    rate_table: 'fixed_daily_costs',
    label: 'Bottled water',
    supplier: null,
    quantity_rule: 'per_person',
    quantity: 2,
    amount: '10.00',
    valid_from: null,
    valid_to: null,
  })
  const draft = draftFor(2, 'USD', { body })
  expect(draft.linesPublic[4]).toMatchObject({ label: 'Bottled water', basis: 'capital', amountCents: 1000 })
})

it("refers to a rate by its service code, else by the start of its id", () => {
  expect(draftFor().linesPublic.slice(0, 2).map((l) => l.reference)).toEqual(['ENT-FIXTURE', 'a0000002'])
})

it('marks a component provisional until staff confirm it', () => {
  const draft = draftFor(2, 'USD', { lineStatus: { ...CONFIRMED, guide: 'provisional' } })
  expect(draft.linesPublic.map((l) => l.status)).toEqual(['confirmed', 'provisional', 'confirmed', 'confirmed', 'confirmed'])
  expect(draftFor(2, 'USD', { lineStatus: {} }).linesPublic.every((l) => l.status === 'provisional')).toBe(true)
})

it('gives the same content the same version, and different content another', () => {
  const version = draftFor().version
  expect(draftFor(2, 'USD', { builtBy: 'someone-else', now: new Date('2026-12-01T18:00:00Z') }).version).toBe(version)
  expect(draftFor(1).version).not.toBe(version)
  expect(draftFor(2, 'USD', { lineStatus: {} }).version).not.toBe(version)
})

it('builds every group size and currency, and carries on past a failure', async () => {
  const fetchLines = vi.fn<FetchLines>(async (request) => {
    if (request.currency === 'GBP') return { ok: false, kind: 'unreachable', message: 'Autoura could not be reached.' }
    return { ok: true, body: responseFor(request.pax, request.currency) }
  })
  const attempts = await buildProductLedgers({
    product: PRODUCT,
    windows: [WINDOW],
    lineStatus: CONFIRMED,
    suppliers: SUPPLIERS,
    builtBy: BUILDER,
    itinerariesEnabled: false,
    now: () => NOW,
    fetchLines,
  })
  expect(attempts).toHaveLength(18)
  expect(attempts.filter((a) => a.result.ok)).toHaveLength(12)
  expect(attempts.filter((a) => !a.result.ok).every((a) => a.request.currency === 'GBP')).toBe(true)
  const bases = new Set(fetchLines.mock.calls.map(([r]) => `${r.currency} ${r.basis}`))
  expect(bases).toEqual(new Set(['EUR eu', 'GBP other', 'USD other']))
})
