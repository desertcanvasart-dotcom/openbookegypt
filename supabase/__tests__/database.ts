import { readdirSync, readFileSync } from 'node:fs'
import { PGlite, type Transaction } from '@electric-sql/pglite'

// The real migrations on an in-memory Postgres, with a small stand-in for what
// Supabase provides: its API roles, auth.users, auth.uid() and auth.jwt(). New
// objects are open to every API role, as on an older Supabase project, so the
// tests fail if a migration forgets to close something.

const SUPABASE = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`
const MIGRATIONS = new URL('../migrations/', import.meta.url)

export async function openDatabase(): Promise<PGlite> {
  const db = new PGlite()
  await db.exec(SUPABASE)
  for (const file of readdirSync(MIGRATIONS).sort()) await db.exec(readFileSync(new URL(file, MIGRATIONS), 'utf8'))
  return db
}

export type Caller = { role: 'anon' | 'service_role' } | { role: 'authenticated'; sub: string; aal: 'aal1' | 'aal2' }

/** Runs one request the way Supabase's API does: one transaction, one role, the caller's claims. */
export function as<T>(db: PGlite, caller: Caller, run: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(caller)])
    await tx.exec(`set local role ${caller.role}`)
    return run(tx)
  })
}
