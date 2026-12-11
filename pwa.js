(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const installBox = $('pwaPrompt'), installButton = $('pwaInstallButton');
  const pushBox = $('pushPrompt'), pushButton = $('pushEnableButton');
  if (!installBox) return;
  let installPrompt = null, db = null, currentUser = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const b64ToBytes = value => { const pad = '='.repeat((4 - value.length % 4) % 4); const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  function refreshInstall() {
    // Show the install message in a normal browser tab; hide it only in the
    // installed standalone app. Do not wait for beforeinstallprompt, because
    // Chrome may not dispatch that event on every visit/device.
    const standalone = isStandalone();
    installBox.hidden = standalone;
    if (standalone) return;

    if (installPrompt) {
      $('pwaPromptText').textContent = 'برای دسترسی آسان‌تر، اپلیکیشن بست ورکشاپ را نصب کنید.';
      installButton.textContent = 'نصب اپلیکیشن';
    } else {
      $('pwaPromptText').textContent = 'برای نصب، منوی سه‌نقطه مرورگر را باز کنید و گزینهٔ «Install app» یا «Add to Home screen» را انتخاب کنید.';
      installButton.textContent = 'راهنمای نصب';
    }
  }
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; refreshInstall(); });
  window.addEventListener('appinstalled', () => { installPrompt = null; installBox.hidden = true; });
  installButton?.addEventListener('click', async () => {
    if (!installPrompt) { $('pwaPromptText').textContent = 'در مرورگر موبایل، منوی سه‌نقطه را باز کنید و گزینهٔ Install app یا Add to Home Screen را بزنید.'; return; }
    installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; refreshInstall();
  });
  async function setup() {
    if (!('serviceWorker' in navigator)) return;
    try { const registration = await navigator.serviceWorker.register('./sw.js?v=2', { scope: './', updateViaCache: 'none' });
      registration.update().catch(() => {}); } catch (e) { console.warn('BOST service worker registration failed:', e); }
    refreshInstall();
    if (!window.supabase?.createClient || !window.BOST_SUPABASE_URL || !window.BOST_SUPABASE_ANON_KEY) return;
    db = window.supabase.createClient(window.BOST_SUPABASE_URL, window.BOST_SUPABASE_ANON_KEY);
    const { data: { session } } = await db.auth.getSession();
    await setUser(session?.user || null);
    db.auth.onAuthStateChange((_event, session) => { setTimeout(() => setUser(session?.user || null), 0); });
  }
  async function setUser(user) {
    currentUser = user;
    if (!pushBox) return;
    if (!user) { pushBox.hidden = true; return; }
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) {
      $('pushPromptText').textContent = 'این مرورگر از اعلان موبایلی پشتیبانی نمی‌کند.'; pushBox.hidden = false; pushButton.disabled = true; return;
    }
    pushButton.disabled = false;
    pushBox.hidden = Notification.permission === 'granted';
    if (Notification.permission === 'denied') { $('pushPromptText').textContent = 'اجازه اعلان در تنظیمات مرورگر مسدود شده است؛ از تنظیمات سایت آن را فعال کنید.'; pushBox.hidden = false; pushButton.disabled = true; return; }
    if (Notification.permission === 'default') pushBox.hidden = false;
  }
  pushButton?.addEventListener('click', async () => {
    if (!currentUser || !db) { $('pushPromptText').textContent = 'ابتدا وارد حساب کاربری خود شوید.'; return; }
    pushButton.disabled = true;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('اجازه ارسال اعلان داده نشد.');
      const reg = await navigator.serviceWorker.ready;
      const { data: keyRow, error: keyError } = await db.from('push_settings').select('vapid_public_key').eq('id', 1).maybeSingle();
      if (keyError) throw keyError;
      if (!keyRow?.vapid_public_key) throw new Error('کلید عمومی اعلان هنوز در تنظیمات سرور ثبت نشده است. مدیر باید تنظیمات Push را تکمیل کند.');
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(keyRow.vapid_public_key) });
      const json = sub.toJSON();
      const { error } = await db.from('push_subscriptions').upsert({ user_id: currentUser.id, endpoint: json.endpoint, subscription: json, user_agent: navigator.userAgent, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
      if (error) throw error;
      pushBox.hidden = true;
      $('pushPromptText').textContent = 'اعلان‌ها برای این دستگاه فعال شد.';
    } catch (error) {
      $('pushPromptText').textContent = error?.message || 'فعال‌سازی اعلان انجام نشد.';
      pushBox.hidden = false;
    } finally { pushButton.disabled = false; }
  });
  setup().catch(error => console.warn('BOST PWA setup:', error));
})();
