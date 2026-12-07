import { z } from 'zod'
import { MAX_PAX, MIN_PAX } from './config'

// The A1 data contract, version 1 (docs/01-pricing-and-autoura.md §4).
// Strict on purpose: an unknown or missing field fails the build.

export const CONTRACT_VERSION = 1

const money = z.string().regex(/^\d{1,10}\.\d{2}$/, 'must be a decimal string with two decimals')
const exchangeRate = z
  .string()
  .regex(/^\d{1,9}\.\d{1,12}$/, 'must be a decimal string')
  .refine((v) => /[1-9]/.test(v), 'must be greater than zero')
const text = z.string().trim().min(1)
const timestamp = z.iso.datetime({ offset: true })
const sourceCurrency = z.enum(['EUR', 'USD', 'GBP', 'EGP'])

export const passportBasisSchema = z.enum(['eu', 'other'])
export const ledgerCurrencySchema = z.enum(['EUR', 'GBP', 'USD'])
export const quantityRuleSchema = z.enum(['per_person', 'per_group', 'per_vehicle', 'per_unit'])

/** Which rate tables each kind of line may come from. Day tours only. */
export const TABLES_BY_KIND = {
  entrance: ['entrance_fees'],
  guide: ['guide_rates'],
  transport: ['transportation_rates'],
  meal: ['meal_rates'],
  tipping: ['tipping_rates'],
  activity: ['activity_rates'],
  assistance: ['airport_staff_rates', 'hotel_staff_rates'],
  water: ['fixed_daily_costs'],
} as const

export const rateTableSchema = z.enum([
  'entrance_fees',
  'guide_rates',
  'transportation_rates',
  'meal_rates',
  'tipping_rates',
  'activity_rates',
  'airport_staff_rates',
  'hotel_staff_rates',
  'fixed_daily_costs',
])

export const fxSchema = z.strictObject({
  from: sourceCurrency,
  to: ledgerCurrencySchema,
  rate: exchangeRate,
  source: text,
  rate_date: z.iso.date(),
  set_by: text.nullable(),
})

export const autouraLineSchema = z
  .strictObject({
    line_key: text,
    day_number: z.int().positive(),
    kind: z.enum(['entrance', 'guide', 'transport', 'meal', 'tipping', 'activity', 'assistance', 'water']),
    rate_table: rateTableSchema,
    rate_id: z.guid(),
    // Autoura may send null; a rate with no date cannot be stamped, so it is refused.
    rate_updated_at: timestamp,
    service_code: text.nullable(),
    label: text,
    supplier: z.strictObject({ id: z.guid(), name: text }).nullable(),
    quantity_rule: quantityRuleSchema,
    quantity: z.int().positive().max(1000),
    vehicle: z
      .strictObject({ type: text, capacity_min: z.int().nonnegative(), capacity_max: z.int().positive() })
      .nullable(),
    original: z.strictObject({ currency: sourceCurrency, unit_rate: money }),
    fx: fxSchema.nullable(),
    unit_rate: money,
    amount: money,
    valid_from: z.iso.date().nullable(),
    valid_to: z.iso.date().nullable(),
    official_url: z.string().nullable(),
  })
  .superRefine((line, ctx) => {
    if (!(TABLES_BY_KIND[line.kind] as readonly string[]).includes(line.rate_table)) {
      ctx.addIssue({ code: 'custom', path: ['rate_table'], message: `does not match kind "${line.kind}"` })
    }
    // In Autoura 0 means "free" only on entrance fees; elsewhere it can be a blank.
    if (line.rate_table !== 'entrance_fees' && /^0+\.00$/.test(line.original.unit_rate)) {
      ctx.addIssue({ code: 'custom', path: ['original', 'unit_rate'], message: 'is zero' })
    }
  })

export const linesResponseSchema = z.strictObject({
  contract_version: z.literal(CONTRACT_VERSION),
  generated_at: timestamp,
  company: z.strictObject({ id: z.guid(), name: text }),
  tour: z.strictObject({ id: z.guid(), name: text, updated_at: timestamp.nullable() }),
  request: z.strictObject({
    tier: text,
    pax: z.int().min(MIN_PAX).max(MAX_PAX),
    from: z.iso.date(),
    to: z.iso.date(),
    basis: passportBasisSchema,
    currency: ledgerCurrencySchema,
  }),
  complete: z.boolean(),
  // Autoura's own holes, verbatim: only the message is relied on.
  holes: z.array(z.looseObject({ message: text })),
  margin_applied: z.boolean(),
  season_premium_applied: z.boolean(),
  lines: z.array(autouraLineSchema),
})

export type AutouraLine = z.infer<typeof autouraLineSchema>
export type LinesResponse = z.infer<typeof linesResponseSchema>
export type RateTable = z.infer<typeof rateTableSchema>

export interface LinesRequest {
  tour: string
  tier: string
  pax: number
  from: string
  to: string
  basis: z.infer<typeof passportBasisSchema>
  currency: z.infer<typeof ledgerCurrencySchema>
}
