create extension if not exists postgis;
create table predictions (
  gauge_id text, hour int check (hour between 0 and 48),
  stage_m numeric not null, rain_mm numeric not null,
  primary key (gauge_id, hour));
create table subscriptions (
  id bigint generated always as identity primary key,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  radius_km int not null check (radius_km between 1 and 20),
  gauge_id text not null, created_at timestamptz default now());
alter table predictions enable row level security;
alter table subscriptions enable row level security;
create policy "public read" on predictions for select using (true);
alter publication supabase_realtime add table predictions;
