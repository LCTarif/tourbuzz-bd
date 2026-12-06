-- 0009_trip_create.sql
-- Day 5: a trip gets a start district and a cover scene; create_trip also sets the budget.
-- my_trips() feeds the Basecamp board (runs as the caller, so RLS applies). Safe to re-run.

alter table public.trips add column if not exists start_district_id smallint references public.districts (id);
alter table public.trips add column if not exists scene text not null default 'hill';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'trips_scene_check') then
    alter table public.trips add constraint trips_scene_check
      check (scene in ('hill', 'river', 'tent', 'beach', 'tea'));
  end if;
end $$;

grant update (scene, start_district_id) on public.trips to authenticated;

drop function if exists public.create_trip(text, date, date, smallint[], smallint);

create or replace function public.create_trip(
  p_title text,
  p_start date default null,
  p_end date default null,
  p_district_ids smallint[] default '{}',
  p_min_confirm smallint default 2,
  p_start_district smallint default null,
  p_scene text default 'hill',
  p_budget_paisa bigint default null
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
  if p_end is not null and p_start is not null and p_end - p_start > 59 then
    raise exception 'trip_too_long' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_district_ids), 0) > 10 then
    raise exception 'too_many_districts' using errcode = '22023';
  end if;
  if coalesce(p_scene, 'hill') not in ('hill', 'river', 'tent', 'beach', 'tea') then
    raise exception 'bad_scene' using errcode = '22023';
  end if;
  if p_budget_paisa is not null and p_budget_paisa not between 0 and 10000000000 then
    raise exception 'bad_budget' using errcode = '22023';
  end if;
  if (select count(*) from public.trips t
      where t.owner_id = v_uid and t.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too_many_trips' using errcode = '54000';
  end if;

  loop
    v_code := private.new_invite_code();
    exit when not exists (select 1 from public.trips t where t.invite_code = v_code);
  end loop;

  insert into public.trips (owner_id, title, start_date, end_date, invite_code, min_confirm,
                            start_district_id, scene)
  values (v_uid, trim(p_title), p_start, p_end, v_code, coalesce(p_min_confirm, 2),
          (select d.id from public.districts d where d.id = p_start_district), coalesce(p_scene, 'hill'))
  returning id into v_trip;

  insert into public.trip_members (trip_id, user_id, role) values (v_trip, v_uid, 'owner');

  insert into public.trip_districts (trip_id, district_id, position)
  select v_trip, d.id, (o.ord - 1)::smallint
  from unnest(p_district_ids) with ordinality as o (district_id, ord)
  join public.districts d on d.id = o.district_id
  on conflict do nothing;

  if p_budget_paisa is not null then
    insert into public.budgets (trip_id, total_paisa) values (v_trip, p_budget_paisa);
  end if;

  return v_trip;
end;
$$;

revoke all on function public.create_trip(text, date, date, smallint[], smallint, smallint, text, bigint) from public, anon;
grant execute on function public.create_trip(text, date, date, smallint[], smallint, smallint, text, bigint) to authenticated;

-- The caller's trips for Basecamp, soonest first, finished ones last.
create or replace function public.my_trips()
returns table (
  id uuid,
  title text,
  start_date date,
  end_date date,
  status text,
  scene text,
  invite_code text,
  my_role text,
  members integer,
  confirmed integer,
  start_district jsonb,
  districts jsonb
)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.id, t.title, t.start_date, t.end_date, t.status, t.scene, t.invite_code, me.role,
    (select count(*)::int from public.trip_members m where m.trip_id = t.id and m.status = 'joined'),
    (select count(*)::int from public.confirmations c where c.trip_id = t.id and c.status = 'yes'),
    (select jsonb_build_object('id', d.id, 'name_en', d.name_en, 'name_bn', d.name_bn)
       from public.districts d where d.id = t.start_district_id),
    coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'name_en', d.name_en, 'name_bn', d.name_bn)
                                order by td.position)
              from public.trip_districts td join public.districts d on d.id = td.district_id
              where td.trip_id = t.id), '[]'::jsonb)
  from public.trips t
  join public.trip_members me on me.trip_id = t.id and me.user_id = (select auth.uid()) and me.status = 'joined'
  order by (t.status in ('completed', 'cancelled')), t.start_date nulls last, t.created_at desc;
$$;

revoke all on function public.my_trips() from public, anon;
grant execute on function public.my_trips() to authenticated;

select 'trip create ready' as status;
