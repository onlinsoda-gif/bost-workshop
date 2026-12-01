-- BOST WORKSHOP: lets a signed-in user save their own name, phone and photo from profile.html.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run more than once.
alter table public.profiles add column if not exists photo_data_url text;

create or replace function public.update_my_profile(p_full_name text, p_phone text, p_photo text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if char_length(trim(coalesce(p_full_name,''))) < 2 or char_length(p_full_name) > 120 then raise exception 'Invalid name'; end if;
  if p_phone !~ '^[0-9]{10}$' then raise exception 'Invalid phone'; end if;
  if p_photo is not null and (p_photo !~ '^data:image/' or char_length(p_photo) > 250000) then raise exception 'Invalid photo'; end if;
  update public.profiles
    set full_name = trim(p_full_name), phone = p_phone, photo_data_url = p_photo, updated_at = now()
    where id = auth.uid();
end;
$$;

grant execute on function public.update_my_profile(text, text, text) to authenticated;
grant select, update on public.profiles to authenticated;
