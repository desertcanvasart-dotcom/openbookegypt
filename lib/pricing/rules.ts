import { FEE_RATE, FX_MAX_AGE_DAYS } from './config'
import { addDays, utcDate } from './dates'
import { convertCents, feeOn, multiplyCents, sumCents } from './money'
import type { Finding, FxRecord, InternalLine, LedgerDraft, ProductType, PublicLine, PublishedLedger } from './types'

// Integrity rules R1 to R12 (docs/01 §10). Pure functions shared by the build,
// the approval and every render. Each returns the failures it found.

interface Arithmetic {
  label: string
  quantity: number
  unitRateCents: number
  amountCents: number
}

interface Converted extends Arithmetic {
  original: { currency: string; unitRateCents: number }
  fx: FxRecord | null
}

interface Totals {
  subtotalCents: number
  feeRate: number
  feeCents: number
  totalCents: number
}

/** A bad figure (negative, fractional, too large) is a failed check, never a crash. */
function holds(check: () => boolean): boolean {
  try {
    return check()
  } catch {
    return false
  }
}

export function r1LinesAddUp(lines: readonly Arithmetic[], t: Totals): Finding[] {
  if (holds(() => sumCents(lines.map((l) => l.amountCents)) === t.subtotalCents)) return []
  return [{ rule: 'R1', message: 'The lines do not add up to the operator subtotal.' }]
}

export function r2LineArithmetic(lines: readonly Arithmetic[]): Finding[] {
  return lines
    .filter((l) => !holds(() => multiplyCents(l.unitRateCents, l.quantity) === l.amountCents))
    .map((l) => ({ rule: 'R2', message: `"${l.label}": quantity × unit rate is not the amount.` }))
}

/** The unit rate is the original rate at the stated exchange rate, half-up to the cent. */
export function r2Conversion(lines: readonly Converted[]): Finding[] {
  return lines
    .filter(
      (l) =>
        !holds(() => {
          const { unitRateCents } = l.original
          return (l.fx ? convertCents(unitRateCents, l.fx.rate) : unitRateCents) === l.unitRateCents
        }),
    )
    .map((l) => ({ rule: 'R2', message: `"${l.label}": the unit rate is not the original rate converted.` }))
}

export function r3Fee(t: Totals): Finding[] {
  if (t.feeRate === FEE_RATE && holds(() => feeOn(t.subtotalCents) === t.feeCents)) return []
  return [{ rule: 'R3', message: 'The fee is not 13% of the operator subtotal.' }]
}

export function r4Total(t: Totals): Finding[] {
  if (holds(() => sumCents([t.subtotalCents, t.feeCents]) === t.totalCents)) return []
  return [{ rule: 'R4', message: 'The subtotal and the fee do not add up to the total.' }]
}

/** `validUntil` is the last day the price stands, so it expires at the end of that day (UTC). */
export function r5NotExpired(validUntil: string | null, now: Date): Finding[] {
  if (validUntil !== null && utcDate(now) <= validUntil) return []
  return [{ rule: 'R5', message: validUntil ? `The price expired after ${validUntil}.` : 'The price has no expiry date.' }]
}

export function r6ExchangeRates(lines: readonly Converted[], currency: string, builtAt: string): Finding[] {
  const built = builtAt.slice(0, 10)
  const oldest = addDays(built, -FX_MAX_AGE_DAYS)
  const findings: Finding[] = []
  for (const { label, original, fx } of lines) {
    const fail = (why: string) => findings.push({ rule: 'R6', message: `"${label}": ${why}` })
    if ((original.currency !== currency) !== (fx !== null)) fail('the exchange rate used is not stated.')
    if (!fx) continue
    if (!fx.source.trim()) fail('the exchange rate has no source.')
    if (fx.from !== original.currency || fx.to !== currency) fail('the exchange rate is for other currencies.')
    if (fx.rateDate < oldest) fail(`the exchange rate of ${fx.rateDate} was too old at build.`)
    if (fx.rateDate > built) fail(`the exchange rate is dated ${fx.rateDate}, after the build.`)
  }
  return findings
}

/** Supplier rates may be shown (G18); supplier ids, and names staff keep back, may not. */
export function r7HiddenSuppliers(lines: readonly PublicLine[], terms: readonly string[]): Finding[] {
  return lines
    .filter((line) => {
      const texts = [line.label, line.supplierName, line.vehicleType, line.reference, line.officialUrl]
      return terms.some((term) => texts.some((text) => text !== null && mentions(text, term)))
    })
    .map((line) => ({
      rule: 'R7',
      message: `"${line.label}": shows a supplier who is not shown by name. Give the line another label, or show the supplier.`,
    }))
}

/** Whole-word match that ignores case, accents, punctuation and, for longer names, spacing. */
function mentions(text: string, term: string): boolean {
  const t = words(text)
  const n = words(term)
  if (!n) return false
  if (` ${t} `.includes(` ${n} `)) return true
  const squashed = n.replaceAll(' ', '')
  return squashed.length >= 6 && t.replaceAll(' ', '').includes(squashed)
}

function words(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function r8OfficialSource(
  lines: readonly { label: string; basis: string; officialUrl: string | null }[],
): Finding[] {
  return lines
    .filter((l) => l.basis === 'government' && !isWebAddress(l.officialUrl))
    .map((l) => ({ rule: 'R8', message: `"${l.label}": no link to the official price.` }))
}

function isWebAddress(value: string | null): boolean {
  if (value === null || !URL.canParse(value)) return false
  return ['https:', 'http:'].includes(new URL(value).protocol)
}

export function r9PhaseGate(productType: ProductType, itinerariesEnabled: boolean): Finding[] {
  if (productType === 'day_tour' || itinerariesEnabled) return []
  return [{ rule: 'R9', message: 'Itineraries are not open yet.' }]
}

export function r10TwoPeople(builtBy: string, approvedBy: string | null): Finding[] {
  if (builtBy && approvedBy && builtBy !== approvedBy) return []
  return [{ rule: 'R10', message: 'The price needs approval by someone other than the person who built it.' }]
}

/** Autoura keeps no validity dates for these tables (C18, proposed): valid until they change. */
const NO_VALIDITY_TABLES: readonly string[] = [
  'transportation_rates',
  'tipping_rates',
  'airport_staff_rates',
  'hotel_staff_rates',
  'fixed_daily_costs',
]

export function r11HasValidity(lines: readonly InternalLine[]): Finding[] {
  return lines
    .filter((l) => !NO_VALIDITY_TABLES.includes(l.rateTable) && (l.validFrom === null || l.validTo === null))
    .map((l) => ({ rule: 'R11', message: `"${l.label}": the rate has no validity dates in Autoura.` }))
}

export function r11CoversWindow(
  lines: readonly { label: string; validFrom: string | null; validTo: string | null }[],
  from: string,
  to: string,
): Finding[] {
  return lines
    .filter((l) => (l.validFrom !== null && l.validFrom > from) || (l.validTo !== null && l.validTo < to))
    .map((l) => ({ rule: 'R11', message: `"${l.label}": the rate does not cover ${from} to ${to}.` }))
}

export function r12NoMargin(flags: { marginApplied: boolean; seasonPremiumApplied: boolean }): Finding[] {
  const findings: Finding[] = []
  if (flags.marginApplied !== false) findings.push({ rule: 'R12', message: 'Autoura applied a margin.' })
  if (flags.seasonPremiumApplied !== false) findings.push({ rule: 'R12', message: 'Autoura applied a seasonal premium.' })
  return findings
}

/** The rules on the figures. A build that fails one of these is refused: no draft is saved. */
export function checkFigures(draft: LedgerDraft): Finding[] {
  return [
    ...r1LinesAddUp(draft.lines, draft),
    ...r1LinesAddUp(draft.linesPublic, draft),
    ...r2LineArithmetic(draft.lines),
    ...r2Conversion(draft.lines),
    ...r2LineArithmetic(draft.linesPublic),
    ...r3Fee(draft),
    ...r4Total(draft),
    ...r6ExchangeRates(draft.lines, draft.currency, draft.builtAt),
    ...r11HasValidity(draft.lines),
    ...r11CoversWindow(draft.lines, draft.travelFrom, draft.travelTo),
    ...r12NoMargin(draft),
  ]
}

/** The rules staff can still put right on a saved draft. Any failure blocks approval. */
export function checkPresentation(draft: LedgerDraft, terms: readonly string[]): Finding[] {
  return [...r7HiddenSuppliers(draft.linesPublic, terms), ...r8OfficialSource(draft.lines)]
}

export interface RenderContext {
  now: Date
  itinerariesEnabled: boolean
  /** From `hiddenTerms()`. Required, so the check cannot be skipped by accident. */
  hiddenTerms: readonly string[]
}

/** All twelve rules on the public snapshot: run at approval and on every render. */
export function checkPublished(ledger: PublishedLedger, ctx: RenderContext): Finding[] {
  const { lines } = ledger
  return [
    ...(ledger.state === 'approved' ? [] : [{ rule: 'STATE', message: `The ledger is ${ledger.state}.` } as const]),
    ...r1LinesAddUp(lines, ledger),
    ...r2LineArithmetic(lines),
    ...r2Conversion(lines),
    ...r3Fee(ledger),
    ...r4Total(ledger),
    ...r5NotExpired(ledger.validUntil, ctx.now),
    ...r6ExchangeRates(lines, ledger.currency, ledger.builtAt),
    ...r7HiddenSuppliers(lines, ctx.hiddenTerms),
    ...r8OfficialSource(lines),
    ...r9PhaseGate(ledger.productType, ctx.itinerariesEnabled),
    ...r10TwoPeople(ledger.builtBy, ledger.approvedBy),
    ...r11CoversWindow(lines, ledger.travelFrom, ledger.travelTo),
    ...r12NoMargin(ledger),
  ]
}
