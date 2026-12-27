import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHeatmapGrid,
  computeProviderStats,
  filterResetEvents,
  formatRelativeDuration,
  formatTimestampForZone,
  formatFullDateLabel,
  validateSubscriptionInput,
} from './resetAnalytics';
import { DEFAULT_LOCALE, INTL_LOCALES, LOCALE_OPTIONS, TRANSLATIONS, pickLocalized, resolveLocale } from '../i18n/translations';
import { BROWSER_PUSH_TEXT } from '../i18n/browserPush';
import { DATA_LABELS } from '../i18n/dataLabels';
import { FORMATTING_TEXT, heatmapUnit } from '../i18n/formatting';
import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { INITIAL_PROVIDERS, generateSeedEvents } from '../data/seedProviders';
import type { ResetEvent } from '../types/monitor';

const NOW = Date.parse('2026-12-03T12:00:00.000Z');

const SAMPLE_EVENTS: ResetEvent[] = [
  {
    id: 'e1',
    providerId: 'chatgpt',
    timestamp: '2026-10-01T12:00:00.000Z',
    type: 'regular',
    title: 'Codex weekly quota cleared early',
    note: 'Plus and Pro users received a fresh weekly quota',
    titleI18n: {
      en: 'Codex weekly quota cleared early',
      zh: 'Codex 每周限额提前刷新',
      ja: 'Codex 週次枠の早期リセット',
    },
    sourceHandle: '@thsottiaux',
    affectedPlans: ['Plus', 'Pro'],
  },
  {
    id: 'e2',
    providerId: 'chatgpt',
    timestamp: '2026-11-10T12:00:00.000Z',
    type: 'banked',
    title: 'Outage rollover credit',
    note: 'Bonus 5-hour window restored',
    sourceHandle: '@thsottiaux',
    affectedPlans: ['Pro'],
  },
  {
    id: 'e3',
    providerId: 'chatgpt',
    timestamp: '2026-12-03T08:00:00.000Z',
    type: 'regular',
    title: 'Codex regular limit reset',
    note: 'All subscription tiers refreshed',
    sourceHandle: '@thsottiaux',
    affectedPlans: ['Plus', 'Pro', 'Team'],
  },
];

test('resolveLocale supports language and region tags while distinguishing Chinese scripts', () => {
  assert.equal(DEFAULT_LOCALE, 'en');
  assert.equal(resolveLocale(undefined), 'en');
  assert.equal(resolveLocale('de'), 'en');
  assert.equal(resolveLocale('zh-CN'), 'zh');
  assert.equal(resolveLocale('zh'), 'zh');
  assert.equal(resolveLocale('ja-JP'), 'ja');
  for (const tag of ['zh-TW', 'ZH_tw', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-HK']) {
    assert.equal(resolveLocale(tag), 'zh-TW', tag);
  }
  assert.equal(resolveLocale('zh-Hans-HK'), 'zh');
  for (const [tag, expected] of [
    ['ko-KR', 'ko'], [' fr-CA ', 'fr'], ['es-MX', 'es'], ['pt-BR', 'pt'], ['pt-PT', 'pt'],
    ['ru-RU', 'ru'], [' RU_ru ', 'ru'], ['ru-KZ', 'ru'],
  ] as const) {
    assert.equal(resolveLocale(tag), expected);
  }
  assert.equal(
    pickLocalized('fallback', SAMPLE_EVENTS[0].titleI18n, 'ja'),
    'Codex 週次枠の早期リセット'
  );
  assert.ok(LOCALE_OPTIONS.every((opt) => opt.nativeLabel.length > 0 && opt.shortCode.length >= 2));
});

test('all nine languages have complete interface dictionaries and localized helpers', () => {
  function paths(value: unknown, prefix = ''): string[] {
    if (typeof value === 'string') return [prefix];
    return Object.entries(value as Record<string, unknown>)
      .flatMap(([key, item]) => paths(item, `${prefix}.${key}`)).sort();
  }
  assert.equal(LOCALE_OPTIONS.length, 9);
  assert.equal(new Set(LOCALE_OPTIONS.map((option) => option.id)).size, 9);
  for (const { id, htmlLang } of LOCALE_OPTIONS) {
    assert.deepEqual(paths(TRANSLATIONS[id]), paths(TRANSLATIONS.en), id);
    assert.deepEqual(paths(BROWSER_PUSH_TEXT[id]), paths(BROWSER_PUSH_TEXT.en), id);
    assert.deepEqual(paths(DATA_LABELS[id]), paths(DATA_LABELS.en), id);
    assert.deepEqual(paths(FORMATTING_TEXT[id]), paths(FORMATTING_TEXT.en), id);
    assert.doesNotThrow(() => new Intl.Locale(htmlLang));
    assert.equal(resolveLocale(id), id);
  }
});

test('Russian heatmap counts use the correct noun forms, including teens', () => {
  const counts = [1, 2, 5, 11, 14, 21, 22];
  assert.deepEqual(counts.map(n => heatmapUnit('ru', n, 'events', '')), ['событие', 'события', 'событий', 'событий', 'событий', 'событие', 'события']);
  assert.deepEqual(counts.map(n => heatmapUnit('ru', n, 'resets', '')), ['сброс', 'сброса', 'сбросов', 'сбросов', 'сбросов', 'сброс', 'сброса']);
});

test('new languages localize durations, dates, calendar months and validation errors', () => {
  for (const locale of ['zh-TW', 'ko', 'fr', 'es', 'pt', 'ru'] as const) {
    const text = FORMATTING_TEXT[locale];
    assert.equal(formatRelativeDuration('invalid', NOW, locale), text.unknown);
    assert.equal(formatRelativeDuration(new Date(NOW + 1000).toISOString(), NOW, locale), text.justNow);
    assert.equal(formatRelativeDuration('2026-12-03T11:59:30Z', NOW, locale), text.justNow);
    for (const [value, unit, ms] of [
      [1, 'minute', 60_000], [4, 'hour', 3_600_000], [2, 'day', 86_400_000], [2, 'month', 30 * 86_400_000],
    ] as const) {
      const result = formatRelativeDuration(new Date(NOW - value * ms).toISOString(), NOW, locale);
      const expected = locale === 'zh-TW'
        ? ({ minute: '1 分鐘前', hour: '4 小時前', day: '2 天前', month: '2 個月前' }[unit])
        : new Intl.RelativeTimeFormat(INTL_LOCALES[locale], { numeric: 'always' }).format(-value, unit);
      assert.equal(result, expected, `${locale}/${unit}`);
    }
    const date = new Date(2026, 11, 3, 12);
    assert.notEqual(formatFullDateLabel(date, locale), formatFullDateLabel(date, 'en'));
    const grid = buildHeatmapGrid(SAMPLE_EVENTS, NOW, 26, locale);
    const december = locale === 'zh-TW' ? '12月'
      : new Intl.DateTimeFormat(INTL_LOCALES[locale], { month: 'short' }).format(date);
    assert.ok(grid.monthLabels.some((item) => item.label === december), locale);
    assert.ok(formatTimestampForZone(date.toISOString(), 'local', 'America/Los_Angeles', 'PST', locale).includes(text.localTime));
    assert.equal(validateSubscriptionInput('browser', '', [], locale).error, text.validation.providers);
    assert.equal(validateSubscriptionInput('telegram', '', ['chatgpt'], locale).error, text.validation.telegramRequired);
    assert.equal(validateSubscriptionInput('telegram', 'bad', ['chatgpt'], locale).error, text.validation.telegramInvalid);
    assert.equal(validateSubscriptionInput('slack', '', ['chatgpt'], locale).error, text.validation.webhookRequired);
    assert.equal(validateSubscriptionInput('slack', 'ftp://example.com', ['chatgpt'], locale).error, text.validation.webhookProtocol);
    assert.equal(validateSubscriptionInput('slack', 'bad', ['chatgpt'], locale).error, text.validation.urlInvalid);
    assert.equal(validateSubscriptionInput('browser', '', ['chatgpt'], locale).valid, true);
  }
});

test('localized event selection falls back to English and search includes every language', () => {
  const titleI18n = {
    en: 'Reset', zh: '重置', ja: 'リセット', 'zh-TW': '重設',
    ko: '초기화', fr: 'Réinitialisation', es: 'Reinicio', pt: 'Reposição', ru: 'Сброс',
  };
  const event = { ...SAMPLE_EVENTS[0], titleI18n, noteI18n: { ...titleI18n, fr: 'Détails uniques' } };
  for (const locale of ['zh-TW', 'ko', 'fr', 'es', 'pt', 'ru'] as const) {
    assert.equal(pickLocalized('fallback', titleI18n, locale), titleI18n[locale]);
    assert.equal(pickLocalized('fallback', SAMPLE_EVENTS[0].titleI18n, locale), SAMPLE_EVENTS[0].titleI18n!.en);
    assert.equal(filterResetEvents([event], { providerId: 'all', query: titleI18n[locale] }).length, 1);
  }
  assert.equal(filterResetEvents([event], { providerId: 'all', query: 'détails uniques' }).length, 1);
});

test('platform descriptions and demo history are translated in every supported language', () => {
  const content = [
    ...INITIAL_PROVIDERS.flatMap((provider) => [provider.descriptionI18n, provider.resetCadenceHintI18n]),
    ...generateSeedEvents(NOW).flatMap((event) => [event.titleI18n, event.noteI18n]),
  ];
  for (const localized of content) {
    for (const { id } of LOCALE_OPTIONS) {
      assert.ok(localized?.[id]?.trim(), `Missing ${id} translation for ${localized?.en}`);
    }
  }
});

test('formatRelativeDuration returns accurate English, Chinese, and Japanese relative durations', () => {
  assert.equal(formatRelativeDuration('2026-12-03T11:59:30.000Z', NOW, 'en'), 'Just now');
  assert.equal(formatRelativeDuration('2026-12-03T11:35:00.000Z', NOW, 'en'), '25 mins ago');
  assert.equal(formatRelativeDuration('2026-12-03T08:00:00.000Z', NOW, 'en'), '4 hours ago');
  assert.equal(formatRelativeDuration('2026-12-01T12:00:00.000Z', NOW, 'en'), '2 days ago');

  assert.equal(formatRelativeDuration('2026-12-03T08:00:00.000Z', NOW, 'zh'), '4 小时前');
  assert.equal(formatRelativeDuration('2026-12-03T08:00:00.000Z', NOW, 'ja'), '4時間前');
});

test('formatTimestampForZone switches between local and source timezones across locales', () => {
  const enLocal = formatTimestampForZone(
    '2026-12-03T08:00:00.000Z',
    'local',
    'America/Los_Angeles',
    'PST',
    'en'
  );
  const enSource = formatTimestampForZone(
    '2026-12-03T08:00:00.000Z',
    'source',
    'America/Los_Angeles',
    'PST',
    'en'
  );
  const zhLocal = formatTimestampForZone(
    '2026-12-03T08:00:00.000Z',
    'local',
    'America/Los_Angeles',
    'PST',
    'zh'
  );
  assert.ok(enLocal.includes('Local time'));
  assert.ok(enSource.includes('PST'));
  assert.ok(zhLocal.includes('本地时间'));
});

test('computeProviderStats calculates counts, avg interval, and longest wait accurately', () => {
  const stats = computeProviderStats(SAMPLE_EVENTS, NOW);
  assert.equal(stats.totalResets, 3);
  assert.equal(stats.regularCount, 2);
  assert.equal(stats.bankedCount, 1);
  assert.equal(stats.avgIntervalDays, 31.4);
  assert.equal(stats.longestWaitDays, 40);
  assert.equal(stats.latestEvent?.id, 'e3');
});

test('buildHeatmapGrid produces 26 weeks x 7 days with English month labels by default', () => {
  const grid = buildHeatmapGrid(SAMPLE_EVENTS, NOW, 26, 'en');
  assert.equal(grid.weeks.length, 26);
  for (const week of grid.weeks) {
    assert.equal(week.length, 7);
  }
  assert.equal(grid.totalEventsInRange, 3);
  assert.ok(grid.monthLabels.some((m) => m.label === 'Dec'));

  const zhGrid = buildHeatmapGrid(SAMPLE_EVENTS, NOW, 26, 'zh');
  assert.ok(zhGrid.monthLabels.some((m) => m.label === '12月'));
});

test('heatmap preserves immediate, banked and mixed days and counts both types in totals', () => {
  const mixed: ResetEvent[] = [...SAMPLE_EVENTS, {
    ...SAMPLE_EVENTS[2], id: 'banked-same-day', type: 'banked',
  }];
  const grid = buildHeatmapGrid(mixed, NOW, 26);
  const cells = grid.weeks.flat();
  const both = cells.find((cell) => cell.events.some((event) => event.id === 'banked-same-day'))!;
  assert.equal(both.primaryType, 'mixed');
  assert.equal(both.regularCount, 1);
  assert.equal(both.bankedCount, 1);
  assert.equal(both.count, 2);
  assert.equal(cells.find((cell) => cell.events.some((event) => event.id === 'e1'))?.primaryType, 'regular');
  assert.equal(cells.find((cell) => cell.events.some((event) => event.id === 'e2'))?.primaryType, 'banked');
  assert.equal(grid.totalEventsInRange, 4);
  assert.equal(computeProviderStats(mixed, NOW).totalResets, 4);
  assert.deepEqual(filterResetEvents(mixed, { providerId: 'all', type: 'banked', query: '' })
    .map((event) => event.id), ['banked-same-day', 'e2']);
  for (const { id: locale } of LOCALE_OPTIONS) {
    for (const text of Object.values(RESET_TYPE_LABELS[locale])) assert.ok(text.length > 0);
  }
});

test('validateSubscriptionInput enforces channel-specific formats in English and Chinese', () => {
  const missingProvider = validateSubscriptionInput('feishu', 'https://hooks.example.com/reset', [], 'en');
  assert.equal(missingProvider.valid, false);
  assert.ok(missingProvider.error?.includes('select at least one'));

  for (const channel of ['feishu', 'dingtalk', 'slack'] as const) {
    assert.equal(validateSubscriptionInput(channel, 'https://hooks.example.com/reset', ['gemini', 'grok'], 'en').valid, true);
    assert.equal(validateSubscriptionInput(channel, 'bad', ['chatgpt'], 'zh').valid, false);
    assert.equal(validateSubscriptionInput(channel, 'javascript:alert(1)', ['chatgpt'], 'en').valid, false);
    assert.equal(validateSubscriptionInput(channel, '', ['chatgpt'], 'ja').valid, false);
  }
  assert.equal(validateSubscriptionInput('telegram', '@alice_dev', ['claude'], 'en').valid, true);
});

test('filterResetEvents matches localized i18n titles and sorts newest first', () => {
  const mixed: ResetEvent[] = [
    ...SAMPLE_EVENTS,
    {
      id: 'c1',
      providerId: 'claude',
      timestamp: '2026-12-03T10:00:00.000Z',
      type: 'banked',
      title: 'Claude Pro 5-hour window unlocked early',
      note: 'Anthropic restored capacity',
      sourceHandle: '@lydiahallie',
      affectedPlans: ['Pro', 'Max'],
    },
    {
      id: 'g1',
      providerId: 'grok',
      timestamp: '2026-12-03T11:00:00.000Z',
      type: 'regular',
      title: 'Grok DeepSearch daily limit reset',
      note: 'SuperGrok and X Premium+ quotas refreshed',
      sourceHandle: '@bot',
      affectedPlans: ['SuperGrok', 'X Premium+'],
    },
  ];

  const onlyClaude = filterResetEvents(mixed, { providerId: 'claude', type: 'all', query: '' });
  assert.equal(onlyClaude.length, 1);
  assert.equal(onlyClaude[0].id, 'c1');

  const onlyGrok = filterResetEvents(mixed, { providerId: 'grok', type: 'all', query: '' });
  assert.equal(onlyGrok.length, 1);
  assert.equal(onlyGrok[0].id, 'g1');

  const zhQueryMatch = filterResetEvents(mixed, { providerId: 'all', type: 'all', query: '提前刷新' });
  assert.equal(zhQueryMatch.length, 1);
  assert.equal(zhQueryMatch[0].id, 'e1');
});
