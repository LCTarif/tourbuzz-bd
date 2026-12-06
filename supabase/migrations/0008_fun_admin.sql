-- 0008_fun_admin.sql
-- Scratch map, badges, notifications, and the Ranger Station admin.
-- Admins are rows in app_admins, added ONLY from the SQL Editor. Admins get counts and the
-- district text editor; they have no exception in any private trip table. Safe to re-run.

create table if not exists public.visited_districts (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  district_id smallint not null references public.districts (id),
  trip_id uuid references public.trips (id) on delete set null,
  visited_on date,
  created_at timestamptz not null default now(),
  primary key (user_id, district_id)
);

create table if not exists public.badges (
  id text primary key check (id ~ '^[a-z0-9_]{2,40}$'),
  name text not null check (char_length(name) between 2 and 60),
  description text not null check (char_length(description) <= 200),
  icon text not null default 'stamp' check (char_length(icon) <= 40)
);

create table if not exists public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_id text not null references public.badges (id) on delete cascade,
  trip_id uuid references public.trips (id) on delete set null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  trip_id uuid references public.trips (id) on delete cascade,
  kind text not null check (char_length(kind) between 2 and 40),
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

create table if not exists public.app_admins (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  added_at timestamptz not null default now()
);

create table if not exists public.admin_actions (
  id bigint generated always as identity primary key,
  admin_id uuid,
  action text not null,
  target text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Admin check (no client can read or write app_admins)
-- ---------------------------------------------------------------------------
create or replace function private.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_app_admin() from public, anon;
grant execute on function private.is_app_admin() to authenticated;

-- For the /admin page guard on the server.
create or replace function public.am_i_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_app_admin();
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.visited_districts enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.notifications enable row level security;
alter table public.app_admins enable row level security;
alter table public.admin_actions enable row level security;

revoke all on public.visited_districts, public.badges, public.user_badges, public.notifications,
  public.app_admins, public.admin_actions from anon, authenticated;

grant select on public.badges to anon, authenticated;
grant select on public.visited_districts, public.user_badges, public.notifications, public.admin_actions to authenticated;
grant insert (district_id, trip_id, visited_on) on public.visited_districts to authenticated;
grant update (trip_id, visited_on) on public.visited_districts to authenticated;
grant delete on public.visited_districts to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant delete on public.notifications to authenticated;
-- app_admins: no grants at all.

drop policy if exists "badges: public read" on public.badges;
create policy "badges: public read" on public.badges for select to anon, authenticated using (true);

drop policy if exists "visited: own read" on public.visited_districts;
create policy "visited: own read" on public.visited_districts for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "visited: own add" on public.visited_districts;
create policy "visited: own add" on public.visited_districts for insert to authenticated
  with check (user_id = (select auth.uid())
    and (trip_id is null or (select private.is_trip_member(trip_id))));
drop policy if exists "visited: own change" on public.visited_districts;
create policy "visited: own change" on public.visited_districts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and (trip_id is null or (select private.is_trip_member(trip_id))));
drop policy if exists "visited: own delete" on public.visited_districts;
create policy "visited: own delete" on public.visited_districts for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "user_badges: own read" on public.user_badges;
create policy "user_badges: own read" on public.user_badges for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "notifications: own read" on public.notifications;
create policy "notifications: own read" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "notifications: own mark read" on public.notifications;
create policy "notifications: own mark read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "notifications: own delete" on public.notifications;
create policy "notifications: own delete" on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admin_actions: admins read" on public.admin_actions;
create policy "admin_actions: admins read" on public.admin_actions for select to authenticated
  using ((select private.is_app_admin()));

-- ---------------------------------------------------------------------------
-- Admin: every change to district names is logged by a trigger
-- ---------------------------------------------------------------------------
create or replace function private.log_district_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.admin_actions (admin_id, action, target, detail)
  values (auth.uid(), 'district.update', 'districts:' || new.id,
          jsonb_build_object('old', jsonb_build_object('name_en', old.name_en, 'name_bn', old.name_bn),
                             'new', jsonb_build_object('name_en', new.name_en, 'name_bn', new.name_bn)));
  return new;
end;
$$;
revoke all on function private.log_district_change() from public, anon, authenticated;

drop trigger if exists districts_log_change on public.districts;
create trigger districts_log_change
  after update on public.districts
  for each row
  when (old.name_en is distinct from new.name_en or old.name_bn is distinct from new.name_bn)
  execute function private.log_district_change();

drop trigger if exists districts_touch_updated_at on public.districts;
create trigger districts_touch_updated_at
  before update on public.districts
  for each row execute function private.touch_updated_at();

create or replace function public.admin_update_district(p_id smallint, p_name_en text, p_name_bn text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_app_admin() then
    raise exception 'admins_only' using errcode = '42501';
  end if;
  if char_length(trim(coalesce(p_name_en, ''))) not between 2 and 40
     or char_length(trim(coalesce(p_name_bn, ''))) not between 2 and 40 then
    raise exception 'bad_name' using errcode = '22023';
  end if;
  update public.districts d set name_en = trim(p_name_en), name_bn = trim(p_name_bn) where d.id = p_id;
  if not found then raise exception 'district_not_found' using errcode = 'P0002'; end if;
end;
$$;

-- Ranger Station overview: NUMBERS ONLY. No names, e-mails, trips or places of any person.
create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_app_admin() then
    raise exception 'admins_only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'travellers', (select count(*) from public.profiles),
    'new_travellers_7d', (select count(*) from public.profiles p where p.created_at > now() - interval '7 days'),
    'trips', (select count(*) from public.trips),
    'trips_by_status', coalesce((select jsonb_object_agg(s.status, s.n)
                                 from (select t.status, count(*) as n from public.trips t group by t.status) s), '{}'::jsonb),
    'new_trips_7d', (select count(*) from public.trips t where t.created_at > now() - interval '7 days'),
    'avg_group_size', (select round(avg(c.n), 1) from (select count(*) as n from public.trip_members m
                         where m.status = 'joined' group by m.trip_id) c),
    'districts_in_trips', (select count(distinct td.district_id) from public.trip_districts td),
    'guardian_links_active', (select count(*) from public.guardian_links l
                              where l.revoked_at is null and l.expires_at > now()),
    'open_sos', (select count(*) from public.sos_alerts s where s.resolved_at is null)
  );
end;
$$;

revoke all on function public.am_i_admin() from public, anon;
revoke all on function public.admin_update_district(smallint, text, text) from public, anon;
revoke all on function public.admin_overview() from public, anon;
grant execute on function public.am_i_admin() to authenticated;
grant execute on function public.admin_update_district(smallint, text, text) to authenticated;
grant execute on function public.admin_overview() to authenticated;

select 'fun + admin ready' as status,
  (select count(*) from pg_policies where schemaname = 'public' and tablename in (
    'visited_districts', 'badges', 'user_badges', 'notifications', 'admin_actions')) as policies;
