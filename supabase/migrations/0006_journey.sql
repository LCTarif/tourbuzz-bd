-- 0006_journey.sql
-- Transport legs (bus/train/launch...), tickets per person, weather cache. Safe to re-run.

create table if not exists public.trip_transport_legs (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  mode text not null check (mode in ('bus', 'train', 'launch', 'boat', 'air', 'jeep')),
  from_place text not null check (char_length(from_place) between 1 and 80),
  to_place text not null check (char_length(to_place) between 1 and 80),
  departs_at timestamptz,
  arrives_at timestamptz,
  operator text check (char_length(operator) <= 80),
  -- the last bus/launch of the day: drives the Last Bus Countdown
  is_last_ride boolean not null default false,
  notes text check (char_length(notes) <= 200),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, trip_id),
  check (arrives_at is null or departs_at is null or arrives_at >= departs_at)
);
create index if not exists trip_transport_legs_trip_idx on public.trip_transport_legs (trip_id, departs_at);

create table if not exists public.trip_tickets (
  id uuid primary key default gen_random_uuid(),
  leg_id uuid not null,
  trip_id uuid not null,
  user_id uuid,
  seat text check (char_length(seat) <= 20),
  coach text check (char_length(coach) <= 20),
  pnr text check (char_length(pnr) <= 40),
  status text not null default 'not_booked' check (status in ('booked', 'not_booked', 'cancelled')),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (leg_id, trip_id) references public.trip_transport_legs (id, trip_id) on delete cascade,
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists trip_tickets_leg_idx on public.trip_tickets (leg_id);

-- Filled only by the server (forecast from Open-Meteo); signed-in users read it.
create table if not exists public.weather_cache (
  district_id smallint not null references public.districts (id),
  day date not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  primary key (district_id, day)
);

alter table public.trip_transport_legs enable row level security;
alter table public.trip_tickets enable row level security;
alter table public.weather_cache enable row level security;

revoke all on public.trip_transport_legs, public.trip_tickets, public.weather_cache from anon, authenticated;
grant select on public.trip_transport_legs, public.trip_tickets, public.weather_cache to authenticated;
grant insert (trip_id, mode, from_place, to_place, departs_at, arrives_at, operator, is_last_ride, notes)
  on public.trip_transport_legs to authenticated;
grant update (mode, from_place, to_place, departs_at, arrives_at, operator, is_last_ride, notes)
  on public.trip_transport_legs to authenticated;
grant delete on public.trip_transport_legs to authenticated;
grant insert (leg_id, trip_id, user_id, seat, coach, pnr, status) on public.trip_tickets to authenticated;
grant update (user_id, seat, coach, pnr, status) on public.trip_tickets to authenticated;
grant delete on public.trip_tickets to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['trip_transport_legs', 'trip_tickets'] loop
    execute format('drop policy if exists %I on public.%I', t || ': members read', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_trip_member(trip_id)))', t || ': members read', t);
    execute format('drop policy if exists %I on public.%I', t || ': members add', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_trip_member(trip_id)))', t || ': members add', t);
    execute format('drop policy if exists %I on public.%I', t || ': members edit', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_trip_member(trip_id))) with check ((select private.is_trip_member(trip_id)))', t || ': members edit', t);
    execute format('drop policy if exists %I on public.%I', t || ': creator or admin delete', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_trip_member(trip_id)) and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))))', t || ': creator or admin delete', t);
  end loop;
end $$;

drop policy if exists "weather_cache: signed-in read" on public.weather_cache;
create policy "weather_cache: signed-in read" on public.weather_cache for select to authenticated using (true);

select 'journey ready' as status,
  (select count(*) from pg_policies where schemaname = 'public'
     and tablename in ('trip_transport_legs', 'trip_tickets', 'weather_cache')) as policies;
