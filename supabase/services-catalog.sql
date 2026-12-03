-- Dynamic Services catalog for BOST WORKSHOP
create table if not exists public.workshop_services (
  id uuid primary key default gen_random_uuid(),
  title_fa text not null default '',
  title_ps text not null default '',
  title_en text not null default '',
  description_fa text not null default '',
  description_ps text not null default '',
  description_en text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workshop_services enable row level security;
drop policy if exists "public reads published workshop services" on public.workshop_services;
drop policy if exists "authenticated reads workshop services" on public.workshop_services;
create policy "public reads published workshop services" on public.workshop_services
for select to anon using (is_published = true);
create policy "authenticated reads workshop services" on public.workshop_services
for select to authenticated using (is_published = true or public.is_workshop_owner());
drop policy if exists "owner manages workshop services" on public.workshop_services;
create policy "owner manages workshop services" on public.workshop_services
for all to authenticated using (public.is_workshop_owner()) with check (public.is_workshop_owner());
grant select on public.workshop_services to anon, authenticated;
grant insert, update, delete on public.workshop_services to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('service-images','service-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=5242880, allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "public reads service images" on storage.objects;
create policy "public reads service images" on storage.objects for select to anon, authenticated using (bucket_id='service-images');
drop policy if exists "owner uploads service images" on storage.objects;
create policy "owner uploads service images" on storage.objects for insert to authenticated with check (bucket_id='service-images' and public.is_workshop_owner());
drop policy if exists "owner updates service images" on storage.objects;
create policy "owner updates service images" on storage.objects for update to authenticated using (bucket_id='service-images' and public.is_workshop_owner()) with check (bucket_id='service-images' and public.is_workshop_owner());
drop policy if exists "owner deletes service images" on storage.objects;
create policy "owner deletes service images" on storage.objects for delete to authenticated using (bucket_id='service-images' and public.is_workshop_owner());
