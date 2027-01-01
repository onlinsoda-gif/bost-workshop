-- صفحه کاربر: یک بار در Supabase SQL Editor اجرا شود.
create table if not exists public.user_app_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_app_data enable row level security;
drop policy if exists "user manages own app data" on public.user_app_data;
create policy "user manages own app data" on public.user_app_data
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.user_app_data from anon;
grant select, insert, update on public.user_app_data to authenticated;

create or replace function public.owner_get_user_app(target uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.is_workshop_owner() is not true then raise exception 'Only the workshop owner can view users'; end if;
  return jsonb_build_object(
    'profile', (select to_jsonb(p) from public.profiles p where p.id = target),
    'app', (select to_jsonb(a) from public.user_app_data a where a.user_id = target),
    'services', coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at desc) from public.customer_service_records s where s.customer_id = target), '[]'::jsonb),
    'complaints', coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at desc) from public.workshop_complaints c where c.user_id = target and c.status <> 'draft'), '[]'::jsonb),
    'referrals', coalesce((select jsonb_agg(jsonb_build_object('full_name', r.full_name, 'phone', r.phone)) from public.profiles r where r.referred_by = target), '[]'::jsonb),
    'points', (select coalesce(sum(l.points),0) from public.referral_reward_ledger l where l.referrer_id = target),
    'wheel', coalesce((select jsonb_agg(to_jsonb(w) order by w.updated_at desc) from public.wheel_usage w where w.user_id = target), '[]'::jsonb)
  );
end $$;
revoke all on function public.owner_get_user_app(uuid) from public, anon;
grant execute on function public.owner_get_user_app(uuid) to authenticated;
