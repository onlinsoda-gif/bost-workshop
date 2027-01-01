/* BOST WORKSHOP offline support + Web Push notifications */
const CACHE = 'bost-workshop-offline-v100';
const CORE = [
  './', './manifest.json',
  './styles.css', './pwa-install.css', './pwa-install.js',
  './app.js', './app-sync.js', './offline-sync.js', './auth.js', './pwa.js',
  './service-dictionary.js', './service-widgets.js',
  './supabase-config.js', './site-i18n.js', './bottom-nav-i18n.js',
  './notifications-bell.js', './jalali-calendar.js', './offline.js',
  './assets/icon-192.png', './assets/icon-512.png',
  './assets/icon-96.png', './assets/favicon-48.png',
  './assets/apple-touch-icon.png', './assets/banner.webp',
  './assets/whatsapp-business.webp'
]

// A navigation cannot be answered with a redirected response (ERR_FAILED),
// so rebuild it as a plain response before caching or returning it.
async function clean(response) {
  if (!response || !response.redirected) return response;
  return new Response(await response.blob(), {
    status: response.status, statusText: response.statusText, headers: response.headers
  });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async path => {
      try {
        const response = await fetch(path, { cache: 'reload' });
        if (response.ok) await cache.put(path, await clean(response));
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

  // Cache the Supabase browser SDK after its first successful network load.
  if (url.hostname === 'cdn.jsdelivr.net' && request.destination === 'script') {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      const update = fetch(request).then(async response => {
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      });
      if (cached) {
        event.waitUntil(update.catch(() => {}));
        return cached;
      }
      try { return await update; }
      catch (_) { return new Response('', { status: 504, statusText: 'Offline' }); }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Never cache API responses or authentication/data requests.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return;

  const isNavigation = request.mode === 'navigate';
  const isStaticAsset = /\.(?:html|css|js|png|jpe?g|webp|svg|ico|woff2?|json)$/i.test(url.pathname);
  if (!isNavigation && !isStaticAsset) return;

  // Always fetch the current app shell and main script first. Older code used
  // ignoreSearch:true, which could return app.js?v=48 even after index.html
  // requested app.js?v=50. Keep exact URLs so versioned scripts cannot collide.
  const isMainAppScript = /(?:^|\/)app\.js$/i.test(url.pathname);
  if (isNavigation || isMainAppScript) {
    event.respondWith((async () => {
      try {
        const raw = await fetch(request, { cache: 'no-store' });
        const response = await clean(raw);
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        const cached = await clean(await caches.match(request));
        if (cached) return cached;
        if (isNavigation) {
          const home = await clean(await caches.match('./'));
          if (home) return home;
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      }
    })());
    return;
  }

  // Stale-while-revalidate for secondary static assets, using exact URLs.
  event.respondWith((async () => {
    const cached = await clean(await caches.match(request));
    const update = fetch(request, { cache: 'no-store' }).then(async raw => {
      const response = await clean(raw);
      if (response && response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    });

    if (cached) {
      event.waitUntil(update.catch(() => {}));
      return cached;
    }

    try { return await update; }
    catch (_) { return new Response('', { status: 504, statusText: 'Offline' }); }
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
    data: { url: data.url || './' },
    tag: data.tag || 'bost-workshop-notification',
    renotify: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './', self.location.origin);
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
