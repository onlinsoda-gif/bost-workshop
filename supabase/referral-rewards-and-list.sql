-- BOST WORKSHOP referral rewards and private invitee list.
-- Run after supabase/referral-setup.sql in Supabase SQL Editor.

create table if not exists public.referral_reward_ledger (
  id bigint generated always as identity primary key,
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_user_id uuid not null references public.profiles(id) on delete cascade,
  reward_type text not null check (reward_type in ('signup','first_service')),
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  unique (referred_user_id, reward_type)
);
create index if not exists referral_reward_ledger_referrer_idx on public.referral_reward_ledger(referrer_id);
alter table public.referral_reward_ledger enable row level security;
drop policy if exists "customer reads own referral rewards" on public.referral_reward_ledger;
create policy "customer reads own referral rewards" on public.referral_reward_ledger
for select to authenticated using (referrer_id = auth.uid());
grant select on public.referral_reward_ledger to authenticated;

-- Award one point to the inviter when a referred account is first created.
create or replace function public.award_referral_signup_point()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.referred_by is not null then
    insert into public.referral_reward_ledger(referrer_id,referred_user_id,reward_type,points)
    values(new.referred_by,new.id,'signup',1)
    on conflict (referred_user_id,reward_type) do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists award_referral_signup_point_bost on public.profiles;
create trigger award_referral_signup_point_bost after insert on public.profiles
for each row execute function public.award_referral_signup_point();

-- Customer can see the names/phone numbers of people they personally referred.
create or replace function public.get_my_referrals()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select jsonb_build_object(
    'referral_code', me.referral_code,
    'points_total', (select coalesce(sum(points),0) from public.referral_reward_ledger where referrer_id=me.id),
    'signup_points', (select coalesce(sum(points),0) from public.referral_reward_ledger where referrer_id=me.id and reward_type='signup'),
    'customers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', child.id,
        'full_name', child.full_name,
        'phone', child.phone,
        'service_used', exists(select 1 from public.referral_reward_ledger l where l.referred_user_id=child.id and l.reward_type='first_service')
      ) order by child.created_at desc)
      from public.profiles child where child.referred_by=me.id
    ),'[]'::jsonb)
  ) into result from public.profiles me where me.id=auth.uid();
  return coalesce(result,'{}'::jsonb);
end;
$$;
revoke all on function public.get_my_referrals() from public, anon;
grant execute on function public.get_my_referrals() to authenticated;

-- Call this once an administrator confirms a referred customer has actually received a service.
-- It awards 10 points to the original inviter; repeated calls cannot award twice.
create or replace function public.award_referral_first_service(p_referred_user_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare inviter uuid; inserted_count integer;
begin
  if auth.uid() is null or not public.is_workshop_admin() then raise exception 'Administrator access required'; end if;
  select referred_by into inviter from public.profiles where id=p_referred_user_id;
  if inviter is null then return false; end if;
  insert into public.referral_reward_ledger(referrer_id,referred_user_id,reward_type,points)
  values(inviter,p_referred_user_id,'first_service',10)
  on conflict (referred_user_id,reward_type) do nothing;
  get diagnostics inserted_count = row_count;
  return inserted_count=1;
end;
$$;
revoke all on function public.award_referral_first_service(uuid) from public, anon;
grant execute on function public.award_referral_first_service(uuid) to authenticated;

-- Current referral points total for a customer.
create or replace function public.get_my_referral_points()
returns integer language sql stable security definer set search_path = '' as $$
  select coalesce(sum(points),0)::integer from public.referral_reward_ledger where referrer_id=auth.uid();
$$;
revoke all on function public.get_my_referral_points() from public, anon;
grant execute on function public.get_my_referral_points() to authenticated;
