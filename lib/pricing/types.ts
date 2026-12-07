import { z } from 'zod'
import {
  fxSchema,
  ledgerCurrencySchema,
  passportBasisSchema,
  quantityRuleSchema,
  type LinesResponse,
  type RateTable,
} from './autoura-contract'
import type { RateCurrency } from './money'

export type RuleId = 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6' | 'R7' | 'R8' | 'R9' | 'R10' | 'R11' | 'R12'

/** One failed check. Staff only: a message may name a supplier or a rate. */
export interface Finding {
  rule: RuleId | 'RESPONSE' | 'STATE'
  message: string
}

export type ProductType = 'day_tour' | 'itinerary'
export type LineStatus = 'confirmed' | 'provisional'
export type LineBasis = 'government' | 'capital' | 'supplier'

export interface Product {
  id: string
  type: ProductType
  autouraTourId: string
  autouraTier: string
  minPax: number
  maxPax: number
}

export interface TravelWindow {
  id: string
  from: string
  to: string
}

/** How staff want one Autoura supplier shown. Optional: without it the rate shows, unnamed. */
export interface SupplierDisplay {
  supplierId: string
  showByName: boolean
  /** Replaces Autoura's label, for example when that label contains the supplier's name. */
  label: string | null
}

const fxRecordSchema = z.strictObject({
  from: fxSchema.shape.from,
  to: fxSchema.shape.to,
  rate: fxSchema.shape.rate,
  source: z.string(),
  rateDate: z.iso.date(),
})
export type FxRecord = z.infer<typeof fxRecordSchema>

/** A line as Autoura sent it, in cents. Staff only: never reaches the browser. */
export interface InternalLine {
  lineKey: string
  rateTable: RateTable
  rateId: string
  rateUpdatedAt: string
  serviceCode: string | null
  label: string
  basis: LineBasis
  supplier: { id: string; name: string } | null
  quantityRule: z.infer<typeof quantityRuleSchema>
  quantity: number
  vehicle: { type: string; capacityMin: number; capacityMax: number } | null
  original: { currency: RateCurrency; unitRateCents: number }
  fx: FxRecord | null
  unitRateCents: number
  amountCents: number
  validFrom: string | null
  validTo: string | null
  officialUrl: string | null
  status: LineStatus
}

const cents = z.int().nonnegative()

/** Only what may be shown. Strict: a stray supplier or rate id is refused. */
export const publicLineSchema = z.strictObject({
  number: z.int().positive(),
  label: z.string().min(1),
  basis: z.enum(['government', 'capital', 'supplier']),
  supplierName: z.string().min(1).nullable(),
  quantityRule: quantityRuleSchema,
  quantity: z.int().positive(),
  vehicleType: z.string().min(1).nullable(),
  original: z.strictObject({ currency: fxSchema.shape.from, unitRateCents: cents }),
  fx: fxRecordSchema.nullable(),
  unitRateCents: cents,
  amountCents: cents,
  status: z.enum(['confirmed', 'provisional']),
  reference: z.string().min(1),
  rateUpdatedAt: z.iso.datetime({ offset: true }),
  officialUrl: z.string().nullable(),
  validFrom: z.iso.date().nullable(),
  validTo: z.iso.date().nullable(),
})
export type PublicLine = z.infer<typeof publicLineSchema>

/** What the site's server reads for one approved ledger. */
export const publishedLedgerSchema = z.strictObject({
  version: z.string().regex(/^[0-9a-f]{64}$/),
  productId: z.string().min(1),
  productType: z.enum(['day_tour', 'itinerary']),
  windowId: z.string().min(1),
  travelFrom: z.iso.date(),
  travelTo: z.iso.date(),
  pax: z.int().positive(),
  passportBasis: passportBasisSchema,
  currency: ledgerCurrencySchema,
  lines: z.array(publicLineSchema).min(1),
  subtotalCents: cents,
  feeRate: z.number(),
  feeCents: cents,
  totalCents: cents,
  marginApplied: z.boolean(),
  seasonPremiumApplied: z.boolean(),
  state: z.enum(['draft', 'approved', 'superseded', 'withdrawn']),
  builtBy: z.string().min(1),
  builtAt: z.iso.datetime(),
  approvedBy: z.string().min(1).nullable(),
  approvedAt: z.iso.datetime().nullable(),
  /** The last day the price stands, inclusive (UTC). */
  validUntil: z.iso.date().nullable(),
})
export type PublishedLedger = z.infer<typeof publishedLedgerSchema>

/** A built ledger: the public snapshot plus everything kept for audit. */
export interface LedgerDraft extends Omit<PublishedLedger, 'lines'> {
  state: 'draft'
  lines: InternalLine[]
  linesPublic: PublicLine[]
  autouraResponse: LinesResponse
}

/** The part of a published ledger a page, PDF or JSON-LD may use. */
export type DisplayLedger = Omit<
  PublishedLedger,
  'builtBy' | 'approvedBy' | 'state' | 'marginApplied' | 'seasonPremiumApplied' | 'approvedAt' | 'validUntil'
> & { approvedAt: string; validUntil: string }
