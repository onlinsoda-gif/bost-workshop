-- Allow customers to read only their own workshop service records.
-- Existing owner/admin write policies are not changed.
alter table public.customer_service_records enable row level security;

drop policy if exists "customers read own service records" on public.customer_service_records;
create policy "customers read own service records"
on public.customer_service_records
for select
to authenticated
using (customer_id = auth.uid());

grant select on public.customer_service_records to authenticated;
