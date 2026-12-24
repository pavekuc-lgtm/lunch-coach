-- shopping.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again (the starting list is filled in only when the table is empty).
--
-- shopping_items: the family's shopping list. One row = one thing we buy regularly.
--   name        – what it is, e.g. "Mléko"
--   category    – the part of the shop (bakery, dairy, meat, veg, fruit, pantry, drinks, snacks, household, other)
--   default_qty – how many we usually buy (set in "Upravit seznam"); empty = no amount, the shopper decides
--   qty         – how many to buy this time (starts as default_qty, can be changed before shopping)
--   to_buy      – ticked: we need it this time
--   bought      – already in the trolley
--   sort        – the order inside the list
--   frequency   – 'fav' (favourite: shown at the top), 'normal', or 'rare' (folded away at the end)
--   with_items  – a bundle: ticking this item also ticks these (their ids), e.g. Halušky → Bryndza, Slanina
--   home_seen_at – when photos of the supplies last showed it at home
-- The whole family shares one list.
--
-- shopping_recipients: people the list can be sent to (name, e-mail, phone).

create table if not exists shopping_items (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 80),
  category    text not null default 'other',
  default_qty integer default 1 check (default_qty between 1 and 99),
  qty         integer default 1 check (qty between 1 and 99),
  to_buy      boolean not null default false,
  bought      boolean not null default false,
  sort        integer not null default 0,
  user_id     uuid default auth.uid() references auth.users on delete set null,
  updated_at  timestamptz not null default now()
);

-- Added later: for a table made by the first version of this file.
alter table shopping_items add column if not exists frequency text not null default 'normal';
alter table shopping_items add column if not exists with_items uuid[] not null default '{}';
alter table shopping_items add column if not exists home_seen_at timestamptz;
alter table shopping_items alter column default_qty drop not null;
alter table shopping_items alter column qty drop not null;

grant select, insert, update, delete on shopping_items to authenticated;

alter table shopping_items enable row level security;

drop policy if exists "Shopping list: read" on shopping_items;
create policy "Shopping list: read" on shopping_items for select to authenticated using (true);
drop policy if exists "Shopping list: add" on shopping_items;
create policy "Shopping list: add" on shopping_items for insert to authenticated with check (true);
drop policy if exists "Shopping list: change" on shopping_items;
create policy "Shopping list: change" on shopping_items for update to authenticated using (true);
drop policy if exists "Shopping list: delete" on shopping_items;
create policy "Shopping list: delete" on shopping_items for delete to authenticated using (true);

create table if not exists shopping_recipients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  email      text not null default '',
  phone      text not null default '',
  user_id    uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on shopping_recipients to authenticated;

alter table shopping_recipients enable row level security;

drop policy if exists "Shopping recipients: read" on shopping_recipients;
create policy "Shopping recipients: read" on shopping_recipients for select to authenticated using (true);
drop policy if exists "Shopping recipients: add" on shopping_recipients;
create policy "Shopping recipients: add" on shopping_recipients for insert to authenticated with check (true);
drop policy if exists "Shopping recipients: change" on shopping_recipients;
create policy "Shopping recipients: change" on shopping_recipients for update to authenticated using (true);
drop policy if exists "Shopping recipients: delete" on shopping_recipients;
create policy "Shopping recipients: delete" on shopping_recipients for delete to authenticated using (true);

-- The starting list: everything 1×, nothing ticked.
insert into shopping_items (name, category, sort)
select item.name, item.category, (row_number() over ()) * 10
from (values
  ('Chléb', 'bakery'), ('Toustový chléb', 'bakery'), ('Rohlíky', 'bakery'), ('Vánočka', 'bakery'),
  ('Koláče', 'bakery'), ('Makový závin', 'bakery'), ('Tortilly - placky', 'bakery'),

  ('Mléko', 'dairy'), ('Máslo', 'dairy'), ('Sýr Eidam 30%', 'dairy'), ('Mozzarella light', 'dairy'),
  ('Parmazán / Grana Padano', 'dairy'), ('Sýr Eidam 20%', 'dairy'), ('Gervais', 'dairy'), ('Cottage light', 'dairy'),
  ('Lučina', 'dairy'), ('Tvaroh odtučněný / polotučný', 'dairy'), ('Bryndza', 'dairy'),
  ('Bílý jogurt Hollandia 500g', 'dairy'), ('Řecký jogurt bílý 0% tuku', 'dairy'), ('Ovocné jogurty', 'dairy'),
  ('Zakysaná smetana', 'dairy'), ('Smetana na vaření', 'dairy'), ('Smetana ke šlehání', 'dairy'), ('Vejce', 'dairy'),

  ('Kuřecí maso', 'meat'), ('Krůtí maso', 'meat'), ('Vepřová panenka', 'meat'), ('Hovězí maso', 'meat'),
  ('Mleté maso', 'meat'), ('Sekaná', 'meat'), ('Uzené maso', 'meat'), ('Slanina plátky', 'meat'), ('Slanina vcelku', 'meat'),
  ('Šunka', 'meat'), ('Schwarzwaldská šunka', 'meat'), ('Salám lovecký / paprikáš / poličan', 'meat'), ('Párky', 'meat'),
  ('Paštika', 'meat'), ('Lun pomazánka Francouzská', 'meat'), ('Marinované tofu', 'meat'),
  ('Losos plátky', 'meat'), ('Rybí filé', 'meat'), ('Krabí prsty', 'meat'),

  ('Brambory', 'veg'), ('Cibule', 'veg'), ('Česnek', 'veg'), ('Mrkev', 'veg'), ('Petržel', 'veg'), ('Celer', 'veg'),
  ('Pórek', 'veg'), ('Rajčata', 'veg'), ('Papriky', 'veg'), ('Okurka salátová', 'veg'), ('Ledový salát', 'veg'),
  ('Rukola', 'veg'), ('Květák', 'veg'), ('Brokolice', 'veg'), ('Kedlubna', 'veg'), ('Cuketa', 'veg'),
  ('Žampiony', 'veg'), ('Avokádo', 'veg'),

  ('Jablka', 'fruit'), ('Banány', 'fruit'), ('Pomeranče', 'fruit'), ('Mandarinky', 'fruit'), ('Citrony', 'fruit'),
  ('Kiwi', 'fruit'), ('Hroznové víno', 'fruit'),

  ('Špagety', 'pantry'), ('Halušky', 'pantry'), ('Rýže Basmati / Jasmínová', 'pantry'), ('Ovesné vločky', 'pantry'),
  ('Kukuřičné lupínky - světlé', 'pantry'), ('Cornflakes - čoko', 'pantry'), ('Mouka hladká', 'pantry'),
  ('Mouka polohrubá', 'pantry'), ('Mouka hrubá', 'pantry'), ('Cukr krystal', 'pantry'), ('Cukr krupice', 'pantry'),
  ('Cukr moučka', 'pantry'), ('Vanilkový cukr', 'pantry'), ('Piškoty', 'pantry'), ('Slunečnicový olej', 'pantry'),
  ('Olivový olej', 'pantry'), ('Pesto', 'pantry'), ('Krájená rajčata v plechovce', 'pantry'), ('Rio mare tuňák', 'pantry'),
  ('Instantní polévky', 'pantry'),

  ('Sirup', 'drinks'), ('Džus', 'drinks'), ('Čaj ovocný', 'drinks'),

  ('Sušenky/Chroustadla', 'snacks'), ('Perník', 'snacks'), ('Slané tyčinky', 'snacks'),
  ('Ořechy / pistácie, apod.', 'snacks'), ('Popcorn', 'snacks'), ('Křupky / Tortilla chips / brambůrky', 'snacks'),
  ('Tyčinky grahamové', 'snacks'),

  ('Toaletní papír', 'household'), ('Papírové kapesníky', 'household'), ('Zubní pasta', 'household'),
  ('Tablety do myčky', 'household'), ('Sůl do myčky', 'household'), ('CIF', 'household'), ('WC čistič', 'household'),
  ('Houbičky na nádobí', 'household'), ('Papírové utěrky', 'household'), ('Papírové ubrousky', 'household')
) as item(name, category)
where not exists (select 1 from shopping_items);
