import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test, { type TestContext } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PageHeading, ResetGuideFaq } from '../components/ResetGuideFaq';
import { INITIAL_PROVIDERS } from '../data/seedProviders';
import { RESOURCES_TEXT } from '../i18n/resources';
import { LOCALE_OPTIONS } from '../i18n/translations';
import type { MonitorSnapshot, ResetEvent } from '../types/monitor';
import worker, { recentPosts } from '../worker';
import { monthsOf, publicArchive } from './archive';
import { resourceHtml } from './document';
import { escapeHtml } from './html';
import { headTags, pageInfo } from './pageInfo';
import { postStatus } from './posts';
import { assetPath, pagePath, PROVIDER_IDS, providerFromPath, RESOURCES, resourceFromPath, SITE_ORIGIN } from './routes';
import { savedPosts, savePosts } from '../services/savedPosts';

test('all fixed pages have distinct titles, canonical URLs, assets and reciprocal language links', () => {
  const canonicalUrls = new Set<string>();
  const titles = new Set<string>();
  const assets = new Set<string>();
  const config = JSON.parse(readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8'));
  for (const page of [null, ...PROVIDER_IDS, ...RESOURCES]) {
    const english = pagePath(page, 'en');
    assert.ok(config.assets.run_worker_first.includes(english));
    for (const { id: locale, htmlLang } of LOCALE_OPTIONS) {
      const info = pageInfo(page, locale);
      const url = new URL(info.canonical);
      assert.equal(url.origin, SITE_ORIGIN);
      assert.equal(resourceFromPath(url.pathname) ?? providerFromPath(url.pathname), page);
      assert.equal(url.searchParams.get('lang') ?? 'en', locale);
      assert.equal(info.lang.htmlLang, htmlLang);
      assert.equal(info.alternates.length, LOCALE_OPTIONS.length + 1);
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
  const total = (1 + PROVIDER_IDS.length + RESOURCES.length) * LOCALE_OPTIONS.length;
  assert.equal(canonicalUrls.size, total);
  assert.equal(titles.size, total);
  assert.equal(assets.size, total);
});

test('page titles, cited links and structured answers match visible content in every language', () => {
  for (const page of [null, ...PROVIDER_IDS]) {
    for (const { id: locale } of LOCALE_OPTIONS) {
      const props = { page, locale };
      const faqHtml = renderToStaticMarkup(createElement(ResetGuideFaq, props));
      const html = renderToStaticMarkup(createElement(PageHeading, props)) + faqHtml;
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
      const rows = [...faqHtml.matchAll(/<details\b[^>]*>(.*?)<\/details>/gs)];
      assert.equal(rows.length, 5, doc.url);
      assert.equal(faq.mainEntity.length, rows.length, doc.url);
      const names = new Set<string>();
      for (const [index, [, row]] of rows.entries()) {
        const { name, acceptedAnswer } = faq.mainEntity[index];
        assert.ok(name.trim() && acceptedAnswer.text.trim());
        assert.ok(row.includes(escapeHtml(name)));
        assert.ok(row.includes(`<p>${escapeHtml(acceptedAnswer.text)}</p>`));
        if (acceptedAnswer.citation) {
          assert.ok(doc.citation.includes(acceptedAnswer.citation));
          assert.ok(row.includes(`href="${acceptedAnswer.citation}"`));
        }
        names.add(name);
      }
      assert.equal(names.size, rows.length, doc.url);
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

const template = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('saved public announcements expire after a day and exclude visitor details and observations', () => {
  const data = snapshot([...Array.from({ length: 6 }, (_, i) => post(i + 1)), post(7, { sourceType: 'observed' })]);
  let raw = '';
  const store = { setItem: (_key: string, value: string) => { raw = value; }, getItem: () => raw };
  savePosts(publicArchive(data)!, store);
  const now = Date.parse(data.lastSyncedAt);
  assert.equal(savedPosts(store, now + 1)?.events.length, 5);
  assert.doesNotMatch(raw, /not for caching|subscriptions|thankedProviderIds|reset 7|reset 1/);
  assert.equal(savedPosts(store, now + 86400000), null);
  assert.equal(savedPosts({ getItem: () => '{broken' }), null);
  assert.equal(savedPosts({ getItem: () => { throw new Error('blocked'); } }), null);
});

test('dashboard fallback preserves localized posts and safely embeds only public fields', async t => {
  mockCache(t);
  const data = snapshot([post(1, { title: '</script><script>test()</script>' }), post(2, { sourceType: 'observed' })]);
  t.mock.method(globalThis, 'fetch', async () => Response.json(data));
  const env = { ASSETS: { fetch: async () => new Response('<section data-feed="https://api.example.org"><div id="recent-posts"></div></section>') } };
  const response = await worker.fetch(new Request(`${SITE_ORIGIN}/codex-reset?lang=zh`), env, { waitUntil() {} });
  const html = await response.text();
  assert.match(html, /查看原文/);
  assert.doesNotMatch(html, /<script>test|reset 2|subscriptions|not for caching|thankedProviderIds/);
  const initial = JSON.parse(html.match(/id="public-archive" type="application\/json">(.+?)<\/script>/)![1]);
  assert.equal(initial.syncedAt, new Date(data.lastSyncedAt).toISOString());
  assert.equal(initial.events.length, 1);
  assert.equal(initial.events[0].titles.en, data.events[0].title);
});

test('Claude and Sources link both accounts and show the last check covering both', () => {
  const data = snapshot([]);
  data.monitorSync = {
    source: 'x-llm', captureEnabled: true, analysisEnabled: true, analysisBacklog: 0,
    analysisReason: null, analysisFailed: false, lastAnalysisAt: null,
    accounts: ['lydiahallie', 'ClaudeDevs'].map((username, i) => ({
      providerId: 'claude', username, lastSuccessAt: `2026-05-01T00:0${i}:00Z`,
      stale: false, error: null, nextRetryAt: null,
    })),
  };
  const archive = publicArchive(data)!;
  assert.equal(archive.checked.claude, '2026-05-01T00:00:00.000Z');
  const heading = renderToStaticMarkup(createElement(PageHeading, { page: 'claude', locale: 'zh' }));
  const sources = resourceHtml(template, 'sources', 'zh', archive);
  for (const html of [heading, sources]) {
    assert.ok(html.includes('href="https://x.com/lydiahallie"'));
    assert.ok(html.includes('href="https://x.com/ClaudeDevs"'));
  }
});

test('all resource documents include localized navigation, one heading and matching structured data', () => {
  const archive = publicArchive(snapshot([post(1), post(2, { type: 'banked' })]))!;
  for (const page of [...RESOURCES, 'history/2026-05'] as const) {
    for (const { id: locale, htmlLang } of LOCALE_OPTIONS) {
      const html = resourceHtml(template, page, locale, page === 'guides' ? null : archive);
      const canonical = SITE_ORIGIN + pagePath(page, locale);
      assert.ok(html.includes(`<html lang="${htmlLang}">`));
      assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      const doc = JSON.parse(html.match(/type="application\/ld\+json">(.+?)<\/script>/)![1])['@graph'][1];
      assert.equal(doc.url, canonical);
      assert.equal(doc.inLanguage, htmlLang);
      assert.equal(doc['@type'], page === 'sources' ? 'AboutPage' : 'CollectionPage');
      const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
      assert.ok(body.includes(escapeHtml(doc.name)));
      assert.ok(body.includes(escapeHtml(doc.description)));
      for (const href of doc.citation ?? []) assert.ok(body.includes(`href="${href}"`));
      for (const alt of LOCALE_OPTIONS) {
        assert.ok(html.includes(`hreflang="${alt.htmlLang}" href="${SITE_ORIGIN + pagePath(page, alt.id)}"`));
      }
      const footer = html.match(/<footer\b.*?<\/footer>/s)![0];
      assert.doesNotMatch(footer, /<button/);
      assert.match(footer, /href="\/llms.txt"/);
      for (const id of RESOURCES) {
        assert.ok(footer.includes(`href="${pagePath(id, locale)}"`));
        assert.ok(footer.includes(`>${RESOURCES_TEXT[locale][id]}</a>`));
      }
      if (page === 'history') assert.ok(body.includes(`href="${pagePath('history/2026-05', locale)}"`));
      if (page === 'history/2026-05') {
        assert.equal(doc.description, RESOURCES_TEXT[locale].monthSummary(1, 1));
        assert.equal(doc.citation.length, 2);
      }
    }
  }
});

test('months use UTC, preserve cross-platform posts and exclude duplicates, future and scheduled events', () => {
  const data = snapshot([
    post(1, { timestamp: '2026-05-01T01:00:00+02:00' }),
    post(2, { type: 'banked', executionStatus: 'in_progress' }),
    post(2, { sourceUrl: 'https://twitter.com/example/status/2' }),
    post(2, { providerId: 'gemini' }),
    post(3, { sourceType: 'observed', sourceUrl: undefined }),
    post(4, { executionStatus: 'scheduled' as ResetEvent['executionStatus'] }),
    post(5, { timestamp: '2026-06-01T00:00:00Z' }),
  ]);
  const archive = publicArchive(data, Date.parse('2026-05-31T23:59:59Z'))!;
  const months = monthsOf(archive.events);
  assert.deepEqual([...months.keys()], ['2026-05', '2026-04']);
  assert.equal(months.get('2026-04')![0].timestamp, '2026-04-30T23:00:00.000Z');
  assert.equal(months.get('2026-05')!.length, 3);
  const html = resourceHtml(template, 'history/2026-05', 'zh', archive);
  assert.match(html, /共收录 3 条记录，其中立即重置 2 条，手动重置 1 条/);
  assert.match(html, /社区观察/);
  assert.equal(html.match(/data-reset-type="banked"/g)?.length, 1);
  assert.doesNotMatch(html, /Codex reset 1|2026-04-30|Codex reset 4|Codex reset 5/);
});

test('month data embedded in the document is safe to parse and excludes personal fields', () => {
  const title = '</script><script>test()</script> & $&';
  const data = snapshot([post(1, { title })]);
  data.subscriptions.push({
    id: 'visitor', channel: 'telegram', target: 'private-target', providerIds: ['grok'],
    enabled: true, createdAt: data.lastSyncedAt,
  });
  const html = resourceHtml(template, 'history/2026-05', 'en', publicArchive(data));
  assert.doesNotMatch(html, /<script>test|private-target|not for caching|thankedProviderIds|beggedProviderIds/);
  assert.ok(html.includes(escapeHtml(title)));
  const initial = html.match(/id="public-archive" type="application\/json">(.+?)<\/script>/)![1];
  assert.equal(JSON.parse(initial).events[0].titles.en, title);
});

test('the edge cache excludes demo data, personal fields and invalid URLs, and keeps observations out of recent posts', () => {
  const data = snapshot([
    post(1), post(2, { sourceType: 'observed' }), post(3, { timestamp: 'invalid' }),
    post(4, { sourceUrl: 'https://example.org/post' }), post(5, { sourceUrl: 'https://x.com/a/status/5?private=1' }),
    post(6, { providerId: 'claude' }),
  ]);
  data.providers.find(p => p.id === 'claude')!.dataMode = 'demo';
  const posts = publicArchive(data)!.events;
  assert.equal(posts.length, 2);
  assert.deepEqual(Object.keys(posts[0]).sort(), ['observed', 'providerId', 'sourceUrl', 'timestamp', 'titles', 'type']);
  assert.equal(posts[0].observed, true);
  assert.doesNotMatch(recentPosts(posts, null, 'en'), /reset 2/);
  assert.doesNotMatch(JSON.stringify(posts), /not for caching|subscriptions|thankedProviderIds|beggedProviderIds/);
  assert.equal(publicArchive({ ...data, demoMode: true }), null);
  assert.equal(publicArchive({ ...data, dataSource: 'local-adapter' }), null);
  assert.equal(publicArchive({ ...data, providers: [] }), null);
});

test('recent posts show five per product, one per product on the homepage, localized and escaped', () => {
  const posts = publicArchive(snapshot([
    ...[2, 4, 5, 1, 6, 3].map(day => post(day)),
    post(1, { providerId: 'gemini', titleI18n: { en: 'Gemini', zh: '额度 <b> & "重置"', ja: 'Gemini' } }),
  ]))!.events;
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

function mockCache(t: TestContext) {
  const cache = new Map<string, Response>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', {
    configurable: true, value: { open: async () => ({
      match: async (key: string) => cache.get(key)?.clone(),
      put: async (key: string, response: Response) => cache.set(key, response),
    }) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'caches', original);
    else Reflect.deleteProperty(globalThis, 'caches');
  });
  return cache;
}

test('the Worker serves the localized guide even if the feed fails and rejects internal URLs', async t => {
  const html = '<h1>重置记录</h1><section data-feed="https://api.example.org"><div id="recent-posts"></div></section>';
  const env = { ASSETS: { async fetch(req: Request) {
    assert.equal(new URL(req.url).pathname, '/_lang/zh/gemini-reset');
    return new Response(html);
  } } };
  const ctx = { waitUntil() {} };
  mockCache(t);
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

test('the Worker shares the public cache across the archive, sitemap and both LLM files', async t => {
  const cache = mockCache(t);
  const data = snapshot([post(1), post(2, { timestamp: '2026-02-01T00:00:00Z' })]);
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json(data));
  const env = { ASSETS: { async fetch(req: Request) {
    const path = new URL(req.url).pathname;
    if (path === '/_lang/resources.json') return Response.json({ template, feed: 'https://api.example.org' });
    if (path === '/sitemap.xml') return new Response('<urlset></urlset>');
    return new Response('# Resets.Page\n');
  } } };
  const get = (path: string, method = 'GET') =>
    worker.fetch(new Request(SITE_ORIGIN + path, { method }), env, { waitUntil() {} });
  const head = await get('/sitemap.xml', 'HEAD');
  assert.match(head.headers.get('Content-Type')!, /application\/xml/);
  assert.equal(await head.text(), '');
  assert.equal(mock.mock.callCount(), 0);
  assert.equal((await get('/_lang/resources.json')).status, 404);
  assert.equal((await get('/history/2026-13')).status, 404);
  const redirect = await get('/history/2026-05/?lang=zh');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('Location'), SITE_ORIGIN + '/history/2026-05?lang=zh');
  assert.equal((await get('/history/2026-03')).status, 404);
  assert.match(await (await get('/history?lang=zh')).text(), /href="\/history\/2026-02\?lang=zh"/);
  assert.match(await (await get('/history/2026-05')).text(), /Codex reset 1/);
  assert.equal(await (await get('/history/2026-05', 'HEAD')).text(), '');
  const xml = await (await get('/sitemap.xml')).text();
  assert.equal(xml.match(/<loc>/g)?.length, LOCALE_OPTIONS.length * 2);
  for (const month of ['2026-05', '2026-02']) {
    for (const opt of LOCALE_OPTIONS) {
      assert.ok(xml.includes(`<loc>${SITE_ORIGIN + pagePath(`history/${month}`, opt.id)}</loc>`));
    }
  }
  for (const file of ['/llms.txt', '/llms-full.txt']) {
    const text = await (await get(file)).text();
    assert.match(text, /# Resets.Page/);
    assert.match(text, /history\/2026-05/);
    assert.match(text, /history\/2026-02/);
    assert.doesNotMatch(text, /history\/2026-03/);
  }
  assert.equal(mock.mock.callCount(), 1);
  const cached = [...cache.values()][0];
  assert.match(cached.headers.get('Cache-Control')!, /max-age=60/);
  assert.doesNotMatch(await cached.text(), /subscriptions|not for caching/);

  cache.clear();
  mock.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  for (const path of ['/history', '/history/2026-05']) {
    const failed = await get(path);
    assert.equal(failed.status, 503);
    assert.equal(failed.headers.get('Retry-After'), '60');
    assert.doesNotMatch(await failed.text(), /id="public-archive"/);
  }
  assert.equal((await get('/sources')).status, 200);
  assert.equal(cache.size, 0);
});
