import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { INITIAL_PROVIDERS } from '../data/seedProviders';
import { EventHistoryTable } from './EventHistoryTable';
import { ResetHeatmap } from './ResetHeatmap';
import { ResetMonitorPanel } from './ResetMonitorPanel';
import type { AIProvider, AIProviderId, ResetEvent } from '../types/monitor';

const nowMs = Date.parse('2026-12-14T06:00:00Z');
const providersById = Object.fromEntries(
  INITIAL_PROVIDERS.map((provider) => [provider.id, provider]),
) as Record<AIProviderId, AIProvider>;
const events: ResetEvent[] = [
  { id: 'immediate', providerId: 'gemini', timestamp: '2026-12-06T04:00:00Z', type: 'regular',
    title: 'Quota reset', note: 'Usage cleared', sourceHandle: '@_mohansolo', affectedPlans: [] },
  { id: 'banked', providerId: 'gemini', timestamp: '2026-12-06T05:00:00Z', type: 'banked',
    title: 'Manual reset opportunity issued', note: 'Choose when to use it', sourceHandle: '@_mohansolo', affectedPlans: [] },
];
const props = { locale: 'zh' as const, selectedProvider: providersById.gemini, providersById,
  allEvents: events, timeZoneMode: 'local' as const, nowMs };

test('history renders both reset type badges and a type filter with manual credit meaning', () => {
  const html = renderToStaticMarkup(createElement(EventHistoryTable, props));
  assert.match(html, /data-reset-type="regular"/);
  assert.match(html, /data-reset-type="banked"/);
  assert.match(html, /aria-label="重置类型"/);
  assert.match(html, /立即重置/);
  assert.match(html, /<option value="banked">手动重置<\/option>/);
  assert.match(html, /title="获得一次可自行选择时间使用的额度重置机会。"/);
  assert.doesNotMatch(html, /Banked Reset/);
  assert.match(html, /Manual reset opportunity issued/);
});

test('heatmap renders a mixed day, accessible counts and both type badges', () => {
  const html = renderToStaticMarkup(createElement(ResetHeatmap, props));
  assert.match(html, /data-reset-type="mixed"/);
  assert.match(html, /linear-gradient/);
  assert.match(html, /立即重置: 1, 手动重置: 1/);
  assert.match(html, /data-reset-type="regular"/);
  assert.match(html, /data-reset-type="banked"/);
  assert.match(html, /两种都有/);
});

test('capture delay follows the server, independent of time spent on the page or clock skew', () => {
  const render = (stale: boolean, elapsed: number, captureEnabled = true) =>
    renderToStaticMarkup(createElement(ResetMonitorPanel, {
      locale: 'zh', providerId: 'gemini', nowMs: nowMs + elapsed, announcements: [],
      status: { source: 'x-llm', captureEnabled, analysisEnabled: true, analysisBacklog: 0,
        analysisReason: null, analysisFailed: false, lastAnalysisAt: null,
        accounts: [{ providerId: 'gemini', username: 'test', lastSuccessAt: new Date(nowMs).toISOString(),
          stale, error: null, nextRetryAt: null }] },
    }));
  assert.equal(render(false, 240_000), '', 'hide the panel when there are no announcements or warnings');
  assert.match(render(true, 0), /同步延迟/);
  assert.doesNotMatch(render(true, 240_000, false), /同步延迟/);
});

test('translated tweet body follows page language in history and planned announcements', () => {
  const translated = { ...events[1], noteI18n: { en: events[1].note, zh: '已发放手动重置机会。',
    ja: '手動リセット枠を付与しました。', fr: 'Un droit de réinitialisation manuelle a été attribué.' } };
  const history = renderToStaticMarkup(createElement(EventHistoryTable,
    { ...props, locale: 'fr', allEvents: [translated] }));
  assert.match(history, /Un droit de réinitialisation manuelle a été attribué/);
  const panel = renderToStaticMarkup(createElement(ResetMonitorPanel, {
    locale: 'ja', providerId: 'gemini', nowMs,
    status: { source: 'x-llm', captureEnabled: true, analysisEnabled: true, analysisBacklog: 0,
      analysisReason: null, analysisFailed: false, lastAnalysisAt: null, accounts: [] },
    announcements: [{ id: 'future', providerId: 'gemini', product: 'Gemini', resetType: 'banked',
      status: 'scheduled', announcedAt: new Date(nowMs).toISOString(), text: 'English source',
      textI18n: { en: 'English source', zh: '明天发放机会。', ja: '明日リセット枠を付与します。' },
      summary: '计划发放', sourceHandle: '@test', sourceUrl: 'https://x.com/test/status/1' }],
  }));
  assert.match(panel, /明日リセット枠を付与します。/);
  assert.doesNotMatch(panel, /English source/);
});
