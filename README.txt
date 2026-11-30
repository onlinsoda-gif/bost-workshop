BOST WORKSHOP — ADMIN PANEL UPDATE

This build adds an owner-only administration interface connected to the existing
Supabase RBAC tables.

Included admin features:
- Owner verification through public.is_workshop_owner()
- Dashboard counts for profiles, roles and permissions
- Search registered accounts and assign/remove one workshop role per account
- Create custom roles
- Configure permissions for non-owner roles
- Read the workshop audit log

Important limitations:
- A staff account must first register through the website; this build does not
  create Supabase Auth accounts from the browser.
- This update does not yet implement CRUD screens for vehicles, repair orders,
  inventory or finance.
- The database SQL/RBAC foundation must already be installed.
- The intended owner must already be assigned in public.workshop_owner and
  have profiles.role = 'admin'.
- Do not add a Supabase service_role key to browser files. Only the public
  publishable/anon key belongs in supabase-config.js.

Deploy:
1. Extract this ZIP.
2. Upload the inner bost-workshop-main folder contents to Netlify (the
   index.html file must be at the publish root).
3. Open the site and sign in using the owner account.
4. The owner panel appears after successful owner verification.
