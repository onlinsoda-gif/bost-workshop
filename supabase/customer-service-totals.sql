-- Owner-only total of service amounts per customer (used by the admin panel).
create or replace function public.owner_customer_service_totals()
returns table (customer_id uuid, service_total numeric)
language sql stable security definer
set search_path = ''
as $$
  select r.customer_id, coalesce(sum(r.amount), 0)::numeric
  from public.customer_service_records r
  where public.is_workshop_owner()
  group by r.customer_id
$$;

revoke all on function public.owner_customer_service_totals() from public, anon;
grant execute on function public.owner_customer_service_totals() to authenticated;
