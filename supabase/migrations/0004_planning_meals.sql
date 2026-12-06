-- 0004_planning_meals.sql
-- Confirmation meter, polls, itinerary, packing, meal planner, dietary preferences.
-- Child tables carry trip_id with a composite foreign key, so RLS is a cheap
-- membership check and a row can never point at another trip's parent. Safe to re-run.

-- polls / meal tables need (id, trip_id) unique for the composite keys below.
-- ---------------------------------------------------------------------------
-- Confirmation meter
-- ---------------------------------------------------------------------------
create table if not exists public.confirmations (
  trip_id uuid not null,
  user_id uuid not null,
  status text not null check (status in ('yes', 'maybe', 'no')),
  advance_paid boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (trip_id, user_id),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- Polls (created and voted only through functions)
-- ---------------------------------------------------------------------------
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  question text not null check (char_length(question) between 2 and 140),
  multi boolean not null default false,
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, trip_id)
);
create index if not exists polls_trip_id_idx on public.polls (trip_id);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null,
  trip_id uuid not null,
  label text not null check (char_length(label) between 1 and 80),
  position smallint not null default 0,
  unique (id, poll_id),
  foreign key (poll_id, trip_id) references public.polls (id, trip_id) on delete cascade
);
create index if not exists poll_options_poll_id_idx on public.poll_options (poll_id);

create table if not exists public.poll_votes (
  option_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  poll_id uuid not null,
  trip_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (option_id, user_id),
  foreign key (option_id, poll_id) references public.poll_options (id, poll_id) on delete cascade,
  foreign key (poll_id, trip_id) references public.polls (id, trip_id) on delete cascade
);
create index if not exists poll_votes_poll_id_idx on public.poll_votes (poll_id);

-- ---------------------------------------------------------------------------
-- Itinerary + packing
-- ---------------------------------------------------------------------------
create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_no smallint not null check (day_no between 1 and 60),
  starts_at time,
  title text not null check (char_length(title) between 1 and 120),
  place text check (char_length(place) <= 120),
  notes text check (char_length(notes) <= 500),
  done boolean not null default false,
  position integer not null default 0,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists itinerary_items_trip_idx on public.itinerary_items (trip_id, day_no, position);

create table if not exists public.packing_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  assigned_to uuid,
  packed boolean not null default false,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  -- shared item when assigned_to is null; otherwise it must be a member of this trip
  foreign key (trip_id, assigned_to) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists packing_items_trip_idx on public.packing_items (trip_id);

-- ---------------------------------------------------------------------------
-- Meal planner
-- ---------------------------------------------------------------------------
create table if not exists public.meal_slots (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_no smallint not null check (day_no between 1 and 60),
  kind text not null check (kind in ('breakfast', 'lunch', 'dinner', 'snacks')),
  unique (trip_id, day_no, kind),
  unique (id, trip_id)
);

create table if not exists public.meal_options (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null,
  trip_id uuid not null,
  label text not null check (char_length(label) between 1 and 80),
  est_cost_paisa bigint check (est_cost_paisa between 0 and 100000000),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, slot_id),
  foreign key (slot_id, trip_id) references public.meal_slots (id, trip_id) on delete cascade
);
create index if not exists meal_options_slot_idx on public.meal_options (slot_id);

-- One vote per person per meal slot.
create table if not exists public.meal_votes (
  slot_id uuid not null,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  option_id uuid not null,
  trip_id uuid not null,
  primary key (slot_id, user_id),
  foreign key (option_id, slot_id) references public.meal_options (id, slot_id) on delete cascade,
  foreign key (slot_id, trip_id) references public.meal_slots (id, trip_id) on delete cascade
);

create table if not exists public.dietary_preferences (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  note text check (char_length(note) <= 200),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.confirmations enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.packing_items enable row level security;
alter table public.meal_slots enable row level security;
alter table public.meal_options enable row level security;
alter table public.meal_votes enable row level security;
alter table public.dietary_preferences enable row level security;

revoke all on public.confirmations, public.polls, public.poll_options, public.poll_votes,
  public.itinerary_items, public.packing_items, public.meal_slots, public.meal_options,
  public.meal_votes, public.dietary_preferences from anon, authenticated;

grant select on public.confirmations, public.polls, public.poll_options, public.poll_votes,
  public.itinerary_items, public.packing_items, public.meal_slots, public.meal_options,
  public.meal_votes, public.dietary_preferences to authenticated;

grant insert (trip_id, user_id, status) on public.confirmations to authenticated;
grant update (status, updated_at) on public.confirmations to authenticated;
grant delete on public.polls to authenticated;
grant insert (trip_id, day_no, starts_at, title, place, notes, position) on public.itinerary_items to authenticated;
grant update (day_no, starts_at, title, place, notes, done, position) on public.itinerary_items to authenticated;
grant delete on public.itinerary_items to authenticated;
grant insert (trip_id, label, assigned_to) on public.packing_items to authenticated;
grant update (label, assigned_to, packed) on public.packing_items to authenticated;
grant delete on public.packing_items to authenticated;
grant insert (trip_id, day_no, kind) on public.meal_slots to authenticated;
grant delete on public.meal_slots to authenticated;
grant insert (slot_id, trip_id, label, est_cost_paisa) on public.meal_options to authenticated;
grant update (label, est_cost_paisa) on public.meal_options to authenticated;
grant delete on public.meal_options to authenticated;
grant insert (slot_id, option_id, trip_id) on public.meal_votes to authenticated;
grant update (option_id) on public.meal_votes to authenticated;
grant delete on public.meal_votes to authenticated;
grant insert (tags, note) on public.dietary_preferences to authenticated;
grant update (tags, note, updated_at) on public.dietary_preferences to authenticated;
grant delete on public.dietary_preferences to authenticated;

-- confirmations: members read; you set only your own status
drop policy if exists "confirmations: members read" on public.confirmations;
create policy "confirmations: members read" on public.confirmations for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "confirmations: own insert" on public.confirmations;
create policy "confirmations: own insert" on public.confirmations for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)));
drop policy if exists "confirmations: own update" on public.confirmations;
create policy "confirmations: own update" on public.confirmations for update to authenticated
  using (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)))
  with check (user_id = (select auth.uid()));

-- polls: members read; creator or trip admin deletes
drop policy if exists "polls: members read" on public.polls;
create policy "polls: members read" on public.polls for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "polls: creator or admin delete" on public.polls;
create policy "polls: creator or admin delete" on public.polls for delete to authenticated
  using ((select private.is_trip_member(trip_id))
    and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))));
drop policy if exists "poll_options: members read" on public.poll_options;
create policy "poll_options: members read" on public.poll_options for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "poll_votes: members read" on public.poll_votes;
create policy "poll_votes: members read" on public.poll_votes for select to authenticated
  using ((select private.is_trip_member(trip_id)));

-- itinerary + packing: members read/add/edit; creator or admin deletes
drop policy if exists "itinerary: members read" on public.itinerary_items;
create policy "itinerary: members read" on public.itinerary_items for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "itinerary: members add" on public.itinerary_items;
create policy "itinerary: members add" on public.itinerary_items for insert to authenticated
  with check ((select private.is_trip_member(trip_id)));
drop policy if exists "itinerary: members edit" on public.itinerary_items;
create policy "itinerary: members edit" on public.itinerary_items for update to authenticated
  using ((select private.is_trip_member(trip_id)))
  with check ((select private.is_trip_member(trip_id)));
drop policy if exists "itinerary: creator or admin delete" on public.itinerary_items;
create policy "itinerary: creator or admin delete" on public.itinerary_items for delete to authenticated
  using ((select private.is_trip_member(trip_id))
    and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))));

drop policy if exists "packing: members read" on public.packing_items;
create policy "packing: members read" on public.packing_items for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "packing: members add" on public.packing_items;
create policy "packing: members add" on public.packing_items for insert to authenticated
  with check ((select private.is_trip_member(trip_id)));
drop policy if exists "packing: members edit" on public.packing_items;
create policy "packing: members edit" on public.packing_items for update to authenticated
  using ((select private.is_trip_member(trip_id)))
  with check ((select private.is_trip_member(trip_id)));
drop policy if exists "packing: creator or admin delete" on public.packing_items;
create policy "packing: creator or admin delete" on public.packing_items for delete to authenticated
  using ((select private.is_trip_member(trip_id))
    and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))));

-- meals: admins make slots, members suggest options and vote (own vote only)
drop policy if exists "meal_slots: members read" on public.meal_slots;
create policy "meal_slots: members read" on public.meal_slots for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "meal_slots: admins add" on public.meal_slots;
create policy "meal_slots: admins add" on public.meal_slots for insert to authenticated
  with check ((select private.is_trip_admin(trip_id)));
drop policy if exists "meal_slots: admins delete" on public.meal_slots;
create policy "meal_slots: admins delete" on public.meal_slots for delete to authenticated
  using ((select private.is_trip_admin(trip_id)));

drop policy if exists "meal_options: members read" on public.meal_options;
create policy "meal_options: members read" on public.meal_options for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "meal_options: members add" on public.meal_options;
create policy "meal_options: members add" on public.meal_options for insert to authenticated
  with check ((select private.is_trip_member(trip_id)));
drop policy if exists "meal_options: creator or admin edit" on public.meal_options;
create policy "meal_options: creator or admin edit" on public.meal_options for update to authenticated
  using ((select private.is_trip_member(trip_id))
    and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))));
drop policy if exists "meal_options: creator or admin delete" on public.meal_options;
create policy "meal_options: creator or admin delete" on public.meal_options for delete to authenticated
  using ((select private.is_trip_member(trip_id))
    and (created_by = (select auth.uid()) or (select private.is_trip_admin(trip_id))));

drop policy if exists "meal_votes: members read" on public.meal_votes;
create policy "meal_votes: members read" on public.meal_votes for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "meal_votes: own vote" on public.meal_votes;
create policy "meal_votes: own vote" on public.meal_votes for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)));
drop policy if exists "meal_votes: change own vote" on public.meal_votes;
create policy "meal_votes: change own vote" on public.meal_votes for update to authenticated
  using (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)))
  with check (user_id = (select auth.uid()));
drop policy if exists "meal_votes: remove own vote" on public.meal_votes;
create policy "meal_votes: remove own vote" on public.meal_votes for delete to authenticated
  using (user_id = (select auth.uid()));

-- dietary: you, plus people who share a trip with you (so meals can be planned)
drop policy if exists "dietary: own or trip mates read" on public.dietary_preferences;
create policy "dietary: own or trip mates read" on public.dietary_preferences for select to authenticated
  using (user_id = (select auth.uid()) or (select private.shares_trip_with(user_id)));
drop policy if exists "dietary: own write" on public.dietary_preferences;
create policy "dietary: own write" on public.dietary_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "dietary: own update" on public.dietary_preferences;
create policy "dietary: own update" on public.dietary_preferences for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "dietary: own delete" on public.dietary_preferences;
create policy "dietary: own delete" on public.dietary_preferences for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------
create or replace function public.create_poll(
  p_trip uuid,
  p_question text,
  p_options text[],
  p_multi boolean default false,
  p_closes_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_poll uuid;
  v_clean text[];
begin
  if v_uid is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  if p_question is null or char_length(trim(p_question)) not between 2 and 140 then
    raise exception 'bad_question' using errcode = '22023';
  end if;
  select array_agg(distinct trim(o)) into v_clean
  from unnest(coalesce(p_options, '{}')) as o
  where char_length(trim(o)) between 1 and 80;
  if coalesce(cardinality(v_clean), 0) not between 2 and 10 then
    raise exception 'need_2_to_10_options' using errcode = '22023';
  end if;
  if p_closes_at is not null and p_closes_at <= now() then
    raise exception 'bad_close_time' using errcode = '22023';
  end if;

  insert into public.polls (trip_id, created_by, question, multi, closes_at)
  values (p_trip, v_uid, trim(p_question), coalesce(p_multi, false), p_closes_at)
  returning id into v_poll;

  insert into public.poll_options (poll_id, trip_id, label, position)
  select v_poll, p_trip, o.label, (o.ord - 1)::smallint
  from unnest(v_clean) with ordinality as o (label, ord);

  return v_poll;
end;
$$;

-- Replaces the caller's votes on a poll. Empty array = take my vote back.
create or replace function public.vote_poll(p_poll uuid, p_option_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_trip uuid;
  v_multi boolean;
  v_closes timestamptz;
  v_n integer := coalesce(cardinality(p_option_ids), 0);
begin
  select p.trip_id, p.multi, p.closes_at into v_trip, v_multi, v_closes
  from public.polls p where p.id = p_poll;
  if v_uid is null or v_trip is null or not private.is_trip_member(v_trip) then
    raise exception 'poll_not_found' using errcode = 'P0002';
  end if;
  if v_closes is not null and v_closes <= now() then
    raise exception 'poll_closed' using errcode = '22023';
  end if;
  if not v_multi and v_n > 1 then
    raise exception 'one_choice_only' using errcode = '22023';
  end if;
  if v_n > 0 and (select count(*) from public.poll_options o
                  where o.poll_id = p_poll and o.id = any (p_option_ids)) <> v_n then
    raise exception 'bad_option' using errcode = '22023';
  end if;

  delete from public.poll_votes v where v.poll_id = p_poll and v.user_id = v_uid;
  insert into public.poll_votes (option_id, user_id, poll_id, trip_id)
  select o, v_uid, p_poll, v_trip from unnest(p_option_ids) as o;
end;
$$;

-- Trip owner/admin marks who has paid the advance (paying means "yes").
create or replace function public.set_advance_paid(p_trip uuid, p_user uuid, p_paid boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_trip_admin(p_trip) then
    raise exception 'admins_only' using errcode = '42501';
  end if;
  if not exists (select 1 from public.trip_members m
                 where m.trip_id = p_trip and m.user_id = p_user and m.status = 'joined') then
    raise exception 'not_a_member' using errcode = 'P0002';
  end if;
  insert into public.confirmations (trip_id, user_id, status, advance_paid)
  values (p_trip, p_user, 'yes', p_paid)
  on conflict (trip_id, user_id) do update
    set advance_paid = excluded.advance_paid,
        status = case when excluded.advance_paid then 'yes' else public.confirmations.status end,
        updated_at = now();
end;
$$;

revoke all on function public.create_poll(uuid, text, text[], boolean, timestamptz) from public, anon;
revoke all on function public.vote_poll(uuid, uuid[]) from public, anon;
revoke all on function public.set_advance_paid(uuid, uuid, boolean) from public, anon;
grant execute on function public.create_poll(uuid, text, text[], boolean, timestamptz) to authenticated;
grant execute on function public.vote_poll(uuid, uuid[]) to authenticated;
grant execute on function public.set_advance_paid(uuid, uuid, boolean) to authenticated;

select 'planning + meals ready' as status,
  (select count(*) from pg_policies where schemaname = 'public' and tablename in (
    'confirmations', 'polls', 'poll_options', 'poll_votes', 'itinerary_items', 'packing_items',
    'meal_slots', 'meal_options', 'meal_votes', 'dietary_preferences')) as policies;
