-- Bean & Bolt catalog table. Run once in the Supabase SQL editor.
-- Safe to run again: it updates existing rows instead of duplicating them.

create table if not exists catalog (
  sku   text primary key,
  name  text not null,
  roast text not null,
  bag   text not null,
  price integer not null check (price > 0)  -- price per bag, in ILS
);

-- Only the web service (which connects with the database password) reads this table.
-- Row level security keeps it closed to Supabase's public API.
alter table catalog enable row level security;

insert into catalog (sku, name, roast, bag, price) values
  ('ETH-YIR-1K', 'Ethiopia Yirgacheffe', 'light', '1 kg', 120),
  ('ETH-YIR-250', 'Ethiopia Yirgacheffe', 'light', '250 g', 36),
  ('COL-HUI-1K', 'Colombia Huila', 'medium', '1 kg', 105),
  ('GUA-ANT-1K', 'Guatemala Antigua', 'medium', '1 kg', 115),
  ('BRA-CER-1K', 'Brazil Cerrado', 'medium-dark', '1 kg', 90),
  ('HOUSE-ESP-1K', 'House Espresso blend', 'dark', '1 kg', 95),
  ('HOUSE-ESP-250', 'House Espresso blend', 'dark', '250 g', 28),
  ('DECAF-COL-1K', 'Decaf Colombia', 'medium', '1 kg', 110)
on conflict (sku) do update set
  name = excluded.name, roast = excluded.roast, bag = excluded.bag, price = excluded.price;
