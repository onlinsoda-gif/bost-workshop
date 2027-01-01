-- BOST WORKSHOP: visit-based, manager-approved lucky wheel.
-- Run AFTER schema.sql, admin-rbac-setup.sql and wheel-management.sql.
-- Existing customer_service_records are left untouched. Only future INSERTs create pending approvals.

create extension if not exists pgcrypto;

-- Permission that the main owner may assign to a sub-admin role.
insert into public.workshop_permissions(code,module,action,title)
values ('wheel.approve_services','wheel','approve_services','تأیید یا رد ثبت خدمات برای گردونه شانس')
on conflict (code) do nothing;

create or replace function public.has_workshop_permission(p_code text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.is_workshop_owner(),false)
    or exists (
      select 1
      from public.workshop_user_roles ur
      join public.workshop_roles r on r.id=ur.role_id and r.is_active
      join public.workshop_role_permissions rp on rp.role_id=r.id
      join public.workshop_permissions p on p.id=rp.permission_id and p.code=p_code
      where ur.user_id=auth.uid()
    );
$$;
revoke all on function public.has_workshop_permission(text) from public, anon;
grant execute on function public.has_workshop_permission(text) to authenticated;

create table if not exists public.wheel_service_approvals (
  id uuid primary key default gen_random_uuid(),
  service_record_id text not null unique,
  customer_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  review_reason text
);

create table if not exists public.wheel_chances (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  service_record_id text not null unique,
  status text not null default 'active' check(status in ('active','used','replaced','revoked')),
  prize jsonb,
  prize_index integer,
  prize_assigned_at timestamptz,
  prize_assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  replaced_at timestamptz,
  revoked_at timestamptz,
  revoke_reason text
);
create unique index if not exists wheel_one_active_chance_per_customer
  on public.wheel_chances(customer_id) where status='active';
create index if not exists wheel_chances_customer_created_idx
  on public.wheel_chances(customer_id,created_at desc);

create table if not exists public.wheel_spin_history (
  id uuid primary key default gen_random_uuid(),
  chance_id uuid not null unique references public.wheel_chances(id),
  customer_id uuid not null references auth.users(id) on delete cascade,
  prize jsonb not null,
  prize_index integer not null,
  spun_at timestamptz not null default now()
);

create table if not exists public.wheel_admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  customer_id uuid references auth.users(id) on delete set null,
  service_record_id text,
  chance_id uuid,
  action text not null,
  reason text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.wheel_service_approvals enable row level security;
alter table public.wheel_chances enable row level security;
alter table public.wheel_spin_history enable row level security;
alter table public.wheel_admin_audit enable row level security;
revoke all on public.wheel_service_approvals,public.wheel_chances,public.wheel_spin_history,public.wheel_admin_audit from anon,authenticated;

-- One pending approval is created for each newly inserted service record.
create or replace function public.wheel_queue_new_service_record()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.wheel_service_approvals(service_record_id,customer_id)
  values (new.id::text,new.customer_id)
  on conflict(service_record_id) do nothing;
  return new;
end;
$$;
drop trigger if exists wheel_queue_service_record_after_insert on public.customer_service_records;
create trigger wheel_queue_service_record_after_insert
after insert on public.customer_service_records
for each row execute function public.wheel_queue_new_service_record();

create or replace function public.wheel_admin_list_pending_services()
returns table(
  approval_id uuid, service_record_id text, customer_id uuid, customer_name text,
  phone text, service_title text, amount numeric, service_created_at timestamptz,
  approval_status text, review_reason text
) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.has_workshop_permission('wheel.approve_services') then
    raise exception using errcode='42501',message='اجازه تأیید خدمات گردونه را ندارید.';
  end if;
  return query
  select a.id,a.service_record_id,a.customer_id,coalesce(p.full_name,''),coalesce(p.phone,''),
         coalesce(s.service_title_snapshot,'خدمت'),s.amount,s.created_at,a.status,a.review_reason
  from public.wheel_service_approvals a
  join public.customer_service_records s on s.id::text=a.service_record_id
  left join public.profiles p on p.id=a.customer_id
  where a.status='pending'
  order by a.created_at asc;
end;
$$;

create or replace function public.wheel_admin_review_service(p_approval_id uuid,p_approve boolean,p_reason text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.wheel_service_approvals%rowtype; new_chance uuid;
begin
  if not public.has_workshop_permission('wheel.approve_services') then
    raise exception using errcode='42501',message='اجازه تأیید خدمات گردونه را ندارید.';
  end if;
  select * into a from public.wheel_service_approvals where id=p_approval_id for update;
  if not found then raise exception 'ثبت خدمات پیدا نشد.'; end if;
  if a.status<>'pending' then raise exception 'این ثبت خدمات قبلاً بررسی شده است.'; end if;
  if not p_approve and nullif(trim(coalesce(p_reason,'')),'') is null then
    raise exception 'برای رد ثبت خدمات، دلیل را وارد کنید.';
  end if;
  update public.wheel_service_approvals
  set status=case when p_approve then 'approved' else 'rejected' end,
      reviewed_at=now(),reviewed_by=auth.uid(),review_reason=nullif(trim(coalesce(p_reason,'')),'')
  where id=a.id;
  if p_approve then
    update public.wheel_chances set status='replaced',replaced_at=now()
    where customer_id=a.customer_id and status='active';
    insert into public.wheel_chances(customer_id,service_record_id)
    values(a.customer_id,a.service_record_id) returning id into new_chance;
  end if;
  insert into public.wheel_admin_audit(actor_id,customer_id,service_record_id,chance_id,action,reason)
  values(auth.uid(),a.customer_id,a.service_record_id,new_chance,
    case when p_approve then 'service_approved_chance_created' else 'service_rejected' end,
    nullif(trim(coalesce(p_reason,'')),''));
  return jsonb_build_object('status',case when p_approve then 'approved' else 'rejected' end,'chance_id',new_chance);
end;
$$;

create or replace function public.wheel_admin_customer_report()
returns table(customer_id uuid,customer_name text,phone text,total_chances bigint,total_prizes bigint,active_chance_id uuid,active_prize jsonb,active_prize_assigned boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی به گزارش مشتریان دسترسی دارد.'; end if;
  return query
  select p.id,coalesce(p.full_name,''),coalesce(p.phone,''),
    count(distinct c.id),count(distinct h.id),
    (array_agg(c.id) filter(where c.status='active'))[1],
    (array_agg(c.prize) filter(where c.status='active'))[1],
    coalesce(bool_or(c.prize is not null and c.status='active'),false)
  from public.profiles p
  left join public.wheel_chances c on c.customer_id=p.id
  left join public.wheel_spin_history h on h.customer_id=p.id
  where p.role='user' and not exists(select 1 from public.workshop_user_roles ur where ur.user_id=p.id)
  group by p.id,p.full_name,p.phone
  order by p.full_name;
end;
$$;

create or replace function public.wheel_admin_assign_prize(p_chance_id uuid,p_prize_index integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cfg public.wheel_config%rowtype; chosen jsonb; c public.wheel_chances%rowtype;
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی می‌تواند جایزه تعیین کند.'; end if;
  select * into cfg from public.wheel_config where id=true;
  if not found or not cfg.enabled then raise exception 'گردونه غیرفعال است.'; end if;
  if p_prize_index is null or p_prize_index<0 or p_prize_index>=jsonb_array_length(cfg.prizes) then raise exception 'جایزه انتخاب‌شده معتبر نیست.'; end if;
  select * into c from public.wheel_chances where id=p_chance_id for update;
  if not found or c.status<>'active' then raise exception 'این شانس فعال نیست.'; end if;
  if exists(select 1 from public.wheel_spin_history where chance_id=c.id) then raise exception 'این شانس قبلاً استفاده شده است.'; end if;
  chosen:=cfg.prizes->p_prize_index;
  update public.wheel_chances set prize=chosen,prize_index=p_prize_index,prize_assigned_at=now(),prize_assigned_by=auth.uid() where id=c.id;
  insert into public.wheel_admin_audit(actor_id,customer_id,service_record_id,chance_id,action,details)
  values(auth.uid(),c.customer_id,c.service_record_id,c.id,'prize_assigned',jsonb_build_object('prize',chosen,'index',p_prize_index));
  return jsonb_build_object('chance_id',c.id,'prize',chosen,'index',p_prize_index);
end;
$$;

create or replace function public.wheel_admin_cancel_prize(p_chance_id uuid,p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare c public.wheel_chances%rowtype;
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی می‌تواند جایزه را لغو کند.'; end if;
  if nullif(trim(coalesce(p_reason,'')),'') is null then raise exception 'دلیل لغو جایزه الزامی است.'; end if;
  select * into c from public.wheel_chances where id=p_chance_id for update;
  if not found or c.status<>'active' then raise exception 'شانس فعال پیدا نشد.'; end if;
  if exists(select 1 from public.wheel_spin_history where chance_id=c.id) then raise exception 'نتیجه چرخش قابل لغو نیست.'; end if;
  update public.wheel_chances set prize=null,prize_index=null,prize_assigned_at=null,prize_assigned_by=null where id=c.id;
  insert into public.wheel_admin_audit(actor_id,customer_id,service_record_id,chance_id,action,reason,details)
  values(auth.uid(),c.customer_id,c.service_record_id,c.id,'prize_assignment_cancelled',trim(p_reason),jsonb_build_object('previous_prize',c.prize));
end;
$$;

create or replace function public.wheel_admin_revoke_chance(p_chance_id uuid,p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare c public.wheel_chances%rowtype;
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی می‌تواند شانس را باطل کند.'; end if;
  if nullif(trim(coalesce(p_reason,'')),'') is null then raise exception 'دلیل ابطال شانس الزامی است.'; end if;
  select * into c from public.wheel_chances where id=p_chance_id for update;
  if not found or c.status<>'active' then raise exception 'شانس فعال پیدا نشد.'; end if;
  if exists(select 1 from public.wheel_spin_history where chance_id=c.id) then raise exception 'شانس استفاده‌شده قابل ابطال نیست.'; end if;
  update public.wheel_chances set status='revoked',revoked_at=now(),revoke_reason=trim(p_reason) where id=c.id;
  insert into public.wheel_admin_audit(actor_id,customer_id,service_record_id,chance_id,action,reason)
  values(auth.uid(),c.customer_id,c.service_record_id,c.id,'chance_revoked',trim(p_reason));
end;
$$;

-- Atomic single-use spin: lock the customer's active chance, then consume it once.
create or replace function public.wheel_spin()
returns jsonb language plpgsql security definer set search_path = public,pg_temp as $$
declare c public.wheel_chances%rowtype; cfg public.wheel_config%rowtype;
begin
  if auth.uid() is null then raise exception using errcode='42501',message='برای چرخاندن گردونه وارد حساب خود شوید.'; end if;
  select * into cfg from public.wheel_config where id=true;
  if not found or not cfg.enabled then raise exception 'گردونه فعلاً فعال نیست.'; end if;
  select * into c from public.wheel_chances where customer_id=auth.uid() and status='active' for update;
  if not found then raise exception using errcode='P0001',message='شانس فعال ندارید. پس از مراجعه و تأیید مدیر، شانس ایجاد می‌شود.'; end if;
  if c.prize is null or c.prize_index is null then raise exception using errcode='P0001',message='مدیر هنوز جایزه این شانس را تعیین نکرده است.'; end if;
  if exists(select 1 from public.wheel_spin_history where chance_id=c.id) then raise exception using errcode='P0001',message='این شانس قبلاً استفاده شده است.'; end if;
  update public.wheel_chances set status='used',used_at=now() where id=c.id;
  insert into public.wheel_spin_history(chance_id,customer_id,prize,prize_index)
  values(c.id,c.customer_id,c.prize,c.prize_index);
  insert into public.wheel_admin_audit(actor_id,customer_id,service_record_id,chance_id,action,details)
  values(auth.uid(),auth.uid(),c.service_record_id,c.id,'chance_used',jsonb_build_object('prize',c.prize,'index',c.prize_index));
  return jsonb_build_object('prize',c.prize,'index',c.prize_index,'used',1,'limit',1,'chance_id',c.id,'wheel_prizes',cfg.prizes);
end;
$$;



-- Prevent prize catalogue edits from silently changing an already assigned wheel segment.
create or replace function public.wheel_protect_assigned_prize_catalog()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_typeof(new.prizes)<>'array' then raise exception 'فهرست جوایز باید آرایه معتبر باشد.'; end if;
  if new.prizes is distinct from old.prizes and exists(
    select 1 from public.wheel_chances c
    where c.status='active' and c.prize is not null
      and (c.prize_index is null or c.prize_index<0
        or c.prize_index>=jsonb_array_length(new.prizes)
        or new.prizes->c.prize_index is distinct from c.prize)
  ) then
    raise exception 'فهرست جوایز را نمی‌توان تغییر داد؛ ابتدا جایزه شانس‌های فعال را لغو یا همان جایزه‌ها را حفظ کنید.';
  end if;
  return new;
end;
$$;
drop trigger if exists wheel_protect_assigned_prizes on public.wheel_config;
create trigger wheel_protect_assigned_prizes before update of prizes on public.wheel_config
for each row execute function public.wheel_protect_assigned_prize_catalog();

create or replace function public.wheel_admin_recent_spins()
returns table(spin_id uuid,customer_id uuid,customer_name text,phone text,prize jsonb,prize_index integer,spun_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی به تاریخچه چرخش‌ها دسترسی دارد.'; end if;
  return query select h.id,h.customer_id,coalesce(p.full_name,''),coalesce(p.phone,''),h.prize,h.prize_index,h.spun_at
  from public.wheel_spin_history h left join public.profiles p on p.id=h.customer_id
  order by h.spun_at desc limit 300;
end;
$$;

-- A post-spin correction is possible only as an explicit, reasoned amendment.
create or replace function public.wheel_admin_amend_result(p_spin_id uuid,p_prize_index integer,p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare h public.wheel_spin_history%rowtype; cfg public.wheel_config%rowtype; chosen jsonb;
begin
  if not public.is_workshop_owner() then raise exception using errcode='42501',message='فقط مدیر اصلی می‌تواند نتیجه را اصلاح کند.'; end if;
  if nullif(trim(coalesce(p_reason,'')),'') is null then raise exception 'دلیل اصلاح نتیجه الزامی است.'; end if;
  select * into cfg from public.wheel_config where id=true;
  if not found or jsonb_typeof(cfg.prizes)<>'array' or p_prize_index is null or p_prize_index<0 or p_prize_index>=jsonb_array_length(cfg.prizes) then raise exception 'جایزه انتخاب‌شده معتبر نیست.'; end if;
  select * into h from public.wheel_spin_history where id=p_spin_id for update;
  if not found then raise exception 'سابقه چرخش پیدا نشد.'; end if;
  chosen:=cfg.prizes->p_prize_index;
  update public.wheel_spin_history set prize=chosen,prize_index=p_prize_index where id=h.id;
  update public.wheel_chances set prize=chosen,prize_index=p_prize_index where id=h.chance_id;
  insert into public.wheel_admin_audit(actor_id,customer_id,chance_id,action,reason,details)
  values(auth.uid(),h.customer_id,h.chance_id,'spin_result_amended',trim(p_reason),jsonb_build_object('old_prize',h.prize,'new_prize',chosen,'old_index',h.prize_index,'new_index',p_prize_index));
end;
$$;

create or replace function public.wheel_my_chance_status()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.wheel_chances%rowtype;
begin
  if auth.uid() is null then raise exception using errcode='42501',message='ابتدا وارد حساب کاربری شوید.'; end if;
  select * into c from public.wheel_chances where customer_id=auth.uid() and status='active' limit 1;
  if not found then return jsonb_build_object('has_chance',false,'assigned',false); end if;
  return jsonb_build_object('has_chance',true,'assigned',c.prize is not null,'prize',c.prize);
end;
$$;

create or replace function public.wheel_my_history()
returns table(prize jsonb,spun_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select h.prize,h.spun_at from public.wheel_spin_history h
  where h.customer_id=auth.uid() order by h.spun_at desc limit 100;
$$;

revoke all on function public.wheel_admin_list_pending_services() from public,anon;
revoke all on function public.wheel_admin_review_service(uuid,boolean,text) from public,anon;
revoke all on function public.wheel_admin_customer_report() from public,anon;
revoke all on function public.wheel_admin_assign_prize(uuid,integer) from public,anon;
revoke all on function public.wheel_admin_cancel_prize(uuid,text) from public,anon;
revoke all on function public.wheel_admin_revoke_chance(uuid,text) from public,anon;
revoke all on function public.wheel_admin_recent_spins() from public,anon;
revoke all on function public.wheel_admin_amend_result(uuid,integer,text) from public,anon;
revoke all on function public.wheel_spin() from public,anon;
revoke all on function public.wheel_my_history() from public,anon;
revoke all on function public.wheel_my_chance_status() from public,anon;
grant execute on function public.wheel_admin_list_pending_services() to authenticated;
grant execute on function public.wheel_admin_review_service(uuid,boolean,text) to authenticated;
grant execute on function public.wheel_admin_customer_report() to authenticated;
grant execute on function public.wheel_admin_assign_prize(uuid,integer) to authenticated;
grant execute on function public.wheel_admin_cancel_prize(uuid,text) to authenticated;
grant execute on function public.wheel_admin_revoke_chance(uuid,text) to authenticated;
grant execute on function public.wheel_admin_recent_spins() to authenticated;
grant execute on function public.wheel_admin_amend_result(uuid,integer,text) to authenticated;
grant execute on function public.wheel_spin() to authenticated;
grant execute on function public.wheel_my_history() to authenticated;
grant execute on function public.wheel_my_chance_status() to authenticated;
