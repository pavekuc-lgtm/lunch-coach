-- week-plan.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- week_plans: the family's plan for one week (Monday to Sunday).
--   week_start – the Monday of that week
--   plan       – JSON: for each day, which meal is planned for each part of the day, e.g.
--                { "2026-12-07": { "breakfast": "Ovesná kaše s ovocem", "soup": "Kulajda", ... }, ... }
-- The whole family shares one plan per week.

create table if not exists week_plans (
  week_start date primary key,
  plan       jsonb not null default '{}',
  user_id    uuid default auth.uid() references auth.users on delete set null,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on week_plans to authenticated;

alter table week_plans enable row level security;

drop policy if exists "Family plan: read" on week_plans;
create policy "Family plan: read" on week_plans for select to authenticated using (true);
drop policy if exists "Family plan: add" on week_plans;
create policy "Family plan: add" on week_plans for insert to authenticated with check (true);
drop policy if exists "Family plan: change" on week_plans;
create policy "Family plan: change" on week_plans for update to authenticated using (true);
drop policy if exists "Family plan: delete" on week_plans;
create policy "Family plan: delete" on week_plans for delete to authenticated using (true);
