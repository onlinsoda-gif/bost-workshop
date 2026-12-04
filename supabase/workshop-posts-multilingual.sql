-- Multilingual workshop posts. Existing posts are treated as Dari (fa).
alter table public.workshop_posts
  add column if not exists source_language text not null default 'fa'
    check (source_language in ('fa','ps','en')),
  add column if not exists translations jsonb not null default '{}'::jsonb;

grant update on public.workshop_posts to authenticated;
drop policy if exists "Workshop admins can update post translations" on public.workshop_posts;
create policy "Workshop admins can update post translations" on public.workshop_posts
for update to authenticated using (public.is_workshop_admin())
with check (public.is_workshop_admin());
