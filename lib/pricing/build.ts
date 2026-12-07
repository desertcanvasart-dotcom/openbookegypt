import { createHash } from 'node:crypto'
import type { AutouraFailureKind, FetchLines } from './autoura-client'
import { linesResponseSchema, type AutouraLine, type LinesRequest, type LinesResponse } from './autoura-contract'
import { FEE_RATE, MAX_PAX, MIN_PAX, PRICE_BASES } from './config'
import { feeOn, parseCents, sumCents } from './money'
import { hiddenTerms, toPublicLines, type SupplierDisplays } from './public-lines'
import { checkFigures, checkPresentation, r9PhaseGate } from './rules'
import type { Finding, InternalLine, LedgerDraft, LineBasis, LineStatus, Product, TravelWindow } from './types'

// The only code that calculates a price (docs/01 §6). Staff trigger it on the
// server; the result is a draft that a second person has to approve.

export interface BuildInput {
  product: Product
  window: TravelWindow
  request: LinesRequest
  /** Autoura's answer as received, not yet trusted. */
  body: unknown
  /** By line key. A component nobody has marked confirmed is provisional. */
  lineStatus: Readonly<Record<string, LineStatus>>
  suppliers: SupplierDisplays
  builtBy: string
  itinerariesEnabled: boolean
  now: Date
}

export type BuildResult =
  | { ok: true; draft: LedgerDraft; blockers: Finding[] }
  | { ok: false; findings: Finding[] }

/** Autoura's answer, checked against the contract and against what was asked (docs/01 §4.4). */
export function readResponse(
  body: unknown,
  request: LinesRequest,
): { ok: true; response: LinesResponse } | { ok: false; findings: Finding[] } {
  const parsed = linesResponseSchema.safeParse(body)
  if (!parsed.success) {
    return {
      ok: false,
      findings: parsed.error.issues.map((i) => ({
        rule: 'RESPONSE',
        message: `Unexpected answer from Autoura at ${i.path.join('.') || 'the top level'}: ${i.message}`,
      })),
    }
  }

  const response = parsed.data
  const findings: Finding[] = []
  const fail = (message: string) => findings.push({ rule: 'RESPONSE', message })

  if (!response.complete || response.holes.length > 0) {
    fail('Autoura could not price every component.')
    for (const hole of response.holes) fail(hole.message)
  }
  const { tour, ...asked } = request
  if (response.tour.id.toLowerCase() !== tour.toLowerCase()) fail('Autoura answered for another tour.')
  for (const name of Object.keys(asked) as (keyof typeof asked)[]) {
    if (response.request[name] !== asked[name]) fail(`Autoura answered for another ${name}: ${response.request[name]}.`)
  }
  if (response.lines.length === 0) fail('Autoura returned no lines.')
  if (new Set(response.lines.map((l) => l.line_key)).size !== response.lines.length) fail('Autoura repeated a line.')
  for (const line of response.lines) {
    const problem = quantityProblem(line, request.pax)
    if (problem) fail(`"${line.label}": ${problem}`)
  }
  return findings.length > 0 ? { ok: false, findings } : { ok: true, response }
}

/**
 * The quantity has to follow from the group size (tech spec §3.2). This catches
 * lines priced for a different number of travellers, which add up perfectly.
 */
function quantityProblem(line: AutouraLine, pax: number): string | null {
  switch (line.quantity_rule) {
    case 'per_person':
      return line.quantity === pax ? null : `priced for ${line.quantity} travellers, not ${pax}.`
    case 'per_group':
      return line.quantity === 1 ? null : `a group line counted ${line.quantity} times.`
    case 'per_vehicle':
      if (!line.vehicle) return 'a vehicle line with no vehicle.'
      return line.vehicle.capacity_max * line.quantity >= pax ? null : `the vehicle does not seat ${pax}.`
    case 'per_unit':
      return null
  }
}

export function buildLedger(input: BuildInput): BuildResult {
  const { product, window, request, suppliers, now } = input
  const read = readResponse(input.body, request)
  if (!read.ok) return read
  const { response } = read

  const lines = response.lines.map((l) => toInternalLine(l, input.lineStatus[l.line_key] ?? 'provisional'))
  let subtotalCents: number
  let feeCents: number
  let totalCents: number
  try {
    subtotalCents = sumCents(lines.map((l) => l.amountCents))
    feeCents = feeOn(subtotalCents)
    totalCents = sumCents([subtotalCents, feeCents])
  } catch {
    return { ok: false, findings: [{ rule: 'RESPONSE', message: 'The amounts are too large to be a price.' }] }
  }

  const content = {
    productId: product.id,
    productType: product.type,
    windowId: window.id,
    travelFrom: window.from,
    travelTo: window.to,
    pax: request.pax,
    passportBasis: request.basis,
    currency: request.currency,
    lines,
    linesPublic: toPublicLines(lines, suppliers),
    subtotalCents,
    feeRate: FEE_RATE,
    feeCents,
    totalCents,
    marginApplied: response.margin_applied,
    seasonPremiumApplied: response.season_premium_applied,
  }
  const draft: LedgerDraft = {
    ...content,
    version: contentHash(content),
    state: 'draft',
    builtBy: input.builtBy,
    builtAt: now.toISOString(),
    approvedBy: null,
    approvedAt: null,
    validUntil: null,
    autouraResponse: response,
  }

  const refused = checkFigures(draft)
  if (request.from !== window.from || request.to !== window.to) {
    refused.push({ rule: 'RESPONSE', message: 'The request was for other travel dates than the window.' })
  }
  refused.push(...r9PhaseGate(product.type, input.itinerariesEnabled))
  if (refused.length > 0) return { ok: false, findings: refused }
  return { ok: true, draft, blockers: checkPresentation(draft, hiddenTerms(lines, suppliers)) }
}

function toInternalLine(line: AutouraLine, status: LineStatus): InternalLine {
  return {
    lineKey: line.line_key,
    rateTable: line.rate_table,
    rateId: line.rate_id,
    rateUpdatedAt: line.rate_updated_at,
    serviceCode: line.service_code,
    label: line.label,
    basis: basisOf(line),
    supplier: line.supplier,
    quantityRule: line.quantity_rule,
    quantity: line.quantity,
    vehicle: line.vehicle && {
      type: line.vehicle.type,
      capacityMin: line.vehicle.capacity_min,
      capacityMax: line.vehicle.capacity_max,
    },
    original: { currency: line.original.currency, unitRateCents: parseCents(line.original.unit_rate) },
    fx: line.fx && {
      from: line.fx.from,
      to: line.fx.to,
      rate: line.fx.rate,
      source: line.fx.source,
      rateDate: line.fx.rate_date,
    },
    unitRateCents: parseCents(line.unit_rate),
    amountCents: parseCents(line.amount),
    validFrom: line.valid_from,
    validTo: line.valid_to,
    officialUrl: line.official_url,
    status,
  }
}

/**
 * Where a figure comes from (C16). A guide or vehicle bought from another
 * company is a supplier rate, so the page never calls it Capital's own.
 */
function basisOf(line: AutouraLine): LineBasis {
  if (line.rate_table === 'entrance_fees') return 'government'
  if (line.supplier || line.rate_table === 'meal_rates' || line.rate_table === 'activity_rates') return 'supplier'
  return 'capital'
}

/** The same content always has the same version, whatever the order of its keys. */
function contentHash(content: unknown): string {
  const canonical = JSON.stringify(content, (_key, value: unknown) =>
    value !== null && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
      : value,
  )
  return createHash('sha256').update(canonical).digest('hex')
}

export interface BuildAllInput {
  product: Product
  windows: readonly TravelWindow[]
  lineStatus: Readonly<Record<string, LineStatus>>
  suppliers: SupplierDisplays
  builtBy: string
  itinerariesEnabled: boolean
  now: () => Date
  fetchLines: FetchLines
}

export interface BuildAttempt {
  request: LinesRequest
  windowId: string
  result: BuildResult | { ok: false; autoura: AutouraFailureKind; findings: Finding[] }
}

/** Every group size × window × currency. One failure never stops the others. */
export async function buildProductLedgers(input: BuildAllInput): Promise<BuildAttempt[]> {
  const { product, windows, lineStatus, suppliers, builtBy, itinerariesEnabled } = input
  if (product.minPax < MIN_PAX || product.maxPax > MAX_PAX || product.minPax > product.maxPax) {
    throw new RangeError(`Product ${product.id} has group sizes outside ${MIN_PAX} to ${MAX_PAX}.`)
  }
  const attempts: BuildAttempt[] = []
  for (const window of windows) {
    for (let pax = product.minPax; pax <= product.maxPax; pax++) {
      attempts.push(
        ...(await Promise.all(
          PRICE_BASES.map(async ({ passportBasis, currency }): Promise<BuildAttempt> => {
            const request: LinesRequest = {
              tour: product.autouraTourId,
              tier: product.autouraTier,
              pax,
              from: window.from,
              to: window.to,
              basis: passportBasis,
              currency,
            }
            const answer = await input.fetchLines(request)
            const result: BuildAttempt['result'] = answer.ok
              ? buildLedger({
                  product,
                  window,
                  request,
                  body: answer.body,
                  lineStatus,
                  suppliers,
                  builtBy,
                  itinerariesEnabled,
                  now: input.now(),
                })
              : { ok: false, autoura: answer.kind, findings: [{ rule: 'RESPONSE', message: answer.message }] }
            return { request, windowId: window.id, result }
          }),
        )),
      )
    }
  }
  return attempts
}
