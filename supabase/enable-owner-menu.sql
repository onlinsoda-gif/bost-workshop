-- BOST WORKSHOP: enable owner verification used by the admin menu.
-- Run this once in Supabase SQL Editor. The public.workshop_owner table
-- must already exist and contain the configured owner_user_id UUID.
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
