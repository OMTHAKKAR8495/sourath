-- Sorath Dining: Complete PostgreSQL Schema, Indexes, Realtime & RLS Policies
-- Run this in Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Staff Profiles (links to auth.users)
create table if not exists public.staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('admin', 'kitchen')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Menu Categories
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Menu Items
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories(id) on delete set null,
  legacy_id text unique,
  name text not null,
  cuisine text not null,
  category text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image text not null default '',
  is_veg boolean not null default true,
  jain_available boolean not null default false,
  spice_level int not null default 1 check (spice_level between 0 and 3),
  dietary text[] not null default '{}',
  featured boolean not null default false,
  is_available boolean not null default true,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Restaurant Tables
create table if not exists public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  table_number text not null unique, -- e.g. '01', '02', '05'
  display_name text not null,        -- e.g. 'Table 01'
  capacity int not null default 4,
  zone text not null default 'Indoor AC Hall',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique, -- e.g. 'SRT-20261221-1042'
  table_id uuid references public.restaurant_tables(id) on delete set null,
  table_number text not null,
  customer_name text default 'Guest',
  customer_phone text default '',
  special_instructions text default '',
  subtotal numeric(10,2) not null check (subtotal >= 0),
  tax_amount numeric(10,2) not null default 0 check (tax_amount >= 0),
  service_charge numeric(10,2) not null default 0 check (service_charge >= 0),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'placed' check (order_status in ('placed', 'accepted', 'preparing', 'ready', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  total_price numeric(10,2) not null check (total_price >= 0),
  is_veg boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'INR',
  method text default '',
  status text not null default 'created' check (status in ('created', 'captured', 'failed')),
  error_description text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_orders_table_number on public.orders(table_number);
create index if not exists idx_orders_status on public.orders(order_status, payment_status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_payments_order_id on public.payments(order_id);
create index if not exists idx_menu_items_cuisine on public.menu_items(cuisine);

-- Helper functions for RLS
create or replace function public.is_staff()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.staff_profiles
    where id = auth.uid() and is_active = true and role in ('admin', 'kitchen')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.staff_profiles
    where id = auth.uid() and is_active = true and role = 'admin'
  );
$$;

-- Enable RLS
alter table public.staff_profiles enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.restaurant_tables enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

-- Policies: Public read for menu & tables
create policy "Public can read active categories" on public.menu_categories
  for select using (is_active = true or public.is_admin());

create policy "Admin manages categories" on public.menu_categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public can read enabled menu items" on public.menu_items
  for select using (is_enabled = true or public.is_admin());

create policy "Admin manages menu items" on public.menu_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public can read active tables" on public.restaurant_tables
  for select using (is_active = true or public.is_staff());

create policy "Admin manages tables" on public.restaurant_tables
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders: Customers can read their order by ID (public select on orders/order_items for live tracking), Staff can read & update all
create policy "Public can read orders for tracking" on public.orders
  for select using (true);

create policy "Staff can update orders" on public.orders
  for update using (public.is_staff()) with check (public.is_staff());

create policy "Public can read order items" on public.order_items
  for select using (true);

create policy "Staff can read payments" on public.payments
  for select using (public.is_staff());

create policy "Staff can read own profile" on public.staff_profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "Admin manages staff profiles" on public.staff_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Enable Realtime for orders & order_items
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
