/* BOST WORKSHOP offline support + Web Push notifications.
   Versioned cache-first delivery avoids repeat downloads on slow mobile networks. */
const CACHE = 'bost-workshop-offline-v73';
const CORE = [
  './', './index.html', './manifest.json',
  './styles.css', './pwa-install.css', './pwa-install.js',
  './app.js', './offline-sync.js', './offline.js', './auth.js', './pwa.js',
  './service-dictionary.js', './supabase-config.js', './site-i18n.js',
  './bottom-nav-i18n.js',
  './assets/icon-192.png', './assets/icon-512.png',
  './assets/banner.webp', './assets/whatsapp-business.webp'
];

async function fetchWithTimeout(request, timeoutMs = 7000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function saveResponse(request, response) {
  if (response && response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Cache essential files independently so one slow/missing file cannot block installation.
    await Promise.all(CORE.map(async path => {
      try {
        const response = await fetchWithTimeout(new Request(path, { cache: 'reload' }), 7000);
        if (response && response.ok) await cache.put(path, response);
      } catch (_) { /* the file can be cached on its first successful visit */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('bost-workshop-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // The Supabase SDK is reused from cache after its first successful download.
  if (url.hostname === 'cdn.jsdelivr.net' && request.destination === 'script') {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try { return await saveResponse(request, await fetchWithTimeout(request, 9000)); }
      catch (_) { return new Response('', { status: 504, statusText: 'Offline' }); }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Show a previously visited page immediately; refresh its cached copy in the background.
  if (request.mode === 'navigate') {
    const cachedPage = caches.match(request, { ignoreSearch: true })
      .then(hit => hit || caches.match('./index.html'));
    const refreshPage = fetchWithTimeout(request, 9000).then(response => saveResponse(request, response));
    event.waitUntil(refreshPage.catch(() => undefined));
    event.respondWith((async () => {
      const cached = await cachedPage;
      if (cached) return cached;
      try { return await refreshPage; }
      catch (_) {
        return new Response('برای بازشدن این صفحه، ابتدا یک‌بار با اینترنت آن را باز کنید.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  // Cache-first: cached scripts/styles/images do not trigger another network request.
  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try { return await saveResponse(request, await fetchWithTimeout(request, 9000)); }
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
    if (target.origin !== self.location.origin) return clients.openWindow(target.href);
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
