-- 0003_trips_core.sql
-- Trips, the districts they visit, and who is in them. Plus the RLS helpers every later table uses.
-- Trips are created and joined only through functions (create_trip, join_trip_by_code). Safe to re-run.

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 2 and 80),
  start_date date,
  end_date date,
  status text not null default 'planning'
    check (status in ('planning', 'locked', 'ongoing', 'completed', 'cancelled')),
  -- 6 characters, no look-alikes (no I, O, 0, 1).
  invite_code text not null unique check (invite_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  min_confirm smallint not null default 2 check (min_confirm between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists trips_owner_id_idx on public.trips (owner_id);

create table if not exists public.trip_districts (
  trip_id uuid not null references public.trips (id) on delete cascade,
  district_id smallint not null references public.districts (id),
  position smallint not null default 0,
  primary key (trip_id, district_id)
);

create table if not exists public.trip_members (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  status text not null default 'joined' check (status in ('joined', 'left', 'removed')),
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

create index if not exists trip_members_user_id_idx on public.trip_members (user_id);

alter table public.trips enable row level security;
alter table public.trip_districts enable row level security;
alter table public.trip_members enable row level security;

drop trigger if exists trips_touch_updated_at on public.trips;
create trigger trips_touch_updated_at
  before update on public.trips
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- RLS helpers. security definer so they can read trip_members without
-- recursing into its own policy; they only ever answer for the caller.
-- ---------------------------------------------------------------------------
create or replace function private.is_trip_member(p_trip uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip and m.user_id = (select auth.uid()) and m.status = 'joined'
  );
$$;

create or replace function private.is_trip_admin(p_trip uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip and m.user_id = (select auth.uid())
      and m.status = 'joined' and m.role in ('owner', 'admin')
  );
$$;

-- True when the caller and p_user are both joined members of at least one trip.
create or replace function private.shares_trip_with(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.trip_members me
    join public.trip_members them on them.trip_id = me.trip_id
    where me.user_id = (select auth.uid()) and me.status = 'joined'
      and them.user_id = p_user and them.status = 'joined'
  );
$$;

revoke all on function private.is_trip_member(uuid), private.is_trip_admin(uuid),
  private.shares_trip_with(uuid) from public, anon;
grant execute on function private.is_trip_member(uuid), private.is_trip_admin(uuid),
  private.shares_trip_with(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Grants + policies
-- ---------------------------------------------------------------------------
revoke all on public.trips, public.trip_districts, public.trip_members from anon, authenticated;
grant select, delete on public.trips to authenticated;
grant update (title, start_date, end_date, status, min_confirm) on public.trips to authenticated;
grant select, insert, delete on public.trip_districts to authenticated;
grant select on public.trip_members to authenticated;

drop policy if exists "trips: members read" on public.trips;
create policy "trips: members read" on public.trips for select to authenticated
  using ((select private.is_trip_member(id)));

drop policy if exists "trips: admins update" on public.trips;
create policy "trips: admins update" on public.trips for update to authenticated
  using ((select private.is_trip_admin(id)))
  with check ((select private.is_trip_admin(id)));

drop policy if exists "trips: owner deletes" on public.trips;
create policy "trips: owner deletes" on public.trips for delete to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "trip_districts: members read" on public.trip_districts;
create policy "trip_districts: members read" on public.trip_districts for select to authenticated
  using ((select private.is_trip_member(trip_id)));

drop policy if exists "trip_districts: admins add" on public.trip_districts;
create policy "trip_districts: admins add" on public.trip_districts for insert to authenticated
  with check ((select private.is_trip_admin(trip_id)));

drop policy if exists "trip_districts: admins remove" on public.trip_districts;
create policy "trip_districts: admins remove" on public.trip_districts for delete to authenticated
  using ((select private.is_trip_admin(trip_id)));

drop policy if exists "trip_members: members read" on public.trip_members;
create policy "trip_members: members read" on public.trip_members for select to authenticated
  using ((select private.is_trip_member(trip_id)));

-- Trip mates can see each other's name and avatar (profiles has no private columns).
drop policy if exists "profiles: read trip mates" on public.profiles;
create policy "profiles: read trip mates" on public.profiles for select to authenticated
  using ((select private.shares_trip_with(id)));

-- ---------------------------------------------------------------------------
-- Functions the app calls
-- ---------------------------------------------------------------------------

-- 6-character invite code from cryptographic random bytes (32-letter alphabet, no bias).
create or replace function private.new_invite_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea := extensions.gen_random_bytes(6);
  v_code text := '';
begin
  for i in 0..5 loop
    v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
  end loop;
  return v_code;
end;
$$;

create or replace function public.create_trip(
  p_title text,
  p_start date default null,
  p_end date default null,
  p_district_ids smallint[] default '{}',
  p_min_confirm smallint default 2
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_trip uuid;
  v_code text;
begin
  if v_uid is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  if p_title is null or char_length(trim(p_title)) not between 2 and 80 then
    raise exception 'bad_title' using errcode = '22023';
  end if;
  if p_start is not null and p_end is not null and p_end < p_start then
    raise exception 'bad_dates' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_district_ids), 0) > 10 then
    raise exception 'too_many_districts' using errcode = '22023';
  end if;
  -- Light abuse guard: at most 10 new trips per person per hour.
  if (select count(*) from public.trips t
      where t.owner_id = v_uid and t.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too_many_trips' using errcode = '54000';
  end if;

  loop
    v_code := private.new_invite_code();
    exit when not exists (select 1 from public.trips t where t.invite_code = v_code);
  end loop;

  insert into public.trips (owner_id, title, start_date, end_date, invite_code, min_confirm)
  values (v_uid, trim(p_title), p_start, p_end, v_code, coalesce(p_min_confirm, 2))
  returning id into v_trip;

  insert into public.trip_members (trip_id, user_id, role) values (v_trip, v_uid, 'owner');

  insert into public.trip_districts (trip_id, district_id, position)
  select v_trip, d.id, (o.ord - 1)::smallint
  from unnest(p_district_ids) with ordinality as o (district_id, ord)
  join public.districts d on d.id = o.district_id
  on conflict do nothing;

  return v_trip;
end;
$$;

create or replace function public.join_trip_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_trip uuid;
  v_status text;
begin
  if v_uid is null then raise exception 'not_signed_in' using errcode = '28000'; end if;

  select t.id into v_trip
  from public.trips t
  where t.invite_code = upper(trim(coalesce(p_code, '')))
    and t.status in ('planning', 'locked', 'ongoing');
  if v_trip is null then raise exception 'code_not_found' using errcode = 'P0002'; end if;

  select m.status into v_status from public.trip_members m
  where m.trip_id = v_trip and m.user_id = v_uid;

  if v_status = 'removed' then raise exception 'removed_from_trip' using errcode = '42501'; end if;

  insert into public.trip_members (trip_id, user_id, role, status)
  values (v_trip, v_uid, 'member', 'joined')
  on conflict (trip_id, user_id) do update set status = 'joined', joined_at = now()
  where public.trip_members.status = 'left';

  return v_trip;
end;
$$;

revoke all on function private.new_invite_code() from public, anon, authenticated;
revoke all on function public.create_trip(text, date, date, smallint[], smallint) from public, anon;
revoke all on function public.join_trip_by_code(text) from public, anon;
grant execute on function public.create_trip(text, date, date, smallint[], smallint) to authenticated;
grant execute on function public.join_trip_by_code(text) to authenticated;

select 'trips core ready' as status,
  (select count(*) from pg_policies where schemaname = 'public'
     and tablename in ('trips', 'trip_districts', 'trip_members')) as policies;
