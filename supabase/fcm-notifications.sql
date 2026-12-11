-- BOST WORKSHOP Android Firebase Cloud Messaging device tokens.
-- Run this file in the same Supabase project used by supabase-config.js.

create table if not exists public.fcm_tokens (
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null,
  platform text not null default 'android' check (platform in ('android')),
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, token)
);

create index if not exists fcm_tokens_user_id_idx on public.fcm_tokens(user_id);

alter table public.fcm_tokens enable row level security;

drop policy if exists "Users manage their own FCM tokens" on public.fcm_tokens;
create policy "Users manage their own FCM tokens"
  on public.fcm_tokens
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.fcm_tokens from anon;
grant select, insert, update, delete on public.fcm_tokens to authenticated;

-- Admin-only RPC: Worker calls this with the logged-in administrator JWT.
create or replace function public.get_fcm_tokens_for_admin(target_user_id uuid default null)
returns table(user_id uuid, token text, preferred_language text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_workshop_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  return query
    select ft.user_id, ft.token,
      coalesce(nullif(p.preferred_language, ''), 'fa')::text
    from public.fcm_tokens ft
    left join public.profiles p on p.id = ft.user_id
    where target_user_id is null or ft.user_id = target_user_id;
end;
$$;

revoke all on function public.get_fcm_tokens_for_admin(uuid) from public, anon;
grant execute on function public.get_fcm_tokens_for_admin(uuid) to authenticated;

create or replace function public.delete_fcm_token_for_admin(target_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_workshop_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  delete from public.fcm_tokens where token = target_token;
  return found;
end;
$$;

revoke all on function public.delete_fcm_token_for_admin(text) from public, anon;
grant execute on function public.delete_fcm_token_for_admin(text) to authenticated;
