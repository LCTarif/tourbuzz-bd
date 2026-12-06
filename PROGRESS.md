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
| 3 | 10 Dec | Login + auth | next |
| 4 | 11 Dec | Database + RLS + 64 districts | |
| 5–6 | 12–13 Dec | Dashboard, create trip, invite/join | |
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
