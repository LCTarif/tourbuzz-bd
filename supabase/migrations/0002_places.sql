-- 0002_places.sql
-- 8 divisions + 64 districts of Bangladesh (English + Bangla names). Public, read-only from the app.
-- Coordinates for weather are added later from a checked source. Safe to re-run.

create table if not exists public.divisions (
  id smallint primary key,
  slug text not null unique,
  name_en text not null,
  name_bn text not null
);

create table if not exists public.districts (
  id smallint primary key,
  division_id smallint not null references public.divisions (id),
  slug text not null unique,
  name_en text not null check (char_length(name_en) between 2 and 40),
  name_bn text not null check (char_length(name_bn) between 2 and 40),
  updated_at timestamptz not null default now()
);

create index if not exists districts_division_id_idx on public.districts (division_id);

alter table public.divisions enable row level security;
alter table public.districts enable row level security;

revoke all on public.divisions, public.districts from anon, authenticated;
grant select on public.divisions, public.districts to anon, authenticated;

drop policy if exists "divisions: public read" on public.divisions;
create policy "divisions: public read" on public.divisions for select to anon, authenticated using (true);

drop policy if exists "districts: public read" on public.districts;
create policy "districts: public read" on public.districts for select to anon, authenticated using (true);

insert into public.divisions (id, slug, name_en, name_bn) values
  (1, 'barishal', 'Barishal', 'বরিশাল'),
  (2, 'chattogram', 'Chattogram', 'চট্টগ্রাম'),
  (3, 'dhaka', 'Dhaka', 'ঢাকা'),
  (4, 'khulna', 'Khulna', 'খুলনা'),
  (5, 'mymensingh', 'Mymensingh', 'ময়মনসিংহ'),
  (6, 'rajshahi', 'Rajshahi', 'রাজশাহী'),
  (7, 'rangpur', 'Rangpur', 'রংপুর'),
  (8, 'sylhet', 'Sylhet', 'সিলেট')
on conflict (id) do nothing;

insert into public.districts (id, division_id, slug, name_en, name_bn) values
  -- Barishal (6)
  (1, 1, 'barguna', 'Barguna', 'বরগুনা'),
  (2, 1, 'barishal', 'Barishal', 'বরিশাল'),
  (3, 1, 'bhola', 'Bhola', 'ভোলা'),
  (4, 1, 'jhalokati', 'Jhalokati', 'ঝালকাঠি'),
  (5, 1, 'patuakhali', 'Patuakhali', 'পটুয়াখালী'),
  (6, 1, 'pirojpur', 'Pirojpur', 'পিরোজপুর'),
  -- Chattogram (11)
  (7, 2, 'bandarban', 'Bandarban', 'বান্দরবান'),
  (8, 2, 'brahmanbaria', 'Brahmanbaria', 'ব্রাহ্মণবাড়িয়া'),
  (9, 2, 'chandpur', 'Chandpur', 'চাঁদপুর'),
  (10, 2, 'chattogram', 'Chattogram', 'চট্টগ্রাম'),
  (11, 2, 'cumilla', 'Cumilla', 'কুমিল্লা'),
  (12, 2, 'coxs-bazar', 'Cox''s Bazar', 'কক্সবাজার'),
  (13, 2, 'feni', 'Feni', 'ফেনী'),
  (14, 2, 'khagrachhari', 'Khagrachhari', 'খাগড়াছড়ি'),
  (15, 2, 'lakshmipur', 'Lakshmipur', 'লক্ষ্মীপুর'),
  (16, 2, 'noakhali', 'Noakhali', 'নোয়াখালী'),
  (17, 2, 'rangamati', 'Rangamati', 'রাঙ্গামাটি'),
  -- Dhaka (13)
  (18, 3, 'dhaka', 'Dhaka', 'ঢাকা'),
  (19, 3, 'faridpur', 'Faridpur', 'ফরিদপুর'),
  (20, 3, 'gazipur', 'Gazipur', 'গাজীপুর'),
  (21, 3, 'gopalganj', 'Gopalganj', 'গোপালগঞ্জ'),
  (22, 3, 'kishoreganj', 'Kishoreganj', 'কিশোরগঞ্জ'),
  (23, 3, 'madaripur', 'Madaripur', 'মাদারীপুর'),
  (24, 3, 'manikganj', 'Manikganj', 'মানিকগঞ্জ'),
  (25, 3, 'munshiganj', 'Munshiganj', 'মুন্সীগঞ্জ'),
  (26, 3, 'narayanganj', 'Narayanganj', 'নারায়ণগঞ্জ'),
  (27, 3, 'narsingdi', 'Narsingdi', 'নরসিংদী'),
  (28, 3, 'rajbari', 'Rajbari', 'রাজবাড়ী'),
  (29, 3, 'shariatpur', 'Shariatpur', 'শরীয়তপুর'),
  (30, 3, 'tangail', 'Tangail', 'টাঙ্গাইল'),
  -- Khulna (10)
  (31, 4, 'bagerhat', 'Bagerhat', 'বাগেরহাট'),
  (32, 4, 'chuadanga', 'Chuadanga', 'চুয়াডাঙ্গা'),
  (33, 4, 'jashore', 'Jashore', 'যশোর'),
  (34, 4, 'jhenaidah', 'Jhenaidah', 'ঝিনাইদহ'),
  (35, 4, 'khulna', 'Khulna', 'খুলনা'),
  (36, 4, 'kushtia', 'Kushtia', 'কুষ্টিয়া'),
  (37, 4, 'magura', 'Magura', 'মাগুরা'),
  (38, 4, 'meherpur', 'Meherpur', 'মেহেরপুর'),
  (39, 4, 'narail', 'Narail', 'নড়াইল'),
  (40, 4, 'satkhira', 'Satkhira', 'সাতক্ষীরা'),
  -- Mymensingh (4)
  (41, 5, 'jamalpur', 'Jamalpur', 'জামালপুর'),
  (42, 5, 'mymensingh', 'Mymensingh', 'ময়মনসিংহ'),
  (43, 5, 'netrokona', 'Netrokona', 'নেত্রকোণা'),
  (44, 5, 'sherpur', 'Sherpur', 'শেরপুর'),
  -- Rajshahi (8)
  (45, 6, 'bogura', 'Bogura', 'বগুড়া'),
  (46, 6, 'chapai-nawabganj', 'Chapai Nawabganj', 'চাঁপাইনবাবগঞ্জ'),
  (47, 6, 'joypurhat', 'Joypurhat', 'জয়পুরহাট'),
  (48, 6, 'naogaon', 'Naogaon', 'নওগাঁ'),
  (49, 6, 'natore', 'Natore', 'নাটোর'),
  (50, 6, 'pabna', 'Pabna', 'পাবনা'),
  (51, 6, 'rajshahi', 'Rajshahi', 'রাজশাহী'),
  (52, 6, 'sirajganj', 'Sirajganj', 'সিরাজগঞ্জ'),
  -- Rangpur (8)
  (53, 7, 'dinajpur', 'Dinajpur', 'দিনাজপুর'),
  (54, 7, 'gaibandha', 'Gaibandha', 'গাইবান্ধা'),
  (55, 7, 'kurigram', 'Kurigram', 'কুড়িগ্রাম'),
  (56, 7, 'lalmonirhat', 'Lalmonirhat', 'লালমনিরহাট'),
  (57, 7, 'nilphamari', 'Nilphamari', 'নীলফামারী'),
  (58, 7, 'panchagarh', 'Panchagarh', 'পঞ্চগড়'),
  (59, 7, 'rangpur', 'Rangpur', 'রংপুর'),
  (60, 7, 'thakurgaon', 'Thakurgaon', 'ঠাকুরগাঁও'),
  -- Sylhet (4)
  (61, 8, 'habiganj', 'Habiganj', 'হবিগঞ্জ'),
  (62, 8, 'moulvibazar', 'Moulvibazar', 'মৌলভীবাজার'),
  (63, 8, 'sunamganj', 'Sunamganj', 'সুনামগঞ্জ'),
  (64, 8, 'sylhet', 'Sylhet', 'সিলেট')
on conflict (id) do nothing;

-- profiles.home_district_id now points at a real district.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_home_district_id_fkey') then
    alter table public.profiles
      add constraint profiles_home_district_id_fkey
      foreign key (home_district_id) references public.districts (id) on delete set null;
  end if;
end $$;

select
  (select count(*) from public.divisions) as divisions,
  (select count(*) from public.districts) as districts;
