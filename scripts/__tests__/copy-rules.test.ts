import { describe, expect, it } from 'vitest'
import { checkText } from '../copy-rules.mjs'

const errorsIn = (text: string) => checkText(text).filter(f => f.level === 'error').map(f => f.rule)
const warningsIn = (text: string) => checkText(text).filter(f => f.level === 'warn').map(f => f.rule)

describe('copy rules', () => {
  it.each([
    ['The net cost of the guide', 'net-cost'],
    ['We show our cost', 'our-cost'],
    ['The real cost of Egypt', 'real-cost'],
    ['the TRUE COST of a tour', 'true-cost'],
    ['An unforgettable morning', 'unforgettable'],
    ['A tailor-made trip', 'tailor-made'],
    ['A tailor made trip', 'tailor-made'],
    ['Saqqara is a hidden gem', 'hidden-gem'],
    ['A once-in-a-lifetime view', 'once-in-a-lifetime'],
    ['Our exclusive deal', 'exclusive-deal'],
    ['Only 3 left for December', 'only-n-left'],
    ['only two seats remaining', 'only-n-left'],
    ['Hurry, prices go up', 'hurry'],
    ['Limited-time offer', 'hurry'],
  ])('fails on %j', (text, rule) => {
    expect(errorsIn(text)).toContain(rule)
  })

  it.each([
    'Booking and service fee · 13% of operator subtotal',
    'Operator rates include the operator\'s earnings.',
    'Valid until 23 Nov 2026',
    'The morning at Saqqara starts at 08:00, before the tour buses.',
    'Tailoring the route to the light',
  ])('passes %j', text => {
    expect(errorsIn(text)).toEqual([])
  })

  it('warns on "cost" and lets the ignore mark silence the warning only', () => {
    expect(warningsIn('What does it cost?')).toEqual(['cost'])
    expect(warningsIn('const costBreakdown = 1 // not copy')).toEqual([])
    expect(warningsIn('totalCost: number // copy-lint-ignore')).toEqual([])
    expect(warningsIn('the costs of a trip // copy-lint-ignore')).toEqual([])
    expect(errorsIn('the net cost // copy-lint-ignore')).toEqual(['net-cost'])
  })

  it('reports 1-based line numbers', () => {
    const [finding] = checkText('first line\nan unforgettable second line')
    expect(finding?.line).toBe(2)
  })
})
