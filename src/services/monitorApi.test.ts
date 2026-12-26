import assert from 'node:assert/strict';
import test from 'node:test';
import { createLocalMonitor } from './localMonitor';
import { createMonitorApi } from './monitorApi';
import { startSnapshotPolling } from './snapshotPolling';

test('production never loads a demo snapshot or saves failed writes as local successes', async () => {
  const demo = createLocalMonitor(() => storage());
  const api = createMonitorApi({ allowDemo: false, local: demo, fetcher: async () => new Response('', { status: 503 }) });
  assert.throws(() => api.getDemoSnapshot(), /disabled/);
  await assert.rejects(api.getSnapshot({ allowDemoFallback: true }), /503/);
  await assert.rejects(api.toggleThanks('claude'), /503/);
  await assert.rejects(api.toggleBeg('grok'), /503/);
  await assert.rejects(api.channelNudges('slack', 'POST'), /503/);
  await assert.rejects(api.createSubscription({ channel: 'slack', target: 'test', providerIds: ['claude'] }), /503/);
  await assert.rejects(api.deleteSubscription('test'), /503/);
  assert.equal(api.isLocalMode(), false);
  assert.deepEqual(demo.getSnapshot().subscriptions, []);
  assert.deepEqual(demo.getSnapshot().thankedProviderIds, []);
});

test('production rejects demo payloads and recovers after a failed sync', async () => {
  const demo = createLocalMonitor(() => storage()).getSnapshot();
  const live = { ...demo, demoMode: false, dataSource: 'remote-api', events: [],
    providers: demo.providers.map(p => ({ ...p, dataMode: 'pending' })) };
  const queue = [Response.json(demo), Response.json({ ...live, providers: demo.providers }),
    Response.json(live), new Response('', { status: 503 }), Response.json(live)];
  const api = createMonitorApi({ allowDemo: false, fetcher: async () => queue.shift()! });
  await assert.rejects(api.getSnapshot(), /Invalid/);
  await assert.rejects(api.getSnapshot(), /Invalid/);
  assert.equal((await api.getSnapshot()).demoMode, false);
  await assert.rejects(api.getSnapshot(), /503/);
  assert.equal((await api.getSnapshot()).dataSource, 'remote-api');
  assert.equal(api.isLocalMode(), false);
});

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

test('network failure shows demo data and persists local interactions across reloads', async () => {
  const saved = storage();
  let calls = 0;
  const api = createMonitorApi({
    baseUrl: '',
    local: createLocalMonitor(() => saved),
    fetcher: async () => { calls++; throw new TypeError('Failed to fetch'); },
  });
  const snapshot = await api.getSnapshot();
  assert.equal(snapshot.dataSource, 'local-adapter');
  assert.equal(snapshot.providers.length, 4);
  assert.equal(snapshot.events.length, 62);
  const originalCount = snapshot.providers[0].thanksCount;
  assert.ok(snapshot.providers.every((p) => p.thanksCount === 0 && p.begCount === 0));
  await api.toggleThanks('chatgpt');
  const sub = await api.createSubscription({ channel: 'feishu', target: 'https://open.feishu.cn/open-apis/bot/v2/hook/demo', providerIds: ['claude'] });
  assert.equal(calls, 1, 'local interactions should not keep contacting a stopped backend');
  const reload = createLocalMonitor(() => saved);
  assert.deepEqual(reload.getSnapshot().events, snapshot.events);
  assert.equal(reload.getSnapshot().providers[0].thanksCount, originalCount + 1);
  assert.deepEqual(reload.getSnapshot().thankedProviderIds, ['chatgpt']);
  assert.equal(reload.getSnapshot().subscriptions[0].id, sub.id);
  await api.deleteSubscription(sub.id);
  assert.equal(createLocalMonitor(() => saved).getSnapshot().subscriptions.length, 0);
  assert.equal((await api.toggleThanks('chatgpt')).thanksCount, originalCount);
});

test('demo nudges toggle independently and persist across reloads', async () => {
  const saved = storage();
  const open = () => createMonitorApi({ local: createLocalMonitor(() => saved) });
  const api = open();
  const off = { count: 0, nudged: false };
  const on = { count: 1, nudged: true };
  assert.deepEqual(await api.channelNudges('feishu', 'GET'), off);
  assert.deepEqual(await api.channelNudges('feishu', 'POST'), on);
  assert.deepEqual(await api.channelNudges('dingtalk', 'POST'), on);
  const reload = open();
  assert.deepEqual(await reload.channelNudges('slack', 'GET'), off);
  assert.deepEqual(await reload.channelNudges('feishu', 'GET'), on);
  assert.deepEqual(await reload.channelNudges('feishu', 'POST'), off);
  assert.deepEqual(await open().channelNudges('feishu', 'GET'), off);
  assert.deepEqual(await reload.channelNudges('dingtalk', 'GET'), on);
});

test('old demo nudge clicks become a single removable vote', () => {
  const saved = storage();
  createLocalMonitor(() => saved).getSnapshot();
  const key = 'ai_resets_monitor_state_v3';
  const previous = JSON.parse(saved.getItem(key)!);
  saved.setItem(key, JSON.stringify({ ...previous, channelNudges: { slack: 17 } }));
  const local = createLocalMonitor(() => saved);
  assert.deepEqual(local.channelNudges('slack', false), { count: 1, nudged: true });
  assert.deepEqual(local.channelNudges('slack', true), { count: 0, nudged: false });
});

test('live nudges use the server total and do not silently fall back on failure', async () => {
  const api = createMonitorApi({
    baseUrl: '',
    fetcher: async (url, init) => {
      if (url === '/api/monitor/snapshot') return Response.json(createLocalMonitor().getSnapshot());
      assert.equal(url, '/api/channels/slack/nudges');
      if (init?.method === 'GET') return Response.json({ count: 37, nudged: true });
      return Response.json({ error: 'Offline' }, { status: 503 });
    },
  });
  await api.getSnapshot();
  assert.deepEqual(await api.channelNudges('slack', 'GET'), { count: 37, nudged: true });
  await assert.rejects(api.channelNudges('slack', 'POST'), /Offline/);
  assert.equal(api.isLocalMode(), false);
});

test('beg toggles persist independently when upgrading a thanks-only demo', async () => {
  const saved = storage();
  const demo = createLocalMonitor(() => saved);
  const liked = demo.toggleThanks('chatgpt');
  const key = 'ai_resets_monitor_state_v3';
  const previous = JSON.parse(saved.getItem(key)!);
  delete previous.beggedProviderIds;
  for (const provider of previous.providers) {
    provider.thanksCount += 10000;
    delete provider.begCount;
  }
  saved.setItem(key, JSON.stringify(previous));

  const api = createMonitorApi({ local: createLocalMonitor(() => saved) });
  assert.equal(api.getDemoSnapshot().providers[0].begCount, 0);
  assert.deepEqual(await api.toggleBeg('chatgpt'), { providerId: 'chatgpt', begCount: 1, begged: true });
  const reload = createLocalMonitor(() => saved);
  const snapshot = reload.getSnapshot();
  assert.deepEqual(snapshot.beggedProviderIds, ['chatgpt']);
  assert.deepEqual(snapshot.thankedProviderIds, ['chatgpt']);
  assert.equal(snapshot.providers[0].thanksCount, liked.thanksCount);
  assert.equal(snapshot.providers[0].thanksCount, 1);
  assert.equal(snapshot.providers[1].thanksCount, 0);
  assert.equal(snapshot.providers[0].begCount, 1);
  assert.equal(snapshot.providers[1].begCount, 0);
  assert.deepEqual(reload.toggleBeg('chatgpt'), { providerId: 'chatgpt', begCount: 0, begged: false });
  assert.deepEqual(reload.getSnapshot().beggedProviderIds, []);
});

test('server errors, missing API routes, HTML and malformed snapshots fall back to demo', async () => {
  for (const response of [
    new Response('', { status: 503 }),
    new Response('', { status: 404 }),
    new Response('<html>Pages SPA</html>'),
    Response.json({ providers: [] }),
    Response.json(null),
  ]) {
    const api = createMonitorApi({
      baseUrl: '', fetcher: async () => response,
      local: createLocalMonitor(() => storage()),
    });
    assert.equal((await api.getSnapshot()).dataSource, 'local-adapter');
  }
});

test('sync reconnects to backend without uploading local demo interactions', async () => {
  let available = false;
  const demo = createLocalMonitor(() => storage());
  const remote = { ...demo.getSnapshot(), dataSource: 'remote-api', thankedProviderIds: [] };
  let requests = 0;
  const api = createMonitorApi({
    baseUrl: '', local: demo,
    fetcher: async () => {
      requests++;
      if (!available) throw new TypeError('offline');
      return Response.json(remote);
    },
  });
  await api.getSnapshot();
  await api.toggleThanks('chatgpt');
  available = true;
  const snapshot = await api.getSnapshot();
  assert.equal(snapshot.dataSource, 'remote-api');
  assert.deepEqual(snapshot.thankedProviderIds, []);
  assert.equal(api.isLocalMode(), false);
  assert.equal(requests, 2);
});

test('poll every minute while visible, refresh on return and stop on cleanup', (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const page = Object.assign(new EventTarget(), { hidden: false });
  let calls = 0;
  const stop = startSnapshotPolling(() => { calls++; }, page);
  t.mock.timers.tick(59_999);
  assert.equal(calls, 0);
  t.mock.timers.tick(1);
  assert.equal(calls, 1);
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  t.mock.timers.tick(240_000);
  assert.equal(calls, 1);
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls, 2);
  stop();
  page.dispatchEvent(new Event('visibilitychange'));
  t.mock.timers.tick(60_000);
  assert.equal(calls, 2);
});

test('a failed automatic refresh keeps remote mode and allows recovery', async () => {
  const demo = createLocalMonitor(() => storage());
  let online = true;
  const api = createMonitorApi({
    local: demo,
    fetcher: async () => online ? Response.json(demo.getSnapshot()) : new Response('', { status: 503 }),
  });
  await api.getSnapshot();
  online = false;
  await assert.rejects(api.getSnapshot({ allowDemoFallback: false }), /503/);
  assert.equal(api.isLocalMode(), false);
  online = true;
  assert.equal((await api.getSnapshot({ allowDemoFallback: false })).dataSource, 'remote-api');
});

test('archived Codex data and stale sync metadata remain remote data when the source is unavailable', async () => {
  const demo = createLocalMonitor(() => storage()).getSnapshot();
  const codexSync = {
    source: { name: 'Codex Resets', url: 'https://codex-resets.com' },
    lastAttemptAt: '2026-12-10T12:05:00Z',
    lastSuccessAt: '2026-12-10T12:00:00Z',
    lastFullSyncAt: '2026-12-10T12:00:00Z',
    nextRetryAt: '2026-12-10T12:10:00Z',
    stale: true, syncFailed: true, importing: false, scheduledReset: null, activeWatch: null,
  };
  const archived = {
    ...demo, dataSource: 'remote-api',
    events: [{ ...demo.events[0], id: 'codex-resets:real-announcement', providerId: 'chatgpt' }],
    codexSync,
  };
  const api = createMonitorApi({
    baseUrl: '', fetcher: async () => Response.json(archived),
  });
  const snapshot = await api.getSnapshot();
  assert.equal(snapshot.dataSource, 'remote-api');
  assert.equal(snapshot.events[0].id, 'codex-resets:real-announcement');
  assert.deepEqual(snapshot.codexSync, codexSync);
  assert.equal(api.isLocalMode(), false);
});

test('backend loss during an interaction switches to local demo', async () => {
  const demo = createLocalMonitor(() => storage());
  const api = createMonitorApi({
    baseUrl: '', local: demo,
    fetcher: async (_url, init) => init?.method === 'POST'
      ? new Response('', { status: 503 })
      : Response.json(demo.getSnapshot()),
  });
  await api.getSnapshot();
  assert.equal(api.isLocalMode(), false);
  assert.equal((await api.toggleThanks('grok')).thanked, true);
  assert.equal(api.isLocalMode(), true);
  assert.deepEqual(api.getDemoSnapshot().thankedProviderIds, ['grok']);
});

test('backend validation errors stay visible and do not create a local subscription', async () => {
  const demo = createLocalMonitor(() => storage());
  const api = createMonitorApi({
    baseUrl: '', local: demo,
    fetcher: async (_url, init) => init?.method === 'POST'
      ? Response.json({ error: 'Invalid subscription' }, { status: 400 })
      : Response.json(demo.getSnapshot()),
  });
  await api.getSnapshot();
  await assert.rejects(api.createSubscription({ channel: 'slack', target: 'bad', providerIds: ['claude'] }), /Invalid subscription/);
  assert.equal(api.isLocalMode(), false);
  assert.deepEqual(demo.getSnapshot().subscriptions, []);
});

test('demo remains functional when browser storage is unavailable or corrupt', () => {
  for (const getStorage of [
    () => { throw new Error('Storage disabled'); },
    () => ({ getItem: () => '{broken', setItem: () => { throw new Error('Quota'); } }),
  ]) {
    const demo = createLocalMonitor(getStorage);
    assert.equal(demo.getSnapshot().providers.length, 4);
    demo.toggleThanks('gemini');
    assert.deepEqual(demo.getSnapshot().thankedProviderIds, ['gemini']);
  }
});

test('hanging backend requests time out and return local demo', async () => {
  const api = createMonitorApi({
    baseUrl: '',
    local: createLocalMonitor(() => storage()),
    fetcher: async (_url, init) => new Promise((_resolve, reject) => {
      const keepAlive = setTimeout(() => reject(new Error('Request did not time out')), 5000);
      init!.signal!.addEventListener('abort', () => {
        clearTimeout(keepAlive);
        reject(init!.signal!.reason);
      }, { once: true });
    }),
  });
  assert.equal((await api.getSnapshot()).dataSource, 'local-adapter');
});

test('email actions never fall back to local demo storage', async () => {
  const api = createMonitorApi({ baseUrl: '', fetcher: async () => { throw new TypeError('offline'); } });
  await assert.rejects(api.requestEmail('test@example.com', {
    locale: 'zh', timezone: 'America/Phoenix', providerIds: ['claude'], notificationTypes: ['regular'],
  }, 'challenge'), /offline/);
  await assert.rejects(api.editEmail('unsubscribe', 'test-token'), /offline/);
  assert.deepEqual(api.getDemoSnapshot().subscriptions, []);
});

test('legacy demo email addresses are never presented as confirmed subscriptions', () => {
  const saved = storage();
  const initial = createLocalMonitor(() => saved).getSnapshot();
  saved.setItem('ai_resets_monitor_state_v3', JSON.stringify({
    ...initial, subscriptions: [{ channel: 'email', target: 'legacy@example.com', enabled: true }],
  }));
  assert.deepEqual(createLocalMonitor(() => saved).getSnapshot().subscriptions, []);
});
