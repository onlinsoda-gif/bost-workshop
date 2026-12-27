-- BOST WORKSHOP: users may change only their name and photo; phone is locked.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

create or replace function public.update_my_profile(p_full_name text, p_phone text, p_photo text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if char_length(trim(coalesce(p_full_name,''))) < 2 or char_length(p_full_name) > 120 then raise exception 'Invalid name'; end if;
  if p_photo is not null and (p_photo !~ '^data:image/' or char_length(p_photo) > 250000) then raise exception 'Invalid photo'; end if;
  -- p_phone is ignored on purpose.
  update public.profiles
    set full_name = trim(p_full_name), photo_data_url = p_photo, updated_at = now()
    where id = auth.uid();
end;
$$;

-- Also blocks a direct API update of the user's own phone.
create or replace function public.lock_own_phone()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() = old.id and coalesce(old.phone,'') <> '' then
    new.phone := old.phone;
  end if;
  return new;
end;
$$;

drop trigger if exists lock_own_phone_bost on public.profiles;
create trigger lock_own_phone_bost before update on public.profiles
for each row execute function public.lock_own_phone();
