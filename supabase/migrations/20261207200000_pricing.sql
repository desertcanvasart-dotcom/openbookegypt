-- Open Book Egypt: products, ledgers, approval and audit (docs/01 §5 to §7).
--
-- The rules that protect a price live in triggers, so they hold for every
-- caller, the server's own key included:
--   * a ledger starts as a draft and its figures never change;
--   * only a signed-in approver who is not the builder, with a second factor,
--     can approve it;
--   * nothing is deleted, and every write is logged.
--
-- The public site never reads these tables with a visitor's key: anon has no
-- access to anything here.

-- ---------- tables ----------

create table public.staff (
  id uuid primary key references auth.users (id) on delete restrict,
  name text not null check (btrim(name) <> ''),
  role text not null check (role in ('editor_approver', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.staff is 'Managed in the Supabase dashboard only. No API role can write here.';

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type text not null default 'day_tour' check (type in ('day_tour', 'itinerary')),
  status text not null default 'paused' check (status in ('live', 'paused', 'retired')),
  autoura_tour_id uuid not null,
  autoura_tier text not null check (btrim(autoura_tier) <> ''),
  min_pax integer not null default 1,
  max_pax integer not null default 6,
  default_pax integer not null default 2,
  sanity_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (1 <= min_pax and min_pax <= default_pax and default_pax <= max_pax and max_pax <= 6)
);

create table public.product_windows (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  travel_from date not null,
  travel_to date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (travel_from <= travel_to),
  unique (product_id, travel_from, travel_to),
  unique (id, product_id)
);

create table public.product_line_status (
  product_id uuid not null references public.products (id) on delete restrict,
  line_key text not null,
  status text not null check (status in ('confirmed', 'provisional')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (product_id, line_key)
);

create table public.supplier_display (
  autoura_supplier_id uuid primary key,
  show_by_name boolean not null default false,
  label text check (btrim(label) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ledgers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  product_type text not null check (product_type in ('day_tour', 'itinerary')),
  window_id uuid not null,
  travel_from date not null,
  travel_to date not null,
  pax integer not null check (pax between 1 and 6),
  passport_basis text not null check (passport_basis in ('eu', 'other')),
  currency text not null check (currency in ('EUR', 'GBP', 'USD')),
  version text not null check (version ~ '^[0-9a-f]{64}$'),
  state text not null default 'draft' check (state in ('draft', 'approved', 'superseded', 'withdrawn')),
  -- As Autoura sent them, suppliers included. Staff only.
  lines jsonb not null check (jsonb_typeof(lines) = 'array'),
  -- What may be shown.
  lines_public jsonb not null check (jsonb_typeof(lines_public) = 'array'),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  fee_rate numeric(4, 2) not null,
  fee_cents integer not null check (fee_cents >= 0),
  total_cents integer not null,
  margin_applied boolean not null check (not margin_applied),
  season_premium_applied boolean not null check (not season_premium_applied),
  -- What still stops approval (R7, R8). Put right by building again.
  blockers jsonb not null check (jsonb_typeof(blockers) = 'array'),
  autoura_response jsonb not null,
  built_by uuid not null references public.staff (id) on delete restrict,
  built_at timestamptz not null,
  approved_by uuid references public.staff (id) on delete restrict,
  approved_at timestamptz,
  valid_until date,
  stale boolean not null default false,
  stale_reason text,
  withdrawn_by uuid references public.staff (id) on delete restrict,
  withdrawn_at timestamptz,
  withdrawn_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (window_id, product_id) references public.product_windows (id, product_id) on delete restrict,
  constraint approver_not_builder check (approved_by is null or approved_by <> built_by),
  constraint approval_is_whole check (
    (approved_by is null) = (approved_at is null) and (approved_by is null) = (valid_until is null)
  ),
  constraint approved_has_approver check (state not in ('approved', 'withdrawn') or approved_by is not null)
);

-- One price per product, window, group size and currency, and one draft of it.
create unique index ledgers_one_approved on public.ledgers (product_id, window_id, pax, passport_basis, currency)
  where state = 'approved';
create unique index ledgers_one_draft on public.ledgers (product_id, window_id, pax, passport_basis, currency)
  where state = 'draft';
create index ledgers_history on public.ledgers (product_id, window_id, created_at desc);

create table public.autoura_checks (
  id uuid primary key default gen_random_uuid(),
  ledger_id uuid not null references public.ledgers (id) on delete restrict,
  checked_at timestamptz not null default now(),
  result text not null check (result in ('same', 'changed', 'failed')),
  detail jsonb
);
create index autoura_checks_latest on public.autoura_checks (ledger_id, checked_at desc);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  subject_id uuid,
  message text not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index alerts_open on public.alerts (created_at desc) where resolved_at is null;

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  -- The signed-in person. Null: the server, or the Supabase dashboard.
  by uuid,
  table_name text not null,
  row_id text not null,
  action text not null,
  before jsonb,
  after jsonb
);
create index audit_log_row on public.audit_log (table_name, row_id, at desc);

-- ---------- who is calling ----------

-- Active staff who passed a second factor in this session.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.staff s where s.id = auth.uid() and s.active)
$$;

-- Approvers are Mr. Hussein and Adham (G11). An admin is not an approver.
create function public.is_approver() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_staff()
     and exists (select 1 from public.staff s where s.id = auth.uid() and s.role = 'editor_approver')
$$;

create function public.today_utc() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'utc')::date $$;

-- ---------- a ledger's life ----------

-- A new ledger is a draft whose arithmetic holds (R1 to R4). It replaces the
-- previous draft of the same price.
create function public.ledger_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  side jsonb;
begin
  if new.state <> 'draft' or new.approved_by is not null or new.withdrawn_at is not null or new.stale then
    raise exception 'A ledger starts as a draft.';
  end if;
  if not exists (select 1 from public.staff s where s.id = new.built_by and s.active) then
    raise exception 'A ledger is built by active staff.';
  end if;

  foreach side in array array[new.lines, new.lines_public] loop
    if jsonb_array_length(side) = 0
       or (select sum((l ->> 'amountCents')::bigint) from jsonb_array_elements(side) l) is distinct from new.subtotal_cents::bigint then
      raise exception 'R1: the lines do not add up to the operator subtotal.';
    end if;
    if exists (
      select 1 from jsonb_array_elements(side) l
      where ((l ->> 'quantity')::bigint * (l ->> 'unitRateCents')::bigint) is distinct from (l ->> 'amountCents')::bigint
    ) then
      raise exception 'R2: quantity × unit rate is not the amount.';
    end if;
  end loop;
  -- FEE_RATE in lib/pricing/config.ts. Checked when a ledger is made, so older
  -- ledgers stay valid records if the fee ever changes.
  if new.fee_rate <> 0.13 or new.fee_cents <> (new.subtotal_cents::bigint * 13 + 50) / 100 then
    raise exception 'R3: the fee is not 13%% of the operator subtotal.';
  end if;
  if new.total_cents::bigint <> new.subtotal_cents::bigint + new.fee_cents then
    raise exception 'R4: the subtotal and the fee do not add up to the total.';
  end if;

  update public.ledgers set state = 'superseded'
  where state = 'draft' and product_id = new.product_id and window_id = new.window_id
    and pax = new.pax and passport_basis = new.passport_basis and currency = new.currency;
  new.created_at := now();
  return new;
end $$;
create trigger ledger_insert before insert on public.ledgers for each row execute function public.ledger_insert();

-- Everything that may ever happen to a saved ledger.
create function public.ledger_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  may_change constant text[] := array['state', 'approved_by', 'approved_at', 'valid_until', 'stale', 'stale_reason',
                                      'withdrawn_by', 'withdrawn_at', 'withdrawn_reason', 'updated_at'];
begin
  if to_jsonb(new) - may_change is distinct from to_jsonb(old) - may_change then
    raise exception 'A ledger''s figures never change. Build a new one.';
  end if;

  if old.state = 'draft' and new.state = 'approved' then
    if not public.is_approver() then
      raise exception 'Only an approver signed in with a second factor can approve a ledger.';
    end if;
    if auth.uid() = old.built_by then
      raise exception 'R10: the person who built a ledger cannot approve it.';
    end if;
    if old.blockers <> '[]'::jsonb then
      raise exception 'This draft has open problems. Put them right and build it again.';
    end if;
    -- G21, DRAFT_MAX_AGE_DAYS in lib/pricing/config.ts. The 14 days start at
    -- approval, so an old draft would put old rates on the site.
    if old.built_at < now() - interval '48 hours' then
      raise exception 'This draft is more than 2 days old. Build it again.';
    end if;
    if old.product_type <> 'day_tour' then
      raise exception 'R9: itineraries are not open yet.';
    end if;
    if exists (
      select 1 from jsonb_array_elements(old.lines) l
      join public.supplier_display d on d.autoura_supplier_id = (l #>> '{supplier,id}')::uuid
      where d.updated_at > old.built_at
    ) then
      raise exception 'R7: how a supplier is shown changed after the build. Build the ledger again.';
    end if;
    new.approved_by := auth.uid();
    new.approved_at := now();
    -- 14 days (G19), the end of the window, or the first rate to run out.
    new.valid_until := least(
      public.today_utc() + 14,
      old.travel_to,
      (select min((l ->> 'validTo')::date) from jsonb_array_elements(old.lines) l)
    );
    if new.valid_until < public.today_utc() then
      raise exception 'R5: this price would already have expired.';
    end if;
  elsif (new.approved_by, new.approved_at, new.valid_until) is distinct from (old.approved_by, old.approved_at, old.valid_until) then
    raise exception 'An approval never changes.';
  elsif old.state = 'approved' and new.state = 'withdrawn' then
    if coalesce(btrim(new.withdrawn_reason), '') = '' then
      raise exception 'Withdrawing a price needs a reason.';
    end if;
    new.withdrawn_by := auth.uid();
    new.withdrawn_at := now();
  elsif new.state <> old.state and not (old.state in ('draft', 'approved') and new.state = 'superseded') then
    raise exception 'A ledger cannot go from % to %.', old.state, new.state;
  end if;

  if new.state <> 'withdrawn' or old.state = 'withdrawn' then
    if (new.withdrawn_by, new.withdrawn_at, new.withdrawn_reason) is distinct from (old.withdrawn_by, old.withdrawn_at, old.withdrawn_reason) then
      raise exception 'A withdrawal never changes.';
    end if;
  end if;
  if (new.stale, new.stale_reason) is distinct from (old.stale, old.stale_reason) and old.state <> 'approved' then
    raise exception 'Only an approved ledger can be stale.';
  end if;
  return new;
end $$;
create trigger ledger_update before update on public.ledgers for each row execute function public.ledger_update();

-- ---------- what staff and the server may do to a ledger ----------

-- Returns the last day the price stands.
create function public.approve_ledger(p_id uuid) returns date
language plpgsql security definer set search_path = '' as $$
declare
  l public.ledgers;
  until date;
begin
  if not public.is_approver() then
    raise exception 'Only an approver signed in with a second factor can approve a ledger.';
  end if;
  select * into l from public.ledgers where id = p_id for update;
  if not found or l.state <> 'draft' then
    raise exception 'Only a draft can be approved.';
  end if;
  update public.ledgers set state = 'superseded'
  where state = 'approved' and product_id = l.product_id and window_id = l.window_id
    and pax = l.pax and passport_basis = l.passport_basis and currency = l.currency;
  update public.ledgers set state = 'approved' where id = p_id returning valid_until into until;
  return until;
end $$;

create function public.withdraw_ledger(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_approver() then
    raise exception 'Only an approver signed in with a second factor can withdraw a price.';
  end if;
  update public.ledgers set state = 'withdrawn', withdrawn_reason = p_reason where id = p_id and state = 'approved';
  if not found then raise exception 'Only an approved price can be withdrawn.'; end if;
end $$;

-- The server: a price that fails a check on the page. Safe to call twice.
create function public.withdraw_failed_ledger(p_id uuid, p_reason text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.ledgers set state = 'withdrawn', withdrawn_reason = p_reason where id = p_id and state = 'approved';
  return found;
end $$;

-- The hourly job. Returns the products whose pages have to be refreshed.
create function public.expire_ledgers() returns setof uuid
language sql security definer set search_path = '' as $$
  with expired as (
    update public.ledgers set state = 'withdrawn', withdrawn_reason = 'expired'
    where state = 'approved' and valid_until < public.today_utc()
    returning product_id
  )
  select distinct product_id from expired
$$;

-- The hourly comparison with Autoura. A null reason clears the flag.
create function public.set_ledger_stale(p_id uuid, p_reason text) returns void
language sql security definer set search_path = '' as $$
  update public.ledgers set stale = p_reason is not null, stale_reason = p_reason where id = p_id and state = 'approved'
$$;

-- ---------- what the site's server reads ----------

-- Approved prices that have not expired, with nothing internal except
-- hidden_terms: the supplier ids and names that must not appear (R7). The
-- server checks the page against them and never sends them to a browser.
create view public.published_ledgers with (security_invoker = false) as
select
  l.id, l.version, l.product_id, p.slug as product_slug, l.product_type, l.window_id, l.travel_from, l.travel_to,
  l.pax, l.passport_basis, l.currency, l.lines_public as lines, l.subtotal_cents, l.fee_rate::float8 as fee_rate,
  l.fee_cents, l.total_cents, l.margin_applied, l.season_premium_applied, l.state, l.built_by, l.built_at,
  l.approved_by, l.approved_at, l.valid_until,
  coalesce((
    select jsonb_agg(distinct t.term)
    from jsonb_array_elements(l.lines) line
    left join public.supplier_display d on d.autoura_supplier_id = (line #>> '{supplier,id}')::uuid
    cross join lateral (values
      (line #>> '{supplier,id}'),
      (case when d.show_by_name then null else line #>> '{supplier,name}' end)
    ) t (term)
    where t.term is not null
  ), '[]'::jsonb) as hidden_terms
from public.ledgers l
join public.products p on p.id = l.product_id
where l.state = 'approved' and l.valid_until >= public.today_utc();

-- ---------- housekeeping on every table ----------

create function public.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- A product's address is permanent.
create function public.keep_slug() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.slug <> old.slug then raise exception 'A product''s address never changes.'; end if;
  return new;
end $$;
create trigger keep_slug before update on public.products for each row execute function public.keep_slug();

create function public.write_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  -- Frozen in the ledger itself, so not copied into the log.
  bulky constant text[] := array['lines', 'lines_public', 'autoura_response'];
  before jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) - bulky end;
  after jsonb := to_jsonb(new) - bulky;
begin
  insert into public.audit_log (by, table_name, row_id, action, before, after)
  values (
    auth.uid(), tg_table_name,
    coalesce(after ->> 'id', after ->> 'autoura_supplier_id', (after ->> 'product_id') || '/' || (after ->> 'line_key')),
    lower(tg_op), before, after
  );
  return null;
end $$;

create function public.refuse() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception '% is never allowed on %.', tg_op, tg_table_name;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array['staff', 'products', 'product_windows', 'product_line_status', 'supplier_display', 'ledgers'] loop
    -- "zz": after the checks, so a refused change is refused for its own reason.
    execute format('create trigger zz_touch before insert or update on public.%I for each row execute function public.touch()', t);
  end loop;
  foreach t in array array['staff', 'products', 'product_windows', 'product_line_status', 'supplier_display', 'ledgers', 'alerts'] loop
    execute format('create trigger write_audit after insert or update on public.%I for each row execute function public.write_audit()', t);
  end loop;
  foreach t in array array['staff', 'products', 'product_windows', 'product_line_status', 'supplier_display', 'ledgers', 'autoura_checks', 'alerts', 'audit_log'] loop
    execute format('create trigger no_delete before delete or truncate on public.%I for each statement execute function public.refuse()', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
create trigger no_update before update on public.audit_log for each statement execute function public.refuse();

-- ---------- access ----------

-- Supabase may grant everything on new objects to its API roles. Start from
-- nothing and give each role only what it needs.
revoke all on all tables in schema public from public, anon, authenticated, service_role;
revoke all on all sequences in schema public from public, anon, authenticated, service_role;
revoke all on all functions in schema public from public, anon, authenticated, service_role;

grant usage on schema public to authenticated, service_role;

-- Staff, through row-level security.
grant select on public.staff, public.products, public.product_windows, public.product_line_status, public.supplier_display,
  public.ledgers, public.autoura_checks, public.alerts, public.audit_log to authenticated;
grant insert, update on public.products, public.product_windows, public.product_line_status, public.supplier_display to authenticated;
grant update (resolved_at) on public.alerts to authenticated;
grant execute on function public.is_staff(), public.is_approver(), public.approve_ledger(uuid), public.withdraw_ledger(uuid, text) to authenticated;

-- The server. It saves drafts, because rates come only from Autoura and nobody
-- types one in. It cannot approve.
grant select on all tables in schema public to service_role;
grant insert on public.ledgers, public.autoura_checks, public.alerts to service_role;
grant update (resolved_at) on public.alerts to service_role;
grant execute on function public.withdraw_failed_ledger(uuid, text), public.expire_ledgers(), public.set_ledger_stale(uuid, text),
  public.today_utc() to service_role; -- today_utc: used by published_ledgers

create policy own_record on public.staff for select to authenticated using (id = (select auth.uid()));
do $$
declare
  t text;
begin
  foreach t in array array['staff', 'products', 'product_windows', 'product_line_status', 'supplier_display', 'ledgers', 'autoura_checks', 'alerts', 'audit_log'] loop
    execute format('create policy staff_read on public.%I for select to authenticated using ((select public.is_staff()))', t);
  end loop;
  foreach t in array array['products', 'product_windows', 'product_line_status', 'supplier_display'] loop
    execute format('create policy staff_add on public.%I for insert to authenticated with check ((select public.is_staff()))', t);
  end loop;
  foreach t in array array['products', 'product_windows', 'product_line_status', 'supplier_display', 'alerts'] loop
    execute format('create policy staff_change on public.%I for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))', t);
  end loop;
end $$;
