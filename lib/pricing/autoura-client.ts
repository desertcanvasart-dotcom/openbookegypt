import 'server-only'
import { CONTRACT_VERSION, type LinesRequest } from './autoura-contract'

// Reads lines from Autoura's read-only endpoint A1 (docs/01 §4). Called by
// staff builds and the hourly check, never while a visitor loads a page.

const TIMEOUT_MS = 10_000

export type AutouraFailureKind =
  | 'key_rejected'
  | 'not_found'
  | 'contract_changed'
  | 'bad_request'
  | 'unreachable'
  | 'unexpected'

export type AutouraResult =
  | { ok: true; body: unknown }
  | { ok: false; kind: AutouraFailureKind; message: string }

export type FetchLines = (request: LinesRequest) => Promise<AutouraResult>

export interface AutouraClientOptions {
  /** Autoura's origin, e.g. https://autoura.example */
  origin: string
  key: string
  fetch?: typeof fetch
  timeoutMs?: number
}

export function createAutouraClient(options: AutouraClientOptions): FetchLines {
  const { origin, key, fetch: send = fetch, timeoutMs = TIMEOUT_MS } = options
  const base = new URL('/api/openbook/v1/lines', origin)
  const local = base.hostname === 'localhost' || base.hostname === '127.0.0.1'
  if (base.protocol !== 'https:' && !local) throw new Error('The Autoura origin must use https.')

  return async (request) => {
    const url = new URL(base)
    for (const [name, value] of Object.entries(request)) url.searchParams.set(name, String(value))

    try {
      // The timeout covers reading the body too. Redirects are refused so the
      // key is only ever sent to Autoura.
      const response = await send(url, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${key}`,
          'X-Contract-Version': String(CONTRACT_VERSION),
        },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      })
      const raw = await response.text()
      if (response.status !== 200) return failure(response.status, raw, request)
      try {
        return { ok: true, body: JSON.parse(raw) as unknown }
      } catch {
        return { ok: false, kind: 'unexpected', message: 'Autoura did not return valid JSON.' }
      }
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

function failure(status: number, raw: string, request: LinesRequest): AutouraResult {
  switch (status) {
    case 401:
    case 403:
      return { ok: false, kind: 'key_rejected', message: 'Autoura key rejected.' }
    case 404:
      return { ok: false, kind: 'not_found', message: `Autoura has no tour ${request.tour} at tier "${request.tier}".` }
    case 409:
      return { ok: false, kind: 'contract_changed', message: 'Autoura contract changed.' }
    case 422:
      return { ok: false, kind: 'bad_request', message: `Autoura refused the request: ${errorText(raw)}` }
    default:
      return status >= 500
        ? { ok: false, kind: 'unreachable', message: `Autoura failed with status ${status}.` }
        : { ok: false, kind: 'unexpected', message: `Autoura answered with unexpected status ${status}.` }
  }
}

function errorText(raw: string): string {
  try {
    const body: unknown = JSON.parse(raw)
    if (typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string') {
      return body.error.slice(0, 300)
    }
  } catch {
    // fall through
  }
  return 'no reason given.'
}
