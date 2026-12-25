-- family.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- Only the family gets into Spoonora, and each member has a personal link
-- that signs them in without a password.
--
-- family_members: who is allowed in. One row = one person: their e-mail, a name
--                 and the secret part of their personal link (invite_token).
--                 Only an administrator can read or change it (see admin.sql).
-- is_family():    the app and the rules below ask "is the signed-in person
--                 on the list?" Administrators always are.
-- "Family only":  an extra rule on every table with family data. It is added
--                 on top of the rules each table already has, so a person
--                 who signs in with an e-mail that is not on the list sees
--                 nothing and can save nothing.
--
-- The personal link is checked by supabase/functions/invite-login.

create table if not exists family_members (
  -- always in small letters, the way Supabase stores e-mails
  email        text primary key check (email = lower(email)),
  name         text not null default '',
  -- 64 random characters; whoever has them can sign in as this person
  invite_token text not null unique
               default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  created_at   timestamptz not null default now()
);

grant select, insert, update, delete on family_members to authenticated;
grant select on family_members to service_role;   -- the invite-login function reads it

alter table family_members enable row level security;

drop policy if exists "Family list: administrators only" on family_members;
create policy "Family list: administrators only" on family_members
  for all to authenticated using (is_admin()) with check (is_admin());

create or replace function is_family() returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or exists (
    select 1 from family_members where email = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function is_family() to anon, authenticated;

-- A new personal link for one member: the old link stops working.
-- (People already signed in on a device stay signed in.)
create or replace function new_invite_token(member_email text) returns text
language plpgsql security definer set search_path = public as $$
declare fresh text;
begin
  if not is_admin() then raise exception 'Only an administrator can do this.'; end if;
  update family_members
     set invite_token = replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
   where email = lower(member_email)
   returning invite_token into fresh;
  return fresh;
end $$;
revoke execute on function new_invite_token(text) from public, anon;
grant execute on function new_invite_token(text) to authenticated;

-- The extra rule, on every family table that exists. "Restrictive" means it
-- must hold in addition to the table's own rules; running the other .sql
-- files again does not remove it.
do $$
declare t text;
begin
  foreach t in array array['favorites', 'meal_photos', 'profiles', 'meal_log', 'custom_meals',
                           'week_plans', 'shopping_items', 'shopping_recipients'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "Family only" on public.%I', t);
      execute format('create policy "Family only" on public.%I as restrictive for all to authenticated
                      using (is_family()) with check (is_family())', t);
    end if;
  end loop;
end $$;

-- The same for uploading meal photos.
drop policy if exists "Family only: meal photos" on storage.objects;
create policy "Family only: meal photos" on storage.objects as restrictive
  for insert to authenticated
  with check (bucket_id <> 'meal-photos' or is_family());
