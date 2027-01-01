-- Customer prizes and personal discounts for the "Prizes & Discounts" panel.
-- Run this file once in Supabase SQL Editor after wheel-visit-chances.sql.
alter table public.wheel_spin_history add column if not exists record_no bigint generated always as identity;
alter table public.wheel_spin_history add column if not exists claimed_at timestamptz;
create unique index if not exists wheel_spin_history_record_no_idx on public.wheel_spin_history(record_no);

-- Allow each signed-in customer to read only their own wheel-spin history.
-- RLS is enabled for this table in wheel-visit-chances.sql.
grant select on public.wheel_spin_history to authenticated;
drop policy if exists wheel_spin_history_read_own on public.wheel_spin_history;
create policy wheel_spin_history_read_own
  on public.wheel_spin_history
  for select
  to authenticated
  using (customer_id = auth.uid());

create table if not exists public.customer_benefits (
  id uuid primary key default gen_random_uuid(),
  record_no bigint generated always as identity unique,
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  benefit_type text not null default 'discount' check (benefit_type in ('discount','prize')),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  expires_at timestamptz
);
create index if not exists customer_benefits_customer_created_idx
  on public.customer_benefits(customer_id, created_at desc);
alter table public.customer_benefits enable row level security;
revoke all on public.customer_benefits from anon, authenticated;
grant select on public.customer_benefits to authenticated;
-- Customers can only read their own records; workshop owner can manage all records.
drop policy if exists customer_benefits_read_own_or_owner on public.customer_benefits;
create policy customer_benefits_read_own_or_owner on public.customer_benefits
 for select to authenticated using (customer_id = auth.uid() or public.is_workshop_owner());
drop policy if exists customer_benefits_owner_manage on public.customer_benefits;
create policy customer_benefits_owner_manage on public.customer_benefits
 for all to authenticated using (public.is_workshop_owner()) with check (public.is_workshop_owner());

