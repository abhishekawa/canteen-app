-- 03: payments and penalties

-- PAYMENTS: one row per payment attempt.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  method text not null check (method in ('UPI', 'COUNTER')),
  gateway text check (gateway is null or gateway in ('CASHFREE')),
  -- Unique: the same gateway payment can only be recorded once.
  -- (Empty values are allowed many times, so counter payments are fine.)
  gateway_order_id text unique,
  gateway_payment_id text unique,
  amount numeric(10, 2) not null check (amount > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'REFUNDED')),
  paid_at timestamptz,
  -- For counter payments: the admin who received the cash.
  received_by uuid references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A UPI payment goes through a gateway. A counter payment does not.
  check (
    (method = 'UPI' and gateway is not null)
    or (method = 'COUNTER' and gateway is null)
  ),
  -- A successful payment must have a paid time.
  check (status <> 'SUCCESS' or paid_at is not null)
);

-- An order can be recorded as paid only once.
create unique index payments_one_success_per_order
  on public.payments (order_id) where status = 'SUCCESS';

-- An order can have only one open payment attempt at a time.
create unique index payments_one_open_attempt_per_order
  on public.payments (order_id) where status in ('PENDING', 'PROCESSING');

create index payments_order_id_idx on public.payments (order_id);

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- PENALTIES: money owed for an unpaid order that was never collected.
create table public.penalties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  -- Unique: one penalty per missed order.
  order_id uuid not null unique references public.orders (id) on delete restrict,
  amount numeric(10, 2) not null check (amount > 0),
  status text not null default 'UNPAID' check (status in ('UNPAID', 'PAID', 'WAIVED')),
  resolved_how text check (resolved_how is null or resolved_how in ('COUNTER', 'UPI', 'WAIVED')),
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  -- A settled penalty must say how and when. An unpaid one must not.
  check (
    (status = 'UNPAID' and resolved_how is null and resolved_at is null)
    or (status = 'PAID' and resolved_how is not null
        and resolved_how in ('COUNTER', 'UPI') and resolved_at is not null)
    or (status = 'WAIVED' and resolved_how is not null
        and resolved_how = 'WAIVED' and resolved_at is not null)
  )
);

-- Fast lookup of "does this employee have an unpaid penalty?"
create index penalties_user_unpaid_idx on public.penalties (user_id) where status = 'UNPAID';

-- SECURITY: no browser access for now.
alter table public.payments enable row level security;
alter table public.penalties enable row level security;

revoke all on table public.payments, public.penalties from anon, authenticated;

grant all on table public.payments, public.penalties to service_role;