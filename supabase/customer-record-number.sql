-- Separate service record numbering (1, 2, 3, ...) for each customer.
begin;

alter table public.customer_service_records
  add column if not exists customer_record_no bigint;

lock table public.customer_service_records in share row exclusive mode;

drop trigger if exists set_customer_record_no on public.customer_service_records;

-- Number existing records, oldest first.
with numbered as (
  select id, row_number() over (partition by customer_id order by created_at, record_no) as n
  from public.customer_service_records
)
update public.customer_service_records r
set customer_record_no = numbered.n
from numbered
where r.id = numbered.id;

create or replace function public.set_customer_record_no()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.customer_record_no := old.customer_record_no;
  else
    -- Prevents two simultaneous inserts from taking the same number.
    perform pg_advisory_xact_lock(hashtextextended(new.customer_id::text, 0));
    select coalesce(max(customer_record_no), 0) + 1 into new.customer_record_no
    from public.customer_service_records
    where customer_id = new.customer_id;
  end if;
  return new;
end
$$;

create trigger set_customer_record_no
before insert or update on public.customer_service_records
for each row execute function public.set_customer_record_no();

create unique index if not exists customer_service_records_customer_no_key
  on public.customer_service_records (customer_id, customer_record_no);

commit;
