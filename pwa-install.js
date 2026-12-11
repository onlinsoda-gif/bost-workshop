(() => {
  'use strict';

  const box = document.getElementById('installAppPrompt');
  const installButton = document.getElementById('installAppButton');
  const text = document.getElementById('installAppText');
  const help = document.getElementById('installAppHelp');
  if (!box || !installButton) return;

  const INSTALLED_KEY = 'bostAppInstalled';
  let installEvent = null;

  const isStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;

  const readInstalledFlag = () => {
    try { return localStorage.getItem(INSTALLED_KEY) === '1'; }
    catch (_) { return false; }
  };

  const markInstalled = () => {
    try { localStorage.setItem(INSTALLED_KEY, '1'); } catch (_) {}
    box.hidden = true;
  };

  const isInstalled = () => isStandalone() || readInstalledFlag();

  const hide = () => { box.hidden = true; };
  const show = () => {
    if (isInstalled() || sessionStorage.getItem('bostInstallPromptDismissed') === '1') {
      hide();
      return;
    }
    box.hidden = false;
  };

  // If Chrome offers installation again, the app is not currently installed.
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    try { localStorage.removeItem(INSTALLED_KEY); } catch (_) {}
    installButton.textContent = 'نصب اپلیکیشن';
    if (help) help.hidden = true;
    show();
  });

  window.addEventListener('appinstalled', () => {
    installEvent = null;
    markInstalled();
  });

  installButton.addEventListener('click', async () => {
    if (isStandalone()) {
      markInstalled();
      return;
    }

    if (installEvent) {
      const promptEvent = installEvent;
      installEvent = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          // Remember the successful install choice so a Chrome refresh
          // does not show the invitation again.
          markInstalled();
        }
      } catch (error) {
        console.warn('BOST install prompt:', error);
      }
      return;
    }

    // No native install prompt: show the instruction in the same message,
    // without opening a second warning/help box.
    const ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua)) {
      text.textContent = 'برای نصب در آیفون، دکمه Share را در Safari بزنید و گزینه Add to Home Screen را انتخاب کنید.';
    } else if (/android/i.test(ua)) {
      text.textContent = 'برای نصب، منوی سه‌نقطه Chrome را باز کنید و گزینه «Install app» یا «Add to Home screen» را انتخاب کنید.';
    } else {
      text.textContent = 'از منوی مرورگر گزینه Install app یا Add to Home screen را انتخاب کنید.';
    }
    if (help) help.hidden = true;
    installButton.textContent = 'راهنمای نصب';
  });

  // Check on every page load and when returning to the tab.
  if (isInstalled()) hide();
  else window.setTimeout(show, 1200);

  window.addEventListener('pageshow', () => {
    if (isInstalled()) hide();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isInstalled()) hide();
  });

  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', event => {
    if (event.matches) markInstalled();
  });
})();
