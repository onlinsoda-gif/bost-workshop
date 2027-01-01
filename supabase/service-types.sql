-- لیست «نوع خدمات» پرونده مشتری (جدا از خدمات صفحه عمومی)
create table if not exists public.service_types (
  id uuid primary key default gen_random_uuid(),
  title text not null unique check (length(trim(title)) > 0),
  created_at timestamptz not null default now()
);
alter table public.service_types enable row level security;
drop policy if exists "signed in read service types" on public.service_types;
create policy "signed in read service types" on public.service_types
  for select to authenticated using (true);
drop policy if exists "owner manages service types" on public.service_types;
create policy "owner manages service types" on public.service_types
  for all to authenticated using (public.is_workshop_owner()) with check (public.is_workshop_owner());
grant select, insert, update, delete on public.service_types to authenticated;

-- حذف وابستگی قدیمی سوابق به جدول workshop_services (سوابق پاک نمی‌شوند)
do $$
declare c record;
begin
  for c in
    select con.conname from pg_constraint con
    join pg_attribute a on a.attrelid = con.conrelid and a.attnum = any(con.conkey)
    where con.conrelid = 'public.customer_service_records'::regclass
      and con.contype = 'f' and a.attname = 'service_catalog_id'
  loop
    execute format('alter table public.customer_service_records drop constraint %I', c.conname);
  end loop;
end $$;

notify pgrst, 'reload schema';
