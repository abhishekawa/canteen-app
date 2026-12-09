-- 01: helper function, profiles, categories, food_items

-- A small helper that keeps "updated_at" correct whenever a row changes.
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

-- PROFILES: one row per person. Its id is the same id as their login.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 60),
  phone text check (phone is null or phone ~ '^[6-9][0-9]{9}$'),
  employee_id text check (employee_id is null or employee_id ~ '^[A-Za-z0-9-]{3,20}$'),
  department text check (department is null or char_length(btrim(department)) between 2 and 60),
  role text not null default 'EMPLOYEE' check (role in ('EMPLOYEE', 'ADMIN')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Unique: one profile per employee ID, ignoring capital letters.
create unique index profiles_employee_id_key on public.profiles (lower(employee_id));

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- CATEGORIES: menu groups.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 30),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index categories_name_key on public.categories (lower(btrim(name)));

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- FOOD_ITEMS: the menu.
create table public.food_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 2 and 60),
  description text not null check (char_length(btrim(description)) between 5 and 200),
  price numeric(10, 2) not null check (price >= 1 and price <= 10000),
  image_url text check (image_url is null or char_length(image_url) <= 500),
  is_available boolean not null default true,
  is_active boolean not null default true,
  is_popular boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index food_items_name_key on public.food_items (lower(btrim(name)));
create index food_items_category_id_idx on public.food_items (category_id);

create trigger food_items_set_updated_at
  before update on public.food_items
  for each row execute function public.set_updated_at();

-- SECURITY: Row Level Security on, and no browser access except reading the menu.
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.food_items enable row level security;

revoke all on table public.profiles, public.categories, public.food_items
  from anon, authenticated;

grant select on table public.categories, public.food_items to anon, authenticated;

create policy "Anyone can read active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active);

create policy "Anyone can read active food"
  on public.food_items for select
  to anon, authenticated
  using (is_active);

-- The server (using the secret key) bypasses the security rules, but it still
-- needs permission to use the tables.
grant all on table public.profiles, public.categories, public.food_items
  to service_role;