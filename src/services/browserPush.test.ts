import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { requestBrowserPushPermission, subscribeBrowserPush, type BrowserPushPlatform } from './browserPush';
import { createMonitorApi } from './monitorApi';
import { createLocalMonitor } from './localMonitor';

function environment(permission: NotificationPermission = 'default') {
  let requests = 0;
  const notifications = {
    permission,
    async requestPermission(): Promise<NotificationPermission> { requests++; return 'granted'; },
  };
  const env: BrowserPushPlatform = { supported: true, secure: true, notifications };
  return { env, requests: () => requests };
}

test('permission is requested from the Save gesture; denied, dismissed, insecure and unsupported states fail clearly', async () => {
  const prompt = environment();
  const result = requestBrowserPushPermission('zh', prompt.env);
  assert.equal(prompt.requests(), 1, 'permission must be requested before waiting for the server');
  await result;
  const allowed = environment('granted');
  await requestBrowserPushPermission('en', allowed.env);
  assert.equal(allowed.requests(), 0);
  await assert.rejects(requestBrowserPushPermission('zh', environment('denied').env), /阻止/);
  await assert.rejects(requestBrowserPushPermission('zh', { ...prompt.env, secure: false }), /HTTPS/);
  await assert.rejects(requestBrowserPushPermission('zh', { ...prompt.env, supported: false }), /不支持/);
  await assert.rejects(requestBrowserPushPermission('zh', {
    ...prompt.env, notifications: { permission: 'default', requestPermission: async () => 'default' },
  }), /尚未获得/);
});

test('subscription reuses the same VAPID registration and renews after a server key change', async () => {
  const key = new Uint8Array(65); key[0] = 4; key[1] = 123;
  const publicKey = Buffer.from(key).toString('base64url');
  let subscribed = 0;
  let unsubscribed = 0;
  const json = { endpoint: 'https://fcm.googleapis.com/fcm/send/example', keys: { p256dh: 'key', auth: 'auth' } };
  const existing = {
    options: { applicationServerKey: key.buffer }, toJSON: () => json,
    unsubscribe: async () => { unsubscribed++; return true; },
  };
  const registration = {
    active: {},
    pushManager: {
      getSubscription: async () => existing,
      subscribe: async (options: PushSubscriptionOptionsInit) => {
        subscribed++;
        assert.equal(options.userVisibleOnly, true);
        return existing;
      },
    },
  };
  const env = {
    ...environment('granted').env,
    serviceWorker: {
      register: async (url: string) => { assert.equal(url, '/sw.js'); return registration; },
      ready: Promise.resolve(registration),
    },
  } as unknown as BrowserPushPlatform;
  assert.deepEqual(await subscribeBrowserPush(publicKey, 'en', env), { ...json, expirationTime: null });
  assert.equal(subscribed, 0);
  key[1] = 124;
  await subscribeBrowserPush(publicKey, 'en', env);
  assert.equal(unsubscribed, 1);
  assert.equal(subscribed, 1);
});

test('offline browser subscription or cancellation never reports a local success', async () => {
  const local = createLocalMonitor(() => ({ getItem: () => null, setItem: () => {} }));
  const api = createMonitorApi({ baseUrl: '', local, fetcher: async () => { throw new TypeError('offline'); } });
  await api.getSnapshot();
  await assert.rejects(api.createSubscription({ channel: 'browser', target: '', providerIds: ['chatgpt'] }), /offline/);
  await assert.rejects(api.deleteSubscription('remote-browser', true), /offline/);
  assert.deepEqual(local.getSnapshot().subscriptions, []);
  assert.throws(() => local.createSubscription({ channel: 'browser', target: '', providerIds: ['chatgpt'] }), /requires/);
});

const workerSource = await readFile(new URL('../../public/sw.js', import.meta.url), 'utf8');
function worker() {
  const handlers = new Map<string, (event: any) => void>();
  const notifications: any[] = [];
  const opened: string[] = [];
  const clients: any[] = [];
  const self = {
    location: { origin: 'https://resets.page' },
    addEventListener: (name: string, handler: (event: any) => void) => handlers.set(name, handler),
    registration: { showNotification: async (title: string, options: any) => { notifications.push({ title, ...options }); } },
    clients: {
      matchAll: async () => clients,
      openWindow: async (url: string) => { opened.push(url); },
      claim: async () => {},
    },
    skipWaiting: async () => {},
  };
  const indexedDB = new IDBFactory();
  const load = () => runInNewContext(workerSource, { self, indexedDB, URL });
  load();
  async function emit(type: string, fields: object) {
    const tasks: Promise<unknown>[] = [];
    handlers.get(type)!({ ...fields, waitUntil: (task: Promise<unknown>) => tasks.push(task) });
    await Promise.all(tasks);
  }
  return { notifications, opened, clients, load, emit };
}

test('service worker displays push without a page and deduplicates notifications across worker restarts', async () => {
  const sw = worker();
  const payload = { title: 'Codex 重置', body: 'New reset', eventId: 'new-event', tag: 'reset-new', url: '/?lang=zh#history' };
  await Promise.all([sw.emit('push', { data: { json: () => payload } }), sw.emit('push', { data: { json: () => payload } })]);
  assert.equal(sw.notifications.length, 1);
  assert.equal(sw.notifications[0].data.url, 'https://resets.page/?lang=zh#history');
  sw.load();
  await sw.emit('push', { data: { json: () => payload } });
  assert.equal(sw.notifications.length, 1);
  await sw.emit('push', { data: { json: () => { throw new Error('Bad JSON'); } } });
  assert.equal(sw.notifications.length, 1);
});

test('notification click opens the history or focuses an existing page and never opens an external origin', async () => {
  const sw = worker();
  let closed = 0;
  await sw.emit('notificationclick', { notification: { close: () => closed++, data: { url: 'https://external.example/phishing' } } });
  assert.deepEqual(sw.opened, ['https://resets.page']);
  let navigated = '';
  let focused = false;
  sw.clients.push({
    url: 'https://resets.page/',
    navigate: async (url: string) => { navigated = url; },
    focus: async () => { focused = true; },
  });
  await sw.emit('notificationclick', { notification: { close: () => closed++, data: { url: '/?lang=zh#history' } } });
  assert.equal(navigated, 'https://resets.page/?lang=zh#history');
  assert.equal(focused, true);
  assert.equal(closed, 2);
  assert.equal(sw.opened.length, 1);
});
