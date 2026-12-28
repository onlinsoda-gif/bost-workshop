-- BOST WORKSHOP: switch invitation links to Supabase Auth user IDs.
-- Run this file once in Supabase SQL Editor after uploading the frontend files.
-- Existing referral_code values remain intact; older code-based links continue to work.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare ref_id uuid;
begin
  -- New links carry the inviter's Supabase Auth UUID. Compare as text so malformed
  -- query values cannot cause a UUID cast error.
  select p.id into ref_id
  from public.profiles p
  where p.id::text = lower(trim(coalesce(new.raw_user_meta_data->>'referrer_id', '')))
    and p.id <> new.id
  limit 1;

  -- Backward compatibility for invitation links created before this update.
  if ref_id is null then
    select p.id into ref_id
    from public.profiles p
    where p.referral_code = upper(trim(coalesce(new.raw_user_meta_data->>'referral_code', '')))
      and p.id <> new.id
    limit 1;
  end if;

  insert into public.profiles (id, phone, full_name, preferred_language, referred_by)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'phone', new.phone),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when new.raw_user_meta_data->>'preferred_language' in ('fa','ps','en') then new.raw_user_meta_data->>'preferred_language' else 'fa' end,
    ref_id
  )
  on conflict (id) do update set
    phone = excluded.phone,
    full_name = excluded.full_name,
    preferred_language = excluded.preferred_language,
    updated_at = now();
  return new;
end;
$$;
