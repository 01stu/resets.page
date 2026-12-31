import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { INITIAL_PROVIDERS } from '../data/seedProviders';
import { EventHistoryTable } from './EventHistoryTable';
import { ResetHeatmap } from './ResetHeatmap';
import { ResetMonitorPanel } from './ResetMonitorPanel';
import { LatestResetHero } from './LatestResetHero';
import { computeProviderStats } from '../utils/resetAnalytics';
import { countdownText, resetDisplay } from '../utils/resetSchedule';
import type { AIProvider, AIProviderId, ResetEvent, ResetAnnouncement, Locale } from '../types/monitor';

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

function renderHeatmap(initialScope: AIProviderId | 'all', allEvents = events) {
  return renderToStaticMarkup(createElement(ResetHeatmap, { ...props, initialScope, allEvents }));
}

test('heatmap renders a mixed day, accessible counts and both type badges', () => {
  const html = renderHeatmap('gemini');
  assert.match(html, /data-reset-type="mixed"/);
  assert.match(html, /background:linear-gradient\(135deg, var\(--provider-gemini\).*?data-reset-type="mixed"/);
  assert.match(html, /立即重置: 1, 手动重置: 1/);
  assert.match(html, /data-reset-type="regular"/);
  assert.match(html, /data-reset-type="banked"/);
  assert.match(html, /两种都有/);
});

test('each provider uses its own solid and hollow marks for immediate and banked resets', () => {
  for (const { id } of INITIAL_PROVIDERS) {
    for (const event of events) {
      const html = renderHeatmap(id, [{ ...event, providerId: id }]);
      const cell = html.match(/<button [^>]*data-reset-type="(?:regular|banked)"[^>]*>/)?.[0];
      assert.ok(cell);
      assert.ok(cell.includes(`var(--provider-${id})`));
      assert.equal(cell.includes('radial-gradient'), event.type === 'banked');
    }
  }
});

test('all platforms share a day equally in legend order, independent of duplicate events', () => {
  const others = INITIAL_PROVIDERS.filter(p => p.id !== 'gemini');
  for (const count of [1, 2, 3, 4]) {
    const extra = others.slice(0, count - 1).map(({ id }) => ({ ...events[0], id, providerId: id }));
    const html = renderHeatmap('all', [...events, ...extra.reverse()]);
    const cell = html.match(/<button [^>]*data-reset-type="mixed"[^>]*>/)?.[0];
    assert.ok(cell);
    const expected = INITIAL_PROVIDERS.filter(p => p.id === 'gemini' || extra.some(e => e.providerId === p.id));
    assert.deepEqual(cell.match(/var\(--provider-\w+\)/g), expected.map(p => `var(--provider-${p.id})`));
    assert.ok(cell.includes(expected.map(p => p.name).join(', ')));
    assert.ok(cell.includes(`(${count + 1} 条)`));
    assert.equal(cell.includes('linear-gradient(90deg'), count > 1);
    assert.match(html, /同日多家/);
  }
});

test('capture delay follows the server, independent of time spent on the page or clock skew', () => {
  const render = (stale: boolean, elapsed: number, captureEnabled = true) =>
    renderToStaticMarkup(createElement(ResetMonitorPanel, {
      locale: 'zh', providerId: 'gemini',
      status: { source: 'x-llm', captureEnabled, analysisEnabled: true, analysisBacklog: 0,
        analysisReason: null, analysisFailed: false, lastAnalysisAt: null,
        accounts: [{ providerId: 'gemini', username: 'test', lastSuccessAt: new Date(nowMs - elapsed).toISOString(),
          stale, error: null, nextRetryAt: null }] },
    }));
  assert.equal(render(false, 240_000), '', 'hide the panel when there are no announcements or warnings');
  assert.match(render(true, 0), /同步延迟/);
  assert.doesNotMatch(render(true, 240_000, false), /同步延迟/);
});

test('Claude warns about the second source when the primary account is healthy', () => {
  const html = renderToStaticMarkup(createElement(ResetMonitorPanel, {
    locale: 'zh', providerId: 'claude',
    status: { source: 'x-llm', captureEnabled: true, analysisEnabled: true, analysisBacklog: 0,
      analysisReason: null, analysisFailed: false, lastAnalysisAt: null,
      accounts: ['lydiahallie', 'ClaudeDevs'].map(username => ({
        providerId: 'claude' as const, username, lastSuccessAt: null, stale: username === 'ClaudeDevs',
        error: null, nextRetryAt: null,
      })) },
  }));
  assert.match(html, /@ClaudeDevs 同步延迟/);
  assert.doesNotMatch(html, /@lydiahallie/);
});

const plan: ResetAnnouncement = {
  id: 'future', providerId: 'gemini', product: 'Gemini', resetType: 'regular',
  status: 'scheduled', announcedAt: new Date(nowMs - 1000).toISOString(), text: 'English source',
  textI18n: { en: 'English source', zh: '明天发放机会。', ja: '明日リセット枠を付与します。' },
  summary: '计划发放', sourceHandle: '@test', sourceUrl: 'https://x.com/test/status/1',
  scheduleType: 'deadline', scheduledFor: '2026-12-15T00:00:00.000Z', scheduledTimeZone: 'Etc/GMT+8',
};
function renderHero(item: ResetAnnouncement | ResetAnnouncement[], locale: Locale, now = nowMs, history = events) {
  const provider = providersById.gemini;
  const stats = computeProviderStats(history, now);
  const noop = () => {};
  return renderToStaticMarkup(createElement(LatestResetHero, {
    provider, stats, locale, nowMs: now, timeZoneMode: 'source',
    display: resetDisplay(provider, stats.latestEvent, Array.isArray(item) ? item : [item], now, locale, 'source'),
    subscriptions: [], thanked: false, begged: false, isThanking: false, isBegging: false, isSyncing: false,
    onChangeTimeZoneMode: noop, onToggleThanks: noop, onToggleBeg: noop, onOpenSubscribeChannel: noop, onRefreshSync: noop,
  }));
}

function visibleText(html: string) {
  return html.replace(/<[^>]*>/g, '');
}

test('translated tweet body follows page language in history and planned announcements', () => {
  const translated: ResetEvent = { ...events[1], sourceType: 'x_post', noteI18n: { en: events[1].note, zh: '已发放手动重置机会。',
    ja: '手動リセット枠を付与しました。', fr: 'Un droit de réinitialisation manuelle a été attribué.' } };
  const history = renderToStaticMarkup(createElement(EventHistoryTable,
    { ...props, locale: 'fr', allEvents: [translated] }));
  assert.match(visibleText(history), /“Un droit de réinitialisation manuelle a été attribué\.”/);
  assert.match(history, /title="“Un droit de réinitialisation manuelle a été attribué\.”"/);
  assert.match(visibleText(renderHero([], 'zh', nowMs, [translated])), /“已发放手动重置机会。”/);
  const panel = renderHero({ ...plan, resetType: 'banked' }, 'ja');
  assert.match(panel, /data-reset-type="banked"/);
  assert.match(visibleText(panel), /“明日リセット枠を付与します。”/);
  assert.doesNotMatch(panel, /English source/);
});

test('community observations stay unquoted in the hero and history', () => {
  const observed: ResetEvent = { ...events[0], sourceType: 'observed' };
  assert.match(renderHero([], 'en', nowMs, [observed]), />Usage cleared<\/p>/);
  const history = renderToStaticMarkup(createElement(EventHistoryTable, { ...props, allEvents: [observed] }));
  assert.match(history, />Usage cleared<\/p>/);
});

test('the hero keeps the latest announcement and history lists older posts by publication time', () => {
  const first = { ...plan, textI18n: undefined, text: '“First post”' };
  const other = { ...first, id: 'other', sourceUrl: 'https://x.com/test/status/2',
    announcedAt: new Date(nowMs - 2000).toISOString(), text: '"Second post"' };
  const hero = renderHero([first, other], 'en');
  assert.match(visibleText(hero), /“First post”/);
  assert.doesNotMatch(hero, /Second post|Other announcements|<details/);
  const history = renderToStaticMarkup(createElement(EventHistoryTable, {
    ...props, locale: 'en', announcements: [other, first], featuredPlanId: first.id,
  }));
  assert.doesNotMatch(history, /First post/);
  assert.match(history, /<span>Gemini reset<\/span><span class="[^"]*rounded-md[^"]*">Planned reset<\/span>/);
  assert.match(visibleText(history), /Gemini resetPlanned reset“Second post”[\s\S]*Manual reset opportunity issued/);
  assert.match(history, /text-zinc-400 dark:text-zinc-500[^"]*">“<\/span>Second post/);
  assert.equal(history.match(/data-reset-type="regular"/g)?.length, 1);
  assert.ok(history.includes(`dateTime="${other.announcedAt}"`));
  assert.ok(history.includes(`href="${other.sourceUrl}"`));
  assert.equal(visibleText(history).match(/[“”]/g)?.length, 2);
  assert.doesNotMatch(visibleText(renderHero({ ...first, text: ' ' }, 'en')), /“\s*”/);
});

test('history filters plans by platform, uses translated text and keeps combined posts in one row', () => {
  const done = { ...events[0], sourceType: 'x_post' as const, sourceUrl: 'https://x.com/test/status/4' };
  const combined = { ...plan, id: 'next:immediate', sourceUrl: done.sourceUrl };
  const other = { ...plan, id: 'other', sourceUrl: 'https://x.com/test/status/5', providerId: 'claude' as const };
  const history = renderToStaticMarkup(createElement(EventHistoryTable, {
    ...props, allEvents: [done], initialScope: 'current', announcements: [combined, other, plan],
  }));
  assert.equal(history.split(done.sourceUrl).length - 1, 1);
  assert.ok(!history.includes(other.sourceUrl));
  assert.match(visibleText(history), /Gemini 额度重置计划重置“明天发放机会。”/);
  assert.equal(history.match(/data-reset-type="regular"/g)?.length, 1);
});

test('scheduled manual resets retain both the planned and manual badges', () => {
  const history = renderToStaticMarkup(createElement(EventHistoryTable, {
    ...props, allEvents: [], announcements: [{ ...plan, resetType: 'banked' }],
  }));
  assert.match(visibleText(history), /Gemini 额度重置计划重置手动重置“明天发放机会。”/);
  assert.doesNotMatch(history, /data-reset-type="regular"/);
});

test('planned reset keeps one source link below the post without previous reset or deadline labels', () => {
  const hero = renderHero({ ...plan, product: 'GPT-6.3 Astra' }, 'zh');
  assert.doesNotMatch(hero, /GPT-6\.3 Astra|上次重置|距预计截止/);
  assert.match(hero, /明天发放机会。.*href="https:\/\/x\.com\/test\/status\/1".*查看原文/s);
  assert.equal(hero.split(plan.sourceUrl).length - 1, 1);
});

test('completed reset hides the title and keeps one source link below the post', () => {
  const completed: ResetEvent = {
    ...events[0], executionStatus: 'completed', sourceType: 'x_post',
    title: 'GPT-6.3 Astra 额度重置', note: '恢复到 100% 了。', sourceUrl: 'https://x.com/test/status/2',
  };
  const hero = renderHero([], 'zh', nowMs, [completed]);
  assert.doesNotMatch(hero, /GPT-6\.3 Astra/);
  assert.match(hero, /恢复到 100% 了。.*href="https:\/\/x\.com\/test\/status\/2".*查看原文/s);
  assert.equal(hero.split(completed.sourceUrl!).length - 1, 1);
});

test('hero replaces the historical post with a countdown, then waits for confirmation', () => {
  const hero = renderHero(plan, 'en');
  assert.match(hero, /18h 00m 00s/);
  assert.match(hero, /Expected by Dec 14, 4:00 PM \(PST\)/);
  assert.doesNotMatch(hero, /Last reset|until deadline|8 days ago/);
  assert.match(renderHero([], 'en'), /8 days ago/);
  assert.match(hero, /href="https:\/\/x.com\/test\/status\/1"/);
  assert.doesNotMatch(hero, /Immediate reset|Choose when to use it/);
  assert.match(renderHero({ ...plan, scheduleType: 'exact' }, 'en'), /Reset in/);
  assert.equal(countdownText(1, 'zh'), '00时 00分 01秒');
  const expired = renderHero(plan, 'en', Date.parse(plan.scheduledFor!));
  assert.match(expired, /Awaiting confirmation/);
  assert.doesNotMatch(expired, /role="timer"|Just now/);
  assert.doesNotMatch(renderHero({ ...plan, scheduledFor: null }, 'en'), /role="timer"/);
  const vague = { ...plan, scheduledFor: null, scheduleType: 'approximate' as const };
  assert.match(renderHero({ ...vague, scheduledDate: '2026-12-14' }, 'en'), /Reset expected tomorrow/);
  assert.match(renderHero({ ...vague, scheduledDate: 'invalid' }, 'en'), /Planned reset/);
});

test('an estimated repeat shows a labelled countdown and waits for confirmation after the estimate', () => {
  const repeat = { ...plan, scheduleType: 'approximate' as const, scheduledFor: '2026-12-30T00:00:00.000Z' };
  const target = Date.parse(repeat.scheduledFor);
  const display = resetDisplay(providersById.gemini, null, [repeat], target - 60000, 'zh', 'source');
  assert.match(display.exact, /预计重置时间/);
  assert.match(display.compact!, /^≈ /);
  assert.equal(display.countdown, target);
  assert.match(renderHero(repeat, 'en', target - 60000, []), /Estimated for/);
  assert.match(renderHero(repeat, 'en', target, []), /Awaiting confirmation/);
});

test('a completion and next plan from the same post show the next deadline in overview and hero', () => {
  const announcedAt = '2026-12-27T01:21:52.000Z';
  const now = Date.parse('2026-12-27T02:00:00Z');
  const scheduledFor = '2026-12-28T00:00:00.000Z';
  const next = { ...plan, announcedAt, scheduledFor, id: 'next:original' };
  const done = { ...events[0], id: 'original', timestamp: announcedAt, sourceUrl: plan.sourceUrl, executionStatus: 'completed' as const };
  const display = resetDisplay(providersById.gemini, done, [next], now, 'en', 'source');
  assert.equal(display.compact, 'By Dec 27, 4 PM');
  assert.equal(display.timestamp, scheduledFor);
  const hero = renderHero(next, 'en', now, [done]);
  assert.match(hero, /22h 00m 00s/);
  assert.match(hero, /Expected by Dec 27, 4:00 PM \(PST\)/);
  assert.match(renderHero(next, 'zh', Date.parse(scheduledFor), [done]), /等待确认/);
  assert.equal(resetDisplay(providersById.gemini, { ...done, sourceUrl: 'other' }, [next], now, 'en', 'source').plan, undefined);
  assert.equal(resetDisplay(providersById.gemini, { ...done, timestamp: new Date(now).toISOString() }, [next], now, 'en', 'source').plan, undefined);
});

test('overview and hero prioritize newer execution updates and keep other providers separate', () => {
  const display = (event: ResetEvent | null, at = nowMs) =>
    resetDisplay(providersById.gemini, event, [plan], at, 'en', 'source');
  assert.match(display(null).compact!, /^By Dec 14, 4 PM$/);
  const update = { ...events[0], timestamp: new Date(nowMs).toISOString() };
  assert.equal(display({ ...update, executionStatus: 'in_progress' }).primary, 'Resetting…');
  const done = { ...update, executionStatus: 'completed' as const };
  assert.equal(display(done).primary, 'Just now');
  assert.equal(display(done, nowMs + 60_000).primary, '1 min ago');
  assert.equal(resetDisplay(providersById.claude, null, [plan], nowMs, 'en', 'local').plan, undefined);
});
