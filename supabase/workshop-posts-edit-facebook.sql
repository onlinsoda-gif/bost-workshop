-- BOST WORKSHOP: Facebook link on workshop news posts
alter table public.workshop_posts
  add column if not exists facebook_url text;

-- Allow workshop admins to edit existing news posts.
grant update on public.workshop_posts to authenticated;
drop policy if exists "Workshop admins can update posts" on public.workshop_posts;
create policy "Workshop admins can update posts" on public.workshop_posts
for update to authenticated
using (public.is_workshop_admin())
with check (public.is_workshop_admin());
