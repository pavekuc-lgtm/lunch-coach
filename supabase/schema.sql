-- schema.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
--
-- Safe to run again: it skips or replaces what already exists.
--
-- It creates one table, "favorites": one row = one person likes one meal.

create table if not exists favorites (
  id         bigint generated always as identity primary key,
  -- who liked it; filled in automatically with the signed-in user's id
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  -- which meal (the name from meals.js)
  meal_name  text not null,
  created_at timestamptz not null default now(),
  -- one person can like the same meal only once
  unique (user_id, meal_name)
);

-- Let signed-in users use the table through the web API at all.
-- (Newer Supabase projects don't grant this automatically.)
grant select, insert, delete on favorites to authenticated;

-- Row Level Security (RLS): the key in our web page is public, so the
-- database itself must decide who may do what. With RLS on, nothing is
-- allowed unless a "policy" below allows it.
alter table favorites enable row level security;

-- Signed-in family members can see everyone's favourites.
drop policy if exists "Family can read favorites" on favorites;
create policy "Family can read favorites"
  on favorites for select to authenticated
  using (true);

-- You can only add a favourite as yourself...
drop policy if exists "Add own favorites" on favorites;
create policy "Add own favorites"
  on favorites for insert to authenticated
  with check (user_id = auth.uid());

-- ...and only remove your own.
drop policy if exists "Remove own favorites" on favorites;
create policy "Remove own favorites"
  on favorites for delete to authenticated
  using (user_id = auth.uid());
