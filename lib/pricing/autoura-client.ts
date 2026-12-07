import 'server-only'
import type { LinesRequest } from './autoura-contract'

// Reads lines from A1, a read-only call in Autoura's agent API (docs/01 §4). Called by
// staff builds and the hourly check, never while a visitor loads a page.

const TIMEOUT_MS = 10_000

export type AutouraFailureKind =
  | 'key_rejected'
  | 'not_found'
  | 'bad_request'
  | 'rate_limited'
  | 'unreachable'
  | 'unexpected'

export type AutouraResult =
  | { ok: true; body: unknown }
  | { ok: false; kind: AutouraFailureKind; message: string }

export type FetchLines = (request: LinesRequest) => Promise<AutouraResult>

export interface AutouraClientOptions {
  /** Autoura's origin, e.g. https://autoura.example */
  origin: string
  /** An agent token made in Autoura under Settings › AI agents. Expires after 90 days. */
  key: string
  fetch?: typeof fetch
  timeoutMs?: number
}

export function createAutouraClient(options: AutouraClientOptions): FetchLines {
  const { origin, key, fetch: send = fetch, timeoutMs = TIMEOUT_MS } = options
  const base = new URL('/api/v1/rates/tours/', origin)
  const local = base.hostname === 'localhost' || base.hostname === '127.0.0.1'
  if (base.protocol !== 'https:' && !local) throw new Error('The Autoura origin must use https.')

  return async ({ tour, ...query }) => {
    const url = new URL(`${encodeURIComponent(tour)}/lines`, base)
    for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value))

    try {
      // The timeout covers reading the body too. Redirects are refused so the
      // key is only ever sent to Autoura.
      const response = await send(url, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${key}` },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      })
      const raw = await response.text()
      if (response.status !== 200) return failure(response.status, raw)
      const answer = field(raw, 'data')
      if (answer === undefined) return { ok: false, kind: 'unexpected', message: 'Autoura did not return the data expected.' }
      return { ok: true, body: answer }
    } catch (error) {
      const timedOut = error instanceof Error && error.name === 'TimeoutError'
      return {
        ok: false,
        kind: 'unreachable',
        message: timedOut ? `Autoura did not answer within ${timeoutMs / 1000} seconds.` : 'Autoura could not be reached.',
      }
    }
  }
}

function failure(status: number, raw: string): AutouraResult {
  const reason = errorText(raw)
  switch (status) {
    case 400:
      return { ok: false, kind: 'bad_request', message: `Autoura refused the request: ${reason}` }
    case 401:
    case 403:
      return { ok: false, kind: 'key_rejected', message: `Autoura key rejected: ${reason}` }
    case 404:
      return { ok: false, kind: 'not_found', message: `Autoura could not find the tour or tier: ${reason}` }
    case 429:
      return { ok: false, kind: 'rate_limited', message: 'Autoura is receiving too many requests. Try again in a minute.' }
    default:
      return status >= 500
        ? { ok: false, kind: 'unreachable', message: `Autoura failed with status ${status}: ${reason}` }
        : { ok: false, kind: 'unexpected', message: `Autoura answered with unexpected status ${status}.` }
  }
}

/** Autoura's errors are `{ error: { code, message } }`. */
function errorText(raw: string): string {
  const error = field(raw, 'error')
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return error.message.slice(0, 300)
  }
  return 'no reason given.'
}

/** One field of a JSON object, or undefined when there is none. */
function field(raw: string, name: string): unknown {
  try {
    const body: unknown = JSON.parse(raw)
    return typeof body === 'object' && body !== null ? (body as Record<string, unknown>)[name] : undefined
  } catch {
    return undefined
  }
}
