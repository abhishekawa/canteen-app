-- 02: orders and order_items

-- Order numbers: A1001, A1002, ...
create sequence public.order_number_seq start with 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique
    default ('A' || nextval('public.order_number_seq')::text),
  user_id uuid not null references public.profiles (id) on delete restrict,
  pickup_date date not null,
  pickup_time time not null,
  notes text not null default '' check (char_length(notes) <= 200),
  order_status text not null default 'PLACED'
    check (order_status in
      ('PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
  payment_method text not null check (payment_method in ('UPI', 'COUNTER')),
  -- A summary of the latest payment result. Only server code changes it,
  -- together with the matching row in "payments".
  payment_status text not null default 'PENDING'
    check (payment_status in ('PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'REFUNDED')),
  -- Written once by the server from verified prices. Never from the browser.
  total_amount numeric(10, 2) not null check (total_amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter sequence public.order_number_seq owned by public.orders.order_number;

create index orders_user_id_idx on public.orders (user_id);
create index orders_pickup_date_idx on public.orders (pickup_date);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ORDER_ITEMS: the lines of an order, with the price and name AT THE TIME OF PURCHASE.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  food_item_id uuid not null references public.food_items (id) on delete restrict,
  food_name text not null,
  quantity integer not null check (quantity between 1 and 10),
  unit_price numeric(10, 2) not null check (unit_price > 0),
  line_total numeric(10, 2) generated always as (unit_price * quantity) stored,
  created_at timestamptz not null default now(),
  -- Unique: each food appears at most once in an order.
  unique (order_id, food_item_id)
);

create index order_items_food_item_id_idx on public.order_items (food_item_id);

-- SECURITY: no browser access at all for now. Phase 5 adds "see your own orders" rules.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on table public.orders, public.order_items from anon, authenticated;
revoke all on sequence public.order_number_seq from anon, authenticated;

grant all on table public.orders, public.order_items to service_role;
grant usage, select on sequence public.order_number_seq to service_role;