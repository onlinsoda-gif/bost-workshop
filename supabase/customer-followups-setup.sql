-- BOST WORKSHOP: owner-only customer contact history and last-visit lookup.
-- Run once in Supabase SQL Editor. Safe to run repeatedly.

create table if not exists public.customer_followup_logs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  contacted_at timestamptz not null default now(),
  contact_status text not null check (contact_status in ('answered','unanswered','busy','unavailable')),
  outcome text not null check (outcome in ('interested','later','appointment','declined','no_conversation','other')),
  notes text not null default '',
  next_followup_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists customer_followup_logs_customer_date_idx
  on public.customer_followup_logs(customer_id, contacted_at desc);
create index if not exists customer_followup_logs_next_date_idx
  on public.customer_followup_logs(next_followup_at)
  where next_followup_at is not null;

alter table public.customer_followup_logs enable row level security;
drop policy if exists "workshop owner manages customer followups" on public.customer_followup_logs;
create policy "workshop owner manages customer followups"
  on public.customer_followup_logs
  for all to authenticated
  using (public.is_workshop_owner())
  with check (public.is_workshop_owner());

grant select, insert on public.customer_followup_logs to authenticated;

-- Use the latest actual workshop service record as the visit date. This avoids
-- relying on profiles.last_visit_at, which may not yet be populated in older data.
create or replace function public.owner_customer_last_visits()
returns table (customer_id uuid, last_visit_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select r.customer_id, max(r.created_at) as last_visit_at
  from public.customer_service_records r
  where public.is_workshop_owner()
  group by r.customer_id;
$$;
revoke all on function public.owner_customer_last_visits() from public, anon;
grant execute on function public.owner_customer_last_visits() to authenticated;
