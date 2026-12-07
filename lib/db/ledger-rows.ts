import type { SupplierDisplay, Finding, LedgerDraft } from '@/lib/pricing/types'

// Between a ledger in code and its row in `ledgers` or `published_ledgers`
// (supabase/migrations). Field for field; nothing is calculated here.

type Row = Record<string, unknown>

/** A draft as it is saved. The database sets the id, the state and the approval. */
export function toDraftRow(draft: LedgerDraft, blockers: readonly Finding[]) {
  return {
    product_id: draft.productId,
    product_type: draft.productType,
    window_id: draft.windowId,
    travel_from: draft.travelFrom,
    travel_to: draft.travelTo,
    pax: draft.pax,
    passport_basis: draft.passportBasis,
    currency: draft.currency,
    version: draft.version,
    lines: draft.lines,
    lines_public: draft.linesPublic,
    subtotal_cents: draft.subtotalCents,
    fee_rate: draft.feeRate,
    fee_cents: draft.feeCents,
    total_cents: draft.totalCents,
    margin_applied: draft.marginApplied,
    season_premium_applied: draft.seasonPremiumApplied,
    blockers,
    autoura_response: draft.autouraResponse,
    built_by: draft.builtBy,
    built_at: draft.builtAt,
  }
}

function shared(row: Row) {
  return {
    version: row.version,
    productId: row.product_id,
    productType: row.product_type,
    windowId: row.window_id,
    travelFrom: row.travel_from,
    travelTo: row.travel_to,
    pax: row.pax,
    passportBasis: row.passport_basis,
    currency: row.currency,
    lines: row.lines,
    subtotalCents: row.subtotal_cents,
    feeRate: row.fee_rate,
    feeCents: row.fee_cents,
    totalCents: row.total_cents,
    marginApplied: row.margin_applied,
    seasonPremiumApplied: row.season_premium_applied,
    state: row.state,
    builtBy: row.built_by,
    builtAt: instant(row.built_at),
    approvedBy: row.approved_by,
    approvedAt: instant(row.approved_at),
    validUntil: row.valid_until,
  }
}

/** A draft read back for approval. Written by toDraftRow, and frozen since. */
export function fromDraftRow(row: Row): LedgerDraft {
  return { ...shared(row), linesPublic: row.lines_public, autouraResponse: row.autoura_response } as LedgerDraft
}

/** For ledgerForDisplay(), which checks it: the snapshot is not trusted here. */
export function fromPublishedRow(row: Row): { snapshot: unknown; hiddenTerms: string[] } {
  const { hidden_terms: terms } = row
  if (!Array.isArray(terms)) throw new Error('published_ledgers returned no hidden_terms.')
  return { snapshot: shared(row), hiddenTerms: terms.map(String) }
}

export function fromSupplierRow(row: Row): SupplierDisplay {
  return {
    supplierId: String(row.autoura_supplier_id),
    showByName: row.show_by_name === true,
    label: typeof row.label === 'string' ? row.label : null,
  }
}

/** The database writes "+00:00"; ledgers use "Z". */
function instant(value: unknown): string | null {
  return typeof value === 'string' ? new Date(value).toISOString() : null
}
