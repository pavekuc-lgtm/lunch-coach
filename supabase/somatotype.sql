-- somatotype.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- Adds the body type (somatotype) to each person's profile:
-- "ectomorph", "mesomorph", "endomorph", or empty when not chosen.

alter table profiles add column if not exists somatotype text;

-- Tell the API about the new column right away.
notify pgrst, 'reload schema';
