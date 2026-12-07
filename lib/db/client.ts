import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * The server's own connection. Its key must never reach the browser. It can
 * read prices and save drafts; the database refuses an approval from it.
 */
export function serverDb(): SupabaseClient {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are not set (see .env.example).')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
