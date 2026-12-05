-- photos.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- It sets up two things for your own meal photos:
--   1. a storage "bucket" (a folder in the cloud) called meal-photos
--   2. a table meal_photos: one row = one photo of one meal

-- 1. The bucket. "public = true" means anyone with the link can VIEW a photo,
--    which is what an <img> tag needs. Uploading still needs sign-in (below).
insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', true)
on conflict (id) do nothing;

drop policy if exists "Family can upload meal photos" on storage.objects;
create policy "Family can upload meal photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'meal-photos');

-- 2. The table that remembers which photo belongs to which meal.
create table if not exists meal_photos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  meal_name  text not null,
  -- a link to the photo: our bucket, or any picture from the internet
  url        text not null,
  created_at timestamptz not null default now()
);

grant select, insert, delete on meal_photos to authenticated;
alter table meal_photos enable row level security;

drop policy if exists "Family can see photos" on meal_photos;
create policy "Family can see photos"
  on meal_photos for select to authenticated using (true);

drop policy if exists "Add own photos" on meal_photos;
create policy "Add own photos"
  on meal_photos for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "Remove own photos" on meal_photos;
create policy "Remove own photos"
  on meal_photos for delete to authenticated using (user_id = auth.uid());
