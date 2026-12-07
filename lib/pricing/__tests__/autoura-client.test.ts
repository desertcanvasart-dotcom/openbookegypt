import { describe, expect, it, vi } from 'vitest'
import { createAutouraClient } from '../autoura-client'
import { requestFor } from './fixtures'

const KEY = 'aut_agent_fixture'
const request = requestFor(2, 'USD')

function client(send: typeof fetch, timeoutMs?: number) {
  return createAutouraClient({ origin: 'https://autoura.example', key: KEY, fetch: send, ...(timeoutMs ? { timeoutMs } : {}) })
}

it('asks for exactly one ledger, with the key in the header only', async () => {
  const send = vi.fn<typeof fetch>(async () => Response.json({ data: { hello: 1 } }))
  expect(await client(send)(request)).toEqual({ ok: true, body: { hello: 1 } })
  const [url, init] = send.mock.calls[0]!
  expect(String(url)).toBe(
    `https://autoura.example/api/v1/rates/tours/${request.tour}/lines?tier=standard&pax=2&from=2026-12-01&to=2027-02-28&basis=other&currency=USD`,
  )
  expect(init).toMatchObject({ redirect: 'error', cache: 'no-store', headers: { Authorization: `Bearer ${KEY}` } })
})

describe('failures', () => {
  it.each([
    [400, 'bad_request'],
    [401, 'key_rejected'],
    [403, 'key_rejected'],
    [404, 'not_found'],
    [429, 'rate_limited'],
    [500, 'unreachable'],
    [503, 'unreachable'],
    [204, 'unexpected'],
    [409, 'unexpected'],
  ])('status %i is %s', async (status, kind) => {
    const body = status === 204 ? null : JSON.stringify({ error: { code: 'any', message: 'Reason from Autoura.' } })
    const result = await client(async () => new Response(body, { status }))(request)
    expect(result).toMatchObject({ ok: false, kind })
    if ([400, 401, 403, 404, 503].includes(status)) expect(result).toMatchObject({ message: expect.stringContaining('Reason from Autoura.') })
  })

  it.each(['<html>', 'null', '{}', '{"lines":[]}'])('reports an answer with no data: %s', async (raw) => {
    expect(await client(async () => new Response(raw))(request)).toMatchObject({ ok: false, kind: 'unexpected' })
  })

  it('reports a network error without repeating its details', async () => {
    const result = await client(async () => {
      throw new TypeError(`failed with ${KEY}`)
    })(request)
    expect(result).toEqual({ ok: false, kind: 'unreachable', message: 'Autoura could not be reached.' })
  })

  it('gives up after the timeout', async () => {
    const hang: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason)))
    expect(await client(hang, 20)(request)).toMatchObject({ ok: false, kind: 'unreachable', message: expect.stringContaining('did not answer') })
  })
})

it('refuses to send the key over plain http', () => {
  expect(() => createAutouraClient({ origin: 'http://autoura.example', key: KEY })).toThrow(/https/)
  expect(() => createAutouraClient({ origin: 'http://localhost:3000', key: KEY })).not.toThrow()
})
