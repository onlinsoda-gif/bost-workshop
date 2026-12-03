BOST WORKSHOP — DYNAMIC SERVICES MANAGEMENT

THIS ARCHIVE
- The website files are at the archive root. Upload the CONTENTS of this ZIP
  to the Cloudflare Workers/Pages publish root. Do not upload an extra parent
  folder. index.html, admin.html, app.js, services-admin.js and supabase-config.js
  must be side by side at the root. Keep the wheel/ and supabase/ folders.
- The public “خدمات ما / زموږ خدمتونه / Our Services” page reads published
  services from Supabase and displays the current language.
- The owner-only “خدمات ما” tab is available in both the main-page admin panel
  and admin.html. It supports create, edit, publish/unpublish and delete, with
  multilingual titles/descriptions and an optional image.

REQUIRED SUPABASE SETUP
1. Open the SAME Supabase project configured in supabase-config.js.
2. Run supabase/services-catalog.sql once in Supabase SQL Editor. This creates
   public.workshop_services and the public service-images Storage bucket, plus
   row-level security policies.
3. The signed-in owner must already have profiles.role = 'admin' and be listed
   in public.workshop_owner. The SQL function public.is_workshop_owner() checks
   both conditions. Never disable RLS or put a service_role key in browser code.

DEPLOY AND TEST
1. Deploy the contents of this ZIP to the site root.
2. Sign in on the website with the configured owner account.
3. Open the menu > “مدیریت ورکشاپ” > tab “خدمات ما”.
4. Add a service with titles in all three languages. Add a JPG/PNG/WebP image
   if desired (maximum 5 MB), then choose whether it is published.
5. Open the public service card and switch between Dari, Pashto and English.
   Only published services should be visible to visitors.

TROUBLESHOOTING
- “relation workshop_services does not exist”: the SQL was not run, or it was
  run against a different Supabase project.
- “Only the main owner…” / permission error: sign in with the owner account and
  confirm that its profiles.role is admin and its UUID exists in workshop_owner.
- Image upload error: confirm that the service-catalog SQL created the public
  service-images bucket and its owner upload policy.
- If an old page is cached, close it and reopen the site; this archive bumps
  the JS/CSS asset versions to request the updated files.

SECURITY
- Keep the Supabase browser key public/publishable only. Never expose service_role.
- Owner verification and database RLS remain enabled; visitors cannot manage
  services.


مدیریت خدمات: فرم اکنون فقط یک عنوان و یک توضیح دارد. برای ارتقای پایگاه داده، فایل supabase/services-catalog.sql را دوباره در Supabase SQL Editor اجرا کنید. این تغییر فیلدهای قبلی را حذف نمی‌کند و اطلاعات قبلی را به فیلدهای جدید منتقل می‌کند. توجه: ترجمه خودکار متن‌های دلخواه نیازمند اتصال سرویس ترجمه است؛ در این نسخه متن واردشده بدون ترجمه خودکار نمایش داده می‌شود.


ترجمه محتوای خدمات (بدون سرویس خارجی):
- فایل service-dictionary.js فرهنگ لغت داخلی فارسی، پشتو و انگلیسی است.
- عنوان و توضیحات خدمات در صفحه عمومی با تغییر زبان از این فرهنگ لغت ترجمه می‌شوند.
- عبارت‌ها و واژه‌های ثبت‌شده در فرهنگ لغت ترجمه می‌شوند؛ متن یا واژه‌ای که هنوز در فرهنگ لغت وجود ندارد، بدون تغییر باقی می‌ماند.
- برای افزودن اصطلاحات تازه، ردیف‌های سه‌زبانه را در آرایه rows فایل service-dictionary.js گسترش دهید.
