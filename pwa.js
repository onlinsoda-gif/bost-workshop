(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pushBox = $('pushPrompt'), pushButton = $('pushEnableButton');
  if (!pushBox) return;
  let db = null, currentUser = null;
  // Push activation is available only in the installed PWA or the native Android app.
  const isAndroidApp = /Android/i.test(navigator.userAgent) &&
    typeof window.AndroidBridge?.requestFcmToken === 'function';
  const isInstalledPWA =
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches === true ||
    window.navigator.standalone === true;
  const isInstalledApp = isAndroidApp || isInstalledPWA;
  if (!isInstalledApp) {
    pushBox.hidden = true;
    pushBox.removeAttribute('data-installed-app');
    return; // Do not initialize browser push or show the activation card in Chrome.
  }
  pushBox.setAttribute('data-installed-app', 'true');
  const isAndroidWebView = isAndroidApp;
  const b64ToBytes = value => { const pad = '='.repeat((4 - value.length % 4) % 4); const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  async function setup() {
    if (!('serviceWorker' in navigator)) return;
    try { await navigator.serviceWorker.register('./sw.js', { scope: './' }); } catch (e) { console.warn('BOST service worker registration failed:', e); }
    if (!window.supabase?.createClient || !window.BOST_SUPABASE_URL || !window.BOST_SUPABASE_ANON_KEY) return;
    db = window.supabase.createClient(window.BOST_SUPABASE_URL, window.BOST_SUPABASE_ANON_KEY);
    const { data: { session } } = await db.auth.getSession();
    await setUser(session?.user || null);
    db.auth.onAuthStateChange((_event, session) => { setTimeout(() => setUser(session?.user || null), 0); });
  }
  async function setUser(user) {
    currentUser = user;
    if (!user) { pushBox.hidden = true; return; }
    if (isAndroidWebView) {
      $('pushPromptText').textContent = 'برای دریافت اطلاعیه‌ها در اپلیکیشن بست ورکشاپ، اعلان را فعال کنید.';
      pushBox.hidden = false;
      pushButton.disabled = false;
      pushButton.textContent = 'فعال‌سازی اعلان';
      return;
    }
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
  window.onNativeFcmToken = async (token, nativeError) => {
    if (!isInstalledApp) { pushBox.hidden = true; return; }
    if (nativeError || !token) {
      $('pushPromptText').textContent = nativeError || 'فعال‌سازی اعلان انجام نشد.';
      pushBox.hidden = false;
      pushButton.disabled = false;
      return;
    }
    if (!currentUser || !db) {
      $('pushPromptText').textContent = 'برای ثبت اعلان، ابتدا وارد حساب کاربری خود شوید.';
      pushBox.hidden = false;
      pushButton.disabled = false;
      return;
    }
    try {
      const { error } = await db.from('fcm_tokens').upsert({
        user_id: currentUser.id, token, platform: 'android',
        user_agent: navigator.userAgent, updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,token' });
      if (error) throw error;
      $('pushPromptText').textContent = 'اعلان‌های اپلیکیشن بست ورکشاپ فعال شد.';
      pushBox.hidden = true;
    } catch (error) {
      $('pushPromptText').textContent = 'شناسه اعلان دریافت شد، اما ثبت آن انجام نشد. فایل SQL اعلان Firebase باید در Supabase اجرا شود.';
      pushBox.hidden = false;
    } finally { pushButton.disabled = false; }
  };

  pushButton?.addEventListener('click', async () => {
    if (!currentUser || !db) { $('pushPromptText').textContent = 'ابتدا وارد حساب کاربری خود شوید.'; return; }
    pushButton.disabled = true;
    if (isAndroidWebView) {
      $('pushPromptText').textContent = 'در حال فعال‌سازی اعلان‌های اپلیکیشن...';
      try {
        if (!window.AndroidBridge?.requestFcmToken) throw new Error('نسخه اپلیکیشن قدیمی است؛ APK جدید را نصب کنید.');
        window.AndroidBridge.requestFcmToken();
      } catch (error) {
        $('pushPromptText').textContent = error.message || 'فعال‌سازی اعلان انجام نشد.';
        pushButton.disabled = false;
      }
      return;
    }
    try {
      if (!window.isSecureContext) throw new Error('اعلان موبایلی فقط روی HTTPS یا localhost فعال می‌شود.');
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('اجازه ارسال اعلان داده نشد.');
      const reg = await navigator.serviceWorker.ready;
      const { data: keyRow, error: keyError } = await db.from('push_settings').select('vapid_public_key').eq('id', 1).maybeSingle();
      if (keyError) throw keyError;
      if (!keyRow?.vapid_public_key) throw new Error('کلید عمومی اعلان هنوز در Supabase ثبت نشده است.');
      const applicationServerKey = b64ToBytes(keyRow.vapid_public_key.trim());
      if (applicationServerKey.length !== 65 || applicationServerKey[0] !== 4) throw new Error('کلید عمومی VAPID معتبر نیست؛ کلید ۶۵ بایتی را در Supabase ثبت کنید.');
      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const existingKey = sub.options?.applicationServerKey;
        if (existingKey) {
          const current = btoa(String.fromCharCode(...new Uint8Array(existingKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
          if (current !== keyRow.vapid_public_key) { await sub.unsubscribe(); sub = null; }
        }
      }
      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
        } catch (subscribeError) {
          // Preserve Chrome's actual error instead of replacing it with a generic message.
          const errorName = subscribeError?.name || 'UnknownError';
          const errorMessage = subscribeError?.message || String(subscribeError || 'No error detail');
          console.error('BOST PushManager.subscribe failed:', {
            name: errorName,
            message: errorMessage,
            code: subscribeError?.code || null,
            permission: Notification.permission,
            secureContext: window.isSecureContext,
            serviceWorkerState: reg.active?.state || 'no-active-worker'
          });
          throw new Error(`خطای Chrome هنگام ثبت اعلان (${errorName}): ${errorMessage}`);
        }
      }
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
