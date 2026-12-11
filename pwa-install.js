(() => {
  'use strict';

  const box = document.getElementById('installAppPrompt');
  const installButton = document.getElementById('installAppButton');
  const text = document.getElementById('installAppText');
  const help = document.getElementById('installAppHelp');
  if (!box || !installButton) return;

  const INSTALL_FLAG = 'bostAppInstalled';
  let installEvent = null;
  let installed = false;
  let checking = false;

  const isStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;

  const hide = () => { box.hidden = true; };

  // Chrome Android can detect an installed PWA through the related-apps API.
  // The manifest declares this PWA as its own related web app.
  async function checkInstalled() {
    if (isStandalone()) return true;

    if (typeof navigator.getInstalledRelatedApps === 'function') {
      try {
        const relatedApps = await navigator.getInstalledRelatedApps();
        const found = Array.isArray(relatedApps) &&
          relatedApps.some(app => app && app.platform === 'webapp');
        try {
          if (found) localStorage.setItem(INSTALL_FLAG, '1');
          else localStorage.removeItem(INSTALL_FLAG);
        } catch (_) {}
        return found;
      } catch (error) {
        console.warn('BOST installed-app check:', error);
      }
    }

    // Fallback for browsers that do not support getInstalledRelatedApps().
    try { return localStorage.getItem(INSTALL_FLAG) === '1'; }
    catch (_) { return false; }
  }

  async function refreshInstallPrompt() {
    if (checking) return;
    checking = true;
    const alreadyInstalled = await checkInstalled();
    checking = false;

    installed = alreadyInstalled;
    if (installed) {
      hide();
      installEvent = null;
      return;
    }

    // Show only after the installed-app check has completed.
    box.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    installButton.textContent = 'نصب اپلیکیشن';
    refreshInstallPrompt();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    installEvent = null;
    try { localStorage.setItem(INSTALL_FLAG, '1'); } catch (_) {}
    hide();
  });

  installButton.addEventListener('click', async () => {
    if (await checkInstalled()) {
      installed = true;
      hide();
      return;
    }

    if (installEvent) {
      const promptEvent = installEvent;
      installEvent = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          try { localStorage.setItem(INSTALL_FLAG, '1'); } catch (_) {}
          installed = true;
          hide();
        }
      } catch (error) {
        console.warn('BOST install prompt:', error);
      }
      return;
    }

    // Manual installation instructions for browsers without an install prompt.
    const ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua)) {
      text.textContent = 'برای نصب در آیفون، دکمه Share را در Safari بزنید و گزینه Add to Home Screen را انتخاب کنید.';
    } else if (/android/i.test(ua)) {
      text.textContent = 'برای نصب، منوی سه‌نقطه Chrome را باز کنید و گزینه «Install app» یا «Add to Home screen» را انتخاب کنید.';
    } else {
      text.textContent = 'از منوی مرورگر گزینه Install app یا Add to Home screen را انتخاب کنید.';
    }
    if (help) {
      help.hidden = false;
      help.textContent = 'اگر گزینه نصب را نمی‌بینید، سایت را با Chrome یا Safari و از طریق نشانی HTTPS باز کنید.';
    }
    installButton.textContent = 'راهنمای نصب';
  });

  // Recheck when returning to Chrome after installing from its menu.
  window.addEventListener('pageshow', refreshInstallPrompt);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshInstallPrompt();
  });
  window.addEventListener('focus', refreshInstallPrompt);

  refreshInstallPrompt();
})();
