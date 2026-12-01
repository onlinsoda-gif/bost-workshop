-- BOST WORKSHOP: fixes "permission denied for table profiles" on admin.html.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run more than once.
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.is_workshop_admin() to authenticated;
grant execute on function public.is_workshop_owner() to authenticated;
grant select on public.workshop_owner to authenticated;
grant select, insert, update, delete on public.workshop_roles to authenticated;
grant select, insert, update, delete on public.workshop_permissions to authenticated;
grant select, insert, update, delete on public.workshop_user_roles to authenticated;
grant select, insert, update, delete on public.workshop_role_permissions to authenticated;
grant select on public.workshop_audit_logs to authenticated;
