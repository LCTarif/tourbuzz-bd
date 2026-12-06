-- 0007_safety.sql
-- SOS Lite, Guardian Mode (hashed share links), safe check-ins, check-in deadlines, emergency card.
-- The guardian page never signs in: it calls get_guardian_view(token), which hashes the token,
-- checks expiry/revocation, rate-limits, and returns only what that link's share level allows,
-- and only about the one traveller who shared it. Safe to re-run.

create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  user_id uuid not null default auth.uid(),
  message text check (char_length(message) <= 200),
  lat numeric(8, 5) check (lat between -90 and 90),
  lng numeric(8, 5) check (lng between -180 and 180),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists sos_alerts_trip_idx on public.sos_alerts (trip_id, created_at desc);

-- A traveller's people (ammu, abbu, bhai...). Private to the traveller.
create table if not exists public.guardians (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  relation text check (char_length(relation) <= 30),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.guardian_links (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  user_id uuid not null,
  guardian_id uuid not null,
  token_hash bytea not null unique,
  share_level text not null default 'basic' check (share_level in ('basic', 'plan', 'full')),
  show_emergency_card boolean not null default false,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade,
  foreign key (guardian_id, user_id) references public.guardians (id, user_id) on delete cascade
);
create index if not exists guardian_links_owner_idx on public.guardian_links (user_id, trip_id);

create table if not exists public.safe_checkins (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null,
  user_id uuid not null default auth.uid(),
  status text not null check (status in ('safe', 'on_the_way', 'home')),
  place text check (char_length(place) <= 80),
  note text check (char_length(note) <= 140),
  created_at timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);
create index if not exists safe_checkins_trip_user_idx on public.safe_checkins (trip_id, user_id, created_at desc);

-- "Check in by 9 pm." Overdue when due_at passes with no check-in since the deadline was set.
create table if not exists public.checkin_deadlines (
  trip_id uuid not null,
  user_id uuid not null default auth.uid(),
  due_at timestamptz not null,
  set_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (trip_id, user_id),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);

create table if not exists public.emergency_cards (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  blood_group text check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  allergies text check (char_length(allergies) <= 200),
  medical_notes text check (char_length(medical_notes) <= 300),
  contact_name text check (char_length(contact_name) <= 60),
  contact_phone text check (contact_phone ~ '^\+?[0-9 -]{6,20}$'),
  updated_at timestamptz not null default now()
);

-- Lookups per minute, per link (and one shared bucket for bad tokens). Never readable by the app.
create table if not exists public.guardian_rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

drop trigger if exists emergency_cards_touch_updated_at on public.emergency_cards;
create trigger emergency_cards_touch_updated_at
  before update on public.emergency_cards
  for each row execute function private.touch_updated_at();

create or replace function private.touch_set_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.set_at := now();
  new.notified_at := null;
  return new;
end;
$$;
drop trigger if exists checkin_deadlines_touch_set_at on public.checkin_deadlines;
create trigger checkin_deadlines_touch_set_at
  before update of due_at on public.checkin_deadlines
  for each row execute function private.touch_set_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.sos_alerts enable row level security;
alter table public.guardians enable row level security;
alter table public.guardian_links enable row level security;
alter table public.safe_checkins enable row level security;
alter table public.checkin_deadlines enable row level security;
alter table public.emergency_cards enable row level security;
alter table public.guardian_rate_limits enable row level security;

revoke all on public.sos_alerts, public.guardians, public.guardian_links, public.safe_checkins,
  public.checkin_deadlines, public.emergency_cards, public.guardian_rate_limits from anon, authenticated;

grant select on public.sos_alerts, public.guardians, public.guardian_links, public.safe_checkins,
  public.checkin_deadlines, public.emergency_cards to authenticated;
grant insert (trip_id, message, lat, lng) on public.sos_alerts to authenticated;
grant update (resolved_at) on public.sos_alerts to authenticated;
grant insert (name, relation) on public.guardians to authenticated;
grant update (name, relation) on public.guardians to authenticated;
grant delete on public.guardians to authenticated;
grant update (revoked_at) on public.guardian_links to authenticated;
grant delete on public.guardian_links to authenticated;
grant insert (trip_id, status, place, note) on public.safe_checkins to authenticated;
grant insert (trip_id, due_at) on public.checkin_deadlines to authenticated;
grant update (due_at) on public.checkin_deadlines to authenticated;
grant delete on public.checkin_deadlines to authenticated;
grant insert (blood_group, allergies, medical_notes, contact_name, contact_phone) on public.emergency_cards to authenticated;
grant update (blood_group, allergies, medical_notes, contact_name, contact_phone) on public.emergency_cards to authenticated;
grant delete on public.emergency_cards to authenticated;

-- SOS: the whole trip sees it; you raise your own; you or a trip admin resolve it.
drop policy if exists "sos: members read" on public.sos_alerts;
create policy "sos: members read" on public.sos_alerts for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "sos: own raise" on public.sos_alerts;
create policy "sos: own raise" on public.sos_alerts for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)));
drop policy if exists "sos: own or admin resolve" on public.sos_alerts;
create policy "sos: own or admin resolve" on public.sos_alerts for update to authenticated
  using ((select private.is_trip_member(trip_id))
    and (user_id = (select auth.uid()) or (select private.is_trip_admin(trip_id))));

-- Guardians, links and emergency cards: only the traveller themself.
drop policy if exists "guardians: own" on public.guardians;
create policy "guardians: own" on public.guardians for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "guardian_links: own read" on public.guardian_links;
create policy "guardian_links: own read" on public.guardian_links for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "guardian_links: own revoke" on public.guardian_links;
create policy "guardian_links: own revoke" on public.guardian_links for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "guardian_links: own delete" on public.guardian_links;
create policy "guardian_links: own delete" on public.guardian_links for delete to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "emergency_cards: own" on public.emergency_cards;
create policy "emergency_cards: own" on public.emergency_cards for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Check-ins: trip mates see them; "home" only through mark_home() (it also closes guardian links).
drop policy if exists "checkins: members read" on public.safe_checkins;
create policy "checkins: members read" on public.safe_checkins for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "checkins: own add" on public.safe_checkins;
create policy "checkins: own add" on public.safe_checkins for insert to authenticated
  with check (user_id = (select auth.uid()) and status <> 'home' and (select private.is_trip_member(trip_id)));

drop policy if exists "deadlines: members read" on public.checkin_deadlines;
create policy "deadlines: members read" on public.checkin_deadlines for select to authenticated
  using ((select private.is_trip_member(trip_id)));
drop policy if exists "deadlines: own add" on public.checkin_deadlines;
create policy "deadlines: own add" on public.checkin_deadlines for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_trip_member(trip_id)));
drop policy if exists "deadlines: own change" on public.checkin_deadlines;
create policy "deadlines: own change" on public.checkin_deadlines for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "deadlines: own delete" on public.checkin_deadlines;
create policy "deadlines: own delete" on public.checkin_deadlines for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

-- Creates a share link for one guardian and returns the raw token ONCE. Only its SHA-256 is stored.
create or replace function public.create_guardian_link(
  p_trip uuid,
  p_guardian uuid,
  p_share_level text default 'basic',
  p_show_emergency_card boolean default false
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_end date;
  v_token text;
begin
  if v_uid is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  if not exists (select 1 from public.guardians g where g.id = p_guardian and g.user_id = v_uid) then
    raise exception 'guardian_not_found' using errcode = 'P0002';
  end if;
  if p_share_level not in ('basic', 'plan', 'full') then
    raise exception 'bad_share_level' using errcode = '22023';
  end if;
  if (select count(*) from public.guardian_links l
      where l.trip_id = p_trip and l.user_id = v_uid and l.revoked_at is null and l.expires_at > now()) >= 5 then
    raise exception 'too_many_links' using errcode = '54000';
  end if;

  select t.end_date into v_end from public.trips t where t.id = p_trip;
  v_token := translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_');

  insert into public.guardian_links (trip_id, user_id, guardian_id, token_hash, share_level, show_emergency_card, expires_at)
  values (
    p_trip, v_uid, p_guardian, extensions.digest(v_token, 'sha256'), p_share_level,
    coalesce(p_show_emergency_card, false),
    -- 24 hours after the trip's last day ends (Bangladesh time); 7 days if no end date yet
    case when v_end is null then now() + interval '7 days'
         else ((v_end + 2)::timestamp at time zone 'Asia/Dhaka') end
  );
  return v_token;
end;
$$;

-- Counts one lookup for key in the current minute; false when over the limit.
create or replace function private.guardian_hit(p_key text, p_max integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_window timestamptz := date_trunc('minute', now());
  v_hits integer;
begin
  delete from public.guardian_rate_limits r where r.key = p_key and r.window_start < v_window;
  insert into public.guardian_rate_limits (key, window_start, hits) values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = public.guardian_rate_limits.hits + 1
  returning hits into v_hits;
  return v_hits <= p_max;
end;
$$;

-- What a guardian sees. Never raises for a bad token (no oracle), never returns other members' data.
create or replace function public.get_guardian_view(p_token text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_hash bytea;
  v_link public.guardian_links%rowtype;
  v_trip public.trips%rowtype;
  v_name text;
  v_last public.safe_checkins%rowtype;
  v_sos public.sos_alerts%rowtype;
  v_overdue boolean;
  v_status text;
  v_out jsonb;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{43}$' then
    perform private.guardian_hit('bad-token', 300);
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  v_hash := extensions.digest(p_token, 'sha256');
  if not private.guardian_hit(encode(v_hash, 'hex'), 60) then
    return jsonb_build_object('ok', false, 'reason', 'slow_down');
  end if;

  select * into v_link from public.guardian_links l where l.token_hash = v_hash;
  if not found then
    if not private.guardian_hit('bad-token', 300) then
      return jsonb_build_object('ok', false, 'reason', 'slow_down');
    end if;
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_link.revoked_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'revoked');
  end if;
  if v_link.expires_at <= now() then
    return jsonb_build_object(
      'ok', false, 'reason', 'expired',
      'reached_home', exists (select 1 from public.safe_checkins c where c.trip_id = v_link.trip_id
                              and c.user_id = v_link.user_id and c.status = 'home'));
  end if;

  select * into v_trip from public.trips t where t.id = v_link.trip_id;
  select split_part(p.full_name, ' ', 1) into v_name from public.profiles p where p.id = v_link.user_id;
  select * into v_last from public.safe_checkins c
    where c.trip_id = v_link.trip_id and c.user_id = v_link.user_id order by c.created_at desc limit 1;
  select * into v_sos from public.sos_alerts s
    where s.trip_id = v_link.trip_id and s.user_id = v_link.user_id and s.resolved_at is null
    order by s.created_at desc limit 1;
  select exists (
    select 1 from public.checkin_deadlines d
    where d.trip_id = v_link.trip_id and d.user_id = v_link.user_id and d.due_at < now()
      and not exists (select 1 from public.safe_checkins c where c.trip_id = d.trip_id
                      and c.user_id = d.user_id and c.created_at >= d.set_at)
  ) into v_overdue;

  v_status := case
    when v_sos.id is not null then 'sos'
    when v_last.status = 'home' then 'home'
    when v_overdue then 'overdue'
    when v_last.status is not null then v_last.status
    else 'on_the_way' end;

  v_out := jsonb_build_object(
    'ok', true,
    'share_level', v_link.share_level,
    'traveller', coalesce(nullif(v_name, ''), 'Traveller'),
    'trip_title', v_trip.title,
    'status', v_status,
    'last_update', v_last.created_at,
    'sos_since', v_sos.created_at,
    'expires_at', v_link.expires_at
  );

  if v_link.share_level in ('plan', 'full') then
    v_out := v_out || jsonb_build_object(
      'start_date', v_trip.start_date,
      'end_date', v_trip.end_date,
      'districts', coalesce((select jsonb_agg(d.name_en order by td.position)
                             from public.trip_districts td join public.districts d on d.id = td.district_id
                             where td.trip_id = v_trip.id), '[]'::jsonb),
      'transport', coalesce((select jsonb_agg(jsonb_build_object('mode', l.mode, 'from', l.from_place,
                               'to', l.to_place, 'departs_at', l.departs_at, 'arrives_at', l.arrives_at)
                               order by l.departs_at nulls last)
                             from public.trip_transport_legs l where l.trip_id = v_trip.id), '[]'::jsonb),
      'itinerary', coalesce((select jsonb_agg(jsonb_build_object('day', i.day_no, 'time', i.starts_at,
                               'title', i.title, 'place', i.place) order by i.day_no, i.position)
                             from public.itinerary_items i where i.trip_id = v_trip.id), '[]'::jsonb)
    );
  end if;

  if v_link.share_level = 'full' then
    v_out := v_out || jsonb_build_object('last_place', v_last.place, 'last_note', v_last.note,
                                         'sos_message', v_sos.message);
  end if;

  if v_link.show_emergency_card then
    v_out := v_out || jsonb_build_object('emergency_card', (
      select jsonb_build_object('blood_group', e.blood_group, 'allergies', e.allergies,
                                'medical_notes', e.medical_notes, 'contact_name', e.contact_name,
                                'contact_phone', e.contact_phone)
      from public.emergency_cards e where e.user_id = v_link.user_id));
  end if;

  return v_out;
end;
$$;

-- "Bari pouchhe gechhi": home check-in, clears my deadline, closes my guardian links now.
create or replace function public.mark_home(p_trip uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.is_trip_member(p_trip) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  insert into public.safe_checkins (trip_id, user_id, status, note)
  values (p_trip, v_uid, 'home', nullif(trim(p_note), ''));
  delete from public.checkin_deadlines d where d.trip_id = p_trip and d.user_id = v_uid;
  update public.guardian_links l set expires_at = now()
  where l.trip_id = p_trip and l.user_id = v_uid and l.revoked_at is null and l.expires_at > now();
end;
$$;

revoke all on function private.touch_set_at() from public, anon, authenticated;
revoke all on function private.guardian_hit(text, integer) from public, anon, authenticated;
revoke all on function public.create_guardian_link(uuid, uuid, text, boolean) from public, anon;
revoke all on function public.get_guardian_view(text) from public;
revoke all on function public.mark_home(uuid, text) from public, anon;
grant execute on function public.create_guardian_link(uuid, uuid, text, boolean) to authenticated;
grant execute on function public.get_guardian_view(text) to anon, authenticated;
grant execute on function public.mark_home(uuid, text) to authenticated;

select 'safety ready' as status,
  (select count(*) from pg_policies where schemaname = 'public' and tablename in (
    'sos_alerts', 'guardians', 'guardian_links', 'safe_checkins', 'checkin_deadlines', 'emergency_cards')) as policies;
