-- Run once in Supabase SQL Editor to enable manual customer classification.
-- Existing accounts remain ordinary users until the owner checks the box.
alter table public.profiles
  add column if not exists is_customer boolean not null default false;

-- Only the configured workshop owner can change customer classification.
drop policy if exists "owner updates customer classification" on public.profiles;
create policy "owner updates customer classification" on public.profiles
for update to authenticated
using (public.is_workshop_owner())
with check (public.is_workshop_owner());

-- Prevent users from changing their own customer flag through the existing
-- self-profile update policy. The owner-only policy above remains in force.
create or replace function public.protect_customer_classification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_customer is distinct from old.is_customer
     and not public.is_workshop_owner() then
    raise exception 'Only the workshop owner can change customer classification';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_customer_classification on public.profiles;
create trigger protect_customer_classification
before update of is_customer on public.profiles
for each row execute function public.protect_customer_classification();
