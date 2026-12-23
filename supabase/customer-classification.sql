-- BOST WORKSHOP: customer classification + admin contact details
-- Run once in Supabase SQL Editor. Safe to run again.

-- Store the email alongside the existing profile details so the owner can
-- view name, phone and email in the admin Users section.
alter table public.profiles
  add column if not exists email text;

alter table public.profiles
  add column if not exists is_customer boolean not null default false;

-- Ensure every existing registered Auth account with a phone number has a profile row.
insert into public.profiles (id, phone, full_name, email, preferred_language)
select
  au.id,
  coalesce(au.raw_user_meta_data->>'phone', au.phone),
  coalesce(au.raw_user_meta_data->>'full_name', ''),
  au.email,
  case when au.raw_user_meta_data->>'preferred_language' in ('fa','ps','en') then au.raw_user_meta_data->>'preferred_language' else 'fa' end
from auth.users as au
where coalesce(au.raw_user_meta_data->>'phone', au.phone) is not null
on conflict (id) do update set
  phone = excluded.phone,
  full_name = excluded.full_name,
  email = excluded.email,
  preferred_language = excluded.preferred_language,
  updated_at = now();

-- Backfill email addresses for all accounts that already exist in Supabase Auth.
update public.profiles as p
set email = au.email
from auth.users as au
where au.id = p.id
  and p.email is distinct from au.email;

-- Keep the profile email synchronized for new registrations and email changes.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, phone, full_name, email, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'phone', new.phone),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    case when new.raw_user_meta_data->>'preferred_language' in ('fa','ps','en') then new.raw_user_meta_data->>'preferred_language' else 'fa' end
  )
  on conflict (id) do update set
    phone = excluded.phone,
    full_name = excluded.full_name,
    email = excluded.email,
    preferred_language = excluded.preferred_language,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_bost on auth.users;
create trigger on_auth_user_created_bost
after insert or update of email, phone, raw_user_meta_data on auth.users
for each row execute function public.handle_new_user();

-- Only the configured workshop owner can change customer classification.
drop policy if exists "owner updates customer classification" on public.profiles;
create policy "owner updates customer classification" on public.profiles
for update to authenticated
using (public.is_workshop_owner())
with check (public.is_workshop_owner());

-- Prevent users from changing their own customer flag.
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
