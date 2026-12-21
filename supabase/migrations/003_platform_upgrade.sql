-- Sorath Dining: Platform Upgrade Migration (Idempotent & Non-Destructive)

-- 1. Extend restaurant_tables with live status
alter table public.restaurant_tables
  add column if not exists table_status text not null default 'available'
  check (table_status in ('available', 'occupied', 'cleaning'));

-- 2. Extend orders with urgent flag, rejection reason, and coupon discount
alter table public.orders
  add column if not exists is_urgent boolean not null default false,
  add column if not exists rejection_reason text default '',
  add column if not exists coupon_code text default '',
  add column if not exists discount_amount numeric(10,2) not null default 0;

-- 3. Coupons table
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_percent int not null check (discount_percent between 1 and 90),
  max_discount numeric(10,2) not null default 200,
  min_order numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;
drop policy if exists "Public can read active coupons" on public.coupons;
create policy "Public can read active coupons" on public.coupons
  for select using (is_active = true or public.is_admin());
drop policy if exists "Admin manages coupons" on public.coupons;
create policy "Admin manages coupons" on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. Inventory items table
create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  unit text not null default 'kg',
  current_stock numeric(10,2) not null default 0,
  low_stock_threshold numeric(10,2) not null default 5,
  updated_at timestamptz not null default now()
);

alter table public.inventory_items enable row level security;
drop policy if exists "Staff can read inventory" on public.inventory_items;
create policy "Staff can read inventory" on public.inventory_items
  for select using (public.is_staff());
drop policy if exists "Admin manages inventory" on public.inventory_items;
create policy "Admin manages inventory" on public.inventory_items
  for all using (public.is_admin()) with check (public.is_admin());

-- 5. Table service requests (Waiter Dashboard)
create table if not exists public.table_requests (
  id uuid primary key default gen_random_uuid(),
  table_number text not null,
  request_type text not null check (request_type in ('water', 'bill', 'clean', 'help')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.table_requests enable row level security;
drop policy if exists "Staff manages table requests" on public.table_requests;
create policy "Staff manages table requests" on public.table_requests
  for all using (public.is_staff()) with check (public.is_staff());

-- 6. Loyalty points
create table if not exists public.loyalty_accounts (
  phone text primary key,
  points int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.loyalty_accounts enable row level security;
drop policy if exists "Staff can read loyalty" on public.loyalty_accounts;
create policy "Staff can read loyalty" on public.loyalty_accounts
  for select using (public.is_staff());
