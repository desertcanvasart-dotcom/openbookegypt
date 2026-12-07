import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { approveLedger } from '@/lib/pricing/lifecycle'
import type { Finding, LedgerDraft } from '@/lib/pricing/types'
import { fromDraftRow, fromPublishedRow, fromSupplierRow, toDraftRow } from './ledger-rows'

// Saving, approving and reading ledgers. The database enforces the two-person
// rule and freezes the figures whatever this code does.

/** `server` is serverDb(). Replaces the earlier draft of the same price. Returns its id. */
export async function saveDraft(server: SupabaseClient, draft: LedgerDraft, blockers: readonly Finding[]): Promise<string> {
  const { data, error } = await server.from('ledgers').insert(toDraftRow(draft, blockers)).select('id').single()
  if (error) throw new Error(`The draft was not saved: ${error.message}`)
  return String(data.id)
}

export type ApproveResult = { ok: true; validUntil: string } | { ok: false; findings: Finding[] }

/**
 * `person` is a connection signed in as the approver, never serverDb(). All
 * twelve rules run here first; the database then checks who is approving.
 */
export async function approveDraft(
  person: SupabaseClient,
  id: string,
  approvedBy: string,
  itinerariesEnabled: boolean,
): Promise<ApproveResult> {
  const [ledger, displays] = await Promise.all([
    person.from('ledgers').select('*').eq('id', id).single(),
    person.from('supplier_display').select('*'),
  ])
  if (ledger.error || displays.error) throw new Error('The draft could not be read.')
  const checked = approveLedger({
    draft: fromDraftRow(ledger.data),
    approvedBy,
    suppliers: displays.data.map(fromSupplierRow),
    itinerariesEnabled,
    now: new Date(),
  })
  if (!checked.ok) return checked
  const { data, error } = await person.rpc('approve_ledger', { p_id: id })
  if (error) return { ok: false, findings: [{ rule: 'STATE', message: error.message }] }
  return { ok: true, validUntil: String(data) }
}

/** Every price now on show for a product, to pass through ledgerForDisplay(). */
export async function publishedLedgers(server: SupabaseClient, productSlug: string) {
  const { data, error } = await server.from('published_ledgers').select('*').eq('product_slug', productSlug)
  if (error) throw new Error(`Prices could not be read: ${error.message}`)
  return data.map((row) => ({ id: String(row.id), ...fromPublishedRow(row) }))
}
