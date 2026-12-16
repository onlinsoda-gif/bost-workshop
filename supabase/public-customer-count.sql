-- Public customer counter for the BOST WORKSHOP home page.
-- Counts customer accounts (profiles.role = 'user'); does not expose profile data.
create or replace function public.get_public_customer_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::bigint
  from public.profiles
  where role = 'user';
$$;

revoke all on function public.get_public_customer_count() from public;
grant execute on function public.get_public_customer_count() to anon, authenticated;
