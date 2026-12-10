/* Web Push runs independently of the page. No application/API responses are cached. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function history() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('resets-push-v1', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('delivered');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function wasDelivered(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('delivered', 'readonly');
    const request = transaction.objectStore('delivered').get(id);
    transaction.oncomplete = () => resolve(Boolean(request.result));
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function remember(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('delivered', 'readwrite');
    transaction.objectStore('delivered').put(Date.now(), id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

let pending = Promise.resolve();
self.addEventListener('push', (event) => {
  // Serialise events within a worker instance, and persist IDs across worker restarts.
  pending = pending.catch(() => {}).then(async () => {
    let payload;
    try { payload = event.data?.json(); } catch { return; }
    if (!payload || typeof payload.title !== 'string' || typeof payload.body !== 'string') return;
    let db;
    try {
      try { db = await history(); } catch { /* A notification still works when IndexedDB is unavailable. */ }
      if (db && typeof payload.eventId === 'string' && await wasDelivered(db, payload.eventId).catch(() => false)) return;
      const url = new URL(payload.url || '/', self.location.origin);
      await self.registration.showNotification(payload.title, {
        body: payload.body,
        icon: '/favicon.svg',
        tag: typeof payload.tag === 'string' ? payload.tag : 'resets-alert',
        data: { url: url.origin === self.location.origin ? url.href : self.location.origin },
      });
      if (db && typeof payload.eventId === 'string') await remember(db, payload.eventId).catch(() => {});
    } finally {
      db?.close();
    }
  });
  event.waitUntil(pending);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const requested = new URL(event.notification.data?.url || '/', self.location.origin);
    const target = requested.origin === self.location.origin ? requested.href : self.location.origin;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (existing) {
      await existing.navigate(target);
      await existing.focus();
    } else {
      await self.clients.openWindow(target);
    }
  })());
});
