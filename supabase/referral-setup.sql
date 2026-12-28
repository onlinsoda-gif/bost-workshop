-- BOST WORKSHOP: referral codes (کد معرف) with two levels.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.

alter table public.profiles add column if not exists referral_code text;
alter table public.profiles add column if not exists referred_by uuid references public.profiles(id) on delete set null;
create unique index if not exists profiles_referral_code_key on public.profiles(referral_code);
create index if not exists profiles_referred_by_idx on public.profiles(referred_by);

-- Random 8-character code such as BW7K2M9Q (no look-alike characters).
create or replace function public.generate_referral_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text; i int;
begin
  loop
    code := 'BW';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where referral_code = code);
  end loop;
  return code;
end;
$$;

alter table public.profiles alter column referral_code set default public.generate_referral_code();
update public.profiles set referral_code = public.generate_referral_code() where referral_code is null;

-- New accounts: remember who referred them (referrer_id UUID sent at sign-up).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare ref_id uuid;
begin
  select p.id into ref_id
  from public.profiles p
  where p.id::text = lower(trim(coalesce(new.raw_user_meta_data->>'referrer_id', '')))
    and p.id <> new.id
  limit 1;

  -- Backward compatibility for older referral_code links.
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

-- Signed-in users can never edit their own code or who referred them.
create or replace function public.protect_referral_fields()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null then
    new.referral_code := old.referral_code;
    new.referred_by := old.referred_by;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_referral_fields_bost on public.profiles;
create trigger protect_referral_fields_bost before update on public.profiles
for each row execute function public.protect_referral_fields();

-- Own code + counts only (no names or phone numbers of other people).
create or replace function public.get_my_referral_stats()
returns table(referral_code text, level1 bigint, level2 bigint)
language sql stable security definer set search_path = '' as $$
  select p.referral_code,
    (select count(*) from public.profiles c where c.referred_by = p.id),
    (select count(*) from public.profiles g
       where g.referred_by in (select c.id from public.profiles c where c.referred_by = p.id))
  from public.profiles p
  where p.id = auth.uid();
$$;
revoke all on function public.get_my_referral_stats() from public, anon;
grant execute on function public.get_my_referral_stats() to authenticated;
