-- BOST WORKSHOP: database foundation for the owner-only admin panel.
-- Run this file in Supabase SQL Editor BEFORE using admin.html.
-- Then set the intended account's profile role to admin and add its UUID
-- to public.workshop_owner (instructions are in README.txt).

create table if not exists public.workshop_owner (
  owner_user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workshop_roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null default '',
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.workshop_permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module text not null,
  action text not null,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.workshop_user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id uuid not null references public.workshop_roles(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key(user_id, role_id)
);

create table if not exists public.workshop_role_permissions (
  role_id uuid not null references public.workshop_roles(id) on delete cascade,
  permission_id uuid not null references public.workshop_permissions(id) on delete cascade,
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key(role_id, permission_id)
);

create or replace function public.is_workshop_owner()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.workshop_owner wo on wo.owner_user_id = p.id
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.is_workshop_owner() to authenticated;

alter table public.workshop_owner enable row level security;
alter table public.workshop_roles enable row level security;
alter table public.workshop_permissions enable row level security;
alter table public.workshop_user_roles enable row level security;
alter table public.workshop_role_permissions enable row level security;

drop policy if exists "owner reads owner registry" on public.workshop_owner;
create policy "owner reads owner registry" on public.workshop_owner
for select to authenticated using (public.is_workshop_owner());

drop policy if exists "owner manages roles" on public.workshop_roles;
create policy "owner manages roles" on public.workshop_roles
for all to authenticated using (public.is_workshop_owner())
with check (public.is_workshop_owner());

drop policy if exists "owner manages permissions" on public.workshop_permissions;
create policy "owner manages permissions" on public.workshop_permissions
for all to authenticated using (public.is_workshop_owner())
with check (public.is_workshop_owner());

drop policy if exists "owner manages user roles" on public.workshop_user_roles;
create policy "owner manages user roles" on public.workshop_user_roles
for all to authenticated using (public.is_workshop_owner())
with check (public.is_workshop_owner());

drop policy if exists "owner manages role permissions" on public.workshop_role_permissions;
create policy "owner manages role permissions" on public.workshop_role_permissions
for all to authenticated using (public.is_workshop_owner())
with check (public.is_workshop_owner());


grant select on public.workshop_owner to authenticated;
grant select, insert, update, delete on public.workshop_roles to authenticated;
grant select, insert, update, delete on public.workshop_permissions to authenticated;
grant select, insert, update, delete on public.workshop_user_roles to authenticated;
grant select, insert, update, delete on public.workshop_role_permissions to authenticated;

-- Initial role and permission catalog. Safe to run more than once.
insert into public.workshop_roles(code,title,description,is_system)
values ('owner','مدیر اصلی','دسترسی کامل به پنل مدیریت',true)
on conflict (code) do nothing;

insert into public.workshop_permissions(code,module,action,title) values
 ('users.read','users','read','مشاهده کاربران'),
 ('users.assign_role','users','assign_role','تعیین نقش کاربران'),
 ('roles.create','roles','create','ساخت نقش'),
 ('roles.read','roles','read','مشاهده نقش‌ها'),
 ('roles.update','roles','update','ویرایش نقش‌ها'),
 ('permissions.read','permissions','read','مشاهده مجوزها'),
 ('permissions.update','permissions','update','تنظیم مجوزهای نقش')
on conflict (code) do nothing;

