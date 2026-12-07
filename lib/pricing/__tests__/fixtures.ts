import type { LinesRequest } from '../autoura-contract'
import { buildLedger, type BuildInput } from '../build'
import type { LedgerDraft, LineStatus, Product, SupplierDisplay, TravelWindow } from '../types'

// MADE-UP FIGURES: the worked example of docs/01 §12. Not real rates, not a
// real supplier. Replaced by Capital's figures once the tours are in Autoura.

export const BUILDER = 'staff-builder'
export const APPROVER = 'staff-approver'
export const NOW = new Date('2026-12-01T09:30:00Z')

export const PRODUCT: Product = {
  id: 'fixture-giza',
  type: 'day_tour',
  autouraTourId: '10000000-0000-4000-8000-000000000001',
  autouraTier: 'standard',
  minPax: 1,
  maxPax: 6,
}
export const WINDOW: TravelWindow = { id: 'fixture-winter', from: '2026-12-01', to: '2027-02-28' }

export const LUNCH_SUPPLIER = { id: '20000000-0000-4000-8000-000000000001', name: 'Fixture Garden Restaurant' }
export const EXTRAS_SUPPLIER = { id: '20000000-0000-4000-8000-000000000002', name: 'Fixture Sundries Company' }

// Autoura's lunch label contains the restaurant's name, so staff gave it another.
export const SUPPLIERS: SupplierDisplay[] = [{ supplierId: LUNCH_SUPPLIER.id, showByName: false, label: 'Lunch, set menu' }]

export const LINE_KEYS = ['entry', 'guide', 'vehicle', 'lunch', 'extras'] as const
export const CONFIRMED: Record<string, LineStatus> = Object.fromEntries(LINE_KEYS.map((k) => [k, 'confirmed']))

// 1 EUR = 1.08 USD = 54 EGP, so 1 USD = 50 EGP. Each figure below is typed out
// from the document, so the tests never check the code against itself.
const FX = { USD: { EGP: '0.02000000' }, EUR: { EGP: '0.01851852', USD: '0.92592593' } }
const UNIT = {
  USD: { entry: '14.00', guide: '60.00', sedan: '45.00', minivan: '65.00', lunch: '12.00', extras: '5.00' },
  EUR: { entry: '12.96', guide: '55.56', sedan: '41.67', minivan: '60.19', lunch: '11.11', extras: '4.63' },
}

export function requestFor(pax: number, currency: 'EUR' | 'USD'): LinesRequest {
  return {
    tour: PRODUCT.autouraTourId,
    tier: PRODUCT.autouraTier,
    pax,
    from: WINDOW.from,
    to: WINDOW.to,
    basis: currency === 'EUR' ? 'eu' : 'other',
    currency,
  }
}

/** An A1 answer for the worked example, loosely typed so that tests can break it. */
export function responseFor(pax: number, currency: 'EUR' | 'USD') {
  const { tour, ...request } = requestFor(pax, currency)
  const unit = UNIT[currency]
  const van = pax > 2
  const times = (value: string, n: number) => {
    const c = String(Number(value.replace('.', '')) * n).padStart(3, '0')
    return `${c.slice(0, -2)}.${c.slice(-2)}`
  }
  const line = (
    n: number,
    key: (typeof LINE_KEYS)[number],
    kind: string,
    table: string,
    label: string,
    rule: string,
    original: { currency: 'EGP' | 'USD'; unit_rate: string },
    unitRate: string,
    over: Record<string, unknown> = {},
  ) => {
    const quantity = rule === 'per_person' ? pax : 1
    const rates: Record<string, string> = FX[currency]
    const rate = rates[original.currency]
    return {
      line_key: key as string,
      day_number: 1,
      kind,
      rate_table: table,
      rate_id: `a000000${n}-0000-4000-8000-000000000000`,
      rate_updated_at: '2026-11-20T10:02:00Z' as string | null,
      service_code: null as string | null,
      label,
      supplier: null as { id: string; name: string } | null,
      quantity_rule: rule,
      quantity,
      vehicle: null as { type: string; capacity_min: number; capacity_max: number } | null,
      original: { currency: original.currency as string, unit_rate: original.unit_rate },
      fx: rate
        ? { from: original.currency as string, to: currency as string, rate, source: 'ExchangeRate-API', rate_date: '2026-12-01', set_by: null }
        : null,
      unit_rate: unitRate,
      amount: times(unitRate, quantity),
      valid_from: '2026-01-01' as string | null,
      valid_to: '2027-12-31' as string | null,
      official_url: null as string | null,
      ...over,
    }
  }
  return {
    contract_version: 1,
    generated_at: '2026-12-01T09:14:03Z',
    company: { id: '30000000-0000-4000-8000-000000000001', name: 'Fixture Operator' },
    tour: { id: tour, name: 'Giza and Sphinx', updated_at: '2026-11-20T10:02:00Z' as string | null },
    request,
    complete: true,
    holes: [] as { message: string }[],
    margin_applied: false,
    season_premium_applied: false,
    lines: [
      line(1, 'entry', 'entrance', 'entrance_fees', 'Giza plateau entry', 'per_person', { currency: 'EGP', unit_rate: '700.00' }, unit.entry, {
        official_url: 'https://tickets.example/giza',
        service_code: 'ENT-FIXTURE',
      }),
      line(2, 'guide', 'guide', 'guide_rates', 'Egyptologist guide, full day', 'per_group', { currency: 'USD', unit_rate: '60.00' }, unit.guide),
      line(
        3,
        'vehicle',
        'transport',
        'transportation_rates',
        'Private vehicle and driver',
        'per_vehicle',
        { currency: 'USD', unit_rate: van ? '65.00' : '45.00' },
        van ? unit.minivan : unit.sedan,
        {
          vehicle: van ? { type: 'minivan', capacity_min: 3, capacity_max: 7 } : { type: 'sedan', capacity_min: 1, capacity_max: 2 },
          valid_from: null,
          valid_to: null,
        },
      ),
      line(4, 'lunch', 'meal', 'meal_rates', 'Lunch at Fixture Garden Restaurant', 'per_person', { currency: 'EGP', unit_rate: '600.00' }, unit.lunch, {
        supplier: LUNCH_SUPPLIER,
      }),
      // Autoura prices water on its own, per person; parking and tolls are still open (OI-39).
      line(5, 'extras', 'activity', 'activity_rates', 'Water, parking and tolls', 'per_group', { currency: 'EGP', unit_rate: '250.00' }, unit.extras, {
        supplier: EXTRAS_SUPPLIER,
      }),
    ],
  }
}

export type FixtureResponse = ReturnType<typeof responseFor>

export function buildInput(pax = 2, currency: 'EUR' | 'USD' = 'USD', over: Partial<BuildInput> = {}): BuildInput {
  return {
    product: PRODUCT,
    window: WINDOW,
    request: requestFor(pax, currency),
    body: responseFor(pax, currency),
    lineStatus: CONFIRMED,
    suppliers: SUPPLIERS,
    builtBy: BUILDER,
    itinerariesEnabled: false,
    now: NOW,
    ...over,
  }
}

export function draftFor(pax = 2, currency: 'EUR' | 'USD' = 'USD', over: Partial<BuildInput> = {}): LedgerDraft {
  const built = buildLedger(buildInput(pax, currency, over))
  if (!built.ok) throw new Error(built.findings.map((f) => `${f.rule}: ${f.message}`).join('\n'))
  return built.draft
}
