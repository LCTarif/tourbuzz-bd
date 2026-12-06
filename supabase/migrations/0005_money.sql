-- 0005_money.sql
-- Money ledger: expenses + splits, reversals (never delete), settle-ups, chanda pool, budget.
-- Amounts are paisa (bigint, 1 taka = 100 paisa). The app never writes ledger rows directly:
-- it calls the functions at the bottom, which check membership and make splits add up exactly.
-- Safe to re-run.

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  paid_by uuid not null,
  amount_paisa bigint not null check (amount_paisa between 1 and 10000000000),
  category text not null default 'other'
    check (category in ('food', 'transport', 'stay', 'tickets', 'activities', 'shopping', 'other')),
  note text check (char_length(note) <= 140),
  spent_on date not null default current_date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, trip_id),
  foreign key (trip_id, paid_by) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists expenses_trip_idx on public.expenses (trip_id, spent_on);

create table if not exists public.expense_splits (
  expense_id uuid not null,
  trip_id uuid not null,
  user_id uuid not null,
  share_paisa bigint not null check (share_paisa >= 0),
  primary key (expense_id, user_id),
  foreign key (expense_id, trip_id) references public.expenses (id, trip_id) on delete cascade,
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists expense_splits_trip_user_idx on public.expense_splits (trip_id, user_id);

create table if not exists public.expense_reversals (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null unique,
  trip_id uuid not null,
  reason text check (char_length(reason) <= 140),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (expense_id, trip_id) references public.expenses (id, trip_id) on delete cascade
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  from_user uuid not null,
  to_user uuid not null,
  amount_paisa bigint not null check (amount_paisa between 1 and 10000000000),
  method text not null default 'cash' check (method in ('cash', 'bkash', 'nagad', 'rocket', 'bank', 'other')),
  note text check (char_length(note) <= 140),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (from_user <> to_user),
  foreign key (trip_id, from_user) references public.trip_members (trip_id, user_id) on delete cascade,
  foreign key (trip_id, to_user) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists settlements_trip_idx on public.settlements (trip_id);

-- Chanda pool: deposits in, spends out (user_id null), refunds back to a member.
create table if not exists public.fund_transactions (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid,
  kind text not null check (kind in ('deposit', 'spend', 'refund')),
  amount_paisa bigint not null check (amount_paisa between 1 and 10000000000),
  note text check (char_length(note) <= 140),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check ((kind = 'spend') = (user_id is null)),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists fund_transactions_trip_idx on public.fund_transactions (trip_id);

create table if not exists public.budgets (
  trip_id uuid primary key references public.trips (id) on delete cascade,
  total_paisa bigint not null check (total_paisa between 0 and 10000000000),
  per_category jsonb not null default '{}' check (jsonb_typeof(per_category) = 'object'),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Append-only: ledger rows are never edited, and never deleted while the trip exists.
-- (Deleting the whole trip still cascades.)
-- ---------------------------------------------------------------------------
create or replace function private.ledger_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    raise exception 'ledger_is_append_only' using errcode = '42501';
  end if;
  if exists (select 1 from public.trips t where t.id = old.trip_id) then
    raise exception 'ledger_is_append_only' using errcode = '42501';
  end if;
  return old;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['expenses', 'expense_splits', 'expense_reversals', 'settlements', 'fund_transactions'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_append_only', t);
    execute format(
      'create trigger %I before update or delete on public.%I for each row execute function private.ledger_append_only()',
      t || '_append_only', t);
  end loop;
end $$;

drop trigger if exists budgets_touch_updated_at on public.budgets;
create trigger budgets_touch_updated_at
  before update on public.budgets
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- RLS: members read; only budgets are written directly (by trip admins)
-- ---------------------------------------------------------------------------
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.expense_reversals enable row level security;
alter table public.settlements enable row level security;
alter table public.fund_transactions enable row level security;
alter table public.budgets enable row level security;

revoke all on public.expenses, public.expense_splits, public.expense_reversals, public.settlements,
  public.fund_transactions, public.budgets from anon, authenticated;
grant select on public.expenses, public.expense_splits, public.expense_reversals, public.settlements,
  public.fund_transactions, public.budgets to authenticated;
grant insert (trip_id, total_paisa, per_category) on public.budgets to authenticated;
grant update (total_paisa, per_category) on public.budgets to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['expenses', 'expense_splits', 'expense_reversals', 'settlements', 'fund_transactions', 'budgets'] loop
    execute format('drop policy if exists %I on public.%I', t || ': members read', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select private.is_trip_member(trip_id)))',
      t || ': members read', t);
  end loop;
end $$;

drop policy if exists "budgets: admins add" on public.budgets;
create policy "budgets: admins add" on public.budgets for insert to authenticated
  with check ((select private.is_trip_admin(trip_id)));
drop policy if exists "budgets: admins update" on public.budgets;
create policy "budgets: admins update" on public.budgets for update to authenticated
  using ((select private.is_trip_admin(trip_id)))
  with check ((select private.is_trip_admin(trip_id)));

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------
create or replace function private.is_joined(p_trip uuid, p_user uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (select 1 from public.trip_members m
                 where m.trip_id = p_trip and m.user_id = p_user and m.status = 'joined');
$$;

/*
  add_expense: p_split 'equal' divides the amount between p_users; leftover paisa go one each
  to the first people in the list, so the shares always add up to the amount exactly.
  'exact' uses p_shares (same order as p_users), which must add up to the amount.
*/
create or replace function public.add_expense(
  p_trip uuid,
  p_paid_by uuid,
  p_amount_paisa bigint,
  p_users uuid[],
  p_split text default 'equal',
  p_shares bigint[] default null,
  p_category text default 'other',
  p_note text default null,
  p_spent_on date default current_date
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_n integer := coalesce(cardinality(p_users), 0);
  v_expense uuid;
  v_base bigint;
  v_extra bigint;
begin
  if v_uid is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  if p_amount_paisa is null or p_amount_paisa < 1 then
    raise exception 'bad_amount' using errcode = '22023';
  end if;
  if v_n not between 1 and 50 or (select count(distinct u) from unnest(p_users) u) <> v_n then
    raise exception 'bad_people' using errcode = '22023';
  end if;
  if not private.is_joined(p_trip, p_paid_by)
     or exists (select 1 from unnest(p_users) u where not private.is_joined(p_trip, u)) then
    raise exception 'people_must_be_members' using errcode = '22023';
  end if;

  if p_split = 'equal' then
    v_base := p_amount_paisa / v_n;
    v_extra := p_amount_paisa % v_n;
  elsif p_split = 'exact' then
    if coalesce(cardinality(p_shares), 0) <> v_n
       or exists (select 1 from unnest(p_shares) s where s is null or s < 0)
       or (select sum(s) from unnest(p_shares) s) <> p_amount_paisa then
      raise exception 'shares_must_add_up' using errcode = '22023';
    end if;
  else
    raise exception 'bad_split' using errcode = '22023';
  end if;

  insert into public.expenses (trip_id, paid_by, amount_paisa, category, note, spent_on, created_by)
  values (p_trip, p_paid_by, p_amount_paisa, coalesce(p_category, 'other'), nullif(trim(p_note), ''),
          coalesce(p_spent_on, current_date), v_uid)
  returning id into v_expense;

  insert into public.expense_splits (expense_id, trip_id, user_id, share_paisa)
  select v_expense, p_trip, u.user_id,
         case when p_split = 'equal' then v_base + (case when u.ord <= v_extra then 1 else 0 end)
              else p_shares[u.ord] end
  from unnest(p_users) with ordinality as u (user_id, ord);

  return v_expense;
end;
$$;

-- Undo a wrong expense: adds a reversal row (the original stays for the record).
create or replace function public.reverse_expense(p_expense uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_trip uuid;
  v_creator uuid;
begin
  select e.trip_id, e.created_by into v_trip, v_creator from public.expenses e where e.id = p_expense;
  if auth.uid() is null or v_trip is null or not private.is_trip_member(v_trip) then
    raise exception 'expense_not_found' using errcode = 'P0002';
  end if;
  if v_creator is distinct from auth.uid() and not private.is_trip_admin(v_trip) then
    raise exception 'creator_or_admin_only' using errcode = '42501';
  end if;
  if exists (select 1 from public.expense_reversals r where r.expense_id = p_expense) then
    raise exception 'already_reversed' using errcode = '23505';
  end if;
  insert into public.expense_reversals (expense_id, trip_id, reason, created_by)
  values (p_expense, v_trip, nullif(trim(p_reason), ''), auth.uid());
end;
$$;

-- Record "X paid Y back". The payer, the receiver or a trip admin can record it.
create or replace function public.record_settlement(
  p_trip uuid,
  p_from uuid,
  p_to uuid,
  p_amount_paisa bigint,
  p_method text default 'cash',
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  if v_uid not in (p_from, p_to) and not private.is_trip_admin(p_trip) then
    raise exception 'payer_receiver_or_admin_only' using errcode = '42501';
  end if;
  if not private.is_joined(p_trip, p_from) or not private.is_joined(p_trip, p_to) then
    raise exception 'people_must_be_members' using errcode = '22023';
  end if;
  insert into public.settlements (trip_id, from_user, to_user, amount_paisa, method, note, created_by)
  values (p_trip, p_from, p_to, p_amount_paisa, coalesce(p_method, 'cash'), nullif(trim(p_note), ''), v_uid)
  returning id into v_id;
  return v_id;
end;
$$;

-- Chanda pool entry. Trip admins act as treasurer. The pool can never go below zero.
create or replace function public.add_fund_tx(
  p_trip uuid,
  p_kind text,
  p_amount_paisa bigint,
  p_user uuid default null,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_balance bigint;
  v_id uuid;
begin
  if auth.uid() is null or not private.is_trip_admin(p_trip) then
    raise exception 'admins_only' using errcode = '42501';
  end if;
  if p_kind not in ('deposit', 'spend', 'refund') then
    raise exception 'bad_kind' using errcode = '22023';
  end if;
  if (p_kind = 'spend') <> (p_user is null) then
    raise exception 'spend_has_no_person' using errcode = '22023';
  end if;
  if p_user is not null and not private.is_joined(p_trip, p_user) then
    raise exception 'people_must_be_members' using errcode = '22023';
  end if;

  -- Lock the trip row so two treasurers cannot overdraw the pool at the same moment.
  perform 1 from public.trips t where t.id = p_trip for update;
  select coalesce(sum(case when f.kind = 'deposit' then f.amount_paisa else -f.amount_paisa end), 0)
    into v_balance from public.fund_transactions f where f.trip_id = p_trip;
  if p_kind <> 'deposit' and p_amount_paisa > v_balance then
    raise exception 'pool_too_low' using errcode = '22023';
  end if;

  insert into public.fund_transactions (trip_id, user_id, kind, amount_paisa, note, created_by)
  values (p_trip, p_user, p_kind, p_amount_paisa, nullif(trim(p_note), ''), auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

/*
  Who is up or down in a trip. net > 0: the group owes you; net < 0: you owe the group.
  net = paid - share + settlements sent - settlements received (reversed expenses ignored).
*/
create or replace function public.trip_balances(p_trip uuid)
returns table (user_id uuid, paid_paisa bigint, share_paisa bigint, sent_paisa bigint,
               received_paisa bigint, net_paisa bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  return query
  with live as (
    select e.* from public.expenses e
    where e.trip_id = p_trip
      and not exists (select 1 from public.expense_reversals r where r.expense_id = e.id)
  ),
  people as (
    select m.user_id from public.trip_members m where m.trip_id = p_trip
  ),
  paid as (select l.paid_by as uid, sum(l.amount_paisa) as v from live l group by l.paid_by),
  share as (
    select s.user_id as uid, sum(s.share_paisa) as v
    from public.expense_splits s join live l on l.id = s.expense_id group by s.user_id
  ),
  sent as (select s.from_user as uid, sum(s.amount_paisa) as v from public.settlements s
           where s.trip_id = p_trip group by s.from_user),
  recv as (select s.to_user as uid, sum(s.amount_paisa) as v from public.settlements s
           where s.trip_id = p_trip group by s.to_user)
  select p.user_id,
         coalesce(pd.v, 0)::bigint, coalesce(sh.v, 0)::bigint, coalesce(se.v, 0)::bigint,
         coalesce(rc.v, 0)::bigint,
         (coalesce(pd.v, 0) - coalesce(sh.v, 0) + coalesce(se.v, 0) - coalesce(rc.v, 0))::bigint
  from people p
  left join paid pd on pd.uid = p.user_id
  left join share sh on sh.uid = p.user_id
  left join sent se on se.uid = p.user_id
  left join recv rc on rc.uid = p.user_id;
end;
$$;

revoke all on function private.ledger_append_only() from public, anon, authenticated;
revoke all on function private.is_joined(uuid, uuid) from public, anon, authenticated;
revoke all on function public.add_expense(uuid, uuid, bigint, uuid[], text, bigint[], text, text, date) from public, anon;
revoke all on function public.reverse_expense(uuid, text) from public, anon;
revoke all on function public.record_settlement(uuid, uuid, uuid, bigint, text, text) from public, anon;
revoke all on function public.add_fund_tx(uuid, text, bigint, uuid, text) from public, anon;
revoke all on function public.trip_balances(uuid) from public, anon;
grant execute on function public.add_expense(uuid, uuid, bigint, uuid[], text, bigint[], text, text, date) to authenticated;
grant execute on function public.reverse_expense(uuid, text) to authenticated;
grant execute on function public.record_settlement(uuid, uuid, uuid, bigint, text, text) to authenticated;
grant execute on function public.add_fund_tx(uuid, text, bigint, uuid, text) to authenticated;
grant execute on function public.trip_balances(uuid) to authenticated;

select 'money ledger ready' as status,
  (select count(*) from pg_policies where schemaname = 'public' and tablename in (
    'expenses', 'expense_splits', 'expense_reversals', 'settlements', 'fund_transactions', 'budgets')) as policies;
