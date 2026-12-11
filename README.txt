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


CLOUDFLARE WORKERS AI AUTO-TRANSLATION (NEW)
- This archive now includes wrangler.jsonc and worker/index.js. Deploy the ZIP
  contents from the repository root using the existing `npx wrangler deploy`
  command. The Worker serves the same static site through its ASSETS binding
  and handles POST /api/translate through Workers AI.
- The Wrangler configuration declares the Workers AI binding named AI. After
  deployment, open Worker > Settings > Variables and Secrets and add runtime
  variables SUPABASE_URL and SUPABASE_ANON_KEY using the same public project URL
  and publishable/anon key configured in supabase-config.js. These are not
  service_role credentials. Redeploy after changing bindings or configuration.
- Run the updated supabase/services-catalog.sql in the configured Supabase
  project's SQL Editor. It adds the six stored translation columns and retains
  existing service data and RLS policies.
- The admin form now sends the single title and description to /api/translate.
  The Worker checks the Supabase login and owner RPC, translates to fa/ps/en
  using Cloudflare Workers AI Meta M2M100, then the browser saves all language
  versions in Supabase. Public cards read the saved translation for the
  selected language. The local dictionary remains a fallback for older rows.
- Arabic-script source detection uses Pashto-specific letters to distinguish
  Pashto; otherwise Arabic-script input is treated as Persian/Dari. Latin text
  is treated as English. Review translations before publishing important
  technical/legal wording.
- If the project has been deployed from dashboard-only settings without the
  Wrangler config being used, connect this repository build to the updated
  root configuration and deploy. Do not remove the existing Supabase RLS.


PWA INSTALL + DEVICE PUSH SUBSCRIPTION (ADDED)
- index.html loads pwa.js. The script registers sw.js, offers browser installation
  when supported, and asks signed-in users for notification permission.
- Each device subscription is saved to public.push_subscriptions under the
  authenticated user's UUID. RLS allows users to manage only their own rows.
- Run supabase/push-notifications.sql in the same Supabase project.
- Before enabling subscriptions, insert the PUBLIC VAPID key into
  public.push_settings (id=1). Keep the VAPID PRIVATE key secret; never put it
  in the website or SQL.
- This update registers subscriptions and displays incoming push payloads in
  sw.js. A trusted server-side Web Push sender (VAPID signing + payload
  encryption) is still required before admin announcements can be delivered
  to devices. Do not expose a Supabase service_role key in browser code.
- Installation detection is best-effort: browsers do not expose a universal
  reliable API to inspect every installed app state.

PWA OFFLINE SUPPORT (ADDED)
- sw.js now precaches the application shell (main, admin, profile, posts and wheel
  pages), local JS/CSS, icons and images. It also attempts to cache the Supabase
  JS CDN library during service-worker installation.
- Same-origin pages use network-first navigation with cached-page fallback.
  Static same-origin assets use cache-first with background refresh.
- Public GET responses for workshop_services and workshop_posts are cached
  after a successful online visit and can be read while offline.
- Private account/profile data and all server mutations are deliberately not
  cached or replayed by the service worker. This avoids exposing private data
  on shared devices and avoids replaying expired authorization tokens.
- Vehicle details, mileage, service checklist/history and reminders that the
  existing app stores in localStorage remain available offline on that device.
- offline.js displays a small connection status indicator.

FIRST-TIME OFFLINE SETUP AND LIMITATIONS
1. Deploy the full ZIP contents to the same site root.
2. Open the installed PWA once while online and wait for the pages/content to
   load. The service worker must finish installing before testing airplane mode.
3. Reopen the app and test the home, profile shell, posts and wheel pages offline.
4. The first visit to public posts/services requires internet to populate their
   local cache. Images hosted on third-party domains may not be available until
   they have been loaded online at least once and cached by the browser.
5. Login, profile changes, admin operations, uploads, push subscription and
   other Supabase writes still require internet. They are not queued for later
   synchronization in this release. Do not treat an offline error as a saved
   server change. A later release must add explicit per-feature IndexedDB
   outboxes and conflict handling before claiming full offline editing/sync.
