import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PageHeading, ResetGuideFaq } from '../components/ResetGuideFaq';
import { INITIAL_PROVIDERS } from '../data/seedProviders';
import { LOCALE_OPTIONS } from '../i18n/translations';
import type { MonitorSnapshot, ResetEvent } from '../types/monitor';
import worker, { publicEvents, recentPosts } from '../worker';
import { escapeHtml } from './html';
import { headTags, pageInfo } from './pageInfo';
import { postStatus } from './posts';
import { assetPath, pagePath, PROVIDER_IDS, providerFromPath, SITE_ORIGIN } from './routes';

test('all 40 pages have distinct titles, canonical URLs, assets and reciprocal language links', () => {
  const canonicalUrls = new Set<string>();
  const titles = new Set<string>();
  const assets = new Set<string>();
  const config = JSON.parse(readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8'));
  for (const page of [null, ...PROVIDER_IDS]) {
    const english = pagePath(page, 'en');
    assert.ok(config.assets.run_worker_first.includes(english));
    for (const { id: locale, htmlLang } of LOCALE_OPTIONS) {
      const info = pageInfo(page, locale);
      const url = new URL(info.canonical);
      assert.equal(url.origin, SITE_ORIGIN);
      assert.equal(providerFromPath(url.pathname), page);
      assert.equal(url.searchParams.get('lang') ?? 'en', locale);
      assert.equal(info.lang.htmlLang, htmlLang);
      assert.equal(info.alternates.length, 9);
      for (const alt of LOCALE_OPTIONS) {
        assert.equal(info.alternates.find(a => a.hrefLang === alt.htmlLang)?.href, SITE_ORIGIN + pagePath(page, alt.id));
      }
      assert.equal(info.alternates.find(a => a.hrefLang === 'x-default')?.href, SITE_ORIGIN + english);
      canonicalUrls.add(info.canonical);
      titles.add(info.title);
      assets.add(assetPath(page, locale));
    }
  }
  assert.equal(pagePath('chatgpt', 'en'), '/codex-reset');
  assert.equal(canonicalUrls.size, 40);
  assert.equal(titles.size, 40);
  assert.equal(assets.size, 40);
});

test('page titles, cited links and structured answers match visible content in every language', () => {
  for (const page of [null, ...PROVIDER_IDS]) {
    for (const { id: locale } of LOCALE_OPTIONS) {
      const props = { page, locale };
      const html = renderToStaticMarkup(createElement(PageHeading, props))
        + renderToStaticMarkup(createElement(ResetGuideFaq, props));
      const { tags } = headTags(page, locale);
      const graph = JSON.parse(tags.find(tag => tag.tag === 'script')!.text!)['@graph'];
      const doc = graph.find((item: { '@type': string }) => item['@type'] === 'WebPage');
      assert.equal(doc.url, tags.find(tag => tag.attrs.rel === 'canonical')?.attrs.href);
      assert.equal(doc.url, tags.find(tag => tag.attrs.property === 'og:url')?.attrs.content);
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.ok(html.includes(escapeHtml(doc.name)));
      assert.ok(html.includes(escapeHtml(doc.description)));
      for (const url of doc.citation ?? []) assert.ok(html.includes(`href="${url}"`));
      const faq = graph.find((item: { '@type': string }) => item['@type'] === 'FAQPage');
      for (const question of faq.mainEntity) {
        assert.ok(html.includes(escapeHtml(question.name)));
        assert.ok(html.includes(escapeHtml(question.acceptedAnswer.text)));
      }
    }
  }
});

function post(day: number, overrides: Partial<ResetEvent> = {}): ResetEvent {
  return {
    id: `id-${day}`, providerId: 'chatgpt', timestamp: `2026-05-0${day}T06:30:00Z`,
    title: `Codex reset ${day}`, type: 'regular', note: 'not for caching', affectedPlans: [],
    sourceType: 'x_post', sourceHandle: '@example', sourceUrl: `https://x.com/example/status/${day}`,
    ...overrides,
  };
}

function snapshot(events: ResetEvent[]): MonitorSnapshot {
  return {
    events, dataSource: 'remote-api', demoMode: false, lastSyncedAt: '2026-05-10T00:00:00Z',
    providers: INITIAL_PROVIDERS.map(provider => ({ ...provider, dataMode: 'live' })),
    subscriptions: [], thankedProviderIds: ['grok'], beggedProviderIds: ['gemini'],
  };
}

test('the edge cache excludes demo data, personal fields, observations and invalid source URLs', () => {
  const data = snapshot([
    post(1), post(2, { sourceType: 'observed' }), post(3, { timestamp: 'invalid' }),
    post(4, { sourceUrl: 'https://example.org/post' }), post(5, { sourceUrl: 'https://x.com/a/status/5?private=1' }),
    post(6, { providerId: 'claude' }),
  ]);
  data.providers.find(p => p.id === 'claude')!.dataMode = 'demo';
  const posts = publicEvents(data);
  assert.equal(posts.length, 1);
  assert.deepEqual(Object.keys(posts[0]).sort(), ['providerId', 'sourceUrl', 'timestamp', 'titles']);
  assert.doesNotMatch(JSON.stringify(posts), /not for caching|subscriptions|thankedProviderIds|beggedProviderIds/);
  assert.deepEqual(publicEvents({ ...data, demoMode: true }), []);
  assert.deepEqual(publicEvents({ ...data, dataSource: 'local-adapter' }), []);
});

test('recent posts show five per product, one per product on the homepage, localized and escaped', () => {
  const posts = publicEvents(snapshot([
    ...[2, 4, 5, 1, 6, 3].map(day => post(day)),
    post(1, { providerId: 'gemini', titleI18n: { en: 'Gemini', zh: '额度 <b> & "重置"', ja: 'Gemini' } }),
  ]));
  const codex = recentPosts(posts, 'chatgpt', 'en');
  assert.equal(codex.match(/<time /g)?.length, 5);
  assert.ok(codex.indexOf('reset 6') < codex.indexOf('reset 5'));
  assert.doesNotMatch(codex, /reset 1|Gemini/);
  const home = recentPosts(posts, null, 'zh');
  assert.equal(home.match(/<time /g)?.length, 2);
  assert.match(home, /额度 &lt;b&gt; &amp; &quot;重置&quot;/);
  assert.doesNotMatch(home, /<b>/);
  assert.equal(recentPosts(posts, 'grok', 'en'), '');
});

test('today refers to the UTC day of the logged post, including near midnight', () => {
  const timestamp = '2026-05-01T19:00:00-05:00';
  assert.equal(postStatus(timestamp, 'en', Date.parse('2026-05-02T00:01:00Z')), 'Reset post recorded today (UTC)');
  assert.match(postStatus(timestamp, 'zh', Date.parse('2026-05-03T00:00:00Z')), /尚未收录/);
  assert.equal(postStatus(timestamp, 'en', Date.parse('2026-05-01T23:59:59Z')), '');
  assert.doesNotMatch(recentPosts([], 'gemini', 'en'), /today/);
});

test('the Worker serves the localized guide even if the feed fails and rejects internal URLs', async t => {
  const html = '<h1>重置记录</h1><section data-feed="https://api.example.org"><div id="recent-posts"></div></section>';
  const env = { ASSETS: { async fetch(req: Request) {
    assert.equal(new URL(req.url).pathname, '/_lang/zh/gemini-reset');
    return new Response(html);
  } } };
  const ctx = { waitUntil() {} };
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', {
    configurable: true, value: { open: async () => ({ match: async () => undefined }) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'caches', original);
    else Reflect.deleteProperty(globalThis, 'caches');
  });
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const request = new Request(`${SITE_ORIGIN}/gemini-reset?lang=zh`);
  const response = await worker.fetch(request, env, ctx);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<h1>重置记录<\/h1>/);
  const head = await worker.fetch(new Request(request, { method: 'HEAD' }), env, ctx);
  assert.equal(await head.text(), '');
  assert.equal(mock.mock.callCount(), 1);
  const hidden = await worker.fetch(new Request(`${SITE_ORIGIN}/_lang/zh/gemini-reset.html`), env, ctx);
  assert.equal(hidden.status, 404);
});
