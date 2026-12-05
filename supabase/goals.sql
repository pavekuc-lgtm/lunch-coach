-- goals.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- 1. profiles:  each person's body data and daily nutrition goal
-- 2. meal_log:  what each person ate, day by day

create table if not exists profiles (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  sex        text,          -- "m" or "f"
  age        int,
  weight_kg  numeric,
  height_cm  int,
  activity   text,          -- "low", "light", "moderate", "high", "very"
  goal       text,          -- "lose", "keep", "gain"
  kcal       int,           -- daily goals
  protein    int,
  carbs      int,
  fat        int,
  updated_at timestamptz not null default now()
);

create table if not exists meal_log (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  eaten_on   date not null default current_date,
  meal_name  text not null,
  course     text,
  -- a copy of the meal's values, so the history stays right even if a recipe changes
  kcal       numeric not null,
  protein    numeric not null,
  carbs      numeric not null,
  fat        numeric not null,
  created_at timestamptz not null default now()
);

grant select, insert, update on profiles to authenticated;
grant select, insert, delete on meal_log to authenticated;

alter table profiles enable row level security;
alter table meal_log enable row level security;

-- Everyone sees and changes only their own profile and log.
drop policy if exists "Own profile: read" on profiles;
create policy "Own profile: read" on profiles for select to authenticated using (user_id = auth.uid());
drop policy if exists "Own profile: create" on profiles;
create policy "Own profile: create" on profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Own profile: change" on profiles;
create policy "Own profile: change" on profiles for update to authenticated using (user_id = auth.uid());

drop policy if exists "Own log: read" on meal_log;
create policy "Own log: read" on meal_log for select to authenticated using (user_id = auth.uid());
drop policy if exists "Own log: add" on meal_log;
create policy "Own log: add" on meal_log for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Own log: remove" on meal_log;
create policy "Own log: remove" on meal_log for delete to authenticated using (user_id = auth.uid());
