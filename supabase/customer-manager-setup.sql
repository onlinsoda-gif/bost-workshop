-- BOST WORKSHOP: owner customer manager (all registered users + dynamic categories)
-- Run this file once in Supabase SQL Editor. Safe to re-run.

alter table public.profiles
  add column if not exists is_customer boolean not null default false,
  add column if not exists customer_segments text[] not null default '{}';

create table if not exists public.customer_categories (
  code text primary key,
  title text not null,
  created_at timestamptz not null default now()
);
alter table public.customer_categories enable row level security;
revoke all on public.customer_categories from anon, authenticated;

insert into public.customer_categories(code,title) values
 ('new','جدید'),('regular','دائمی'),('vip','ویژه (VIP)'),
 ('company','شرکتی'),('inactive','غیرفعال'),('referred','معرفی‌شده')
on conflict(code) do nothing;

drop function if exists public.owner_list_registered_users();
create function public.owner_list_registered_users()
returns table (
 id uuid, phone text, full_name text, email text, role text,
 is_customer boolean, created_at timestamptz, customer_segments text[],
 last_visit_at timestamptz
)
language sql stable security definer set search_path=''
as $$
 select au.id,
  coalesce(p.phone,au.raw_user_meta_data->>'phone',au.phone),
  coalesce(nullif(p.full_name,''),au.raw_user_meta_data->>'full_name',au.raw_user_meta_data->>'name',''),
  coalesce(p.email,au.email),coalesce(p.role,'user'),coalesce(p.is_customer,false),
  au.created_at,coalesce(p.customer_segments,'{}'::text[]),p.last_visit_at
 from auth.users au left join public.profiles p on p.id=au.id
 where public.is_workshop_owner()
 order by au.created_at desc;
$$;
revoke all on function public.owner_list_registered_users() from public,anon;
grant execute on function public.owner_list_registered_users() to authenticated;

create or replace function public.owner_set_customer_status(target_user_id uuid, customer_status boolean)
returns void language plpgsql security definer set search_path=''
as $$
declare auth_row auth.users%rowtype;
begin
 if not public.is_workshop_owner() then raise exception 'Only the workshop owner can change customer classification'; end if;
 select * into auth_row from auth.users where id=target_user_id;
 if not found then raise exception 'Registered account was not found'; end if;
 update public.profiles set is_customer=customer_status,updated_at=now() where id=target_user_id;
 if not found then
  insert into public.profiles(id,phone,full_name,email,is_customer)
  values(auth_row.id,coalesce(auth_row.raw_user_meta_data->>'phone',auth_row.phone),
   coalesce(auth_row.raw_user_meta_data->>'full_name',auth_row.raw_user_meta_data->>'name',''),
   auth_row.email,customer_status)
  on conflict(id) do update set is_customer=excluded.is_customer,updated_at=now();
 end if;
end;
$$;
revoke all on function public.owner_set_customer_status(uuid,boolean) from public,anon;
grant execute on function public.owner_set_customer_status(uuid,boolean) to authenticated;

create or replace function public.owner_list_customer_categories()
returns table(code text,title text)
language sql stable security definer set search_path=''
as $$
 select c.code,c.title from public.customer_categories c
 where public.is_workshop_owner() order by c.created_at,c.title;
$$;
revoke all on function public.owner_list_customer_categories() from public,anon;
grant execute on function public.owner_list_customer_categories() to authenticated;

create or replace function public.owner_create_customer_category(category_code text,category_title text)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if not public.is_workshop_owner() then raise exception 'Only the workshop owner can create categories'; end if;
 if category_code !~ '^category_[a-z0-9]{1,30}$' then raise exception 'Invalid category code'; end if;
 if length(trim(category_title)) not between 1 and 60 then raise exception 'Category name must be 1 to 60 characters'; end if;
 insert into public.customer_categories(code,title) values(category_code,trim(category_title));
end;
$$;
revoke all on function public.owner_create_customer_category(text,text) from public,anon;
grant execute on function public.owner_create_customer_category(text,text) to authenticated;

create or replace function public.owner_set_customer_segments(target_user_id uuid,segment_codes text[])
returns void language plpgsql security definer set search_path=''
as $$
begin
 if not public.is_workshop_owner() then raise exception 'Only the workshop owner can change customer categories'; end if;
 if exists(select 1 from unnest(coalesce(segment_codes,'{}'::text[])) as x(code)
           where not exists(select 1 from public.customer_categories c where c.code=x.code)) then
  raise exception 'Unknown customer category';
 end if;
 update public.profiles set customer_segments=coalesce(segment_codes,'{}'::text[]),updated_at=now()
 where id=target_user_id and is_customer=true;
 if not found then raise exception 'Customer profile was not found'; end if;
end;
$$;
revoke all on function public.owner_set_customer_segments(uuid,text[]) from public,anon;
grant execute on function public.owner_set_customer_segments(uuid,text[]) to authenticated;


-- مدیریت ویرایش و حذف دسته‌بندی‌های مشتریان (مدیر کارگاه)
create or replace function public.owner_update_customer_category(category_code text, category_title text)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if not public.is_workshop_owner() then raise exception 'Only the workshop owner can update categories'; end if;
 if length(trim(category_title)) not between 1 and 60 then raise exception 'Category name must be 1 to 60 characters'; end if;
 update public.customer_categories set title=trim(category_title) where code=category_code;
 if not found then raise exception 'Customer category was not found'; end if;
end;
$$;
revoke all on function public.owner_update_customer_category(text,text) from public,anon;
grant execute on function public.owner_update_customer_category(text,text) to authenticated;

create or replace function public.owner_delete_customer_category(category_code text)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if not public.is_workshop_owner() then raise exception 'Only the workshop owner can delete categories'; end if;
 update public.profiles
 set customer_segments=array_remove(coalesce(customer_segments,'{}'::text[]),category_code),updated_at=now()
 where category_code=any(coalesce(customer_segments,'{}'::text[]));
 delete from public.customer_categories where code=category_code;
 if not found then raise exception 'Customer category was not found'; end if;
end;
$$;
revoke all on function public.owner_delete_customer_category(text) from public,anon;
grant execute on function public.owner_delete_customer_category(text) to authenticated;
