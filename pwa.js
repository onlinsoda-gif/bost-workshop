(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const installBox = $('pwaPrompt'), installButton = $('pwaInstallButton');
  const pushBox = $('pushPrompt'), pushButton = $('pushEnableButton');
  if (!installBox) return;

  let installPrompt = null, db = null, currentUser = null;
  let installCheckRunning = false;

  // Keep the install prompt in sync with the language selected by the site.
  const installTranslations = {
    fa: {
      title: 'اپلیکیشن بست ورکشاپ را نصب کنید',
      intro: 'برای دسترسی آسان‌تر، اپلیکیشن بست ورکشاپ را نصب کنید.',
      instructions: 'برای نصب، منوی سه‌نقطه مرورگر را باز کنید و گزینهٔ «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کنید.',
      button: 'نصب اپلیکیشن', guide: 'راهنمای نصب'
    },
    ps: {
      title: 'د بست ورکشاپ اپلېکېشن نصب کړئ',
      intro: 'د اسانه لاسرسي لپاره د بست ورکشاپ اپلېکېشن نصب کړئ.',
      instructions: 'د نصبولو لپاره د براوزر درې‌ټکي مېنو پرانیزئ او «اپلېکېشن نصب کړئ» یا «کورپاڼې ته یې ورزیات کړئ» وټاکئ.',
      button: 'اپلېکېشن نصب کړئ', guide: 'د نصبولو لارښود'
    },
    en: {
      title: 'Install the BOST WORKSHOP app',
      intro: 'Install the Bost Workshop app for easier access.',
      instructions: 'To install, open your browser’s three-dot menu and choose “Install app” or “Add to Home screen”.',
      button: 'Install app', guide: 'Installation guide'
    }
  };

  function selectedLanguage() {
    const value = localStorage.getItem('bostPreferredLanguage') || localStorage.getItem('bostAuthLanguage') || 'fa';
    return installTranslations[value] ? value : 'fa';
  }

  function translateInstallPrompt() {
    const tr = installTranslations[selectedLanguage()];
    if (selectedLanguage() === 'fa') {
      $('pwaPromptTitle').innerHTML = 'اپلیکیشن <span class="brand-orange">بست ورکشاپ</span> را نصب کنید';
    } else if (selectedLanguage() === 'ps') {
      $('pwaPromptTitle').innerHTML = 'د <span class="brand-orange">بست ورکشاپ</span> اپلېکېشن نصب کړئ';
    } else {
      $('pwaPromptTitle').textContent = tr.title;
    }
    $('pwaPromptText').textContent = installPrompt ? tr.intro : tr.instructions;
    installButton.textContent = installPrompt ? tr.button : tr.guide;
    const isEnglish = selectedLanguage() === 'en';
    installBox.dir = isEnglish ? 'ltr' : 'rtl';
  }

  // A WebView wrapper is the native Android app. A PWA opened from its icon
  // reports standalone display mode. Some Chromium browsers can also report
  // an installed related web app while the site is open in a browser tab.
  const isStandalone = () => {
    try {
      return !!(window.matchMedia?.('(display-mode: standalone)').matches ||
        window.matchMedia?.('(display-mode: fullscreen)').matches ||
        window.navigator.standalone === true);
    } catch (_) { return window.navigator.standalone === true; }
  };

  async function isAppInstalled() {
    if (isStandalone() || !!window.AndroidBridge) return true;

    if (typeof navigator.getInstalledRelatedApps === 'function') {
      try {
        const apps = await navigator.getInstalledRelatedApps();
        if (Array.isArray(apps) && apps.some(app => app && app.platform === 'webapp')) return true;
      } catch (error) {
        console.warn('BOST installed-app check:', error);
      }
    }
    // Do not use a permanent localStorage flag: it can become stale after an
    // uninstall and would incorrectly hide the install message forever.
    return false;
  }

  const b64ToBytes = value => {
    const pad = '='.repeat((4 - value.length % 4) % 4);
    const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  };

  async function refreshInstall() {
    if (installCheckRunning) return;
    installCheckRunning = true;
    let installed = false;
    try { installed = await isAppInstalled(); }
    finally { installCheckRunning = false; }

    // No close/dismiss control: on every non-installed visit, show the prompt.
    installBox.hidden = installed;
    if (installed) return;

    translateInstallPrompt();
  }

  document.addEventListener('bost-language-change', translateInstallPrompt);

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    refreshInstall();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    installBox.hidden = true;
  });

  // One shared installer is used by both the automatic banner and the menu item.
  async function installBostApp() {
    if (await isAppInstalled()) {
      installBox.hidden = true;
      return;
    }

    if (!installPrompt) {
      // The browser did not provide the native install event. Keep the
      // automatic prompt visible and show the browser's supported install steps.
      installBox.hidden = false;
      translateInstallPrompt();
      installBox.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }

    const promptEvent = installPrompt;
    installPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome !== 'accepted') {
        await refreshInstall();
      }
      // appinstalled hides the banner after the browser confirms installation.
    } catch (error) {
      console.warn('BOST PWA install prompt:', error);
      installBox.hidden = false;
      translateInstallPrompt();
      await refreshInstall();
    }
  }

  // Expose the same action to the navigation menu; no separate download URL
  // is appropriate for a PWA because installation is handled by the browser.
  window.BOSTInstallApp = installBostApp;
  installButton?.addEventListener('click', installBostApp);


  async function setup() {
    // Run the install check immediately; do not wait for the service worker.
    await refreshInstall();
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js?v=41', { scope: './', updateViaCache: 'none' });
        registration.update().catch(() => {});
      } catch (e) { console.warn('BOST service worker registration failed:', e); }
    }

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
      $('pushPromptText').textContent = 'این مرورگر از اعلان موبایلی پشتیبانی نمی‌کند.';
      pushBox.hidden = false;
      pushButton.disabled = true;
      return;
    }
    pushButton.disabled = false;
    pushBox.hidden = Notification.permission === 'granted';
    if (Notification.permission === 'denied') {
      $('pushPromptText').textContent = 'اجازه اعلان در تنظیمات مرورگر مسدود شده است؛ از تنظیمات سایت آن را فعال کنید.';
      pushBox.hidden = false;
      pushButton.disabled = true;
      return;
    }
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

  window.addEventListener('pageshow', refreshInstall);
  window.addEventListener('focus', refreshInstall);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshInstall(); });
  setup().catch(error => console.warn('BOST PWA setup:', error));
})();
