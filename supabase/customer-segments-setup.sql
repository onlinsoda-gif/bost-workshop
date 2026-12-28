-- BOST WORKSHOP: multi-category customer segmentation and last-visit field.
-- Run this file once in Supabase SQL Editor. Safe to run again.

alter table public.profiles
  add column if not exists customer_segments text[] not null default '{}',
  add column if not exists last_visit_at timestamptz;

-- Recreate the owner list RPC so the admin panel can read category and last-visit data.
drop function if exists public.owner_list_registered_users();
create function public.owner_list_registered_users()
returns table (
  id uuid,
  phone text,
  full_name text,
  email text,
  role text,
  is_customer boolean,
  created_at timestamptz,
  customer_segments text[],
  last_visit_at timestamptz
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
    au.created_at,
    coalesce(p.customer_segments, '{}'::text[]),
    p.last_visit_at
  from auth.users as au
  left join public.profiles as p on p.id = au.id
  where public.is_workshop_owner()
  order by au.created_at desc;
$$;
revoke all on function public.owner_list_registered_users() from public, anon;
grant execute on function public.owner_list_registered_users() to authenticated;

create or replace function public.owner_set_customer_segments(
  target_user_id uuid,
  segment_codes text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed_codes constant text[] := array['new','regular','vip','company','inactive','referred'];
begin
  if not public.is_workshop_owner() then
    raise exception 'Only the workshop owner can change customer categories';
  end if;
  if exists (
    select 1 from unnest(coalesce(segment_codes, '{}'::text[])) as code
    where not (code = any(allowed_codes))
  ) then
    raise exception 'Invalid customer category';
  end if;
  update public.profiles
     set customer_segments = coalesce(segment_codes, '{}'::text[]),
         updated_at = now()
   where id = target_user_id;
  if not found then
    raise exception 'User profile was not found';
  end if;
end;
$$;
revoke all on function public.owner_set_customer_segments(uuid,text[]) from public, anon;
grant execute on function public.owner_set_customer_segments(uuid,text[]) to authenticated;
