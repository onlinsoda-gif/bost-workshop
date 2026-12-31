-- Return the numeric customer_code (the number shown on the customer's profile)
-- to the admin customer file. Run once in Supabase SQL Editor.

create or replace function public.owner_list_registered_users()
returns table (
  id uuid,
  phone text,
  full_name text,
  email text,
  role text,
  is_customer boolean,
  created_at timestamptz,
  customer_code bigint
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
    p.customer_code
  from auth.users as au
  left join public.profiles as p on p.id = au.id
  where public.is_workshop_owner()
  order by au.created_at desc;
$$;

revoke all on function public.owner_list_registered_users() from public, anon;
grant execute on function public.owner_list_registered_users() to authenticated;
