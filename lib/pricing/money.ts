import { FEE_RATE } from './config'

// Money is integer cents. Decimal strings are parsed digit by digit and
// exchange rates are applied with BigInt, so no amount is ever a float.

export type LedgerCurrency = 'EUR' | 'GBP' | 'USD'

const MONEY = /^(\d{1,10})\.(\d{2})$/
const RATE = /^(\d{1,9})\.(\d{1,12})$/

/** The fee as a whole percentage, so the fee itself is integer arithmetic. */
const FEE_PERCENT = Math.round(FEE_RATE * 100)

function safe(cents: number): number {
  if (!Number.isSafeInteger(cents) || cents < 0) throw new RangeError(`Not a valid amount in cents: ${cents}`)
  return cents
}

/** "1284.00" → 128400. Exactly two decimals, no sign, no separators. */
export function parseCents(value: string): number {
  const m = MONEY.exec(value)
  if (!m) throw new RangeError(`Not a two-decimal amount: "${value}"`)
  return safe(Number(`${m[1]}${m[2]}`))
}

/** quantity × unit rate, exact. */
export function multiplyCents(unitCents: number, quantity: number): number {
  return safe(safe(unitCents) * safe(quantity))
}

export function sumCents(amounts: readonly number[]): number {
  return amounts.reduce((sum, a) => safe(sum + safe(a)), 0)
}

/** Applies a decimal-string exchange rate, rounded half-up to the cent. */
export function convertCents(cents: number, rate: string): number {
  const m = RATE.exec(rate)
  if (!m) throw new RangeError(`Not a decimal exchange rate: "${rate}"`)
  const scale = 10n ** BigInt(m[2]!.length)
  const product = BigInt(safe(cents)) * BigInt(`${m[1]}${m[2]}`)
  return safe(Number((product * 2n + scale) / (scale * 2n)))
}

/** The booking and service fee on an operator subtotal, rounded half-up once. */
export function feeOn(subtotalCents: number): number {
  const scaled = safe(safe(subtotalCents) * FEE_PERCENT + 50)
  return (scaled - (scaled % 100)) / 100
}

/** A rate's own currency before conversion, as well as the three ledger currencies. */
export type RateCurrency = LedgerCurrency | 'EGP'

const SYMBOL: Record<RateCurrency, string> = { EUR: '€', GBP: '£', USD: 'US$', EGP: 'EGP\u00a0' }

/** The one shared formatter: €1,284.00 · £1,284.00 · US$1,284.00 · EGP 700.00. */
export function formatMoney(cents: number, currency: RateCurrency): string {
  const digits = String(safe(cents)).padStart(3, '0')
  const whole = digits.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, ',')
  return `${SYMBOL[currency]}${whole}.${digits.slice(-2)}`
}
