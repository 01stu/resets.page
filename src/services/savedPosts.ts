import { recentAnnouncements, type Archive } from '../seo/archive';
import { PROVIDER_IDS } from '../seo/routes';

const key = 'ai_resets_public_posts_v1';
const maxAge = 24 * 60 * 60 * 1000;

export function savePosts(archive: Archive, storage?: Pick<Storage, 'setItem'>) {
  try {
    if (!archive.syncedAt) return;
    const events = PROVIDER_IDS.flatMap(id => recentAnnouncements(archive.events, id))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    (storage ?? window.localStorage).setItem(key, JSON.stringify({ events, syncedAt: archive.syncedAt }));
  } catch {
    // Storage is optional in private browsing.
  }
}

export function savedPosts(storage?: Pick<Storage, 'getItem'>, now = Date.now()): Archive | null {
  try {
    const raw = (storage ?? window.localStorage).getItem(key);
    if (!raw) return null;
    const { events, syncedAt } = JSON.parse(raw);
    const age = now - Date.parse(syncedAt);
    if (typeof syncedAt !== 'string' || !Number.isFinite(age) || age < 0 || age >= maxAge ||
      !Array.isArray(events) || events.length > 20) return null;
    if (!events.every(e => PROVIDER_IDS.includes(e.providerId) && typeof e.timestamp === 'string' &&
      Number.isFinite(Date.parse(e.timestamp)) && e.titles && Object.values(e.titles).every(t => typeof t === 'string'))) return null;
    return { events, syncedAt, checked: {} };
  } catch {
    return null;
  }
}
