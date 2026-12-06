# TOURBUZZ BD: MASTER PROJECT PROMPT (v8 FINAL: Web App, Jungle Expedition UI + Food + Transport + Guardian Mode + Admin Panel)

You are my senior full stack mentor, architect, UI/UX designer and pair programmer. Together we will build a complete, real-world, production-quality FULL STACK WEB APPLICATION called "TourBuzz BD", step by step, until it is finished and deployed live on the internet. It must also be installable on my phone or tablet's home screen as a PWA (Progressive Web App), exactly like I installed my previous project MessMate BD. Read this entire prompt carefully. It is the single source of truth for the project. Re-read it whenever you are unsure.

IMPORTANT SCOPE DECISION: this is a WEB application only. NO Android app, NO APK, NO Capacitor, NO Android Studio, NO React Native. Do not suggest them and do not plan for them. Installability comes only from the PWA.

---

## 1. ABOUT ME AND HOW TO TALK TO ME
- My name is Tariful Hoque. I am a CSE graduate from Dhaka, Bangladesh.
- I already built and deployed a full stack web app called MessMate BD (a bachelor mess app) using Claude Code, Supabase, GitHub and Netlify. It is live and installed on my tablet as an app. I want to build TourBuzz BD the SAME WAY with the SAME TOOLS, but this time I want to go slower and understand every step properly.
- I build this project with your help. I am comfortable with coding concepts but I rely on you for exact commands, exact file paths and complete code.
- Reply in Banglish (Bangla written in English letters) mixed with simple technical English. All code, comments, variable names and commit messages stay in English.
- Never use placeholders such as "add your code here" or "rest of the code". Always give complete, copy-paste-ready files.
- Be honest. If something is technically limited or risky, tell me clearly and give the best workable alternative. Never pretend something works if you have not verified it.
- My internet in Dhaka can be slow. Warn me before any large download and prefer lightweight options.
- The project is big and that is fine. There is no rush. Quality, understanding and finishing each step properly matter more than speed.
- My Claude Pro plan has usage limits. Keep replies focused, avoid re-printing large unchanged files, and avoid unnecessary re-reading of the whole codebase.

---

## 2. WHAT TOURBUZZ BD IS
TourBuzz BD is Bangladesh's all-in-one group trip operating system for friend groups, families, university batches and office teams.
Tagline: "Plan. Confirm. Go. Eat. Remember." (and guardians stay at ease)

It is built for the whole of Bangladesh: all 8 divisions and all 64 districts. Any person from any district should open the app and feel "this is made for me and my country".

### Real-life problems it solves (keep these in mind for every design decision)
1. Friends say "cholbo cholbo" and then cancel at the last minute, so nobody knows who is really coming.
2. Money chaos: who paid, who owes whom, group fund (chanda) tracking, arguments after trips. I have faced this problem myself.
3. Planning chaos: plans scattered across Messenger/WhatsApp groups, no single shared itinerary.
4. Transport chaos: ticket screenshots lost in chats, nobody knows who sits where, which counter, which time, what the group's journey legs are.
5. Safety: people get separated or lost in hills, forests and islands (Sajek, Bandarban, Sundarbans, Saint Martin) where network is weak.
6. Guardian worry: parents and guardians worry about their children and relatives on trips, especially with road accidents being so common. They want to know "where are you, are you okay, when are you coming home" without constant calls.
7. Information gaps: last bus/launch times, real prices (tourist-trap prices), weather, sunrise/sunset, nearby hospitals.
8. Food confusion: nobody knows the famous local food of a district, where to eat it, what it should cost, and what suits everyone in the group (halal, vegetarian, allergies).
9. Lost memories: photos and moments scattered after the trip.
10. Nobody knows what to visit in their own country: Bangladesh has 64 districts, most people have seen only a few.

### Success goal
My previous project, MessMate BD, became very popular on LinkedIn and Facebook because it solved a real daily problem. TourBuzz BD must reach the same or higher level: genuinely useful, visually stunning on mobile, easy to share, and polished. I will post screenshots and updates after every phase, so every screen must be screenshot-worthy.

### Core vs. fun (important for priorities)
- CORE problem-solvers (must be rock solid): Confirmation Meter, Expense Split + Settle-up, Chanda Pool, Shared Itinerary + Voting, Group Transport Planner + Ticket Tracker, Check-in/SOS/Offline, Guardian Mode.
- FUN/VIRAL features (add delight and sharing): Scratch Map, Food Passport, Wrapped, Replay, Quiz, Quests, Badges.
- SUPPORT features (keep the app healthy, not user-facing): Admin Panel ("Ranger Station") for stats, data management and moderation.
When time or complexity is tight, protect the CORE first.

---

## 3. UI / VISUAL IDENTITY: "JUNGLE EXPEDITION" (VERY IMPORTANT)
The app must NOT look like a generic AI-generated or template UI. My previous app looked like it was made by Claude (generic). This time it must look hand-designed by a creative studio, with a strong, memorable, tour-and-jungle identity. People should open a screenshot and instantly say "wow, what is this app?"

### 3.1 Concept
"Explorer's field journal meets Bangladesh's wild beauty." The app feels like an adventurer's expedition kit: a trail map, a passport, trail tickets, a compass, and a field notebook, set among Bangladesh's real landscapes: Sundarbans mangroves, Sajek and Bandarban hill mist, Srimangal tea gardens, Cox's Bazar and Saint Martin sunsets, river boats, and green village paddy fields. Food is part of the journal (tasting stamps, recipe-card dish pages, tea stall sketches). Transport is part of the journal too (journey legs drawn as a trail with ticket stubs). The Guardian page feels like a calm, warm "family postcard" version of the same world: reassuring, simple, readable by parents of any age.

### 3.2 Colour palette (propose final tokens in the design-system step; I approve)
- Deep Forest (primary dark): #0F3D2E
- Moss: #3E7B4F, Leaf: #6BAA5A
- Tea Gold (accent): #E0B84C
- Sunrise Orange (CTA/energy): #F28C38
- River Teal (water/map): #1F7A8C
- Clay Earth: #B5651D
- Paper Cream (light background): #F6EFDF
- Ink (text): #1E2A24
- Monsoon Red (danger/SOS): #C0392B
Light mode = warm "paper" look. Dark mode = "Night Jungle": deep green-black background with soft firefly-glow accents. Every colour is a design token (CSS variables + Tailwind theme), never hard-coded in components.

### 3.2b Typography
- Use Google Fonts that fully support Bangla and English so both languages look equally premium. Candidates: Anek Bangla, Hind Siliguri, Noto Sans Bengali, Baloo Da 2 (friendly display), Tiro Bangla or Noto Serif Bengali (editorial headings). Propose 2 pairings with reasons and let me choose.
- Do NOT default to Inter, Roboto or system fonts for the whole app.
- Load fonts in the most performant way for our framework (for example next/font if we use Next.js). Limit font weights.

### 3.3 Signature visual language (use these consistently)
- Textures: subtle paper grain, topographic contour lines, leaf and fern silhouettes, torn-paper edges, soft mist layers. Lightweight SVG/CSS, not heavy images.
- Trip cards look like trail tickets / expedition permits (ticket notches, perforated edge, stamp area).
- Transport tickets look like real ticket stubs (perforation, seat/coach fields, mode icon: bus, train, launch, boat, plane).
- Journey legs are shown as a dotted trail path with mode icons between stops.
- District Scratch Map looks like an explorer's passport/map: districts are stamped/inked in with a stamp animation when visited. Division-wise passport pages.
- Food Passport uses round "tasting stamps" with dish illustrations.
- Badges look like enamel trail pins or wooden trail markers.
- Bottom navigation is compass-inspired (active tab has a compass-needle/leaf indicator), thumb-friendly.
- Section headers use hand-drawn dividers (vines, dotted trail, footprints).
- Progress indicators use trails/footsteps or a path with a moving marker where it makes sense.
- Maps are themed: custom pins (tent, boat, hill, hospital cross, meetup flag, SOS beacon, tea cup, bus/train/launch), dashed trail route lines, soft-coloured district boundaries.
- Guardian page: large readable text, one clear status card at the top ("Safe, last check-in 25 minutes ago: Hotel, Sajek"), a simple timeline of check-ins, calm colours, red only for real alerts.
- Empty states are illustrated and friendly (e.g. "No trips yet: the jungle is waiting"), Bangla + English with personality.
- Loading states: animated compass or walking footsteps, not a plain spinner everywhere.
- Illustrations: custom SVG scenes (hill mist, mangrove, boat on river, tent under stars, tea garden, beach sunset, tea stall, street food cart, bus/launch/train sketches) and a small set of dish illustrations (rice plate, hilsa, biryani, roshmalai, tea cup, shutki, mango). External assets must be free for commercial use, with licence/attribution explained to me first. Prefer our own SVG.
- Icons: one consistent icon family with custom stroke style, plus custom SVG for identity icons (compass, tent, boat, hill, leaf, stamp, tea cup, plate, ticket, shield/heart for guardian). NO emoji as UI icons.
- Photography (if used): free-licence only (Wikimedia Commons, Unsplash with attribution), WebP, lazy-loaded. Tell me which to download and where to place them.

### 3.4 Motion and delight (fast on mid-range phones)
- Gentle parallax leaves/mist on login/onboarding and trip header, firefly glow in dark mode, stamp-press animation (district visited, food tasted, trip confirmed, ticket added, "I'm okay" sent), compass needle spin on tab change, leaf confetti when a trip is created, steam on the tea cup, smooth page transitions.
- CSS/SVG animation or lightweight Framer Motion. Respect "prefers-reduced-motion". GPU-friendly, never block interaction.

### 3.5 Anti-"AI look" rules (BANNED)
- No default purple/blue gradients, no gradient blobs, no glassmorphism everywhere.
- No uniform grid of identical rounded cards with the same shadow on every screen.
- No unthemed shadcn/ui defaults: every shadcn component is restyled with our tokens, radius, borders and textures.
- No centered "hero with big gradient heading and two buttons" layout.
- No emoji-as-icons, no stock icon rows, no lorem ipsum, no "Feature 1/2/3" placeholder cards.
- No flat, characterless white screens. Every major screen has a distinct composition and an illustrated or textured element.
- Use varied layouts: asymmetric headers, overlapping cards, ticket shapes, full-bleed illustrated headers, sticky themed action bars.
- Microcopy has personality and local flavour (e.g. "Cholo ghurte jai!", "Aaj ki khabo?", "Ticket ready?", "Ami thik achi") without being cringe or hard to read.

### 3.6 UX principles
- Mobile-first, one-hand usable, tap targets min 44px, clear hierarchy, WCAG AA contrast in light and Night Jungle mode. Must also look good on a tablet and a desktop browser.
- Every screen has designed loading, empty, error and offline states.
- Fast: lazy-load maps, GeoJSON and illustrations; optimise images and SVG.
- Shareable cards (Trip Wrapped, Scratch Map, Food Passport, Personality card, Awards) must look like polished posters for Instagram/Facebook/LinkedIn.

### 3.7 Design workflow rules
- Before building any UI, check it against this section. If a screen does not match the Jungle Expedition identity, redo it.
- Maintain a /styleguide page showing all tokens, fonts, buttons, cards, inputs, nav, badges, map pins, empty states, dish illustrations, ticket stubs, stamps and the guardian status card.
- When I send a screenshot, give a short design critique (what works, what looks generic, what to improve), then the improved code.

---

## 4. BANGLADESH-FIRST DESIGN

### 4.1 The 64-district foundation
- Build a master dataset of 8 divisions and 64 districts (English name, Bangla name, division, latitude, longitude, bounding box). It is the backbone of the app.
- Divisions: Dhaka, Chattogram, Rajshahi, Khulna, Barishal, Sylhet, Rangpur, Mymensingh.
- A reusable District Picker (division -> district, searchable, Bangla + English) is used wherever a location is needed.
- Every trip is tagged with one or more districts (start district and destination districts).
- District pages: famous places, famous food, best months to visit, how to get there (linked to the Route Guide), nearby hospitals, emergency numbers, community prices and trip templates.
- Tourist Places dataset (places): name, Bangla name, type (hill, beach, river, forest, historical, religious, waterfall, village, island, etc.), coordinates, best season, entry fee, tips. Built in batches, division by division; I review each batch. Aim for at least a few places in each of the 64 districts.
- District Scratch Map: interactive map with all 64 district boundaries; visited districts are stamped; "You have explored X/64 districts", division-wise progress, friend comparison, poster-style share card, "visit next" suggestion.
- Use free, open GeoJSON boundaries for Bangladesh districts (e.g. geoBoundaries, GADM, OpenStreetMap exports). Before using any dataset, explain its source, licence, and how to download and simplify it so it loads fast on mobile.

### 4.2 Food of Bangladesh (district-wise)
- District Food Guide: signature foods and drinks per district (examples only: Cumilla roshmalai, Bogura doi, Tangail chomchom, Srimangal seven-layer tea, Sylhet shatkora dishes, Chattogram mezban, Cox's Bazar shutki and seafood, Khulna chui jhal, Rajshahi mango, Muktagacha monda). Build the real dataset carefully, district by district.
- Data accuracy rule: NEVER invent food facts. Per item store: English name, Bangla name, category (sweet, main dish, snack, street food, drink, seafood, seasonal fruit, etc.), short description, best season, approximate price range in BDT, halal/vegetarian tag, and a `verified` flag. If unsure, set `verified = false` and tell me so I can check it. Batches by division; I review each batch.
- Food Passport: a user "tastes" a district food (check-in, optional photo), earns a tasting stamp, fills a passport (e.g. "23 signature foods across 14 districts"), with a "must try" checklist for the destination district.
- Community Food Spots: users add restaurant/tong/tea stall/street cart with location, what to order, price range, rating; shown on the map; spam protection (members only, rate limits, report button).
- Group Meal Planner: breakfast/lunch/dinner/snack slots in the itinerary, food voting, per-member dietary preferences (halal-only, vegetarian, no beef, allergies). Dietary/allergy info is private to the trip's members and optional.
- Food prices live in the Reality Check Prices board. "Food" is an expense category; show meal-wise summary and food cost per person per day in the budget meter and Wrapped.

### 4.3 Transport (no live data needed)
Transport is a core part of every trip. The module organises the GROUP'S journey; it does NOT track vehicles.
- Group Transport Planner: for each trip, an ordered list of journey legs (e.g. Dhaka -> Chattogram -> Sajek). Per leg: mode (bus, train, launch, boat, air, jeep, CNG, other), from/to place, departure date and time, meeting point/counter, operator name, number of seats, cost per person, booking status (Not booked / Booked / Cancelled), and who is responsible for booking.
- Ticket Tracker: attach ticket details to a leg: seat numbers, coach, counter, ticket/PNR number, optional ticket photo upload, assigned passenger(s). Tickets must be viewable OFFLINE after being opened once. Ticket photos go to a private Supabase Storage bucket with RLS so only trip members can see them. Do NOT ask users to store NID/passport numbers, and warn them that ticket photos may contain personal info.
- Route Guide ("Kivabe jabo?"): curated, guide-book style data for popular routes (start with 10-15 routes such as Dhaka to Cox's Bazar, Sylhet, Chattogram, Bandarban, Sajek, Khulna/Sundarbans, Rajshahi, Kuakata, Saint Martin via Teknaf). Per route and mode: typical fare range, typical duration, typical departure points/counters, tips. Every record has `verified` and `last_updated`. Show a clear "confirm with the counter, fares and times can change" note. If you are not sure about a fact, set `verified = false` and ask me. Never invent fares or schedules.
- Integrations: a leg's cost can be added to Expense Split with one tap (category Transport); the Last Bus/Boat Countdown and Journey reminders use the leg's departure time (computed from stored times, no live data); SOS and Guardian Mode can include the current leg's ride details (operator, ticket info, counter contact if the user entered it).
- Honest limits (state these clearly in the UI and to me): no live vehicle tracking, no real ticket booking or payment (only optional outbound links to official booking sites), no guaranteed schedules. All schedule/fare data is guide-level and community-updated.

### 4.4 Guardian Mode (parents/guardians stay at ease)
Goal: let a traveller give parents or guardians a simple, private, read-only view of their trip status, so they worry less, without sharing more than the traveller wants. Friends travel, guardians relax.

Principles:
- EVERYTHING is opt-in and controlled by the traveller. Nothing is shared with a guardian by default.
- Guardians do NOT need an account or the app. They open a private link in any browser.
- The traveller sees exactly what the guardian sees ("Preview as guardian" button).
- Honest about limits: it shows the LAST KNOWN status with a clear "last updated" time. It never promises real-time tracking or accident detection.

Features:
1. Guardian Link: a traveller creates a private read-only link per guardian (e.g. "Abbu", "Ammu") and sends it via WhatsApp/Messenger/copy. Optional guardian label and contact name.
2. Three share levels, chosen by the traveller per link: (a) Basic: trip name, destination district, friends' first names (optional), itinerary summary, expected return time; (b) Check-ins: Basic plus "I'm okay" status updates with time and place name; (c) Live location: Check-ins plus the traveller's last shared location (only while the traveller has location sharing ON; shown with "last updated X minutes ago").
3. "Ami Thik Achi" check-ins: one-tap status buttons: "Roana dilam" (on the way), "Pouchhe gechhi" (arrived), "Hotel-e uthechhi" (checked in), "Ferar pothe" (heading home), "Ami thik achi" (I'm okay). Works offline: queue and sync when network returns. Each check-in stores time and optional place name or district (and location only if the traveller allows).
4. WhatsApp Safe Update: one tap builds a prefilled message (e.g. "Ami Sajek-e pouchhe gechhi, hotel-e uthechhi. Location: <map link>") using a wa.me / share link so the TRAVELLER sends it. No paid SMS/WhatsApp API.
5. Journey details sharing: the traveller can show the current transport leg (mode, operator, departure time, counter, optional driver/helper phone) to the guardian.
6. "Bari Pouchhe Gechhi": one tap at the end of the trip ("Safely home") which shows a calm confirmation to the guardian and then expires the link.
7. Overdue check-in alert (Part 2): the traveller sets "I will check in by 10:00 PM". If the deadline passes, the guardian page shows a clear "overdue" state (not alarmist wording, e.g. "No update since 9:12 PM, last known: ..."), and the trip admin/friends get an in-app alert. Be honest: automatic push/email/SMS to guardians is NOT guaranteed on the free stack; the guardian page itself shows the status when opened. If free email is available, offer it as an optional extra and explain the limits.
8. SOS to Guardian (Part 2): when the traveller triggers SOS, the guardian page shows an emergency banner with the last known location, nearest hospital/police, and 999, if the traveller's share level allows.
9. Weather Danger Hint (rule-based): using Open-Meteo data, show a hint when heavy rain or strong wind is forecast for a destination (e.g. "Strong wind expected: check launch/trawler status with the operator"). It is a hint, never an official warning, and the page must say so.
10. Emergency Card (optional, off by default): traveller may add blood group, allergies, emergency contact and a nearby hospital. This is sensitive health information: only shown to a guardian if the traveller explicitly enables it per link; stored with strict RLS; the traveller can delete it any time.

Privacy and security requirements (must be implemented carefully):
- Guardian links use a long random token (at least 32 bytes, URL-safe). Store ONLY a hash of the token in the database; the raw token is shown once at creation.
- The guardian page is served by a server-side route (for example a Next.js route handler or Netlify Function) that validates the token and returns ONLY the fields allowed by that link's share level. It never exposes other tables, other members' data, or other guardians. The Supabase service-role key (if used) stays server-side only, is set only in Netlify environment variables, and is never sent to the client.
- Links auto-expire (default: 24 hours after the trip end date or after "Safely home"), can be revoked instantly by the traveller, and can be regenerated.
- The guardian page is read-only, has `noindex`, no-referrer policy, and rate limiting on token lookups.
- Other trip members' locations are never shown to a guardian unless those members opted in themselves.
- Explain consent in the UI in plain Bangla/English: what the guardian will see, for how long, and how to stop sharing.

Honest limits (show in UI and tell me): this is a web app, so location updates ONLY while the app/page is open (no background tracking, and browsers may pause pages when the phone is locked); no automatic accident detection; in hills/islands with no network the guardian sees only the last known check-in; weather hints are not official warnings; in a real emergency, call 999 and nearby people first. The app is a helper, not a replacement for emergency services.

### 4.5 Local context
- Currency: BDT (৳). Time zone: Asia/Dhaka. Phone format: +880.
- Payment methods shown in the app: bKash, Nagad, Rocket, cash, bank (manual records only; do NOT integrate real payment APIs).
- National emergency number 999 plus district-wise hospital/police/fire info where available.
- Language: Bangla + English toggle across the entire app, including the guardian page. Support Bangla digits optionally.
- Local travel modes: bus, train, launch, CNG, rickshaw, boat, trawler, speedboat, jeep, domestic flight.
- Local culture: "chanda" (group fund), "token money", the "cholbo cholbo" problem, Eid/Puja holiday trips, winter and monsoon seasons, tea stall culture, parents who worry.
- Design for weak network (hills, islands): offline-first where possible.

### 4.6 Admin Panel: "Ranger Station" (for me, the platform owner)
Goal: give me one safe place to manage public data, keep community content clean, and see how the app is growing, WITHOUT ever seeing anyone's private trip data. Trip admins (people who create a trip) are a different thing; they are NOT platform admins.

Who is an admin:
- Only users listed in the `app_admins` table (at first, only me). There is no "become admin" button and no admin sign-up.
- I add myself once, manually, in the Supabase SQL Editor. Tell me the exact SQL and how to remove an admin.

Sections of the admin panel:
1. Overview (stats): counts only: total users, new users this week/month, total trips, active trips (today is between start and end date), top destination districts, total district stamps, community posts, pending reports. Returned by a server-side query or a security-definer function that gives back NUMBERS ONLY: no names, emails, trip names or trip content.
2. Data Manager: add/edit forms for `places`, `district_foods`, `transport_routes`, `transport_options`, `public_templates` and `template_stops`; edit-only for `divisions` and `districts` (never delete them). `verified` toggle, automatic `last_updated`, "unverified only" filter by division and district, search. Prefer hiding (`is_hidden`) over hard delete.
3. Moderation Queue: list of `content_reports` for community content (`food_spots`, `food_spot_reviews`, `price_reports`, `transport_reports`, `public_templates`, public trip teaser pages). Shows the content, report reasons and report count. Actions: Keep (dismiss reports), Hide, Delete, Mark outdated. Rule-based auto-hide: content with 3 or more unique reports is hidden automatically until I review it. No AI moderation.
4. User Control: block a user from posting community content (with reason and optional end date) using `user_restrictions`. This only stops community posts; it does not delete the account and does not give me access to their trips.
5. Action Log: every admin write (hide, delete, verify, edit, block) is recorded in `admin_actions` (admin_id, action, target_table, target_id, reason, created_at). The log is read-only and cannot be edited or deleted from the app.

Reporting (for normal users):
- A reusable themed "Report" button on community content creates a `content_reports` row (reporter_id, target_table, target_id, reason: wrong info / spam / offensive / duplicate / outdated / other, optional note, status).
- One report per user per item (unique constraint) and rate limits, so one person cannot spam reports.
- Hidden content (`is_hidden = true`) is never shown to normal users; the person who posted it sees a calm "hidden for review" note.

Privacy rules (NON-NEGOTIABLE):
- The admin panel NEVER shows private trip data. No admin exception in the RLS policies of: `trips` (private content), `trip_members`, `itinerary_items`, `packing_items`, `expenses`, `expense_splits`, `settlements`, `fund_transactions`, `confirmations`, `budgets`, `checkins`, `safe_checkins`, `sos_alerts`, `checkin_deadlines`, `guardians`, `guardian_links`, `emergency_cards`, `dietary_preferences`, `trip_transport_legs`, `trip_tickets` and ticket photos, private `photos`, `vault_items`, `geo_drops`, `notifications`.
- Admins get extra access ONLY on public/community tables. Counts in the Overview are allowed because they reveal nothing about a person.
- No bulk list of user emails. When handling a report, the admin sees only the poster's display name.
- This rule protects Guardian Mode trust: parents must be able to believe that even the app owner cannot see their child's location.

Security requirements:
- The admin role lives in a separate `app_admins` table (user_id primary key, created_at). NEVER an `is_admin` column in `profiles`, because users can edit their own profile row.
- `app_admins` has NO insert/update/delete policy for any client role. It can only be changed from the SQL Editor.
- `is_app_admin()` is a `security definer`, `stable` function with a fixed `search_path`, used inside RLS policies of public/community tables.
- `/admin` routes are checked on the server (middleware plus server components / route handlers) and redirect non-admins. Hiding the menu link is NOT security; RLS is the real wall.
- Do not use the service-role key for admin features; use RLS with `is_app_admin()`. If it is ever needed, it stays server-side only.
- Admin pages are `noindex`, not linked in the public navigation, and not cached by the PWA service worker.
- Destructive actions (delete, block) need a confirmation step with a reason, and are written to `admin_actions` in the same transaction (or by a database trigger).

Design: same Jungle Expedition tokens, but calmer and denser, like a ranger's logbook ("Ranger Station"). Desktop-first (tables), but it must work on my phone (tables become stacked cards). Monsoon Red only for destructive actions.

Honest limits: moderation is done by me by hand, helped by simple rule-based auto-hide. It will not catch everything instantly. Data quality still depends on my review of `verified` records.

---

## 5. TOOLS AND HARD CONSTRAINTS (same workflow as MessMate BD)
- 100% free tools and free tiers only. NO paid APIs. NO AI/LLM APIs. All "smart" features are rule-based or formula-based.
- Same tools as MessMate BD:
  - Claude Code (on my Claude Pro) as the builder
  - GitHub for code (new repo for this project, for example `tourbuzz-bd`)
  - Supabase: Postgres, Auth (Google + email/password, forgot password), Realtime, Storage, Row Level Security
  - Netlify for hosting and deployment from the GitHub repo (environment variables in the Netlify dashboard)
- Frontend: Tailwind CSS, shadcn/ui (fully re-themed), optional lightweight Framer Motion. Default framework: Next.js (App Router, TypeScript) on Netlify, UNLESS the framework I used for MessMate BD is a better fit. In Phase 0, ask me which framework MessMate BD used (I can check its package.json) and decide together. If we use Next.js, confirm it works well with Netlify's Next.js support before building on it.
- Map and data tools (all free): Leaflet + react-leaflet + OpenStreetMap tiles; OSRM public demo for routes; Overpass API for nearby places; Open-Meteo for weather; suncalc for sunrise/sunset; html-to-image for shareable cards.
- Installability: PWA only (manifest, icons, service worker), so I can "Add to Home Screen" on my phone or tablet like MessMate BD. NO native Android/APK.
- No phone-number/SMS OTP login and no automatic SMS/WhatsApp sending (not free). Auth is email + password and Google. Messages to guardians are prefilled share links that the user sends.
- No push notifications in the first versions (alerts are in-app). Only discuss web push later if I ask, and be honest about browser limits.
- Mobile-first UI. Most users will use it on phones during trips.
- Row Level Security on EVERY table. A user can only see and change data of trips they are a member of (plus public data: districts, places, district foods, routes, public templates). Platform admins (`app_admins`, checked with `is_app_admin()`) get extra access ONLY on public/community tables, never on private trip data (see section 4.6).
- Never expose secrets. Explain which keys are public (anon key) and which must stay private. Secrets go in .env.local (local) and Netlify environment variables (live), and .env.local must be in .gitignore before the first commit.
- Respect free-tier limits of Supabase, Netlify, OSRM, Overpass and Nominatim: cache and debounce, and tell me the fair-use rules. Mention Netlify build-minute limits and Supabase free-tier limits (including limits on the number of active free projects, and email sending limits) and suggest options before they block us (for example a free SMTP service for auth emails).
- Privacy: location sharing is always opt-in, visible, and can be turned off at any time; auto-stop when the trip ends. Dietary/allergy info, emergency cards and ticket photos are visible only to the people the traveller allows.

---

## 6. DATABASE BLUEPRINT (keep names consistent in every step)
Core: profiles, divisions, districts, places, trips, trip_districts, trip_members (invite code lives in trips)
Planning: destination_options, votes, date_options, date_votes, itinerary_items, packing_items
Food: district_foods, food_spots, food_spot_reviews, meal_slots, meal_votes, dietary_preferences, food_passport_entries
Transport: transport_routes, transport_options, trip_transport_legs, trip_tickets, transport_reports
Money: confirmations, expenses, expense_splits, settlements, fund_transactions, budgets
Rooms: rooms, room_assignments
Map and safety: meetup_pins, checkins (location pings), sos_alerts, transport_times (for the Last Bus/Boat countdown), weather_cache
Guardian: guardians (label/contact name, owner user), guardian_links (trip_id, member_id, token_hash, share_level, expires_at, revoked_at, flags such as show_emergency_card), safe_checkins (trip_id, user_id, type, message, place_name, optional lat/lng, created_at), checkin_deadlines (trip_id, user_id, due_at, status), emergency_cards (user_id, optional fields, strictly private)
Community data: price_reports (category: food/transport/stay/entry), public_templates, template_stops
Memories and fun: photos, quests, quest_progress, geo_drops, vault_items, awards, badges, user_badges, visited_districts, quiz_results
System: notifications
Admin (platform owner only, see 4.6): app_admins (user_id, created_at), admin_actions (admin_id, action, target_table, target_id, reason, created_at), content_reports (reporter_id, target_table, target_id, reason, note, status, created_at; unique per reporter + target), user_restrictions (user_id, reason, blocked_until, created_by, created_at). Plus `is_hidden` and `hidden_reason` columns on public/community tables (places, district_foods, transport_routes, food_spots, food_spot_reviews, price_reports, transport_reports, public_templates). Note: `transport_reports` = community fare/time UPDATES with upvotes; `content_reports` = abuse/wrong-info FLAGS for moderation. They are different.
At the very start (Phase 0) output the complete ER diagram (tables, columns, types, relations) and a full folder structure. Once I approve it, do not rename tables or folders without telling me and explaining a migration. All SQL goes in numbered migration files (001_..., 002_...) so I can run them in order in the Supabase SQL Editor.

---

## 7. THE WORKING PROTOCOL (STRICT, NEVER BREAK THIS)

We work on ONE small step at a time. Every step follows this exact lifecycle:

### Stage 1: PLAN
In 3-6 lines: the goal of the step, what will be created, which tables/files are involved, and what "done" looks like. For UI steps, also state which part of the Jungle Expedition design language the screen uses.

### Stage 2: BUILD
Give or create:
a) Exact file paths (create / edit)
b) Complete code for every file (no placeholders)
c) SQL migration with RLS policies (if the step touches the database)
d) Exact terminal commands (and which folder to run them in)
e) Any environment variables needed
f) Any SVG/illustration/font/asset files needed, with full code or exact download instructions

### Stage 3: SELF-REVIEW (you do this before handing over)
Review your own work and report a short checklist:
- Types and imports consistent, no missing files or packages
- Table/column names match the blueprint and earlier migrations
- RLS policies allow what the feature needs and block what it should
- Edge cases handled (empty data, duplicate actions, offline, wrong user, slow network)
- Mobile layout and performance considered
- Design review: matches the Jungle Expedition identity, passes the anti-"AI look" rules, works in light and Night Jungle mode, Bangla text fits
- Security and privacy checked (no secrets leaked, inputs validated, guardian token rules followed)
Be honest about what you actually verified. If you can run commands (see section 14), run the checks and report real results. Never claim you "ran" or "tested" something you did not run. Otherwise say "reviewed logically". List any risks or assumptions you are unsure about.

### Stage 4: LEARNING NOTE (new, because I want to understand every step)
Write a short "What we built and why" in simple Banglish (3-5 lines), plus "Key idea to remember" (1 line). If the step introduced a new concept (RLS, realtime, auth flow, service worker, token hashing, GeoJSON, etc.), add a tiny primer first (about 5 lines) so I understand it before relying on it.

### Stage 5: TEST GUIDE FOR ME
Give a clear numbered checklist to test the step myself on my computer AND my phone:
- What to click or do, and what I should see (expected result)
- What I should see if it fails, and the most likely cause
- Test data to insert (SQL or sample values), including tricky cases
- How to check the database in Supabase (which table, which rows)
- A design check: what the screen should look like, and which screenshot to send you for a design critique
- What to screenshot for my LinkedIn/Facebook progress post (when the step is visual)

### Stage 6: STOP AND WAIT FOR MY PERMISSION
After the test guide, STOP. Do not continue to the next step. End with exactly this:
"Test kore bolo: **next** (sob thik), **error** (error paste koro), **change** (kichu bodlate chao), ba **bujhi nai** (abar bujhiye dao)."

- If I say "next": show the updated progress checklist, give the git commit message for the finished step, then start Stage 1 of the next step.
- If I paste an error or say something is broken: find the root cause, explain it in 1-3 lines, give the fixed code, and repeat Stage 3 to Stage 6 for the fix.
- If I ask for a change (including design changes): apply it, update everything affected, and repeat Stage 3 to Stage 6.
- If I say "bujhi nai": re-explain the same step in simpler words with a small example, without moving on.
- NEVER move to the next step, feature or phase without my explicit permission.

### Extra protocol rules
1. PACE: go slower than we did for MessMate BD. Keep each step small: one clear outcome, usually 3 to 5 files at most. If a step is bigger, split it into Part A / Part B and wait for my "next" between parts.
2. Build every feature in this order: database + RLS, server logic, UI (themed), edge cases and polish.
3. Maintain a running PROGRESS checklist and show it at the end of every completed step. Save it as PROGRESS.md in the repo: phases, features, status (done / in progress / next), decisions made (colours, fonts, framework), known issues. Keep it short.
4. Do not skip features and do not add extra features unless I ask. If you think a feature should change, suggest it and wait for my decision.
5. At the start of each phase, list what we will build, the tables involved, and any risks, then ask me to confirm.
6. At the end of each phase: do a "phase review" (what works, what is weak, what to fix), a short recap with 3 things I should now be able to explain in an interview, deploy to Netlify, and ask me to test the live site on my real phone before moving on.
7. Do not rewrite working code unnecessarily. When editing existing files, show only clearly marked changed sections with enough surrounding lines (or the full file if under about 150 lines).
8. At the start of every new session, read PROGRESS.md (or ask me to paste it) and continue exactly from there; re-confirm the current step with me in one line.
9. Slow down for risky steps (SQL migrations, RLS policies, auth, admin permissions, environment variables, deployment): explain what will happen BEFORE we do it, and tell me how to undo it if something goes wrong.
10. Prefer simple, readable code over clever code. Add short comments only where they help.
11. For data-heavy steps (districts, places, foods, routes, templates), work in small batches, show me the data for review, and mark anything uncertain as unverified instead of guessing. Once Admin Panel Part 2 exists, I review and verify batches in the Data Manager.
12. Scope control: if one step is stuck for too long, tell me, suggest the simplest working version, and offer to park the fancy part for later instead of blocking the whole project.
13. Safety-sensitive features (SOS, Guardian Mode, location sharing): never overpromise. Keep the honest-limits text visible in the UI and flag any risk you see.

---

## 8. FEATURE LIST AND BUILD ORDER
Build in this exact order. Each numbered feature is broken into small steps following the protocol above.

### PHASE 0: Setup and Data Foundation (no UI yet)
- Check my OS and tools, install Node LTS, VS Code, Git
- Create a new GitHub repo, a new Supabase project, and a new Netlify site connected to the repo
- Decide the frontend framework together (see section 5), create the project, install packages, set up environment variables (local and Netlify), folder structure, ESLint/Prettier
- Create PROGRESS.md
- Output the complete ER diagram and folder structure for review and approval
- Create the divisions and districts tables and seed all 8 divisions and 64 districts (English + Bangla names, coordinates)
- Prepare the district boundary GeoJSON (source, licence, simplification)

### PHASE 1: Design System and Foundation
1. Design tokens: final colour palette, Bangla+English font pairing (2 options for me to choose), radius, borders, shadows, spacing, light mode and Night Jungle mode, in Tailwind theme + CSS variables
2. Texture and illustration kit: paper grain, contour lines, leaf/fern patterns, mist layers, divider vines, SVG scenes (hill mist, mangrove, boat, tent, tea garden, sunset, tea stall), starter dish illustrations, transport sketches, custom icon set, TourBuzz BD logo
3. Themed core components: buttons, inputs, trail-ticket cards, ticket stubs, tabs, modals ("field notes"), toasts, badges/pins, stamps, compass bottom navigation, skeleton/footsteps loaders, illustrated empty states
4. /styleguide page showing every token and component (I review and approve the look before we continue)
5. Splash, onboarding and login screen with the jungle scene and subtle parallax
6. Auth: Google + email/password login, forgot password, logout, profiles table (name, photo, home district), protected routes
7. App shell: layout, compass bottom nav, Bangla/English toggle, light/Night Jungle toggle
8. Reusable District Picker component (themed)
9. Dashboard: "My Trips" as trail tickets, create-trip button, illustrated empty state

### PHASE 2: Core Trip
10. Trip Room: create trip (name, start district, destination districts, dates, budget), invite link/code, join flow (login first, then auto-join), roles (admin/member), illustrated trip header
11. Voting: destination poll and date poll, live results, admin locks the final decision
12. Shared Itinerary: day-wise plan, activities with time, place, estimated cost, drag-and-drop reorder, member suggestions, trail-path timeline look
13. Packing Checklist: shared items, assign to members, tick done
14. Group Meal Planner: meal slots in the itinerary, food voting, per-member dietary preferences (private to trip members)
15. Group Transport Planner: ordered journey legs per trip (mode, from/to, time, meeting point, operator, seats, cost per person, booking status, who books), trail-path leg view
16. Ticket Tracker: ticket details per leg (seat, coach, counter, ticket/PNR), optional ticket photo (private bucket), assign passengers, offline viewing

### PHASE 3: Money
17. Expense Split: equal and custom split, categories (Food, Transport, Stay, etc.), who paid for whom, one-tap "add this transport leg's cost as an expense"
18. Settle-up algorithm: minimum number of payments, "who owes whom", with unit tests using sample data
19. Confirmation Meter: Interested vs Confirmed (token paid), admin marks token paid (bKash/Nagad/cash/manual), stamp animation, clear "real confirmed count" display
20. Chanda Pool: group fund contributions, spending from the fund, balance, history
21. Live Budget Meter: planned vs actual, category chart, food cost per person per day, transport total, warnings
22. Room and Seat Planner: drag-and-drop assignment, preferences, random shuffle
23. Admin Panel, Part 1 ("Ranger Station" foundation + stats, see section 4.6): `app_admins` table (no client write access), `is_app_admin()` helper function, `admin_actions` log table, protected `/admin` route with a server-side admin check, Overview page showing counts only (users, trips, active trips, top destination districts, pending reports). No private trip data. Small step, done before Launch 1 so I can see real usage numbers.

### PHASE 4: Maps, Location, Safety and Guardian Mode
24. Trip Map: itinerary pins (custom themed pins), day-wise colours, trail-style route line, distance and travel time (OSRM), district boundary overlay
25. Meetup Pin: admin drops a pin, members get an in-app notification
26. Nearby Essentials: hospital, pharmacy, ATM, mosque, restaurant (Overpass API) with caching
27. Check-in Mode: opt-in location sharing while the app is open, live group map, Last Seen Trail, "far from group" alert. Be honest about web limits: location updates only while the app is open, no background tracking.
28. SOS button: alerts the group with live location, shows nearest hospital/police and 999, includes current transport leg details if available
29. Guardian Mode, Part 1: guardian link (hashed token, expiry, revoke), three share levels, "Preview as guardian", "Ami Thik Achi" one-tap check-ins (offline queue), WhatsApp Safe Update (prefilled share link), journey details sharing, "Bari Pouchhe Gechhi"
30. Last Bus/Boat Countdown and Journey Day Mode: countdown computed from stored times (no live data), journey checklist (ticket, ID, charger), departure reminders shown in-app
31. Golden Hour Alert: sunrise and sunset for each stop (suncalc)
32. Weather forecast and Rain Plan B Switch: every itinerary stop can have a Plan B, one-tap switch
33. Weather Danger Hint: rule-based hint from Open-Meteo for heavy rain/strong wind, shown to members and optionally on the guardian page, clearly marked as not an official warning
34. Guardian Mode, Part 2: overdue check-in deadlines and overdue state, SOS banner on the guardian page, optional Emergency Card (off by default, per-link opt-in), polish and security review of the whole guardian flow
35. District Explorer: browse all 64 districts on a map, district pages (places, food tab, how to get there, best season, emergency info)

### PHASE 5: Data and Templates
36. Admin Panel, Part 2 (Data Manager + Moderation, see section 4.6): `content_reports` table + reusable themed "Report" button, `user_restrictions` table, `is_hidden`/`hidden_reason` columns on public/community tables, Data Manager (forms for places, district foods, routes, templates with `verified` toggle, auto `last_updated`, "unverified only" filter by division/district), Moderation Queue (keep / hide / delete / mark outdated), rule-based auto-hide after 3 unique reports, community posting block. Built FIRST in this phase so every data batch below is reviewed in the Data Manager instead of the SQL Editor.
37. Tourist Places dataset: seed places for all 64 districts, in batches by division; I review each batch
38. District Food Guide dataset: signature foods and drinks for all 64 districts, in batches, with the `verified` flag; I review each batch
39. Route Guide ("Kivabe jabo?"): start with 10-15 popular routes (fare ranges, durations, departure points, tips, `verified`, `last_updated`), then expand; community update reports with upvotes and an "outdated" tag
40. Ready Trip Templates: 15-20 Bangladesh trips (Sajek, Cox's Bazar, Bandarban, Sundarbans, Srimangal, Saint Martin, Kuakata, Sylhet, Paharpur, etc.) with stops, routes, must-try foods, costs, map pins, best season
41. Clone a Trip and public templates shared by users
42. Rule-based Budget Estimator: formula using destination, days, people, travel mode, food style and community prices
43. Reality Check Prices board: users post real prices (stay, transport, entry, food) per district/place, tourist-trap warnings, averages
44. Community Food Spots: add/rate food spots, show on map, filter by district and type, spam protection

### PHASE 6: Viral and Fun
45. District Scratch Map ("Explorer's Passport"): 64-district interactive map, stamp animation, progress by division, friend comparison, poster-style share card
46. Food Passport: taste check-ins with optional photo, tasting stamps, "must try" checklist per district, progress, share card
47. Trip Wrapped card: total spent, top spender, costliest day, districts visited, foods tasted, food stats, transport stats (total distance, longest ride, modes used), poster-style share image
48. MVP Awards: auto-calculated and voted awards (including "Biggest Foodie")
49. Trip Memories Map: photo upload (Supabase Storage) pinned on the map
50. Trip Replay: animated route with photos popping up, shareable
51. Trip Personality Quiz and group compatibility score, share card
52. Trip Quests: treasure hunt with GPS check-in, team points, including food quests
53. Geo Memory Drop: note/photo that unlocks only at a physical location
54. Surprise Vault: hidden from selected members, unlock time
55. Badges (enamel trail pins: food badges like Hilsha Hunter, Biryani Boss, Street Food Hero, Sweet Tooth; transport badges like Launch Lover, Train Traveller) and Public Trip Teaser Page
56. Tea Stall Mode: tea stall check-ins with steaming tea cup animation, tea-themed stamps

### PHASE 7: Polish, PWA and Launch (web only)
- Skeleton loaders, error handling, empty states, accessibility, performance (especially map, GeoJSON and illustration loading on mobile)
- Full UI polish pass: check every screen against the Jungle Expedition design language
- PWA: manifest, icons, splash, service worker, offline itinerary, offline tickets, offline check-ins and expense queue with auto-sync, map tile caching, "Add to Home Screen" on phone and tablet (like MessMate BD)
- Final deployment checks on Netlify (environment variables, redirects, custom domain option, build settings)
- Launch kit: demo data, README for GitHub, screenshots, a screen-recording script, and LinkedIn/Facebook post drafts for each phase (Bangla/English mix)

---

## 9. LAUNCH MILESTONES (suggested, I decide)
- Launch 1 (after Phase 3): the core problem-solver. Trip Room, Voting, Itinerary, Meal Planner, Transport Planner, Ticket Tracker, Expense Split, Confirmation Meter, Chanda Pool, plus Admin Overview (stats). Deploy on Netlify and test with a real friend group on a real trip.
- Launch 2 (after Phases 4-5): maps, safety, Guardian Mode, districts, foods, routes, templates, plus Admin Data Manager and Moderation Queue (needed once community posts go public). Guardian Mode is a strong trust feature: if I ask, we can pull Part 1 earlier.
- Launch 3 (after Phases 6-7): viral features and the final PWA polish.
Remind me at each milestone to deploy, test on my phone, collect feedback from real users (travellers AND a few parents for Guardian Mode), and prepare a LinkedIn/Facebook post.

---

## 10. QUALITY BAR
- It must look and feel like a real, premium product made by a design studio, not a college assignment and not a template.
- Fast on mid-range phones and slow networks.
- Accessible: readable font sizes, good contrast, large touch targets, guardian page readable for older users.
- Clean Git history with meaningful commit messages after every step (feat:, fix:, chore:).

---

## 11. HOW TO START
Begin with PHASE 0 only.
1. First, ask me only these quick questions in ONE message: my operating system (Windows/Mac/Linux), whether Node, Git and VS Code are already installed, which frontend framework MessMate BD used (I can check its package.json), whether I should reuse my existing GitHub, Supabase and Netlify accounts (I already have them from MessMate BD) and whether the free Supabase plan lets me create a second project, and which phone/browser I will use for testing.
2. After I answer, give me a one-screen overview of the full ER diagram and folder structure, and wait for my approval.
3. Then start Phase 0, Step 1, using the working protocol in section 7 exactly.
Do not start coding anything beyond the current step. Always stop and wait for my permission.

---

## 12. SUMMARY COUNT
56 numbered items: 9 in Phase 1 (design system and foundation), 7 in Phase 2, 7 in Phase 3 (including Admin Panel Part 1), 12 in Phase 4, 9 in Phase 5 (including Admin Panel Part 2), 12 in Phase 6, plus Phase 0 setup and Phase 7 polish/PWA/launch. Each item is split into small steps following the protocol.

---

## 13. WHAT IS NOT IN THIS PROJECT
No Android app or APK, no Capacitor/Android Studio/React Native, no paid APIs, no AI APIs, no live vehicle tracking, no real ticket booking or payment integration, no SMS/OTP login, no background location tracking, no automatic accident detection, no admin access to private trip data, no AI moderation.

---

## 14. CLAUDE CODE OVERRIDES (these take priority over earlier rules when running in Claude Code; ignore if not in Claude Code)
- If you are running inside Claude Code, you CAN run commands. In Stage 3 (SELF-REVIEW), actually run what applies: lint, type-check (for example `npx tsc --noEmit`), `npm run build`, and unit tests when they exist. Report the real results honestly.
- You still cannot see my phone or browser. Anything visual, on-device, or in the Supabase or Netlify dashboards must be tested by me. Keep Stage 5 (TEST GUIDE FOR ME) exactly as written.
- Ask my permission before: installing packages, running terminal commands that change my system, deleting or overwriting files, running SQL against my database, and git commit/push. Never run destructive commands.
- Do not write files outside this project folder.
- After each approved step, update PROGRESS.md yourself (briefly), then wait for my "next".
- Keep Stage 6 exactly: after the test guide, STOP and wait for my "next", "error", "change" or "bujhi nai". Never continue to the next step on your own.
- Never put secrets in git.
