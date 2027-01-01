-- Owner-only number of service records per customer (used by the admin panel).
create or replace function public.owner_customer_service_counts()
returns table (customer_id uuid, record_count bigint)
language sql stable security definer
set search_path = ''
as $$
  select r.customer_id, count(*)
  from public.customer_service_records r
  where public.is_workshop_owner()
  group by r.customer_id
$$;

revoke all on function public.owner_customer_service_counts() from public, anon;
grant execute on function public.owner_customer_service_counts() to authenticated;
