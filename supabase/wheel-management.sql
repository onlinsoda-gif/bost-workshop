-- Lucky wheel: owner-managed prizes and per-period spin allowance.
create table if not exists public.wheel_config (
  id boolean primary key default true check (id = true),
  prizes jsonb not null default '[{"fa":"جایزه اول","ps":"لومړۍ جایزه","en":"First prize"},{"fa":"جایزه دوم","ps":"دویمه جایزه","en":"Second prize"},{"fa":"جایزه سوم","ps":"درېیمه جایزه","en":"Third prize"},{"fa":"جایزه چهارم","ps":"څلورمه جایزه","en":"Fourth prize"},{"fa":"یک هدیه","ps":"یوه ډالۍ","en":"A gift"},{"fa":"شانس دوباره","ps":"بیا هڅه وکړئ","en":"Try again"},{"fa":"جایزه ویژه","ps":"ځانګړې جایزه","en":"Special prize"},{"fa":"متأسفانه هیچ","ps":"له بده مرغه هېڅ نه","en":"Sorry, no prize"}]'::jsonb,
  period text not null default 'daily' check (period in ('daily','weekly','monthly','yearly')),
  spins_per_period integer not null default 1 check (spins_per_period between 0 and 100),
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
insert into public.wheel_config(id) values(true) on conflict(id) do nothing;

create table if not exists public.wheel_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period_key text not null,
  spins_used integer not null default 0 check (spins_used >= 0),
  updated_at timestamptz not null default now(),
  primary key(user_id, period_key)
);

alter table public.wheel_config enable row level security;
alter table public.wheel_usage enable row level security;
drop policy if exists "wheel config readable" on public.wheel_config;
drop policy if exists "wheel config public read" on public.wheel_config;
drop policy if exists "wheel config owner read" on public.wheel_config;
create policy "wheel config public read" on public.wheel_config for select to anon using (enabled);
create policy "wheel config owner read" on public.wheel_config for select to authenticated using (enabled or public.is_workshop_owner());
drop policy if exists "wheel config owner manage" on public.wheel_config;
create policy "wheel config owner manage" on public.wheel_config for all to authenticated using (public.is_workshop_owner()) with check (public.is_workshop_owner());
drop policy if exists "wheel usage owner read" on public.wheel_usage;
create policy "wheel usage owner read" on public.wheel_usage for select to authenticated using (public.is_workshop_owner());
grant select on public.wheel_config to anon, authenticated;
grant insert, update, delete on public.wheel_config to authenticated;
grant select on public.wheel_usage to authenticated;

create or replace function public.wheel_spin()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  cfg public.wheel_config%rowtype;
  v_period_start date;
  v_period_key text;
  v_used integer;
  prize jsonb;
  total integer;
  prize_index integer;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'برای چرخاندن گردونه وارد حساب خود شوید.';
  end if;

  select * into cfg from public.wheel_config where id = true;
  if not found or not cfg.enabled then
    raise exception 'گردونه فعلاً فعال نیست.';
  end if;
  if cfg.prizes is null or jsonb_typeof(cfg.prizes) <> 'array' or jsonb_array_length(cfg.prizes) < 2 then
    raise exception 'حداقل دو جایزه باید تنظیم شود.';
  end if;

  v_period_start := case cfg.period
    when 'daily' then date_trunc('day', now())::date
    when 'weekly' then date_trunc('week', now())::date
    when 'monthly' then date_trunc('month', now())::date
    else date_trunc('year', now())::date
  end;
  v_period_key := cfg.period || ':' || v_period_start::text;

  insert into public.wheel_usage(user_id, period_key, spins_used)
  values (auth.uid(), v_period_key, 0)
  on conflict (user_id, period_key) do nothing;

  select wu.spins_used into v_used
  from public.wheel_usage as wu
  where wu.user_id = auth.uid() and wu.period_key = v_period_key
  for update;

  if v_used >= cfg.spins_per_period then
    raise exception using errcode = 'P0001', message = 'سهمیه چرخاندن گردونه در این دوره تمام شده است.';
  end if;

  total := jsonb_array_length(cfg.prizes);
  prize_index := floor(random() * total)::integer;
  prize := cfg.prizes -> prize_index;

  update public.wheel_usage
  set spins_used = spins_used + 1, updated_at = now()
  where user_id = auth.uid() and period_key = v_period_key
  returning spins_used into v_used;

  return jsonb_build_object(
    'prize', prize,
    'index', prize_index,
    'used', v_used,
    'limit', cfg.spins_per_period,
    'period', cfg.period,
    'period_start', v_period_start
  );
end;
$$;

revoke all on function public.wheel_spin() from public;
revoke all on function public.wheel_spin() from anon;
grant execute on function public.wheel_spin() to authenticated;
