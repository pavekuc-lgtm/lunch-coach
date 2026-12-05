-- custom-meals.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- custom_meals: meals the family added, and family changes to the built-in recipes.
--   key  – for an edited built-in meal: its original name (so we know what it replaces);
--          for a new meal: the name it got when it was first saved.
--   meal – the whole meal as JSON (name, course, nutrition, recipe, ...), like in meals.js.
-- The whole family shares these: everyone signed in can see, add, change and delete them.

create table if not exists custom_meals (
  key        text primary key,
  meal       jsonb not null,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on custom_meals to authenticated;

alter table custom_meals enable row level security;

drop policy if exists "Family meals: read" on custom_meals;
create policy "Family meals: read" on custom_meals for select to authenticated using (true);
drop policy if exists "Family meals: add" on custom_meals;
create policy "Family meals: add" on custom_meals for insert to authenticated with check (true);
drop policy if exists "Family meals: change" on custom_meals;
create policy "Family meals: change" on custom_meals for update to authenticated using (true);
drop policy if exists "Family meals: delete" on custom_meals;
create policy "Family meals: delete" on custom_meals for delete to authenticated using (true);
