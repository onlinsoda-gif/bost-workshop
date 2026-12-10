(() => {
  'use strict';
  const box = document.getElementById('installAppPrompt');
  const installButton = document.getElementById('installAppButton');
  const laterButton = document.getElementById('installAppLater');
  const text = document.getElementById('installAppText');
  const help = document.getElementById('installAppHelp');
  if (!box || !installButton || !laterButton) return;

  let installEvent = null;
  const isInstalled = () =>
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;

  const hide = () => { box.hidden = true; };
  const show = () => {
    if (isInstalled() || sessionStorage.getItem('bostInstallPromptDismissed') === '1') return;
    box.hidden = false;
  };

  // Native install prompt is available in supported Chromium browsers.
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    installButton.textContent = 'نصب اپلیکیشن';
    show();
  });

  window.addEventListener('appinstalled', () => {
    installEvent = null;
    hide();
    try { localStorage.setItem('bostAppInstalled', '1'); } catch (_) {}
  });

  installButton.addEventListener('click', async () => {
    if (isInstalled()) { hide(); return; }
    if (installEvent) {
      installEvent.prompt();
      try {
        const choice = await installEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          hide();
          try { localStorage.setItem('bostAppInstalled', '1'); } catch (_) {}
        }
      } catch (error) { console.warn('BOST install prompt:', error); }
      installEvent = null;
      return;
    }

    // Browsers that do not expose beforeinstallprompt need manual instructions.
    const ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua)) {
      text.textContent = 'برای نصب در آیفون، دکمه Share را در Safari بزنید و گزینه Add to Home Screen را انتخاب کنید.';
    } else if (/android/i.test(ua)) {
      text.textContent = 'برای نصب، منوی سه‌نقطه Chrome را باز کنید و گزینه «Install app» یا «Add to Home screen» را انتخاب کنید.';
    } else {
      text.textContent = 'از منوی مرورگر گزینه Install app یا Add to Home screen را انتخاب کنید.';
    }
    help.hidden = false;
    help.textContent = 'اگر گزینه نصب را نمی‌بینید، سایت را با Chrome یا Safari و از طریق نشانی HTTPS باز کنید.';
    installButton.textContent = 'راهنمای نصب';
  });

  laterButton.addEventListener('click', () => {
    sessionStorage.setItem('bostInstallPromptDismissed', '1');
    hide();
  });

  // Show a clear invitation even when the browser does not dispatch beforeinstallprompt.
  if (!isInstalled()) window.setTimeout(show, 1800);
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', event => {
    if (event.matches) hide();
  });
})();
