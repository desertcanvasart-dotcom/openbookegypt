import { describe, expect, it } from 'vitest'
import { convertCents, feeOn, formatMoney, multiplyCents, parseCents, sumCents } from '../money'

describe('money', () => {
  it('parses two-decimal strings only', () => {
    expect(parseCents('1284.00')).toBe(128400)
    expect(parseCents('0.07')).toBe(7)
    for (const bad of ['12', '12.5', '12.345', '-1.00', '1,284.00', ' 1.00', '1e3', '', 'NaN']) {
      expect(() => parseCents(bad), bad).toThrow(RangeError)
    }
  })

  it('converts with the stated rate, half-up to the cent', () => {
    expect(convertCents(70000, '0.01851852')).toBe(1296)
    expect(convertCents(6000, '0.92592593')).toBe(5556)
    expect(convertCents(100, '0.125')).toBe(13) // 12.5 cents
    expect(convertCents(100, '0.12499999')).toBe(12)
    // 1.005 is just under 1.005 as a float and would round down.
    expect(convertCents(100, '1.005')).toBe(101)
    expect(() => convertCents(100, '1')).toThrow(RangeError)
  })

  it('rounds the fee half-up once', () => {
    expect(feeOn(1250)).toBe(163) // €12.50 → 1.625 → €1.63
    expect(feeOn(12593)).toBe(1637)
    expect(feeOn(26480)).toBe(3442)
    expect(feeOn(0)).toBe(0)
  })

  it('refuses fractions, negatives and overflow', () => {
    expect(() => multiplyCents(10.5, 2)).toThrow(RangeError)
    expect(() => sumCents([100, -1])).toThrow(RangeError)
    expect(() => multiplyCents(Number.MAX_SAFE_INTEGER, 2)).toThrow(RangeError)
  })

  it('formats the three currencies', () => {
    expect(formatMoney(128400, 'EUR')).toBe('€1,284.00')
    expect(formatMoney(128400, 'GBP')).toBe('£1,284.00')
    expect(formatMoney(128400, 'USD')).toBe('US$1,284.00')
    expect(formatMoney(5, 'USD')).toBe('US$0.05')
    expect(formatMoney(123456789, 'EUR')).toBe('€1,234,567.89')
  })
})
