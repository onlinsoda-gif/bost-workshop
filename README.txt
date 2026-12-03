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
برای فعال‌کردن مدیریت خدمات، فایل supabase/services-catalog.sql را در SQL Editor همان پروژه Supabase اجرا کنید. اجرای این SQL الزامی است؛ بدون آن، فرم مدیریت و فهرست خدمات به پایگاه داده وصل نمی‌شوند.

انتشار صحیح روی Cloudflare Pages/Workers: محتوای داخل پوشه bost-workshop-main را در ریشه (Root) خروجی سایت قرار دهید؛ فایل index.html و admin.html باید مستقیماً در ریشه باشند، نه داخل یک پوشه اضافی به نام bost-workshop-main.

پس از انتشار، با حساب مدیر اصلی وارد شوید، از منوی سایت «مدیریت ورکشاپ» را باز کنید و زبانه «خدمات ما» را انتخاب نمایید. در این زبانه مدیر می‌تواند خدمت را با عنوان و توضیحات فارسی، پشتو و انگلیسی، عکس، ترتیب نمایش و وضعیت انتشار ایجاد، ویرایش و حذف کند.
کاربران فقط خدمات منتشرشده را در صفحه «خدمات ما» می‌بینند و محتوا با زبان انتخاب‌شده برنامه نمایش داده می‌شود.

اگر زبانه خدمات خطا نشان داد: متن قرمز زیر فرم را بخوانید؛ خطای «relation workshop_services does not exist» یعنی SQL اجرا نشده یا روی پروژه Supabase دیگری اجرا شده است؛ خطای دسترسی یعنی حساب واردشده در جدول workshop_owner ثبت نشده یا تابع is_workshop_owner دسترسی را تأیید نمی‌کند.
عکس‌ها در Storage bucket با نام service-images ذخیره می‌شوند؛ محدودیت حجم هر عکس ۵ مگابایت و فرمت‌های مجاز JPG، PNG و WebP است.
