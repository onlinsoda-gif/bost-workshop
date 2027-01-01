-- Block new accounts that reuse an existing phone number. Existing accounts are not changed.
create or replace function public.block_duplicate_phone()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  new_phone text := new.raw_user_meta_data->>'phone';
begin
  if coalesce(new_phone, '') = '' then
    return new;
  end if;
  -- Prevents two simultaneous signups with the same number.
  perform pg_advisory_xact_lock(hashtextextended(new_phone, 0));
  if exists (select 1 from public.profiles p where p.phone = new_phone)
     or exists (select 1 from auth.users u where u.raw_user_meta_data->>'phone' = new_phone) then
    raise exception 'This phone number is already registered';
  end if;
  return new;
end
$$;

drop trigger if exists block_duplicate_phone on auth.users;
create trigger block_duplicate_phone
before insert on auth.users
for each row execute function public.block_duplicate_phone();
