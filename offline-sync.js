/* BOST WORKSHOP offline data layer.
 * Caches successful Supabase query results per authenticated user in IndexedDB and queues
 * Supabase mutations while offline. Queued mutations replay in order for
 * the same authenticated user after connectivity returns.
 */
(() => {
  'use strict';
  if (window.__BOST_OFFLINE_SYNC__) return;
  window.__BOST_OFFLINE_SYNC__ = true;

  const DB_NAME = 'bost-workshop-offline-v1';
  const DB_VERSION = 1;
  const CACHE_STORE = 'query-cache';
  const QUEUE_STORE = 'mutation-queue';
  const STATUS_ID = 'bostOfflineStatus';
  let dbPromise;
  let syncRunning = false;
  let wrapped = false;
  let lastSyncMessage = '';

  const openDB = () => {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CACHE_STORE)) db.createObjectStore(CACHE_STORE, { keyPath: 'key' });
        if (!db.objectStoreNames.contains(QUEUE_STORE)) db.createObjectStore(QUEUE_STORE, { keyPath: 'id', autoIncrement: true });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB unavailable'));
    });
    return dbPromise;
  };

  const txRequest = async (store, mode, action) => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const request = action(tx.objectStore(store));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
  };
  const put = (store, value) => txRequest(store, 'readwrite', s => s.put(value));
  const get = (store, key) => txRequest(store, 'readonly', s => s.get(key));
  const all = store => txRequest(store, 'readonly', s => s.getAll());
  const remove = (store, key) => txRequest(store, 'readwrite', s => s.delete(key));
  const stable = value => {
    try { return JSON.stringify(value, (_k, v) => v instanceof URLSearchParams ? v.toString() : v); }
    catch (_) { return String(value); }
  };
  const queryKey = (table, steps, userId) => `${userId || 'anonymous'}::${table}::${stable(steps)}`;

  function statusNode() {
    let node = document.getElementById(STATUS_ID);
    if (!node) {
      node = document.createElement('div');
      node.id = STATUS_ID;
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      Object.assign(node.style, { position: 'fixed', bottom: '10px', left: '10px', zIndex: '99999', padding: '7px 11px', borderRadius: '18px', font: '12px sans-serif', boxShadow: '0 2px 9px #0002', maxWidth: '85vw' });
      document.body.appendChild(node);
    }
    return node;
  }
  async function renderStatus(message) {
    if (!document.body) return;
    const node = statusNode();
    let pending = 0;
    try { pending = (await all(QUEUE_STORE)).length; } catch (_) {}
    if (!navigator.onLine) {
      node.textContent = `حالت آفلاین؛ تغییرات در دستگاه ذخیره می‌شود${pending ? ` (${pending} در انتظار ارسال)` : ''}`;
      node.style.background = '#fff0d8'; node.style.color = '#754300'; node.style.display = 'block';
    } else if (pending) {
      node.textContent = `اتصال برقرار است؛ ${pending} تغییر در انتظار همگام‌سازی`;
      node.style.background = '#e8efff'; node.style.color = '#1e40af'; node.style.display = 'block';
    } else if (message) {
      node.textContent = message;
      node.style.background = '#e4f6e9'; node.style.color = '#14532d'; node.style.display = 'block';
      setTimeout(() => { if (node.isConnected && navigator.onLine) node.style.display = 'none'; }, 3200);
    } else node.style.display = 'none';
  }

  async function currentUserId(client) {
    try {
      const result = await client.auth.getSession();
      return result?.data?.session?.user?.id || null;
    } catch (_) { return null; }
  }

  async function queueMutation(client, table, steps) {
    const userId = await currentUserId(client);
    if (!userId) return { data: null, error: { message: 'برای ذخیره آفلاین ابتدا با حساب کاربری وارد شوید؛ تغییر ذخیره نشد.' }, count: null, status: 401 };
    const item = { table, steps, userId, createdAt: Date.now(), attempts: 0 };
    await put(QUEUE_STORE, item);
    await renderStatus();
    window.dispatchEvent(new CustomEvent('bost-offline-queued', { detail: { table } }));
    return { data: null, error: null, count: null, status: 202, __queuedOffline: true };
  }

  function isMutation(steps) {
    return steps.some(([name]) => ['insert', 'upsert', 'update', 'delete'].includes(name));
  }
  const MUTATING_RPCS = new Set(['update_my_profile', 'set_my_preferred_language']);
  function isSelect(steps) { return steps.some(([name]) => name === 'select') && !isMutation(steps); }

  function wrapBuilder(client, table, builder, steps = []) {
    return new Proxy(builder, {
      get(target, prop) {
        if (prop === 'then') {
          return (resolve, reject) => {
            const task = (async () => {
              const userId = await currentUserId(client);
              const key = queryKey(table, steps, userId);
              if (!navigator.onLine) {
                if (isMutation(steps)) return queueMutation(client, table, steps);
                if (isSelect(steps)) {
                  const cached = await get(CACHE_STORE, key);
                  if (cached) return cached.result;
                  return { data: null, error: { message: 'این نتیجه قبلاً در این دستگاه ذخیره نشده است؛ برای بارگذاری اولیه اینترنت لازم است.' }, count: null, status: 0 };
                }
                return { data: null, error: { message: 'این عملیات بدون اینترنت در دسترس نیست.' }, count: null, status: 0 };
              }
              const result = await Promise.resolve(target);
              if (!result?.error && isSelect(steps)) {
                try { await put(CACHE_STORE, { key, table, userId, result, savedAt: Date.now() }); } catch (e) { console.warn('BOST offline cache:', e); }
              }
              if (!result?.error && isMutation(steps)) {
                try {
                  const entries = await all(CACHE_STORE);
                  await Promise.all(entries.filter(x => x.table === table).map(x => remove(CACHE_STORE, x.key)));
                } catch (_) {}
              }
              return result;
            })();
            return task.then(resolve, reject);
          };
        }
        const value = Reflect.get(target, prop, target);
        if (typeof value !== 'function') return value;
        return (...args) => {
          const result = value.apply(target, args);
          if (result && typeof result === 'object' && typeof result.then === 'function') {
            return wrapBuilder(client, table, result, [...steps, [String(prop), args]]);
          }
          return wrapBuilder(client, table, result || target, [...steps, [String(prop), args]]);
        };
      }
    });
  }

  function wrapClient(client) {
    return new Proxy(client, {
      get(target, prop) {
        if (prop === 'from') return table => wrapBuilder(proxy, table, target.from(table), []);
        const value = Reflect.get(target, prop, target);
        return typeof value === 'function' ? value.bind(target) : value;
      }
    });
    var proxy;
  }

  // Rebuild a queued query with the current authenticated Supabase client.
  async function replay(client, item) {
    if (item.type === 'rpc') {
      const result = await client.rpc(item.name, item.args || {});
      if (result?.error) throw result.error;
      return result;
    }
    let builder = client.from(item.table);
    for (const [method, args] of item.steps) {
      if (typeof builder?.[method] !== 'function') throw new Error(`Unsupported queued query method: ${method}`);
      builder = builder[method](...(args || []));
    }
    const result = await builder;
    if (result?.error) throw result.error;
    return result;
  }

  async function sync(client) {
    if (syncRunning || !navigator.onLine || !client) return;
    syncRunning = true;
    try {
      const userId = await currentUserId(client);
      if (!userId) return; // Never replay one user's changes under another account.
      const items = (await all(QUEUE_STORE)).sort((a, b) => a.id - b.id);
      let sent = 0;
      for (const item of items) {
        if (item.userId !== userId) continue;
        try {
          await replay(client, item);
          await remove(QUEUE_STORE, item.id);
          sent++;
        } catch (error) {
          item.attempts = (item.attempts || 0) + 1;
          item.lastError = String(error?.message || error);
          await put(QUEUE_STORE, item);
          // Keep order: later writes may depend on this one.
          break;
        }
      }
      if (sent) {
        lastSyncMessage = `${sent} تغییر با موفقیت همگام‌سازی شد`;
        window.dispatchEvent(new CustomEvent('bost-offline-synced', { detail: { count: sent } }));
      }
      await renderStatus(lastSyncMessage);
      lastSyncMessage = '';
    } catch (error) {
      console.warn('BOST offline sync:', error);
      await renderStatus();
    } finally { syncRunning = false; }
  }

  function installWrapper() {
    if (wrapped || !window.supabase?.createClient) return false;
    const original = window.supabase.createClient.bind(window.supabase);
    window.supabase.createClient = (...args) => {
      const client = original(...args);
      let proxy;
      proxy = new Proxy(client, {
        get(target, prop) {
          if (prop === 'from') return table => wrapBuilder(proxy, table, target.from(table), []);
          if (prop === 'rpc') return async (name, args = {}) => {
            const userId = await currentUserId(proxy);
            const key = `${userId || 'anonymous'}::rpc::${name}::${stable(args)}`;
            if (!navigator.onLine) {
              if (MUTATING_RPCS.has(name)) {
                if (!userId) return { data: null, error: { message: 'برای ذخیره آفلاین ابتدا وارد حساب شوید؛ تغییر ذخیره نشد.' }, status: 401 };
                await put(QUEUE_STORE, { type: 'rpc', name, args, userId, createdAt: Date.now(), attempts: 0 });
                await renderStatus();
                window.dispatchEvent(new CustomEvent('bost-offline-queued', { detail: { rpc: name } }));
                return { data: null, error: null, __queuedOffline: true };
              }
              const cached = await get(CACHE_STORE, key);
              return cached ? cached.result : { data: null, error: { message: 'نتیجه این عملیات قبلاً ذخیره نشده؛ برای بررسی مجوز یا دریافت اطلاعات اینترنت لازم است.' } };
            }
            const result = await target.rpc(name, args);
            if (!result?.error && !MUTATING_RPCS.has(name)) await put(CACHE_STORE, { key, table: `rpc:${name}`, result, savedAt: Date.now() });
            return result;
          };
          const value = Reflect.get(target, prop, target);
          return typeof value === 'function' ? value.bind(target) : value;
        }
      });
      // Supabase auth events can trigger replay once a session is restored.
      try { client.auth.onAuthStateChange(() => setTimeout(() => sync(proxy), 0)); } catch (_) {}
      setTimeout(() => sync(proxy), 500);
      return proxy;
    };
    wrapped = true;
    return true;
  }

  installWrapper();
  window.addEventListener('online', () => { renderStatus(); document.dispatchEvent(new Event('bost-connectivity-restored')); setTimeout(() => { window.__BOST_OFFLINE_SYNC_NOW__?.(); }, 500); });
  window.addEventListener('offline', () => renderStatus());
  window.__BOST_OFFLINE_SYNC_NOW__ = () => {
    // Use a client created by the app. Authenticated client instances are registered below.
    if (window.__BOST_SUPABASE_CLIENTS__) window.__BOST_SUPABASE_CLIENTS__.forEach(client => sync(client));
  };
  // Register clients created after the wrapper is installed.
  const originalCreate = window.supabase?.createClient;
  if (originalCreate) {
    window.supabase.createClient = (...args) => {
      const client = originalCreate(...args);
      (window.__BOST_SUPABASE_CLIENTS__ ||= []).push(client);
      return client;
    };
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js?v=42', { scope: './', updateViaCache: 'none' }).catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => renderStatus(), { once: true }); else renderStatus();
  setInterval(() => window.__BOST_OFFLINE_SYNC_NOW__?.(), 30000);
})();
