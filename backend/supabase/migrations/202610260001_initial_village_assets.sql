-- Initial Village Asset Mapping schema.
-- Seed coordinates are illustrative demo values, not verified locations.
begin;

create sequence if not exists public.asset_id_sequence start with 1449;

create table if not exists public.villages (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.asset_categories (
  id text primary key check (id in ('road', 'water', 'building', 'other')),
  label text not null unique
);

create table if not exists public.assets (
  id text primary key default ('VA-' || lpad(nextval('public.asset_id_sequence')::text, 4, '0')),
  name text not null check (char_length(name) between 3 and 120),
  category_id text not null constraint assets_category_id_fkey references public.asset_categories(id),
  description text not null check (char_length(description) between 10 and 1000),
  village_id text not null constraint assets_village_id_fkey references public.villages(id),
  address text not null check (char_length(address) between 1 and 160),
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  status text not null check (status in ('good', 'needs-attention', 'under-repair')),
  photo_url text check (photo_url is null or photo_url ~* '^https?://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  permissions text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists assets_village_category_status_idx on public.assets (village_id, category_id, status);
create index if not exists assets_created_at_idx on public.assets (created_at desc);
create index if not exists profiles_permissions_gin_idx on public.profiles using gin (permissions);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists assets_set_updated_at on public.assets;
create trigger assets_set_updated_at before update on public.assets
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.create_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert or update of email on auth.users
for each row execute function public.create_profile_for_auth_user();

-- Backfill a manager Auth account created before this migration was applied.
insert into public.profiles (id, email)
select id, email from auth.users where email is not null
on conflict (id) do update set email = excluded.email;

create or replace function public.has_asset_permission(permission_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and permission_name = any(p.permissions)
  );
$$;

revoke all on function public.has_asset_permission(text) from public;
grant execute on function public.has_asset_permission(text) to authenticated;

alter table public.villages enable row level security;
alter table public.asset_categories enable row level security;
alter table public.assets enable row level security;
alter table public.profiles enable row level security;

grant select on public.villages, public.asset_categories, public.assets to anon, authenticated;
grant select on public.profiles to authenticated;
grant insert, update, delete on public.assets to authenticated;
grant usage, select on sequence public.asset_id_sequence to authenticated;

drop policy if exists villages_public_read on public.villages;
create policy villages_public_read on public.villages for select to anon, authenticated using (true);
drop policy if exists categories_public_read on public.asset_categories;
create policy categories_public_read on public.asset_categories for select to anon, authenticated using (true);
drop policy if exists assets_public_read on public.assets;
create policy assets_public_read on public.assets for select to anon, authenticated using (true);

drop policy if exists profiles_read_self on public.profiles;
create policy profiles_read_self on public.profiles for select to authenticated using (id = (select auth.uid()));

drop policy if exists assets_manager_insert on public.assets;
create policy assets_manager_insert on public.assets for insert to authenticated
with check (public.has_asset_permission('assets:manage'));
drop policy if exists assets_manager_update on public.assets;
create policy assets_manager_update on public.assets for update to authenticated
using (public.has_asset_permission('assets:manage'))
with check (public.has_asset_permission('assets:manage'));
drop policy if exists assets_manager_delete on public.assets;
create policy assets_manager_delete on public.assets for delete to authenticated
using (public.has_asset_permission('assets:manage'));

insert into public.villages (id, name) values
  ('sundarpur', 'Sundarpur'),
  ('kalyanpur', 'Kalyanpur'),
  ('rampur-kalan', 'Rampur Kalan')
on conflict (id) do update set name = excluded.name;

insert into public.asset_categories (id, label) values
  ('road', 'Roads'),
  ('water', 'Water'),
  ('building', 'Buildings'),
  ('other', 'Other assets')
on conflict (id) do update set label = excluded.label;

insert into public.assets (id, name, category_id, description, village_id, address, latitude, longitude, status, photo_url) values
  ('VA-1042', 'Main village road (Sundarpur Bazaar stretch)', 'road', 'A 2.1 km blacktop road connecting the panchayat office with the weekly market. Residents have reported potholes near the market turn.', 'sundarpur', 'From panchayat office to weekly market', 26.8467, 80.9462, 'needs-attention', null),
  ('VA-1108', 'Community well — Ward 3', 'water', 'Hand-pump well used by about 40 households. Water is currently available and the pump is in working order.', 'sundarpur', 'Near the banyan tree, Ward 3', 26.8514, 80.9518, 'good', null),
  ('VA-1180', 'Government primary school', 'building', 'Government primary school with six classrooms, one office, and a drinking-water tap in the yard.', 'sundarpur', 'School lane, opposite the playground', 26.8492, 80.9571, 'good', null),
  ('VA-1215', 'Village pond (Talab)', 'water', 'Village pond used for cattle and irrigation. The edges need cleaning and maintenance.', 'kalyanpur', 'South end of Kalyanpur, beside the temple path', 26.8621, 80.9724, 'needs-attention', null),
  ('VA-1260', 'Health sub-centre', 'building', 'Local health sub-centre. Roof repairs are in progress, so outpatient hours are currently limited.', 'kalyanpur', 'Main chowk, Kalyanpur', 26.8658, 80.9682, 'under-repair', null),
  ('VA-1302', 'Link road to Rampur Kalan fields', 'road', 'A 1.4 km link road from the bus stop to the canal road, recently upgraded from gravel to blacktop.', 'rampur-kalan', 'From bus stop to canal road', 26.8322, 80.9341, 'good', null),
  ('VA-1334', 'Panchayat office', 'building', 'Public panchayat office with a waiting area and a community notice board.', 'rampur-kalan', 'Village centre, next to the notice board', 26.8374, 80.9398, 'good', null),
  ('VA-1377', 'Street lights on market lane', 'other', 'Twelve street light poles cover the market lane. Three poles are currently not working after evening hours.', 'sundarpur', 'Market lane, 12 poles', 26.8533, 80.9486, 'needs-attention', null),
  ('VA-1410', 'Overhead water tank', 'water', 'Elevated storage tank supplying piped water to most households in Rampur Kalan.', 'rampur-kalan', 'High ground behind the school', 26.8401, 80.9443, 'good', null),
  ('VA-1448', 'Community playground', 'other', 'Open community ground used for sports, recreation, and village gatherings.', 'kalyanpur', 'West field, near the anganwadi', 26.8702, 80.9794, 'good', null)
on conflict (id) do nothing;

select setval('public.asset_id_sequence', greatest(1448, coalesce((select max(regexp_replace(id, '^VA-', '')::bigint) from public.assets where id ~ '^VA-[0-9]+$'), 1448)), true);

commit;
