import type { LinesRequest } from './autoura-contract'
import { readResponse } from './build'
import { DRAFT_MAX_AGE_DAYS, VALIDITY_DAYS } from './config'
import { addDays, earliest, utcDate } from './dates'
import { parseCents } from './money'
import { hiddenTerms, toPublicLines, type SupplierDisplays } from './public-lines'
import { checkFigures, checkPresentation, checkPublished, type RenderContext } from './rules'
import { publishedLedgerSchema, type DisplayLedger, type Finding, type LedgerDraft, type PublishedLedger } from './types'

// What happens to a ledger after it is built (docs/01 §7, §8): approval,
// display, and the hourly comparison with Autoura. The database enforces the
// two-person rule again; these checks run before it.

export interface ApprovalInput {
  draft: LedgerDraft
  approvedBy: string
  /** How suppliers are shown now, which may have changed since the build. */
  suppliers: SupplierDisplays
  itinerariesEnabled: boolean
  now: Date
}

export type ApprovalResult = { ok: true; published: PublishedLedger } | { ok: false; findings: Finding[] }

export function approveLedger(input: ApprovalInput): ApprovalResult {
  const { draft, suppliers, now } = input
  const terms = hiddenTerms(draft.lines, suppliers)
  const { lines, linesPublic, autouraResponse: _response, ...shared } = draft
  const published: PublishedLedger = {
    ...shared,
    lines: linesPublic,
    state: 'approved',
    approvedBy: input.approvedBy,
    approvedAt: now.toISOString(),
    validUntil: validUntil(draft, now),
  }

  const findings: Finding[] = [
    ...checkFigures(draft),
    ...checkPresentation(draft, terms),
    ...checkPublished(published, { now, itinerariesEnabled: input.itinerariesEnabled, hiddenTerms: terms }),
  ]
  if (draft.state !== 'draft') findings.push({ rule: 'STATE', message: 'Only a draft can be approved.' })
  if (now.getTime() - Date.parse(draft.builtAt) > DRAFT_MAX_AGE_DAYS * 86_400_000) {
    findings.push({ rule: 'STATE', message: `The draft is more than ${DRAFT_MAX_AGE_DAYS} days old. Build it again.` })
  }
  // Checked by value: key order can change on the way through the database.
  if (!sameContent(linesPublic, toPublicLines(lines, suppliers))) {
    findings.push({ rule: 'R7', message: 'How a supplier is shown changed after the build. Build the ledger again.' })
  }
  return findings.length > 0 ? { ok: false, findings: unique(findings) } : { ok: true, published }
}

/** The earliest of the validity period, the end of the window and the first rate to run out. */
function validUntil(draft: LedgerDraft, approvedAt: Date): string {
  const ends = draft.lines.flatMap((l) => (l.validTo === null ? [] : [l.validTo]))
  return earliest([addDays(utcDate(approvedAt), VALIDITY_DAYS), draft.travelTo, ...ends])
}

export type DisplayResult =
  | { ok: true; ledger: DisplayLedger }
  /** Show PRICE_UPDATING_NOTICE, keep the page, drop the Offer, alert the team. */
  | { ok: false; findings: Finding[] }

/**
 * The only way a page, PDF or JSON-LD gets a price. Never throws and never
 * calculates: whatever is wrong with the snapshot, the price is withheld.
 */
export function ledgerForDisplay(snapshot: unknown, ctx: RenderContext): DisplayResult {
  const parsed = publishedLedgerSchema.safeParse(snapshot)
  if (!parsed.success) {
    return { ok: false, findings: [{ rule: 'STATE', message: 'The stored ledger is not readable.' }] }
  }
  const findings = checkPublished(parsed.data, ctx)
  const {
    builtBy: _builtBy,
    approvedBy: _approvedBy,
    state: _state,
    marginApplied: _margin,
    seasonPremiumApplied: _premium,
    approvedAt,
    validUntil: until,
    ...shown
  } = parsed.data
  if (approvedAt === null) findings.push({ rule: 'STATE', message: 'The ledger has no approval date.' })
  if (findings.length > 0 || approvedAt === null || until === null) return { ok: false, findings }
  return { ok: true, ledger: { ...shown, approvedAt, validUntil: until } }
}

export interface LineChange {
  lineKey: string
  label: string
  cause: 'added' | 'removed' | 'rate'
}

export type StaleCheck =
  | { result: 'same' }
  | { result: 'changed'; changes: LineChange[] }
  | { result: 'failed'; findings: Finding[] }

/**
 * Compares an approved ledger's rates with what Autoura reports now. Never
 * changes a price. Exchange rates move every day and are ignored (G20): only
 * the rate itself, in its own currency, counts.
 */
export function compareWithAutoura(
  approved: Pick<LedgerDraft, 'lines'>,
  body: unknown,
  request: LinesRequest,
): StaleCheck {
  const read = readResponse(body, request)
  if (!read.ok) return { result: 'failed', findings: read.findings }
  const { response } = read
  if (response.margin_applied || response.season_premium_applied) {
    return { result: 'failed', findings: [{ rule: 'R12', message: 'Autoura applied a margin or a premium.' }] }
  }

  const current = new Map(response.lines.map((l) => [l.line_key, l]))
  const changes: LineChange[] = []
  for (const before of approved.lines) {
    const { lineKey, label } = before
    const after = current.get(lineKey)
    current.delete(lineKey)
    if (!after) {
      changes.push({ lineKey, label, cause: 'removed' })
      continue
    }
    const sameRate =
      after.rate_id === before.rateId &&
      Date.parse(after.rate_updated_at) === Date.parse(before.rateUpdatedAt) &&
      after.quantity === before.quantity &&
      after.original.currency === before.original.currency &&
      parseCents(after.original.unit_rate) === before.original.unitRateCents
    if (!sameRate) changes.push({ lineKey, label, cause: 'rate' })
  }
  for (const added of current.values()) changes.push({ lineKey: added.line_key, label: added.label, cause: 'added' })
  return changes.length > 0 ? { result: 'changed', changes } : { result: 'same' }
}

function sameContent(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  const left = Object.entries(a)
  const right = new Map(Object.entries(b))
  return left.length === right.size && left.every(([key, value]) => right.has(key) && sameContent(value, right.get(key)))
}

/** The same rule often fails on both the internal and the public lines. */
function unique(findings: readonly Finding[]): Finding[] {
  return [...new Map(findings.map((f) => [`${f.rule} ${f.message}`, f])).values()]
}
