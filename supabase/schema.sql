-- =============================================================================
-- Travelify database schema
-- =============================================================================
-- How to use:
--   1. Create a new project at https://supabase.com/dashboard
--   2. Open the project, go to the SQL Editor
--   3. Paste this whole file and click "Run"
--   4. Copy Project URL + anon key + service_role key from
--      Project Settings > API into your .env.local
--
-- This recreates every table the app reads or writes:
--   users, trip, dailyplan, place, restaurant, activity,
--   newsletter_subscribers
-- =============================================================================

-- Enable the UUID helper (used for primary keys).
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- users
-- Mirrors Supabase Auth users and stores extra profile fields the app edits
-- on the Settings page. The id matches auth.users.id.
-- -----------------------------------------------------------------------------
create table if not exists public.users (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text unique not null,
  -- Legacy field kept for compatibility with the inherited signup flow.
  -- Supabase Auth already handles real password security; this column just
  -- mirrors the old behavior and is not used for authentication.
  password      text,
  first_name    text,
  last_name     text,
  full_name     text,
  date_of_birth date,
  phone_number  text,
  address       text,
  created_at    timestamptz not null default now()
);

-- If the table already existed from an earlier version, add the new name
-- columns. Safe to run repeatedly.
alter table public.users add column if not exists first_name text;
alter table public.users add column if not exists last_name text;

-- -----------------------------------------------------------------------------
-- trip
-- One generated itinerary. Linked to a user by email (as the app does).
-- -----------------------------------------------------------------------------
create table if not exists public.trip (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  days       integer not null default 1,
  budget     integer,
  from_place text,
  to_place   text,
  type       text,          -- BUDGET | MODERATE | LUXURY
  "with"     text,          -- solo | couple | family | friends
  slug       text unique not null,
  email      text not null,
  created_at timestamptz not null default now()
);

-- Meal slot for a restaurant: breakfast | lunch | snack | dinner.
alter table public.restaurant add column if not exists meal text;

-- Start date of the trip, so each day can show its real date.
alter table public.trip add column if not exists start_date date;

create index if not exists trip_email_idx on public.trip (email);
create index if not exists trip_slug_idx on public.trip (slug);

-- -----------------------------------------------------------------------------
-- dailyplan
-- One day within a trip.
-- -----------------------------------------------------------------------------
create table if not exists public.dailyplan (
  id         uuid primary key default gen_random_uuid(),
  day_number integer not null,
  trip_id    uuid not null references public.trip (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists dailyplan_trip_idx on public.dailyplan (trip_id);

-- -----------------------------------------------------------------------------
-- place / restaurant / activity
-- Items attached to a day. Same shape for all three.
-- -----------------------------------------------------------------------------
create table if not exists public.place (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  latitude     double precision,
  longitude    double precision,
  dailyplan_id uuid not null references public.dailyplan (id) on delete cascade
);

create table if not exists public.restaurant (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  latitude     double precision,
  longitude    double precision,
  dailyplan_id uuid not null references public.dailyplan (id) on delete cascade
);

create table if not exists public.activity (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  latitude     double precision,
  longitude    double precision,
  dailyplan_id uuid not null references public.dailyplan (id) on delete cascade
);

create index if not exists place_dailyplan_idx on public.place (dailyplan_id);
create index if not exists restaurant_dailyplan_idx on public.restaurant (dailyplan_id);
create index if not exists activity_dailyplan_idx on public.activity (dailyplan_id);

-- -----------------------------------------------------------------------------
-- newsletter_subscribers
-- Stores emails from the footer subscribe form.
-- -----------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text unique not null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
-- Trips, days, and their items are scoped so a signed-in user can only see
-- their own data. The planner API route runs server-side and matches on the
-- authenticated user's email, so these policies are safe for the client too.
-- =============================================================================

alter table public.users enable row level security;
alter table public.trip enable row level security;
alter table public.dailyplan enable row level security;
alter table public.place enable row level security;
alter table public.restaurant enable row level security;
alter table public.activity enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Auto-create the public.users row whenever an auth user is created.
-- This runs server-side as the function owner (security definer), so it is
-- not blocked by RLS and does not depend on a client session existing yet.
-- The app must NOT insert into public.users from the browser at signup time
-- (auth.uid() is null there, so the users_insert_own policy would reject it).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- users: a user can read and update only their own row.
drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
  for select using (auth.uid() = id);

drop policy if exists users_insert_own on public.users;
create policy users_insert_own on public.users
  for insert with check (auth.uid() = id);

drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users
  for update using (auth.uid() = id);

-- trip: a user can manage only trips whose email matches their own.
drop policy if exists trip_owner on public.trip;
create policy trip_owner on public.trip
  for all
  using (email = auth.jwt() ->> 'email')
  with check (email = auth.jwt() ->> 'email');

-- dailyplan/place/restaurant/activity: access follows the parent trip owner.
drop policy if exists dailyplan_owner on public.dailyplan;
create policy dailyplan_owner on public.dailyplan
  for all
  using (exists (
    select 1 from public.trip t
    where t.id = dailyplan.trip_id
      and t.email = auth.jwt() ->> 'email'
  ))
  with check (exists (
    select 1 from public.trip t
    where t.id = dailyplan.trip_id
      and t.email = auth.jwt() ->> 'email'
  ));

drop policy if exists place_owner on public.place;
create policy place_owner on public.place
  for all
  using (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = place.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ))
  with check (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = place.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ));

drop policy if exists restaurant_owner on public.restaurant;
create policy restaurant_owner on public.restaurant
  for all
  using (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = restaurant.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ))
  with check (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = restaurant.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ));

drop policy if exists activity_owner on public.activity;
create policy activity_owner on public.activity
  for all
  using (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = activity.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ))
  with check (exists (
    select 1 from public.dailyplan d
    join public.trip t on t.id = d.trip_id
    where d.id = activity.dailyplan_id
      and t.email = auth.jwt() ->> 'email'
  ));

-- newsletter_subscribers: anyone may subscribe (insert); no public reads.
drop policy if exists newsletter_insert_any on public.newsletter_subscribers;
create policy newsletter_insert_any on public.newsletter_subscribers
  for insert with check (true);

-- =============================================================================
-- Done. Remember to set these in .env.local:
--   NEXT_PUBLIC_SUPABASE_URL
--   NEXT_PUBLIC_SUPABASE_ANON_KEY
--   SUPABASE_SERVICE_ROLE_KEY   (server-only, NOT NEXT_PUBLIC_)
-- =============================================================================
