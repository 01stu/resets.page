import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Batches, Quota, Subscribers } from './AdminEmail';
import { isQueued, readEmailReport, readEmailSubscribers, retryAnalysis } from '../services/adminApi';

test('admin analysis retry keeps tweet IDs intact and handles auth and configuration failures', async t => {
  const id = '2137685978311720999';
  const responses = [Response.json({ state: 'queued' }, { status: 202 }), new Response(null, { status: 401 }),
    new Response(null, { status: 409 })];
  const calls = t.mock.method(globalThis, 'fetch', async () => responses.shift()!);
  assert.equal(await retryAnalysis(id), 'queued');
  const [url, init] = calls.mock.calls[0].arguments;
  assert.equal(url, '/api/admin/analysis/retry');
  assert.equal(init?.method, 'POST');
  assert.equal(init?.credentials, 'include');
  assert.equal(init?.body, JSON.stringify({ id }));
  assert.equal(await retryAnalysis(id), null);
  await assert.rejects(retryAnalysis(id), /LLM 分析未启用/);
  assert.ok(isQueued({ state: 'pending', nextRetryAt: '2026-12-29T00:00:00Z' }));
  assert.ok(!isQueued({ state: 'retry', nextRetryAt: '2026-12-29T00:00:00Z' }));
});

test('budget alerts show remaining or excess, daily limit and incomplete coverage', () => {
  const quota = {
    start: 0, end: 31 * 86400000, startedAt: 86400000, budget: 3000, used: 3100,
    verification: 10, management: 15, notifications: 3075,
    level: 'exceeded' as const, dailyLimitAt: 50000, unknown: 4,
  };
  const html = renderToStaticMarkup(createElement(Quota, { quota, subscribers: { total: 4, active: 3 } }));
  for (const text of ['已超出 100 封', '暂停 1', '产生额外费用', '日限额', '4 封邮件尚未确认', '1970-01-02 UTC 起完整记录']) {
    assert.ok(html.includes(text), text);
  }
});

test('email admin renders separate outcomes, errors, localized subscription preferences and empty states', () => {
  const report = renderToStaticMarkup(createElement(Batches, { batches: [{
    eventId: 'x-post:123', kind: 'banked', eventAt: 0, providerId: 'claude', total: 10, attempts: 12,
    accepted: 7, failed: 1, retrying: 1, unknown: 1, errors: 'SEND_FAILED',
  }] }));
  for (const text of ['手动机会', '成功受理', '结果未知', '待重试', 'SEND_FAILED', 'x-post:123']) assert.ok(report.includes(text));
  assert.match(renderToStaticMarkup(createElement(Batches, { batches: [] })), /暂无重置通知/);
  const list = renderToStaticMarkup(createElement(Subscribers, { data: [{
    email: 'demo@example.com', createdAt: '2026-12-20', enabled: false, locale: 'zh-TW', timezone: 'Asia/Taipei',
    providerIds: ['chatgpt'], notificationTypes: ['scheduled'],
  }] }));
  for (const text of ['demo@example.com', '已暂停', '繁体中文', 'Asia/Taipei', 'OpenAI', '重置预告']) assert.ok(list.includes(text));
});

test('admin APIs send credentials, keep searches out of URLs and handle expired sessions', async t => {
  const calls = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 401 }));
  assert.equal(await readEmailReport(2), null);
  assert.equal(await readEmailSubscribers(3, 'demo@example.com', 'paused'), null);
  const [path, init] = calls.mock.calls[1].arguments;
  assert.equal(path, '/api/admin/email/subscribers?page=3');
  assert.ok(init && typeof init.body === 'string');
  assert.equal(init.credentials, 'include');
  assert.equal(init.cache, 'no-store');
  assert.equal(init.method, 'POST');
  assert.deepEqual(JSON.parse(init.body), { search: 'demo@example.com', status: 'paused' });
});
