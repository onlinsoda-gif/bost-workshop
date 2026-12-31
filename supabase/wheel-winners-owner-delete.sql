-- Owner-only deletion of one wheel winner record.
-- Run once in the Supabase SQL Editor after deploying the updated admin panel.
create or replace function public.owner_delete_wheel_winner(p_winner_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_workshop_owner(), false) then
    raise exception using
      errcode = '42501',
      message = 'Only the workshop owner can delete wheel winners.';
  end if;

  delete from public.wheel_winners
  where id = p_winner_id;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'Wheel winner record was not found.';
  end if;
end;
$$;

revoke all on function public.owner_delete_wheel_winner(bigint) from public, anon;
grant execute on function public.owner_delete_wheel_winner(bigint) to authenticated;
