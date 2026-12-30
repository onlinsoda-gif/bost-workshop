/* BOST WORKSHOP offline support + Web Push notifications */
const CACHE = 'bost-workshop-offline-v75';
const CORE = [
  './', './index.html', './admin.html',
  './posts.html', './profile.html', './wheel/index.html', './loyalty-rewards-admin.html', './loyalty-rewards-admin.js', './referral.html', './referral.css', './referral-page.js', './bottom-nav-i18n.js', './manifest.json',
  './styles.css', './pwa-install.css', './pwa-install.js', './posts.css', './profile.css',
  './app.js', './offline-sync.js', './auth.js', './admin-panel.js', './admin-panel-v22.js',
  './notifications-bell.js', './motor-tips-admin.js', './posts.js', './profile.js', './pwa.js',
  './service-dictionary.js', './service-widgets.js', './services-admin.js',
  './supabase-config.js', './site-i18n.js', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-96.png', './assets/favicon-48.png', './assets/apple-touch-icon.png',
  './assets/banner.webp', './assets/whatsapp-business.webp',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async path => {
      try {
        const response = await fetch(path, { cache: 'reload' });
        if (response.ok) await cache.put(path, response);
      } catch (_) { /* keep installing; unavailable files can be cached later */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('bost-workshop-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Keep the Supabase browser SDK available offline after its first successful load.
  if (url.hostname === 'cdn.jsdelivr.net' && request.destination === 'script') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) { const cache = await caches.open(CACHE); await cache.put(request, response.clone()); }
        return response;
      } catch (_) { return (await caches.match(request)) || new Response('', { status: 504, statusText: 'Offline' }); }
    })());
    return;
  }
  if (url.origin !== self.location.origin) return; // Other external services need internet.

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match(request, { ignoreSearch: true })) ||
          (await caches.match('./index.html')) ||
          new Response('برای بازشدن این صفحه، ابتدا یک‌بار با اینترنت آن را باز کنید.', {
            status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const pathname = url.pathname;
    const refreshFirst = pathname.endsWith('/loyalty-rewards-admin.js') || pathname.endsWith('/loyalty-rewards-admin.html') || pathname.endsWith('/motor-tips-admin.js') || pathname.endsWith('/app.js') || (pathname.endsWith('/admin-panel.js') || pathname.endsWith('/admin-panel-v22.js')) || pathname.endsWith('/styles.css') || pathname.endsWith('/index.html') || pathname.endsWith('/wheel/index.html') || pathname.endsWith('/supabase-config.js') || pathname.endsWith('/auth.js') || pathname.endsWith('/site-i18n.js') || pathname.endsWith('/bottom-nav-i18n.js') || pathname.endsWith('/referral.html') || pathname.endsWith('/referral.css') || pathname.endsWith('/referral-page.js') || pathname.endsWith('/posts.js') || pathname.endsWith('/posts.css') || pathname.endsWith('/posts.html') || pathname.endsWith('/profile.js') || pathname.endsWith('/profile.css') || pathname === '/';
    if (refreshFirst) {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        const direct = await caches.match(request, { ignoreSearch: true });
        if (direct) return direct;
        const fallbackPath = pathname.endsWith('/styles.css') ? './styles.css' :
          pathname.endsWith('/app.js') ? './app.js' :
          pathname.endsWith('/wheel/index.html') ? './wheel/index.html' :
          pathname.endsWith('/supabase-config.js') ? './supabase-config.js' :
          pathname.endsWith('/site-i18n.js') ? './site-i18n.js' : './index.html';
        return (await caches.match(fallbackPath)) || new Response('', { status: 504, statusText: 'Offline' });
      }
    }
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (_) {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (_) { data = { body: event.data?.text() || '' }; }
  const title = data.title || 'BOST WORKSHOP';
  const options = {
    body: data.body || 'اطلاعیه جدیدی از بست ورکشاپ دارید.',
    icon: data.icon || './assets/icon-192.png',
    badge: data.badge || './assets/icon-192.png',
    data: { url: data.url || './index.html' },
    tag: data.tag || 'bost-workshop-notification',
    renotify: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './index.html', self.location.origin);
  event.waitUntil((async () => {
    // Facebook links must open as an external page rather than navigating the app shell.
    if (target.origin !== self.location.origin) {
      return clients.openWindow(target.href);
    }
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of list) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    return clients.openWindow(target.href);
  })());
});
