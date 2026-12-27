-- BOST WORKSHOP: sequential permanent customer IDs.
-- Run once in Supabase SQL Editor. Existing accounts are numbered by
-- account creation time (then UUID for a stable tie-break); new accounts
-- receive the next number automatically. A returning user keeps their ID.
begin;
lock table public.profiles in access exclusive mode;
create sequence if not exists public.profiles_customer_code_seq;
alter table public.profiles add column if not exists customer_code bigint;
with numbered as (
  select id,
         coalesce((select max(customer_code) from public.profiles), 0)
           + row_number() over (order by created_at asc, id asc) as assigned_code
  from public.profiles where customer_code is null
)
update public.profiles p set customer_code = numbered.assigned_code
from numbered where p.id = numbered.id;
select setval('public.profiles_customer_code_seq',
  greatest(coalesce((select max(customer_code) from public.profiles), 0), 1),
  coalesce((select max(customer_code) from public.profiles), 0) > 0);
alter table public.profiles alter column customer_code
  set default nextval('public.profiles_customer_code_seq');
alter table public.profiles alter column customer_code set not null;
create unique index if not exists profiles_customer_code_unique
  on public.profiles(customer_code);
alter sequence public.profiles_customer_code_seq owned by public.profiles.customer_code;
commit;
