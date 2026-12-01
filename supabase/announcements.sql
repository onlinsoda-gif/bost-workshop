-- BOST WORKSHOP: multilingual announcements shown in the header bell.
-- Run in Supabase SQL Editor (after schema.sql). Safe to run more than once.
create table if not exists public.app_announcements (
  id uuid primary key default gen_random_uuid(),
  title_fa text not null default '',
  title_ps text not null default '',
  title_en text not null default '',
  body_fa  text not null default '',
  body_ps  text not null default '',
  body_en  text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint announcement_has_title check (
    char_length(title_fa) + char_length(title_ps) + char_length(title_en) > 0),
  constraint announcement_len check (
    char_length(title_fa) <= 140 and char_length(title_ps) <= 140 and char_length(title_en) <= 140
    and char_length(body_fa) <= 1000 and char_length(body_ps) <= 1000 and char_length(body_en) <= 1000)
);

alter table public.app_announcements enable row level security;
grant select on public.app_announcements to anon, authenticated;
grant insert, update, delete on public.app_announcements to authenticated;

drop policy if exists "Anyone can read announcements" on public.app_announcements;
create policy "Anyone can read announcements" on public.app_announcements
for select to anon, authenticated using (true);

drop policy if exists "Admins insert announcements" on public.app_announcements;
create policy "Admins insert announcements" on public.app_announcements
for insert to authenticated with check (public.is_workshop_admin());

drop policy if exists "Admins update announcements" on public.app_announcements;
create policy "Admins update announcements" on public.app_announcements
for update to authenticated using (public.is_workshop_admin()) with check (public.is_workshop_admin());

drop policy if exists "Admins delete announcements" on public.app_announcements;
create policy "Admins delete announcements" on public.app_announcements
for delete to authenticated using (public.is_workshop_admin());
