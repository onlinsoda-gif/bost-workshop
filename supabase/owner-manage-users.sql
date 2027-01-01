-- Owner-only editing and deleting of user accounts (used by the add-user page).
create or replace function public.owner_update_user(target_user_id uuid, new_name text, new_phone text, new_email text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  clean_email text := lower(trim(new_email));
begin
  if public.is_workshop_owner() is not true then raise exception 'Only the workshop owner can edit users'; end if;
  if char_length(trim(coalesce(new_name,''))) < 2 then raise exception 'Invalid name'; end if;
  if coalesce(new_phone,'') !~ '^[0-9]{10}$' then raise exception 'Invalid phone'; end if;
  if coalesce(clean_email,'') !~ '^[^ @]+@[^ @]+[.][^ @]+$' then raise exception 'Invalid email'; end if;
  if exists (select 1 from public.profiles p where p.phone = new_phone and p.id <> target_user_id) then
    raise exception 'This phone number is already registered';
  end if;
  if exists (select 1 from auth.users u where lower(u.email) = clean_email and u.id <> target_user_id) then
    raise exception 'This email is already registered';
  end if;

  -- The existing signup trigger copies these values to public.profiles.
  update auth.users u set
    email = clean_email,
    raw_user_meta_data = coalesce(u.raw_user_meta_data, '{}'::jsonb) || jsonb_build_object(
      'full_name', trim(new_name),
      'phone', new_phone,
      'preferred_language', coalesce((select p.preferred_language from public.profiles p where p.id = u.id), 'fa')
    ),
    updated_at = now()
  where u.id = target_user_id;
  if not found then raise exception 'User not found'; end if;

  update auth.identities
    set identity_data = identity_data || jsonb_build_object('email', clean_email), updated_at = now()
    where user_id = target_user_id and provider = 'email';

  update public.profiles
    set full_name = trim(new_name), phone = new_phone, email = clean_email, updated_at = now()
    where id = target_user_id;
end
$$;

create or replace function public.owner_delete_user(target_user_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if public.is_workshop_owner() is not true then raise exception 'Only the workshop owner can delete users'; end if;
  if target_user_id = auth.uid()
     or exists (select 1 from public.workshop_owner w where w.owner_user_id = target_user_id)
     or exists (select 1 from public.profiles p where p.id = target_user_id and p.role = 'admin') then
    raise exception 'A manager account cannot be deleted';
  end if;
  delete from public.customer_service_records where customer_id = target_user_id;
  delete from auth.users where id = target_user_id;
  if not found then raise exception 'User not found'; end if;
end
$$;

revoke all on function public.owner_update_user(uuid,text,text,text) from public, anon;
revoke all on function public.owner_delete_user(uuid) from public, anon;
grant execute on function public.owner_update_user(uuid,text,text,text) to authenticated;
grant execute on function public.owner_delete_user(uuid) to authenticated;
