# TourBuzz BD — PROGRESS

Deadline: **31 Dec 2026**. Plan: `CLAUDE.md` (v9). Long-term vision: `docs/FULL_VISION_v8.md`.

## Decisions
- Stack: Next.js 16.5 + React 19.3 + TypeScript + Tailwind 4.3, Supabase (backend), Netlify (hosting)
- Accounts: GitHub **LCTarif**, Netlify team **tariful-ewu**, Supabase via the same Google/GitHub identity, Gmail SMTP like MessMate
- Fonts: Tiro Bangla (headings) + Anek Bangla (body) — default, can switch on Day 2
- Test browser: Chrome
- 23 features, Food Guide/Passport dropped (unverified data risk)

## Status
| Day | Date | Work | Status |
|---|---|---|---|
| 1 | 8 Dec | Setup, coming-soon page, GitHub, Supabase | done (Netlify link waits for 1 user click) |
| 2 | 9 Dec | Design system + /styleguide | done |
| 3 | 10 Dec | Login + auth | done: real sign-up (owner Gmail) → confirm → login → logout tested 7 Dec |
| 4 | 11 Dec | Database + RLS + 64 districts | done: 8 migrations live (38 tables, 0 without RLS, 83 policies), 57 PGlite DB tests |
| 5 | 12 Dec | Basecamp dashboard, District Picker, Create Trip + leaf confetti | built + checked locally (migration 0009 live, 60 DB tests); real trip created with the owner account (Dhaka → Khagrachhari, code shown) |
| 6 | 13 Dec | Trip room, invite/join | |
| 7–8 | 14–15 Dec | Confirmation, voting, itinerary, packing | |
| 9–12 | 16–19 Dec | Expenses, settle-up, chanda, transport, budget, weather | |
| 13–14 | 20–21 Dec | Guardian Mode full + SOS → Launch 1 | |
| 15–17 | 22–24 Dec | Admin + Meal Planner | |
| 18–20 | 25–27 Dec | Scratch Map, Wrapped, Badges | |
| 21 | 28 Dec | PWA + polish → Launch 2 | |
| 22–24 | 29–31 Dec | Buffer, README, launch | |

## Known issues
- Netlify import needs the user to click "GitHub" once (popup blocked in the in-app browser)
- Supabase project: tourbuzz-bd (ref qblszzavwfvhrsqfhnhq, Singapore, org TourBuzz, Free); RLS auto-on for new tables; API grants done in migrations
- Migration `0001_profiles.sql` ran in Supabase on 7 Dec 2026 (profiles table, RLS, sign-up trigger)
- Supabase Auth URLs: Site URL `http://localhost:3101`, redirects `http://localhost:3101/**` and `http://localhost:3000/**`. Add the Netlify URL after deploy and switch Site URL to it.
- Sign-up with a test address fails: Supabase rejects `example.com` and the default mailer only sends to project team e-mails. Full sign-up/login test needs either Gmail SMTP (user creates an app password) or a sign-up with the owner's own e-mail and one click on the confirm link.
- E-mail templates can only be edited after custom SMTP is set; until then links come back as `?code=` and `/auth/confirm` handles them.
- Google sign-in is built but hidden until the provider is set up (`NEXT_PUBLIC_GOOGLE_AUTH=on`).
- Day 4 (7 Dec 2026): migrations 0002–0008 ran on the live database after the ER diagram (`docs/ER_DIAGRAM.md`) was approved. Local checks: `npm run db:test` (PGlite, Supabase shim in `db/supabase-shim.sql`).
- Ledger member foreign keys cascade only when the whole trip is deleted; while the trip exists the append-only trigger blocks any edit or delete. Side effect to handle before launch: deleting a user account that has money history is blocked (needs an "anonymise account" flow).
- `weather_cache` has no write grant for the app; Day 12 decides between a server-only key and Next.js caching.
- Guardian link: after "Bari pouchhe gechhi" the link stops showing details and only says the traveller reached home.
- Day 5 (7 Dec 2026): `0009_trip_create.sql` live (start district, cover scene, budget row, `my_trips()`). Basecamp tickets are not links yet; the trip room comes on Day 6. Home district is shown on Basecamp, but the profile page to set it is still to build.
- Confirm links come back as `?code=` (PKCE). Opened in a different browser than the sign-up (for example the Gmail app), the code cannot be exchanged, but Supabase has already confirmed the e-mail, so `/auth/confirm` now sends people to login with a friendly "Email confirm hoye gese" note. Proper fix with custom SMTP: switch the templates to `token_hash` links.
- `profiles` has two paths to `districts` (home district + visited_districts); embeds must name the FK (`districts!profiles_home_district_id_fkey`).
