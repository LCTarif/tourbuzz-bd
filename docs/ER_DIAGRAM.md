# TourBuzz BD — ER diagram (Day 4, for approval)

Money is stored as **paisa** (`bigint`, 1 taka = 100 paisa) so sums never round wrong.
Every table has RLS. "Member" means a row in `trip_members` with status `joined`.

## Core

```mermaid
erDiagram
  divisions ||--o{ districts : has
  districts ||--o{ profiles : "home district"
  profiles ||--o{ trips : owns
  trips ||--o{ trip_districts : visits
  districts ||--o{ trip_districts : ""
  trips ||--o{ trip_members : has
  profiles ||--o{ trip_members : joins

  divisions { smallint id PK
    text name_en
    text name_bn
    text slug }
  districts { smallint id PK
    smallint division_id FK
    text name_en
    text name_bn
    text slug UK }
  profiles { uuid id PK "= auth.users.id"
    text full_name
    text avatar_url
    smallint home_district_id FK }
  trips { uuid id PK
    uuid owner_id FK
    text title
    date start_date
    date end_date
    text status "planning|locked|ongoing|completed|cancelled"
    text invite_code UK
    smallint min_confirm }
  trip_districts { uuid trip_id PK
    smallint district_id PK
    smallint position }
  trip_members { uuid trip_id PK
    uuid user_id PK
    text role "owner|admin|member"
    text status "joined|left|removed"
    timestamptz joined_at }
```

## Planning + Meals

```mermaid
erDiagram
  trips ||--o{ confirmations : ""
  trips ||--o{ polls : ""
  polls ||--o{ poll_options : ""
  poll_options ||--o{ poll_votes : ""
  trips ||--o{ itinerary_items : ""
  trips ||--o{ packing_items : ""
  trips ||--o{ meal_slots : ""
  meal_slots ||--o{ meal_options : ""
  meal_options ||--o{ meal_votes : ""
  profiles ||--o| dietary_preferences : ""

  confirmations { uuid trip_id PK
    uuid user_id PK
    text status "yes|maybe|no"
    bool advance_paid }
  polls { uuid id PK
    uuid trip_id FK
    text question
    bool multi
    timestamptz closes_at }
  poll_options { uuid id PK
    uuid poll_id FK
    text label }
  poll_votes { uuid option_id PK
    uuid user_id PK
    uuid poll_id FK }
  itinerary_items { uuid id PK
    uuid trip_id FK
    smallint day_no
    time starts_at
    text title
    text place
    bool done }
  packing_items { uuid id PK
    uuid trip_id FK
    text label
    uuid assigned_to "null = shared"
    bool packed }
  meal_slots { uuid id PK
    uuid trip_id FK
    smallint day_no
    text kind "breakfast|lunch|dinner|snacks" }
  meal_options { uuid id PK
    uuid slot_id FK
    text label
    bigint est_cost_paisa }
  meal_votes { uuid option_id PK
    uuid user_id PK
    uuid slot_id FK }
  dietary_preferences { uuid user_id PK
    text_arr tags "veg, no beef, allergy..."
    text note }
```

## Money (append-only ledger)

```mermaid
erDiagram
  trips ||--o{ expenses : ""
  expenses ||--|{ expense_splits : "who owes"
  expenses ||--o| expense_reversals : "undo, never delete"
  trips ||--o{ settlements : ""
  trips ||--o{ fund_transactions : "chanda pool"
  trips ||--o| budgets : ""

  expenses { uuid id PK
    uuid trip_id FK
    uuid paid_by FK
    bigint amount_paisa
    text category
    text note
    date spent_on
    uuid created_by }
  expense_splits { uuid expense_id PK
    uuid user_id PK
    bigint share_paisa }
  expense_reversals { uuid id PK
    uuid expense_id UK
    text reason
    uuid created_by }
  settlements { uuid id PK
    uuid trip_id FK
    uuid from_user
    uuid to_user
    bigint amount_paisa
    text method "cash|bkash|nagad|bank" }
  fund_transactions { uuid id PK
    uuid trip_id FK
    uuid user_id
    text kind "deposit|spend|refund"
    bigint amount_paisa }
  budgets { uuid trip_id PK
    bigint total_paisa
    jsonb per_category }
```

Rule: the browser never inserts into these tables directly. It calls database functions
(`add_expense`, `reverse_expense`, `record_settlement`, `add_fund_tx`) that check membership and
make splits add up exactly to the amount.

## Journey

```mermaid
erDiagram
  trips ||--o{ trip_transport_legs : ""
  trip_transport_legs ||--o{ trip_tickets : ""
  districts ||--o{ weather_cache : ""

  trip_transport_legs { uuid id PK
    uuid trip_id FK
    text mode "bus|train|launch|boat|air|jeep"
    text from_place
    text to_place
    timestamptz departs_at
    timestamptz arrives_at
    text operator
    bool is_last_ride "Last Bus Countdown" }
  trip_tickets { uuid id PK
    uuid leg_id FK
    uuid user_id
    text seat
    text coach
    text pnr
    text status "booked|not_booked|cancelled" }
  weather_cache { smallint district_id PK
    date day PK
    jsonb payload
    timestamptz fetched_at }
```

## Safety + Guardian

```mermaid
erDiagram
  trips ||--o{ sos_alerts : ""
  profiles ||--o{ guardians : "my people"
  guardians ||--o{ guardian_links : ""
  trips ||--o{ guardian_links : ""
  trips ||--o{ safe_checkins : ""
  trips ||--o{ checkin_deadlines : ""
  profiles ||--o| emergency_cards : ""

  sos_alerts { uuid id PK
    uuid trip_id FK
    uuid user_id
    text message
    timestamptz resolved_at }
  guardians { uuid id PK
    uuid user_id FK "traveller"
    text name
    text relation }
  guardian_links { uuid id PK
    uuid trip_id FK
    uuid user_id
    uuid guardian_id FK
    bytea token_hash UK "SHA-256, raw token never stored"
    text share_level "basic|plan|full"
    bool show_emergency_card
    timestamptz expires_at
    timestamptz revoked_at }
  safe_checkins { uuid id PK
    uuid trip_id FK
    uuid user_id
    text status "safe|on_the_way|home"
    text place
    text note }
  checkin_deadlines { uuid trip_id PK
    uuid user_id PK
    timestamptz due_at
    timestamptz notified_at }
  emergency_cards { uuid user_id PK
    text blood_group
    text allergies
    text medical_notes
    text emergency_contact }
  guardian_rate_limits { bytea key_hash PK
    timestamptz window_start PK
    int hits }
```

## Fun, system, admin

```mermaid
erDiagram
  profiles ||--o{ visited_districts : "scratch map"
  districts ||--o{ visited_districts : ""
  badges ||--o{ user_badges : ""
  profiles ||--o{ user_badges : ""
  profiles ||--o{ notifications : ""
  profiles ||--o| app_admins : ""
  app_admins ||--o{ admin_actions : "logged by trigger"

  visited_districts { uuid user_id PK
    smallint district_id PK
    uuid trip_id
    date visited_on }
  badges { text id PK
    text name
    text description }
  user_badges { uuid user_id PK
    text badge_id PK
    uuid trip_id
    timestamptz earned_at }
  notifications { uuid id PK
    uuid user_id FK
    uuid trip_id
    text kind
    jsonb payload
    timestamptz read_at }
  app_admins { uuid user_id PK
    timestamptz added_at }
  admin_actions { bigint id PK
    uuid admin_id
    text action
    text target
    jsonb detail }
```

## Who can read what (RLS summary)

| Data | Who can read | Who can write |
|---|---|---|
| divisions, districts, badges | everyone (even signed out) | nobody from the app (SQL only); admin edits district text via a logged function |
| profiles | yourself + people in your trips (name, avatar only) | yourself |
| trips, trip_members, trip_districts | members of that trip | owner/admin of that trip (create via function) |
| planning, journey, meals tables | members of that trip | members (owner/admin for some, e.g. delete) |
| money ledger | members of that trip | only through database functions |
| dietary_preferences | yourself + members of your trips | yourself |
| emergency_cards, guardians | yourself only (guardian page via token function) | yourself |
| guardian_links | yourself | yourself (token made by a function) |
| visited_districts, user_badges | yourself | yourself / badge function |
| notifications | yourself | functions only |
| app_admins | nobody from the app (`is_app_admin()` checks it) | SQL Editor only |
| admin_actions | admins | trigger only |

No admin exception on any private trip table.

## Migration files (each pastes into the SQL Editor in one go)

1. `0002_places.sql` — divisions (8) + districts (64) with Bangla names, public read, FK from profiles
2. `0003_trips_core.sql` — trips, trip_districts, trip_members, `private.is_trip_member/admin`, `create_trip`, `join_trip_by_code`
3. `0004_planning_meals.sql` — confirmations, polls, itinerary, packing, meal tables, dietary
4. `0005_money.sql` — ledger tables + money functions
5. `0006_journey.sql` — transport legs, tickets, weather cache
6. `0007_safety.sql` — SOS, guardians, guardian links + token function, check-ins, emergency cards
7. `0008_fun_admin.sql` — scratch map, badges, notifications, admin tables + `is_app_admin()`

District coordinates (for weather) are added on Day 12 from a checked source, not guessed now.
