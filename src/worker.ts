import { DATA_LABELS } from './i18n/dataLabels';
import { LOCALE_OPTIONS, pickLocalized, resolveLocale } from './i18n/translations';
import { escapeHtml } from './seo/html';
import { isPublicPost, postStatus } from './seo/posts';
import { assetPath, pagePath, PROVIDER_IDS, providerFromPath, type PageId } from './seo/routes';
import type { Locale, MonitorSnapshot, ResetEvent } from './types/monitor';

interface Env { ASSETS: { fetch(request: Request): Promise<Response> } }
interface Context { waitUntil(task: Promise<unknown>): void }

type PublicEvent = Pick<ResetEvent, 'providerId' | 'timestamp'> & { sourceUrl: string; titles: Record<string, string> };

// Never cache the personalized snapshot. Keep only dated, attributed posts.
export function publicEvents(snapshot: MonitorSnapshot): PublicEvent[] {
  if (snapshot.demoMode !== false || snapshot.dataSource !== 'remote-api'
    || !Array.isArray(snapshot.events) || !Array.isArray(snapshot.providers)) return [];
  const results: PublicEvent[] = [];
  for (const providerId of PROVIDER_IDS) {
    if (!snapshot.providers.some(p => p.id === providerId && p.dataMode === 'live')) continue;
    const posts = snapshot.events.filter(event => event.providerId === providerId).filter(isPublicPost)
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)).slice(0, 5);
    for (const { timestamp, title, titleI18n, sourceUrl } of posts) {
      const titles = Object.fromEntries(LOCALE_OPTIONS.map(({ id }) => {
        const text = pickLocalized(title, titleI18n, id);
        return [id, typeof text === 'string' ? text : title];
      }));
      results.push({ providerId, timestamp: new Date(timestamp).toISOString(), titles, sourceUrl });
    }
  }
  return results.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

async function readPosts(origin: string, api: string, ctx: Context): Promise<PublicEvent[]> {
  const cache = await caches.open('public-reset-posts-v1');
  const key = `${origin}/_public-posts?api=${encodeURIComponent(api)}`;
  const cached = await cache.match(key);
  if (cached) return cached.json();
  const response = await fetch(`${api}/api/monitor/snapshot`, {
    headers: { 'X-Client-Id': crypto.randomUUID() }, signal: AbortSignal.timeout(1500), redirect: 'manual',
  });
  if (!response.ok) return [];
  const posts = publicEvents(await response.json());
  ctx.waitUntil(cache.put(key, Response.json(posts, { headers: { 'Cache-Control': 'public, max-age=60' } })));
  return posts;
}

export function recentPosts(posts: PublicEvent[], page: PageId, locale: Locale): string {
  // Keep all four products visible on the homepage, even during a burst of Codex posts.
  const items = page ? posts.filter(event => event.providerId === page).slice(0, 5)
    : posts.filter((event, i) => posts.findIndex(item => item.providerId === event.providerId) === i);
  if (!items.length) return '';
  const rows = items.map(({ timestamp, titles, sourceUrl }) => {
    const date = timestamp.slice(0, 16).replace('T', ' ');
    return `<li class="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"><time datetime="${timestamp}" class="font-mono-tabular text-xs">${date} UTC</time><span>${escapeHtml(titles[locale])}</span><a class="underline" href="${escapeHtml(sourceUrl)}">${escapeHtml(DATA_LABELS[locale].sourcePost)}</a></li>`;
  });
  const status = page ? `<p class="text-sm">${escapeHtml(postStatus(items[0].timestamp, locale, Date.now()))}</p>` : '';
  return `${status}<ol class="divide-y divide-zinc-200 text-sm">${rows.join('')}</ol>`;
}

export default {
  async fetch(request: Request, env: Env, ctx: Context) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/_lang/')) return new Response('Not found', { status: 404 });
    const page = providerFromPath(url.pathname);
    if (url.pathname !== pagePath(page, 'en') || !['GET', 'HEAD'].includes(request.method)) {
      return env.ASSETS.fetch(request);
    }
    const locale = resolveLocale(url.searchParams.get('lang'));
    const asset = await env.ASSETS.fetch(new Request(new URL(assetPath(page, locale), url)));
    if (!asset.ok) return asset;
    const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' };
    if (request.method === 'HEAD') return new Response(null, { headers });
    const html = await asset.text();
    const api = html.match(/data-feed="(https:\/\/[a-z0-9.:-]+)"/)?.[1];
    if (api) {
      try {
        const posts = await readPosts(url.origin, api, ctx);
        const history = recentPosts(posts, page, locale);
        return new Response(html.replace('<div id="recent-posts"></div>', () => history), { headers });
      } catch (error) {
        // An unavailable feed must not prevent access to the guides or the client app.
        console.warn('Could not load recent public posts.', error instanceof Error ? error.message : 'Unknown error');
      }
    }
    return new Response(html, { headers });
  },
};
