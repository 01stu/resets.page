import { DATA_LABELS } from './i18n/dataLabels';
import { resolveLocale } from './i18n/translations';
import { monthOf, monthsOf, publicArchive, recentAnnouncements, type Archive, type ArchiveEvent } from './seo/archive';
import { resourceHtml, sitemapEntries } from './seo/document';
import { escapeHtml } from './seo/html';
import { postStatus } from './seo/posts';
import { assetPath, pagePath, providerFromPath, resourceFromPath, SITE_ORIGIN, type PageId } from './seo/routes';
import type { Locale } from './types/monitor';

interface Env { ASSETS: { fetch(request: Request): Promise<Response> } }
interface Context { waitUntil(task: Promise<unknown>): void }

const htmlHeaders = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' };

async function readArchive(origin: string, api: string, ctx: Context): Promise<Archive | null> {
  if (!api) return null;
  try {
    const cache = await caches.open('public-reset-archive-v1');
    const key = `${origin}/_public-archive?api=${encodeURIComponent(api)}`;
    const cached = await cache.match(key);
    if (cached) return await cached.json();
    const response = await fetch(`${api}/api/monitor/snapshot`, {
      headers: { 'X-Client-Id': crypto.randomUUID() }, signal: AbortSignal.timeout(3000), redirect: 'manual',
    });
    if (!response.ok) return null;
    const archive = publicArchive(await response.json());
    if (archive) ctx.waitUntil(cache.put(key, Response.json(archive, { headers: { 'Cache-Control': 'public, max-age=60' } })));
    return archive;
  } catch (error) {
    console.warn('Could not load public history.', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

export function recentPosts(events: ArchiveEvent[], page: PageId, locale: Locale): string {
  // Community observations are labeled in the archive, never presented as announcements.
  const items = recentAnnouncements(events, page);
  if (!items.length) return '';
  const rows = items.map(({ timestamp, titles, sourceUrl }) => {
    const date = timestamp.slice(0, 16).replace('T', ' ');
    return `<li class="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"><time datetime="${timestamp}" class="font-mono-tabular text-xs">${date} UTC</time><span>${escapeHtml(titles[locale])}</span><a class="underline" href="${escapeHtml(sourceUrl)}">${escapeHtml(DATA_LABELS[locale].sourcePost)}</a></li>`;
  });
  const status = page ? `<p class="text-sm">${escapeHtml(postStatus(items[0].timestamp, locale, Date.now()))}</p>` : '';
  return `${status}<ol class="divide-y divide-zinc-200 text-sm">${rows.join('')}</ol>`;
}

function discoveryHeaders(path: string) {
  return {
    'Content-Type': `${path === '/sitemap.xml' ? 'application/xml' : 'text/plain'}; charset=utf-8`,
    'Cache-Control': 'public, max-age=60',
  };
}

async function discoveryFile(asset: Response, path: string, months: string[]) {
  if (!asset.ok || !months.length) return asset;
  const base = await asset.text();
  const body = path === '/sitemap.xml'
    ? base.replace('</urlset>', () => months.map(key => sitemapEntries(`history/${key}`)).join('\n') + '\n</urlset>')
    : base + '\n## Monthly reset history (UTC)\n\n' + months.map(key => `- [${key}](${SITE_ORIGIN}/history/${key})`).join('\n') + '\n';
  return new Response(body, { headers: discoveryHeaders(path) });
}

export default {
  async fetch(request: Request, env: Env, ctx: Context) {
    const url = new URL(request.url);
    const path = url.pathname;
    const head = request.method === 'HEAD';
    if (path.startsWith('/_lang/')) return new Response(null, { status: 404 });
    if (!head && request.method !== 'GET') return env.ASSETS.fetch(request);
    const resource = resourceFromPath(path);
    const locale = resolveLocale(url.searchParams.get('lang'));
    const discovery = ['/sitemap.xml', '/llms.txt', '/llms-full.txt'].includes(path);
    if (resource && path.endsWith('/')) {
      url.pathname = path.slice(0, -1);
      return Response.redirect(url, 308);
    }
    if (path.startsWith('/history/') && !resource) return new Response(null, { status: 404 });
    // The static file's ETag and length do not describe the live month links.
    if (discovery && head) return new Response(null, { headers: discoveryHeaders(path) });
    if ((resource && resource !== 'guides') || discovery) {
      const config = await env.ASSETS.fetch(new Request(new URL('/_lang/resources.json', url)));
      if (!config.ok) return config;
      const { template, feed }: { template: string; feed: string } = await config.json();
      const archive = await readArchive(url.origin, feed, ctx);
      const months = monthsOf(archive?.events ?? []);
      if (!resource) return discoveryFile(await env.ASSETS.fetch(new Request(url)), path, [...months.keys()]);
      const month = monthOf(resource);
      if (archive && month && !months.has(month)) return new Response(null, { status: 404 });
      // A failed feed is temporary. Do not tell crawlers that a real month has disappeared.
      const unavailable = !archive && resource !== 'sources' && !!feed;
      const headers = unavailable ? { ...htmlHeaders, 'Retry-After': '60', 'Cache-Control': 'no-store' } : htmlHeaders;
      return new Response(head ? null : resourceHtml(template, resource, locale, archive), {
        headers, status: unavailable ? 503 : 200,
      });
    }
    const page = resource ?? providerFromPath(path);
    if (path !== pagePath(page, 'en')) return env.ASSETS.fetch(request);
    const asset = await env.ASSETS.fetch(new Request(new URL(assetPath(page, locale), url)));
    if (!asset.ok) return asset;
    if (head) return new Response(null, { headers: htmlHeaders });
    const html = await asset.text();
    const api = html.match(/data-feed="(https:\/\/[a-z0-9.:-]+)"/)?.[1];
    if (!api || page === 'guides') return new Response(html, { headers: htmlHeaders });
    const archive = await readArchive(url.origin, api, ctx);
    const events = recentAnnouncements(archive?.events ?? [], page);
    const fallback = { events, checked: {}, syncedAt: archive?.syncedAt };
    const history = recentPosts(events, page, locale) + (events.length
      ? `<script id="public-archive" type="application/json">${JSON.stringify(fallback).replaceAll('<', '\\u003c')}</script>` : '');
    return new Response(html.replace('<div id="recent-posts"></div>', () => history), { headers: htmlHeaders });
  },
};
