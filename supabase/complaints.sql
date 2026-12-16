-- BOST WORKSHOP: complaints storage and admin review
create table if not exists public.workshop_complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 140),
  description text not null check (char_length(trim(description)) between 1 and 5000),
  status text not null default 'submitted',
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migrate older installations and permit the administrator review status.
alter table public.workshop_complaints
  alter column status set default 'submitted';
alter table public.workshop_complaints
  drop constraint if exists workshop_complaints_status_check;
alter table public.workshop_complaints
  add constraint workshop_complaints_status_check
  check (status in ('draft','submitted','reviewed'));

create index if not exists workshop_complaints_user_created_idx
  on public.workshop_complaints(user_id, created_at desc);
create index if not exists workshop_complaints_status_created_idx
  on public.workshop_complaints(status, created_at desc);

alter table public.workshop_complaints enable row level security;

drop policy if exists "Users read own complaints" on public.workshop_complaints;
create policy "Users read own complaints" on public.workshop_complaints
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users create own complaints" on public.workshop_complaints;
create policy "Users create own complaints" on public.workshop_complaints
  for insert to authenticated
  with check (auth.uid() = user_id and status in ('draft','submitted'));

drop policy if exists "Users update own complaints" on public.workshop_complaints;
create policy "Users update own complaints" on public.workshop_complaints
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status in ('draft','submitted'));

drop policy if exists "Users delete own complaints" on public.workshop_complaints;
create policy "Users delete own complaints" on public.workshop_complaints
  for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Workshop admins read all complaints" on public.workshop_complaints;
create policy "Workshop admins read all complaints" on public.workshop_complaints
  for select to authenticated
  using (public.is_workshop_admin());

drop policy if exists "Workshop admins review complaints" on public.workshop_complaints;
create policy "Workshop admins review complaints" on public.workshop_complaints
  for update to authenticated
  using (public.is_workshop_admin())
  with check (public.is_workshop_admin());

grant select, insert, update, delete on public.workshop_complaints to authenticated;
