-- BOST WORKSHOP: show every registered Supabase Auth account in the owner Users list.
-- Run this file once in Supabase SQL Editor. Safe to run again.

-- Backfill profile rows for existing registered accounts that supplied a phone number.
insert into public.profiles (id, phone, full_name, email, preferred_language)
select
  au.id,
  coalesce(au.raw_user_meta_data->>'phone', au.phone),
  coalesce(au.raw_user_meta_data->>'full_name', au.raw_user_meta_data->>'name', ''),
  au.email,
  case when au.raw_user_meta_data->>'preferred_language' in ('fa','ps','en')
       then au.raw_user_meta_data->>'preferred_language' else 'fa' end
from auth.users as au
where coalesce(au.raw_user_meta_data->>'phone', au.phone) is not null
on conflict (id) do update set
  phone = excluded.phone,
  full_name = excluded.full_name,
  email = excluded.email,
  updated_at = now();

-- Read-only list for the configured workshop owner. Never exposes passwords or tokens.
create or replace function public.owner_list_registered_users()
returns table (
  id uuid,
  phone text,
  full_name text,
  email text,
  role text,
  is_customer boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    au.id,
    coalesce(p.phone, au.raw_user_meta_data->>'phone', au.phone),
    coalesce(nullif(p.full_name, ''), au.raw_user_meta_data->>'full_name', au.raw_user_meta_data->>'name', ''),
    coalesce(p.email, au.email),
    coalesce(p.role, 'user'),
    coalesce(p.is_customer, false),
    au.created_at
  from auth.users as au
  left join public.profiles as p on p.id = au.id
  where public.is_workshop_owner()
  order by au.created_at desc;
$$;

revoke all on function public.owner_list_registered_users() from public, anon;
grant execute on function public.owner_list_registered_users() to authenticated;

-- Change customer classification safely, creating a missing profile if phone data exists.
create or replace function public.owner_set_customer_status(target_user_id uuid, customer_status boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  auth_row auth.users%rowtype;
begin
  if not public.is_workshop_owner() then
    raise exception 'Only the workshop owner can change customer classification';
  end if;

  select * into auth_row from auth.users where auth.users.id = target_user_id;
  if not found then
    raise exception 'Registered account was not found';
  end if;

  update public.profiles
     set is_customer = customer_status, updated_at = now()
   where public.profiles.id = target_user_id;

  if not found then
    if coalesce(auth_row.raw_user_meta_data->>'phone', auth_row.phone) is null then
      raise exception 'This account has no phone number; add a phone number to its profile first';
    end if;
    insert into public.profiles (id, phone, full_name, email, is_customer)
    values (
      auth_row.id,
      coalesce(auth_row.raw_user_meta_data->>'phone', auth_row.phone),
      coalesce(auth_row.raw_user_meta_data->>'full_name', auth_row.raw_user_meta_data->>'name', ''),
      auth_row.email,
      customer_status
    )
    on conflict (id) do update set is_customer = excluded.is_customer, updated_at = now();
  end if;
end;
$$;

revoke all on function public.owner_set_customer_status(uuid, boolean) from public, anon;
grant execute on function public.owner_set_customer_status(uuid, boolean) to authenticated;
