-- BOST WORKSHOP: public workshop news and activities
create table if not exists public.workshop_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 5000),
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.workshop_posts enable row level security;
grant select on public.workshop_posts to anon, authenticated;
grant insert, delete on public.workshop_posts to authenticated;

drop policy if exists "Anyone can read workshop posts" on public.workshop_posts;
create policy "Anyone can read workshop posts" on public.workshop_posts
for select to anon, authenticated using (true);

drop policy if exists "Workshop admins can publish posts" on public.workshop_posts;
create policy "Workshop admins can publish posts" on public.workshop_posts
for insert to authenticated with check (public.is_workshop_admin());

drop policy if exists "Workshop admins can delete posts" on public.workshop_posts;
create policy "Workshop admins can delete posts" on public.workshop_posts
for delete to authenticated using (public.is_workshop_admin());
