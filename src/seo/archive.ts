import { INTL_LOCALES, LOCALE_OPTIONS, pickLocalized } from '../i18n/translations';
import type { AIProviderId, Locale, MonitorSnapshot, ResetEvent } from '../types/monitor';
import { isPostUrl, isPublicPost } from './posts';
import { PROVIDER_IDS, type ResourceId } from './routes';

export type ArchiveEvent = Pick<ResetEvent, 'providerId' | 'timestamp' | 'type' | 'sourceUrl'> & {
  observed: boolean;
  titles: Record<string, string>;
};

export interface Archive {
  events: ArchiveEvent[];
  checked: Partial<Record<AIProviderId, string>>;
  syncedAt?: string;
}

// The snapshot also contains a visitor's preferences. Only these public fields
// may enter the Worker cache or a server-rendered document.
export function publicArchive(snapshot: MonitorSnapshot, now = Date.now()): Archive | null {
  if (snapshot?.demoMode !== false || snapshot.dataSource !== 'remote-api'
    || !Array.isArray(snapshot.events) || !Array.isArray(snapshot.providers) || !snapshot.providers.length) return null;
  const live = new Set(snapshot.providers.filter(p => p.dataMode === 'live').map(p => p.id));
  const seen = new Set<string>();
  const events: ArchiveEvent[] = [];
  for (const event of snapshot.events) {
    const { providerId, type, timestamp, title, titleI18n, sourceType, executionStatus } = event;
    if (!PROVIDER_IDS.includes(providerId) || !live.has(providerId)
      || (type !== 'regular' && type !== 'banked')
      || (executionStatus != null && executionStatus !== 'completed' && executionStatus !== 'in_progress')
      || (sourceType !== 'observed' && !isPublicPost(event))
      || typeof title !== 'string' || !title.trim() || typeof timestamp !== 'string'
      || !Number.isFinite(Date.parse(timestamp)) || Date.parse(timestamp) > now) continue;
    const sourceUrl = isPostUrl(event.sourceUrl) ? event.sourceUrl : undefined;
    const key = `${providerId}:${sourceUrl ? sourceUrl.split('/').pop() : event.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const titles = Object.fromEntries(LOCALE_OPTIONS.map(({ id }) => {
      const text = pickLocalized(title, titleI18n, id);
      return [id, typeof text === 'string' ? text : title];
    }));
    events.push({ providerId, type, observed: sourceType === 'observed', timestamp: new Date(timestamp).toISOString(), titles, sourceUrl });
  }
  events.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const checked: Archive['checked'] = {};
  // A provider's sources have all been checked only through the oldest successful check.
  for (const id of PROVIDER_IDS) {
    const times = (snapshot.monitorSync?.accounts ?? []).filter(account => account.providerId === id)
      .map(account => Date.parse(account.lastSuccessAt ?? ''));
    if (times.length && times.every(Number.isFinite)) checked[id] = new Date(Math.min(...times)).toISOString();
  }
  const syncedAt = Date.parse(snapshot.lastSyncedAt);
  return { events, checked, syncedAt: Number.isFinite(syncedAt) ? new Date(syncedAt).toISOString() : undefined };
}

export function recentAnnouncements(events: ArchiveEvent[], page: AIProviderId | null) {
  const posts = events.filter((event): event is ArchiveEvent & { sourceUrl: string } =>
    !event.observed && isPostUrl(event.sourceUrl));
  return page ? posts.filter(event => event.providerId === page).slice(0, 5)
    : posts.filter((event, i) => posts.findIndex(item => item.providerId === event.providerId) === i);
}

export function monthsOf(events: ArchiveEvent[]) {
  const months = new Map<string, ArchiveEvent[]>();
  for (const event of events) {
    const key = event.timestamp.slice(0, 7);
    if (!months.has(key)) months.set(key, []);
    months.get(key)!.push(event);
  }
  return months;
}

export function monthOf(page: ResourceId) {
  return page.startsWith('history/') ? page.slice('history/'.length) : null;
}

export function monthLabel(month: string, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    year: 'numeric', month: 'long', timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));
}
