BOST WORKSHOP — ADMIN PANEL UPDATE

WHAT WAS CHANGED
- Added a separate, standalone admin.html page.
- Added an owner-only "مدیریت ورکشاپ" item to the main menu. It is revealed only
  after Supabase confirms the signed-in account is the configured workshop owner.
- Updated the menu action to open admin.html.
- Updated admin-panel.js so the standalone page checks the active Supabase
  session, profiles.role='admin', and public.is_workshop_owner() before showing
  any admin data.
- Added supabase/admin-rbac-setup.sql to create the RBAC tables, owner-only
  Row Level Security policies, starter permissions, and audit triggers.
- Corrected the Supabase Edge Functions shared-folder path and restricted the
  password-reset Edge Function to the configured workshop owner.
- Preserved the existing home page, vehicle features, wheel page, images, and
  authentication files.

DEPLOY
1. Upload the CONTENTS of bost-workshop-main to the website publish root.
   index.html and admin.html must be side by side at the root.
2. In Supabase SQL Editor, run supabase/schema.sql (if it has not already been
   installed successfully).
3. Run supabase/admin-rbac-setup.sql.
4. Register the intended owner account through the website, then find that
   account's UUID in Supabase > Authentication > Users.
5. In Supabase SQL Editor, replace OWNER-UUID below with that exact UUID and run:

   update public.profiles set role = 'admin' where id = 'OWNER-UUID';
   insert into public.workshop_owner(owner_user_id)
   values ('OWNER-UUID')
   on conflict (owner_user_id) do nothing;

6. Sign out and sign back in on the main website. The owner should now see
   "مدیریت ورکشاپ" in the menu. Open it to go to admin.html.

IMPORTANT
- Never put a Supabase service_role key in browser files. supabase-config.js
  must contain only the public publishable/anon key.
- Do not give the owner UUID, password, or admin access to untrusted people.
- Staff accounts must first register through the website. The panel assigns
  workshop roles to existing accounts; it does not create Auth accounts.
- This panel currently manages users, workshop roles, role permissions, and
  administrative activity logs. It does not yet provide CRUD screens for
  vehicles, repair orders, inventory, or finance.
- If the panel reports a missing table or permission error, run the SQL files
  in the order above and check Supabase Logs. Do not disable Row Level Security.

NOTIFICATIONS UPDATE
- The header bell no longer shows workshop news (posts). It shows admin announcements
  (in the user's current language, with Solar Hijri publish date) and the user's own reminders.
- New page admin-notifications.html (button "🔔 مدیریت اعلان‌ها" in the admin panel) to
  create, edit and delete announcements in Persian / Pashto / English.
- Run supabase/announcements.sql once in the Supabase SQL Editor.

مدیریت پویا «خدمات ما»
----------------------
برای فعال‌کردن مدیریت خدمات، فایل supabase/services-catalog.sql را در SQL Editor پروژه Supabase اجرا کنید.
پس از آن در پنل مدیر اصلی، زبانه «خدمات ما» ظاهر می‌شود. مدیر اصلی می‌تواند خدمت را با عنوان و توضیحات فارسی، پشتو و انگلیسی، عکس، ترتیب نمایش و وضعیت انتشار ایجاد، ویرایش و حذف کند.
کاربران فقط خدمات منتشرشده را می‌بینند و محتوای آن با زبان انتخاب‌شده برنامه نمایش داده می‌شود.
عکس‌ها در Storage bucket با نام service-images ذخیره می‌شوند؛ محدودیت حجم هر عکس ۵ مگابایت و فرمت‌های مجاز JPG، PNG و WebP است.
