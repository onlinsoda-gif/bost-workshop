-- BOST WORKSHOP: customer complaints
create table if not exists public.workshop_complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 140),
  description text not null check (char_length(trim(description)) between 1 and 5000),
  status text not null default 'draft' check (status in ('draft','submitted')),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists workshop_complaints_user_created_idx
  on public.workshop_complaints(user_id, created_at desc);
alter table public.workshop_complaints enable row level security;
drop policy if exists "Users read own complaints" on public.workshop_complaints;
create policy "Users read own complaints" on public.workshop_complaints
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users create own complaints" on public.workshop_complaints;
create policy "Users create own complaints" on public.workshop_complaints
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users update own complaints" on public.workshop_complaints;
create policy "Users update own complaints" on public.workshop_complaints
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own complaints" on public.workshop_complaints;
create policy "Users delete own complaints" on public.workshop_complaints
  for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.workshop_complaints to authenticated;

-- Workshop administrators can review submitted complaints.
drop policy if exists "Workshop admins read all complaints" on public.workshop_complaints;
create policy "Workshop admins read all complaints" on public.workshop_complaints
  for select to authenticated using (public.is_workshop_admin());
