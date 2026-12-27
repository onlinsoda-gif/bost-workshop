-- BOST WORKSHOP: multilingual loyalty rewards managed by the workshop owner
create table if not exists public.loyalty_rewards (
  id uuid primary key default gen_random_uuid(),
  title_fa text not null,
  title_ps text not null,
  points_required integer not null check (points_required > 0),
  image_url text,
  image_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists loyalty_rewards_active_order_idx on public.loyalty_rewards(is_active, sort_order, points_required);
alter table public.loyalty_rewards enable row level security;
drop policy if exists "public can read active loyalty rewards" on public.loyalty_rewards;
create policy "public can read active loyalty rewards" on public.loyalty_rewards for select to anon, authenticated using (is_active);
drop policy if exists "owner manages loyalty rewards" on public.loyalty_rewards;
create policy "owner manages loyalty rewards" on public.loyalty_rewards for all to authenticated using (public.is_workshop_owner()) with check (public.is_workshop_owner());
grant select on public.loyalty_rewards to anon, authenticated;
grant insert, update, delete on public.loyalty_rewards to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('loyalty-reward-images','loyalty-reward-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "public reads loyalty reward images" on storage.objects;
create policy "public reads loyalty reward images" on storage.objects for select to anon, authenticated using (bucket_id='loyalty-reward-images');
drop policy if exists "owner uploads loyalty reward images" on storage.objects;
create policy "owner uploads loyalty reward images" on storage.objects for insert to authenticated with check (bucket_id='loyalty-reward-images' and public.is_workshop_owner());
drop policy if exists "owner updates loyalty reward images" on storage.objects;
create policy "owner updates loyalty reward images" on storage.objects for update to authenticated using (bucket_id='loyalty-reward-images' and public.is_workshop_owner()) with check (bucket_id='loyalty-reward-images' and public.is_workshop_owner());
drop policy if exists "owner deletes loyalty reward images" on storage.objects;
create policy "owner deletes loyalty reward images" on storage.objects for delete to authenticated using (bucket_id='loyalty-reward-images' and public.is_workshop_owner());
