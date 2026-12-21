-- Sorath Dining: Security Hardening Migration (Idempotent & Non-Destructive)
-- Run in Supabase SQL Editor

-- 1. Add unguessable tracking_token & optional user_id to orders
alter table public.orders
  add column if not exists tracking_token uuid not null default gen_random_uuid(),
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists idx_orders_tracking_token on public.orders(tracking_token);

-- 2. Webhook replay protection table
create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

alter table public.razorpay_webhook_events enable row level security;

-- 3. Audit logs table
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text not null,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

drop policy if exists "Admin can read audit logs" on public.audit_logs;
create policy "Admin can read audit logs" on public.audit_logs
  for select using (public.is_admin());

-- 4. Harden SECURITY DEFINER functions with explicit search_path
create or replace function public.is_staff()
returns boolean language sql security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.staff_profiles
    where id = auth.uid() and is_active = true and role in ('admin', 'kitchen')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.staff_profiles
    where id = auth.uid() and is_active = true and role = 'admin'
  );
$$;

-- 5. Replace unsafe public order/order_items policies
drop policy if exists "Public can read orders for tracking" on public.orders;
drop policy if exists "Public can read order items" on public.order_items;

drop policy if exists "Staff or owner can read orders" on public.orders;
create policy "Staff or owner can read orders" on public.orders
  for select using (public.is_staff() or (auth.uid() is not null and user_id = auth.uid()));

drop policy if exists "Staff or owner can read order items" on public.order_items;
create policy "Staff or owner can read order items" on public.order_items
  for select using (
    public.is_staff()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and auth.uid() is not null
        and o.user_id = auth.uid()
    )
  );
