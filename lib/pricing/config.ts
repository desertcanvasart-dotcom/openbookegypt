/**
 * The booking and service fee. One code constant, applied once to the operator
 * subtotal (opening prompt §1). Changing it needs a release and a dated notice.
 */
export const FEE_RATE = 0.13

/** Days an approved price stays up, counted from its approval (G19). */
export const VALIDITY_DAYS = 14

/** A draft older than this cannot be approved: build it again (G21). Also in the database. */
export const DRAFT_MAX_AGE_DAYS = 2

/** Oldest exchange rate a ledger may be built with. Proposed, awaiting the owner (OI-06). */
export const FX_MAX_AGE_DAYS = 2

export const MIN_PAX = 1
export const MAX_PAX = 6

/** The three ledgers built per group size and window (G14): passport basis and currency. */
export const PRICE_BASES = [
  { passportBasis: 'eu', currency: 'EUR' },
  { passportBasis: 'other', currency: 'GBP' },
  { passportBasis: 'other', currency: 'USD' },
] as const

/** Shown in place of any price that fails a check or expires. Exact wording. */
export const PRICE_UPDATING_NOTICE = 'This price is being updated. Request a dated, itemised quote.'

/** Itineraries stay off unless the flag is exactly "true" (R9). */
export function phaseBItinerariesEnabled(): boolean {
  return process.env.PHASE_B_ITINERARIES === 'true'
}
