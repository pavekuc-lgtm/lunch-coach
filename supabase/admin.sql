-- admin.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- Adds an administrator who can manage the whole list of meals.
--
-- admins:       e-mail addresses of administrators. Nobody can read or change
--               this table from the app; you fill it here in the SQL Editor:
--                 insert into admins (email) values ('your@email.cz') on conflict do nothing;
-- is_admin():   the app asks "is the signed-in person an administrator?"
-- hidden_meals: built-in meals the administrator removed from the menu.
--               Everyone can read it, only an administrator can change it.

create table if not exists admins (
  email text primary key
);
alter table admins enable row level security;   -- no policies = closed to the app

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function is_admin() to anon, authenticated;

create table if not exists hidden_meals (
  name       text primary key,
  created_at timestamptz not null default now()
);

grant select on hidden_meals to anon, authenticated;
grant insert, delete on hidden_meals to authenticated;

alter table hidden_meals enable row level security;

drop policy if exists "Hidden meals: read" on hidden_meals;
create policy "Hidden meals: read" on hidden_meals for select to anon, authenticated using (true);
drop policy if exists "Hidden meals: hide" on hidden_meals;
create policy "Hidden meals: hide" on hidden_meals for insert to authenticated with check (is_admin());
drop policy if exists "Hidden meals: restore" on hidden_meals;
create policy "Hidden meals: restore" on hidden_meals for delete to authenticated using (is_admin());
