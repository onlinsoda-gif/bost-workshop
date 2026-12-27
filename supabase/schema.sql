-- BOST WORKSHOP Supabase schema
create sequence if not exists public.profiles_customer_code_seq;
-- Phone is profile information only (10 local digits); Email/Password is the only sign-in method.
-- The legacy photo_data_url column is retained if this schema was previously installed, but the app no longer uses it.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  customer_code bigint not null unique default nextval('public.profiles_customer_code_seq'),
  phone text unique not null,
  full_name text not null default '',
  email text,
  preferred_language text not null default 'fa' check (preferred_language in ('fa','ps','en')),
  photo_data_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter sequence public.profiles_customer_code_seq owned by public.profiles.customer_code;

-- Add the language preference to existing installations as well.
alter table public.profiles
  add column if not exists preferred_language text not null default 'fa'
  check (preferred_language in ('fa','ps','en'));

alter table public.profiles enable row level security;

-- The configured workshop owner is the only account allowed to open admin.html.
create table if not exists public.workshop_owner (
  owner_user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.workshop_owner enable row level security;

-- A signed-in user can read/update only their own profile. Admin role changes
-- must be performed from the SQL editor by the project owner.
create or replace function public.is_workshop_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

grant execute on function public.is_workshop_admin() to authenticated;

-- Verify the configured workshop owner for the owner-only admin menu.
create or replace function public.is_workshop_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.workshop_owner wo on wo.owner_user_id = p.id
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

grant execute on function public.is_workshop_owner() to authenticated;

drop policy if exists "owner reads owner registry" on public.workshop_owner;
create policy "owner reads owner registry" on public.workshop_owner
for select to authenticated using (public.is_workshop_owner());
grant select on public.workshop_owner to authenticated;
drop policy if exists "profile select own or admin" on public.profiles;
create policy "profile select own or admin" on public.profiles
for select to authenticated using (auth.uid() = id or public.is_workshop_admin());
drop policy if exists "profile update own" on public.profiles;
create policy "profile update own" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id and role = 'user');

-- Let every signed-in user (including admins) change only their own language.
create or replace function public.set_my_preferred_language(language text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if language is null or language not in ('fa','ps','en') then
    raise exception 'Unsupported language';
  end if;
  update public.profiles
    set preferred_language = language, updated_at = now()
    where id = auth.uid();
end;
$$;

grant execute on function public.set_my_preferred_language(text) to authenticated;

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

-- After registering the intended manager account, copy that account's UUID
-- from Authentication > Users and run:
-- update public.profiles set role = 'admin' where id = 'MANAGER-USER-UUID';
