import type { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { fromDraftRow, fromPublishedRow, toDraftRow } from '@/lib/db/ledger-rows'
import { draftFor, EXTRAS_SUPPLIER, LUNCH_SUPPLIER, PRODUCT, requestFor, responseFor, SUPPLIERS } from '@/lib/pricing/__tests__/fixtures'
import { VALIDITY_DAYS } from '@/lib/pricing/config'
import { addDays, utcDate } from '@/lib/pricing/dates'
import { approveLedger, ledgerForDisplay } from '@/lib/pricing/lifecycle'
import { hiddenTerms } from '@/lib/pricing/public-lines'
import type { LedgerDraft } from '@/lib/pricing/types'
import { as, openDatabase, type Caller } from './database'

const id = (n: number) => `40000000-0000-4000-8000-00000000000${n}`
const HUSSEIN = id(1)
const ADHAM = id(2)
const ADMIN = id(3)
const LEFT = id(4)
const STRANGER = id(5)
const PRODUCT_ID = id(6)
const WINDOW_ID = id(7)

const person = (sub: string, aal: 'aal1' | 'aal2' = 'aal2'): Caller => ({ role: 'authenticated', sub, aal })
const SERVER: Caller = { role: 'service_role' }
const ANON: Caller = { role: 'anon' }

// The database uses its own clock, so the fixture is moved to today.
const TODAY = utcDate(new Date())
const WINDOW = { id: WINDOW_ID, from: TODAY, to: addDays(TODAY, 60) }

function draft(over: { validTo?: string; to?: string; pax?: number } = {}): LedgerDraft {
  const pax = over.pax ?? 2
  const window = { ...WINDOW, to: over.to ?? WINDOW.to }
  const body = responseFor(pax, 'USD')
  Object.assign(body.request, { from: window.from, to: window.to })
  for (const line of body.lines) {
    if (line.fx) line.fx.rate_date = TODAY
    if (line.valid_to) line.valid_to = over.validTo ?? addDays(TODAY, 365)
  }
  return draftFor(pax, 'USD', {
    product: { ...PRODUCT, id: PRODUCT_ID },
    window,
    request: { ...requestFor(pax, 'USD'), from: window.from, to: window.to },
    body,
    builtBy: HUSSEIN,
    now: new Date(),
  })
}

let db: PGlite

beforeAll(async () => {
  db = await openDatabase()
  for (const [staff, name, role, active] of [
    [HUSSEIN, 'Fixture builder', 'editor_approver', true],
    [ADHAM, 'Fixture approver', 'editor_approver', true],
    [ADMIN, 'Fixture admin', 'admin', true],
    [LEFT, 'Fixture leaver', 'editor_approver', false],
  ] as const) {
    await db.query('insert into auth.users values ($1)', [staff])
    await db.query('insert into public.staff (id, name, role, active) values ($1, $2, $3, $4)', [staff, name, role, active])
  }
  await db.query('insert into auth.users values ($1)', [STRANGER])
  await as(db, person(HUSSEIN), async (tx) => {
    await tx.query(`insert into products (id, slug, autoura_tour_id, autoura_tier) values ($1, 'fixture-giza', $2, 'standard')`, [PRODUCT_ID, PRODUCT.autouraTourId])
    await tx.query('insert into product_windows (id, product_id, travel_from, travel_to) values ($1, $2, $3, $4)', [WINDOW_ID, PRODUCT_ID, WINDOW.from, WINDOW.to])
    for (const s of SUPPLIERS) {
      await tx.query('insert into supplier_display (autoura_supplier_id, show_by_name, label) values ($1, $2, $3)', [s.supplierId, s.showByName, s.label])
    }
  })
})

/** Saves a row the way the API does, from JSON. */
async function insert(caller: Caller, row: object): Promise<string> {
  const columns = Object.keys(row).join(', ')
  const { rows } = await as(db, caller, (tx) =>
    tx.query<{ id: string }>(
      `insert into ledgers (${columns}) select ${columns} from jsonb_populate_record(null::ledgers, $1::jsonb) returning id`,
      [JSON.stringify(row)],
    ),
  )
  return rows[0]!.id
}
const save = (d = draft(), blockers: never[] | object[] = []) => insert(SERVER, toDraftRow(d, blockers as never))
const approve = (caller: Caller, ledger: string) =>
  as(db, caller, (tx) => tx.query<{ until: string }>('select approve_ledger($1)::text as until', [ledger])).then((r) => r.rows[0]!.until)
const row = async (ledger: string) =>
  (await db.query<{ r: Record<string, unknown> }>('select to_jsonb(l) as r from public.ledgers l where id = $1', [ledger])).rows[0]!.r
const published = () =>
  as(db, SERVER, (tx) => tx.query<{ r: Record<string, unknown> }>('select to_jsonb(p) as r from published_ledgers p')).then((r) => r.rows.map((x) => x.r))
const asOwner = (sql: string, values: unknown[] = []) => db.query(sql, values)

beforeEach(async () => {
  await asOwner(`update public.ledgers set state = 'superseded' where state in ('draft', 'approved')`)
})

describe('from draft to page', () => {
  it('saves a draft, approves it by the other person, and shows the same figures', async () => {
    const built = draft()
    const ledger = await save(built)
    expect(fromDraftRow(await row(ledger))).toMatchObject({ ...built, builtAt: built.builtAt })
    expect(await published()).toEqual([])

    const inCode = approveLedger({ draft: built, approvedBy: ADHAM, suppliers: SUPPLIERS, itinerariesEnabled: false, now: new Date() })
    if (!inCode.ok) throw new Error(JSON.stringify(inCode.findings))
    const until = await approve(person(ADHAM), ledger)
    expect(until).toBe(addDays(TODAY, VALIDITY_DAYS))
    expect(until).toBe(inCode.published.validUntil)

    const [shown] = await published()
    const { snapshot, hiddenTerms: terms } = fromPublishedRow(shown!)
    expect([...terms].sort()).toEqual(hiddenTerms(built.lines, SUPPLIERS).sort())
    const display = ledgerForDisplay(snapshot, { now: new Date(), itinerariesEnabled: false, hiddenTerms: terms })
    if (!display.ok) throw new Error(JSON.stringify(display.findings))
    expect(display.ledger).toMatchObject({ totalCents: 18306, feeCents: 2106, subtotalCents: 16200, version: built.version })
    const { hidden_terms: _terms, ...rest } = shown!
    for (const s of [LUNCH_SUPPLIER, EXTRAS_SUPPLIER]) {
      expect(JSON.stringify(rest)).not.toContain(s.id)
      expect(JSON.stringify(rest)).not.toContain(s.name)
    }
  })

  it('never lets a price outlive a rate', async () => {
    expect(await approve(person(ADHAM), await save(draft({ validTo: addDays(TODAY, 60) })))).toBe(addDays(TODAY, 14))
    await asOwner(`update public.ledgers set state = 'superseded' where state = 'approved'`)
    const short = { ...draft(), lines: draft().lines.map((l) => ({ ...l, validTo: l.validTo && addDays(TODAY, 3) })) }
    expect(await approve(person(ADHAM), await save(short))).toBe(addDays(TODAY, 3))
    const over = { ...draft(), lines: draft().lines.map((l) => ({ ...l, validTo: l.validTo && addDays(TODAY, -1) })) }
    const expired = await save(over)
    await expect(approve(person(ADHAM), expired)).rejects.toThrow(/R5/)
  })

  it('replaces the old draft, and the old price only on approval', async () => {
    const first = await save()
    await approve(person(ADHAM), first)
    const second = await save()
    const third = await save()
    expect((await row(first)).state).toBe('approved')
    expect((await row(second)).state).toBe('superseded')
    await approve(person(ADHAM), third)
    expect((await row(first)).state).toBe('superseded')
    expect(await published()).toHaveLength(1)
    await expect(approve(person(ADHAM), second)).rejects.toThrow(/Only a draft/)
  })

  it('keeps the live price when the approval of its replacement is refused', async () => {
    const live = await save()
    await approve(person(ADHAM), live)
    const bad = await save(draft(), [{ rule: 'R8', message: 'no link' }])
    await expect(approve(person(ADHAM), bad)).rejects.toThrow(/open problems/)
    expect((await row(live)).state).toBe('approved')
  })
})

describe('who can approve', () => {
  it.each<[string, Caller, RegExp]>([
    ['the builder', person(HUSSEIN), /R10/],
    ['the other approver without a second factor', person(ADHAM, 'aal1'), /second factor/],
    ['an admin', person(ADMIN), /Only an approver/],
    ['someone who has left', person(LEFT), /Only an approver/],
    ['a signed-in stranger', person(STRANGER), /Only an approver/],
    ['the server', SERVER, /permission denied/],
    ['a visitor', ANON, /permission denied/],
  ])('not %s', async (_who, caller, why) => {
    const ledger = await save()
    await expect(approve(caller, ledger)).rejects.toThrow(why)
    expect((await row(ledger)).state).toBe('draft')
  })

  it('not even the database owner, by a bare update', async () => {
    const ledger = await save()
    await expect(
      asOwner(`update public.ledgers set state = 'approved', approved_by = $2, approved_at = now(), valid_until = current_date + 900 where id = $1`, [ledger, ADHAM]),
    ).rejects.toThrow(/Only an approver/)
  })

  it('not after the way a supplier is shown has changed', async () => {
    const ledger = await save()
    await as(db, person(HUSSEIN), (tx) => tx.query(`update supplier_display set label = 'Lunch, set menu'`))
    await expect(approve(person(ADHAM), ledger)).rejects.toThrow(/R7/)
  })

  it('not once the draft is more than 2 days old', async () => {
    const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
    // How suppliers are shown was set during this run, so leave them out of it.
    const built = (h: number) => ({ ...draft(), lines: draft().lines.map((l) => ({ ...l, supplier: null })), builtAt: hoursAgo(h) })
    const old = await save(built(48.1))
    await expect(approve(person(ADHAM), old)).rejects.toThrow(/more than 2 days old/)
    const recent = await save(built(47.9))
    expect(await approve(person(ADHAM), recent)).toBe(addDays(TODAY, VALIDITY_DAYS))
  })

  it('not an itinerary', async () => {
    const ledger = await save({ ...draft(), productType: 'itinerary' })
    await expect(approve(person(ADHAM), ledger)).rejects.toThrow(/R9/)
  })
})

describe('what can be saved', () => {
  it.each<[string, object, RegExp]>([
    ['an approved ledger', { state: 'approved', approved_by: ADHAM, approved_at: new Date().toISOString(), valid_until: TODAY }, /starts as a draft/],
    ['a subtotal a cent out', { subtotal_cents: 16201 }, /R1/],
    ['a fee a cent out', { fee_cents: 2107 }, /R3/],
    ['another fee rate', { fee_rate: 0.12 }, /R3/],
    ['a total a cent out', { total_cents: 18307 }, /R4/],
    ['a margin', { margin_applied: true }, /margin_applied/],
    ['no lines', { lines_public: [] }, /R1/],
    ['a builder who has left', { built_by: LEFT }, /active staff/],
  ])('not %s', async (_what, change, why) => {
    await expect(insert(SERVER, { ...toDraftRow(draft(), []), ...change })).rejects.toThrow(why)
  })

  it('not a line whose amount is wrong, even if the sum is right', async () => {
    const d = draft()
    d.lines[0]!.amountCents += 100
    d.lines[1]!.amountCents -= 100
    await expect(save(d)).rejects.toThrow(/R2/)
  })

  it('not by a person: rates come only from Autoura', async () => {
    await expect(insert(person(HUSSEIN), toDraftRow(draft(), []))).rejects.toThrow(/permission denied/)
  })
})

describe('a saved ledger is frozen', () => {
  it.each(['total_cents = total_cents + 1', `lines_public = '[]'`, `built_by = '${ADHAM}'`, `blockers = '[]'`, `currency = 'EUR'`])(
    'owner: %s',
    async (change) => {
      const ledger = await save(draft(), [{ rule: 'R8', message: 'no link' }])
      await expect(asOwner(`update public.ledgers set ${change} where id = $1`, [ledger])).rejects.toThrow(/never change/)
    },
  )
  it.each([
    ['a longer validity', 'valid_until = valid_until + 1', /approval never changes/],
    ['another approver', `approved_by = '${ADMIN}'`, /approval never changes/],
    ['back to draft', `state = 'draft'`, /cannot go from approved to draft/],
  ])('once approved: %s', async (_what, change, why) => {
    const ledger = await save()
    await approve(person(ADHAM), ledger)
    await expect(asOwner(`update public.ledgers set ${change} where id = $1`, [ledger])).rejects.toThrow(why)
  })
  it('API callers cannot update or delete at all', async () => {
    const ledger = await save()
    for (const caller of [SERVER, person(ADHAM), ANON]) {
      await expect(as(db, caller, (tx) => tx.query(`update ledgers set stale = true where id = $1`, [ledger]))).rejects.toThrow(/permission denied/)
      await expect(as(db, caller, (tx) => tx.query(`delete from ledgers where id = $1`, [ledger]))).rejects.toThrow(/permission denied/)
    }
    await expect(asOwner('delete from public.ledgers where id = $1', [ledger])).rejects.toThrow(/never allowed/)
  })
})

describe('withdrawing', () => {
  const withdraw = (caller: Caller, ledger: string, reason: string) =>
    as(db, caller, (tx) => tx.query('select withdraw_ledger($1, $2)', [ledger, reason]))

  it('an approver can, with a reason; it is final', async () => {
    const ledger = await save()
    await expect(withdraw(person(ADHAM), ledger, 'x')).rejects.toThrow(/Only an approved price/)
    await approve(person(ADHAM), ledger)
    await expect(withdraw(person(ADHAM), ledger, ' ')).rejects.toThrow(/needs a reason/)
    await expect(withdraw(person(ADMIN), ledger, 'x')).rejects.toThrow(/Only an approver/)
    await withdraw(person(HUSSEIN), ledger, 'Wrong vehicle')
    expect(await row(ledger)).toMatchObject({ state: 'withdrawn', withdrawn_by: HUSSEIN, withdrawn_reason: 'Wrong vehicle' })
    expect(await published()).toEqual([])
    await expect(asOwner(`update public.ledgers set state = 'approved' where id = $1`, [ledger])).rejects.toThrow(/cannot go from/)
  })

  it('the server can withdraw a failing price and flag a stale one, and nobody else can', async () => {
    const ledger = await save()
    await approve(person(ADHAM), ledger)
    const call = (caller: Caller, sql: string) => as(db, caller, (tx) => tx.query(sql, [ledger]))
    for (const caller of [person(ADHAM), ANON]) {
      await expect(call(caller, `select withdraw_failed_ledger($1, 'R4')`)).rejects.toThrow(/permission denied/)
      await expect(call(caller, `select set_ledger_stale($1, 'x')`)).rejects.toThrow(/permission denied/)
      await expect(as(db, caller, (tx) => tx.query('select expire_ledgers()'))).rejects.toThrow(/permission denied/)
    }
    await call(SERVER, `select set_ledger_stale($1, 'The guide rate changed')`)
    expect(await row(ledger)).toMatchObject({ stale: true, state: 'approved' })
    expect(await published()).toHaveLength(1)
    await call(SERVER, `select withdraw_failed_ledger($1, 'R4')`)
    expect(await row(ledger)).toMatchObject({ state: 'withdrawn', withdrawn_by: null, withdrawn_reason: 'R4' })
  })

  it('an expired price leaves the site at once, and the hourly job withdraws it', async () => {
    const expire = () => as(db, SERVER, (tx) => tx.query('select expire_ledgers() as product')).then((r) => r.rows)
    const ledger = await save()
    await approve(person(ADHAM), ledger)
    expect(await expire()).toEqual([])
    // Time cannot be moved here, so the clock function is, inside this test only.
    await asOwner(`create or replace function public.today_utc() returns date language sql stable as $$ select (now() at time zone 'utc')::date + 15 $$`)
    try {
      expect(await published()).toEqual([])
      expect(await expire()).toEqual([{ product: PRODUCT_ID }])
      expect(await row(ledger)).toMatchObject({ state: 'withdrawn', withdrawn_reason: 'expired' })
    } finally {
      await asOwner(`create or replace function public.today_utc() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'utc')::date $$`)
    }
  })
})

describe('who can read', () => {
  const TABLES = ['staff', 'products', 'product_windows', 'product_line_status', 'supplier_display', 'ledgers', 'autoura_checks', 'alerts', 'audit_log']

  it('a visitor: nothing, in any table, view or function', async () => {
    for (const t of [...TABLES, 'published_ledgers']) {
      await expect(as(db, ANON, (tx) => tx.query(`select * from ${t}`)), t).rejects.toThrow(/permission denied/)
    }
    const open = await db.query(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')`)
    expect(open.rows).toEqual([])
  })

  it('every table has row-level security', async () => {
    const { rows } = await db.query<{ relname: string }>(
      `select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity order by 1`)
    expect(rows.map((r) => r.relname)).toEqual([...TABLES].sort())
  })

  it('staff need the second factor; strangers and leavers see nothing', async () => {
    await save()
    const count = (caller: Caller, t: string) => as(db, caller, (tx) => tx.query(`select 1 from ${t}`)).then((r) => r.rows.length)
    expect(await count(person(ADHAM), 'ledgers')).toBeGreaterThan(0)
    for (const caller of [person(ADHAM, 'aal1'), person(LEFT), person(STRANGER)]) {
      for (const t of TABLES.slice(1)) expect(await count(caller, t), t).toBe(0)
    }
    expect(await count(person(ADHAM, 'aal1'), 'staff')).toBe(1)
    expect(await count(person(STRANGER), 'staff')).toBe(0)
    await expect(count(person(ADHAM), 'published_ledgers')).rejects.toThrow(/permission denied/)
  })

  it('nobody makes themselves staff', async () => {
    for (const caller of [person(STRANGER), person(ADMIN), SERVER]) {
      await expect(
        as(db, caller, (tx) => tx.query(`insert into staff (id, name, role) values ($1, 'x', 'editor_approver')`, [STRANGER])),
      ).rejects.toThrow(/permission denied/)
    }
    await expect(as(db, person(ADMIN), (tx) => tx.query(`update staff set role = 'editor_approver'`))).rejects.toThrow(/permission denied/)
  })

  it('a stranger cannot add a product', async () => {
    await expect(
      as(db, person(STRANGER), (tx) => tx.query(`insert into products (slug, autoura_tour_id, autoura_tier) values ('x', $1, 'y')`, [PRODUCT.autouraTourId])),
    ).rejects.toThrow(/row-level security/)
  })
})

describe('the record', () => {
  it('says who built, approved and withdrew', async () => {
    const ledger = await save()
    await approve(person(ADHAM), ledger)
    const { rows } = await db.query<{ by: string | null; action: string; state: string; builder: string }>(
      `select by, action, after ->> 'state' as state, after ->> 'built_by' as builder from public.audit_log where row_id = $1 order by id`, [ledger])
    expect(rows).toEqual([
      { by: null, action: 'insert', state: 'draft', builder: HUSSEIN },
      { by: ADHAM, action: 'update', state: 'approved', builder: HUSSEIN },
    ])
  })
  it('cannot be changed or removed, even by the owner', async () => {
    await expect(asOwner(`update public.audit_log set by = null`)).rejects.toThrow(/never allowed/)
    await expect(asOwner(`delete from public.audit_log`)).rejects.toThrow(/never allowed/)
    await expect(asOwner(`truncate public.audit_log`)).rejects.toThrow(/never allowed/)
  })
  it("a product's address is permanent", async () => {
    await expect(as(db, person(HUSSEIN), (tx) => tx.query(`update products set slug = 'other'`))).rejects.toThrow(/never changes/)
  })
})
