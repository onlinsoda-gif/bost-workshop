(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const installBox = $('pwaPrompt'), installButton = $('pwaInstallButton');
  const pushBox = $('pushPrompt'), pushButton = $('pushEnableButton');
  if (!installBox || !pushBox) return;
  let installPrompt = null, db = null, currentUser = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const b64ToBytes = value => { const pad = '='.repeat((4 - value.length % 4) % 4); const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  function refreshInstall() {
    if (isStandalone()) { installBox.hidden = true; return; }
    // Keep the install card visible on supported browsers, even before
    // Chrome dispatches beforeinstallprompt (which can arrive later).
    installBox.hidden = !('serviceWorker' in navigator);
    if (installPrompt) {
      $('pwaPromptText').textContent = 'برای نصب مستقیم BOST WORKSHOP روی دکمه زیر بزنید.';
    } else {
      $('pwaPromptText').textContent = 'روی «نصب اپلیکیشن» بزنید. اگر پنجره نصب باز نشد، این مرورگر فعلاً نصب مستقیم را پشتیبانی نمی‌کند؛ در Chrome اندروید از منوی مرورگر گزینه Install app را انتخاب کنید.';
    }
    installButton.textContent = '⬇ نصب اپلیکیشن';
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    refreshInstall();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    installBox.hidden = true;
  });
  installButton?.addEventListener('click', async () => {
    if (!installPrompt) {
      $('pwaPromptText').textContent = 'برای نصب مستقیم، سایت را با Google Chrome در اندروید باز کنید. سپس از منوی مرورگر گزینه Install app یا نصب برنامه را انتخاب کنید. اگر گزینه وجود ندارد، چند لحظه بعد دوباره امتحان کنید.';
      return;
    }
    const promptEvent = installPrompt;
    installPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        $('pwaPromptText').textContent = 'درخواست نصب پذیرفته شد. کمی صبر کنید تا نصب کامل شود.';
      } else {
        $('pwaPromptText').textContent = 'نصب انجام نشد. هر زمان خواستید دوباره روی نصب اپلیکیشن بزنید.';
      }
    } catch (error) {
      $('pwaPromptText').textContent = 'پنجره نصب باز نشد. سایت را با Google Chrome در اندروید باز کنید و دوباره تلاش کنید.';
      console.warn('BOST PWA install prompt:', error);
    }
    refreshInstall();
  });
  async function setup() {
    if (!('serviceWorker' in navigator)) return;
    try { await navigator.serviceWorker.register('./sw.js', { scope: './' }); } catch (e) { console.warn('BOST service worker registration failed:', e); }
    refreshInstall();
    if (!window.supabase?.createClient || !window.BOST_SUPABASE_URL || !window.BOST_SUPABASE_ANON_KEY) return;
    db = window.supabase.createClient(window.BOST_SUPABASE_URL, window.BOST_SUPABASE_ANON_KEY);
    const { data: { session } } = await db.auth.getSession();
    await setUser(session?.user || null);
    db.auth.onAuthStateChange((_event, session) => { setTimeout(() => setUser(session?.user || null), 0); });
  }
  async function setUser(user) {
    currentUser = user;
    if (!user) { pushBox.hidden = true; return; }
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) {
      $('pushPromptText').textContent = 'این مرورگر از اعلان موبایلی پشتیبانی نمی‌کند.'; pushBox.hidden = false; pushButton.disabled = true; return;
    }
    pushButton.disabled = false;
    if (Notification.permission === 'denied') {
      $('pushPromptText').textContent = 'اجازه اعلان در تنظیمات مرورگر مسدود شده است؛ از تنظیمات سایت آن را فعال کنید.';
      pushBox.hidden = false; pushButton.disabled = true; return;
    }
    if (Notification.permission === 'granted') {
      try {
        const reg = await navigator.serviceWorker.ready;
        const existing = await reg.pushManager.getSubscription();
        if (existing) {
          const json = existing.toJSON();
          const { error } = await db.from('push_subscriptions').upsert({ user_id: user.id, endpoint: json.endpoint, subscription: json, user_agent: navigator.userAgent, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
          if (error) throw error;
          $('pushPromptText').textContent = 'اعلان‌ها برای این دستگاه فعال است.';
          pushBox.hidden = true; return;
        }
      } catch (e) { console.warn('BOST push subscription sync:', e); }
    }
    $('pushPromptText').textContent = 'برای دریافت اطلاعیه‌های ورکشاپ، اجازه ارسال اعلان را فعال کنید.';
    pushBox.hidden = false;
  }
  pushButton?.addEventListener('click', async () => {
    if (!currentUser || !db) { $('pushPromptText').textContent = 'ابتدا وارد حساب کاربری خود شوید.'; return; }
    pushButton.disabled = true;
    try {
      if (!window.isSecureContext) throw new Error('اعلان موبایلی فقط روی HTTPS یا localhost فعال می‌شود.');
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('اجازه ارسال اعلان داده نشد.');
      const reg = await navigator.serviceWorker.ready;
      const { data: keyRow, error: keyError } = await db.from('push_settings').select('vapid_public_key').eq('id', 1).maybeSingle();
      if (keyError) throw keyError;
      if (!keyRow?.vapid_public_key) throw new Error('کلید عمومی اعلان هنوز در Supabase ثبت نشده است.');
      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const existingKey = sub.options?.applicationServerKey;
        if (existingKey) {
          const current = btoa(String.fromCharCode(...new Uint8Array(existingKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
          if (current !== keyRow.vapid_public_key) { await sub.unsubscribe(); sub = null; }
        }
      }
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(keyRow.vapid_public_key) });
      const json = sub.toJSON();
      const { error } = await db.from('push_subscriptions').upsert({ user_id: currentUser.id, endpoint: json.endpoint, subscription: json, user_agent: navigator.userAgent, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
      if (error) throw error;
      $('pushPromptText').textContent = 'اعلان‌ها برای این دستگاه فعال شد.'; pushBox.hidden = true;
    } catch (error) {
      $('pushPromptText').textContent = error?.message || 'فعال‌سازی اعلان انجام نشد.'; pushBox.hidden = false;
    } finally { pushButton.disabled = false; }
  });
  setup().catch(error => console.warn('BOST PWA setup:', error));
})();
