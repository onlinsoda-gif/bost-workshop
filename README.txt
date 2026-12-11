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


PUSH SENDING — COMPLETE WORKER INTEGRATION
1. Install dependencies at the project root: npm install. This installs the
   Web-Crypto-based @block65/webcrypto-web-push library used by Cloudflare
   Workers. Do not use the Node-only `web-push` package in this Worker.
2. In the SAME Supabase project, run the complete updated
   supabase/push-notifications.sql file in SQL Editor. It creates the device
   subscription tables and two admin-only RPC functions used by the Worker.
   The RPC functions verify public.is_workshop_admin() before returning any
   subscriptions or pruning an expired endpoint.
3. Insert/update the public VAPID key in Supabase (public key only):
   insert into public.push_settings (id, vapid_public_key)
   values (1, 'PASTE_PUBLIC_VAPID_KEY_HERE')
   on conflict (id) do update set vapid_public_key = excluded.vapid_public_key,
   updated_at = now();
4. Configure Cloudflare Worker Settings > Variables and Secrets:
   SUPABASE_URL = same URL in supabase-config.js
   SUPABASE_ANON_KEY = same publishable/anon key in supabase-config.js
   VAPID_PUBLIC_KEY = same public key stored in Supabase
   VAPID_PRIVATE_KEY = private VAPID key (Secret; never expose it)
   VAPID_SUBJECT = mailto:your-real-contact@example.com (or an https URL)
   Keep AI binding enabled for the existing translation route.
5. From the project root, deploy with: npx wrangler deploy
   Ensure this deployment uses wrangler.jsonc and the root package.json.
6. Sign in as a Supabase user, enable notifications on each device, and check
   that a row appears in public.push_subscriptions. iPhone/iPad requires the
   site to be added to the Home Screen and opened as the installed web app;
   browser/OS support and permission settings still apply.
7. Sign in as an account for which public.is_workshop_admin() returns true.
   Open admin-notifications.html and send a new announcement. By default it
   targets all subscribed devices. Optionally enter a user's Supabase UUID to
   target that user's devices only. Editing an old announcement does not resend
   a push. The admin page reports successful/failed delivery counts.

SECURITY NOTES
- Never put VAPID_PRIVATE_KEY or Supabase service_role in browser files, SQL,
  GitHub, or screenshots. The Worker uses the administrator's short-lived
  Supabase access token and the public anon key; admin-only SECURITY DEFINER
  RPCs are guarded by public.is_workshop_admin().
- The public key in Supabase must match VAPID_PUBLIC_KEY in Cloudflare exactly.
  If you rotate the VAPID pair, users must subscribe again on each device.
- Push services may accept a message but cannot guarantee that the OS displays
  it; delivery depends on browser, device, network, and notification settings.
- Test first with a single administrator device. Review Cloudflare Worker logs
  and Supabase rows if sending reports failures.



ANDROID FIREBASE CLOUD MESSAGING (FCM)
- The Android WebView app now uses native Firebase Cloud Messaging. Browser Web
  Push remains a separate path for Chrome and other supported browsers.
- The Firebase Android config is stored at android-app/app/google-services.json.
  Its package name must remain dev.workers.bostworkshop.bost_workshop.
- In the SAME Supabase project used by supabase-config.js, run
  supabase/fcm-notifications.sql. This creates per-user FCM token storage and
  admin-only RPCs for the Cloudflare Worker.
- In Firebase Console > Project settings > Service accounts, generate a new
  private key for a service account with permission to send Firebase Cloud
  Messaging messages. Do NOT upload that private-key JSON to GitHub or send it
  in chat. Extract client_email and private_key from that downloaded JSON.
- In Google Cloud Console, ensure the Firebase Cloud Messaging API is enabled
  for this Firebase project.
- In Cloudflare Worker Settings > Variables and Secrets, configure one Secret
  named FIREBASE_SERVICE_ACCOUNT. Its value must be the complete JSON text of
  the Firebase service-account private-key file. Do not add that JSON file to
  GitHub or share it in chat. The Worker reads project_id, client_email, and
  private_key from this Secret. Keep existing VAPID settings for Chrome Web
  Push. The Worker can send to Android FCM devices and browser Web Push
  subscriptions independently.
- Deploy the updated Worker after setting the values: npx wrangler deploy.
- Run the GitHub Actions workflow “Build Best Workshop APK” to build a new APK.
  Install the new APK, sign in to the workshop site inside the app, and press
  “فعال‌سازی اعلان”. Allow Android notification permission when requested.
  A row should then appear in public.fcm_tokens for that signed-in user.
- To deliver a test notification, sign in as a workshop administrator and send
  a new announcement from admin-notifications.html. The Worker reports combined
  delivery totals for FCM and browser Web Push.
- Android 13 and newer require the user to allow notification permission.
  Chrome still requires its own Web Push permission and valid VAPID setup;
  enabling FCM in the APK does not repair Chrome's browser push service.


EMAIL ANNOUNCEMENTS — RESEND
- The admin announcement form now sends both Web Push and email when a new
  announcement is created. Email is sent through Resend from the Cloudflare
  Worker; no provider secret is exposed in browser files.
- Add these Worker secrets/variables in Cloudflare Settings > Variables and
  Secrets: SUPABASE_SERVICE_ROLE_KEY (Secret), RESEND_API_KEY (Secret), and
  EMAIL_FROM (verified sender, e.g. Bost Workshop <notice@your-domain.com>).
  Keep the existing SUPABASE_URL, SUPABASE_ANON_KEY, VAPID_* values and AI
  binding unchanged. Never commit service-role or Resend keys.
- Verify the sender domain in Resend before sending. The Worker emails confirmed
  Supabase Auth users; an optional target user UUID sends only to that account.
  The email endpoint also requires a valid signed-in workshop administrator.
- Existing app_announcements rows remain in Supabase even if an email or push
  delivery fails; the admin UI reports those delivery outcomes separately.


ANDROID WEBVIEW PUSH COMPATIBILITY
- Android WebView does not provide the browser Push service required by
  PushManager. The site now detects the Android WebView and disables the
  unsupported browser-push action instead of showing a failed registration.
- Browser Web Push remains available in supported browsers such as Chrome.
- To deliver notifications inside the standalone Android WebView app, add
  native Firebase Cloud Messaging (FCM) integration and register each FCM
  device token with a secure server endpoint. This requires the workshop's
  Firebase project configuration; Web Push VAPID keys alone are not enough.
