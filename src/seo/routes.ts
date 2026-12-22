import type { AIProviderId, Locale } from '../types/monitor';

export const SITE_ORIGIN = 'https://resets.page';
export const PROVIDERS = {
  chatgpt: { path: '/codex-reset', name: 'Codex', handles: ['thsottiaux'] },
  claude: { path: '/claude-reset', name: 'Claude', handles: ['lydiahallie', 'ClaudeDevs'] },
  gemini: { path: '/gemini-reset', name: 'Gemini', handles: ['_mohansolo'] },
  grok: { path: '/grok-reset', name: 'Grok', handles: ['bot'] },
} as const satisfies Record<AIProviderId, object>;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as AIProviderId[];
export type PageId = AIProviderId | null;
export const RESOURCES = ['history', 'guides', 'sources'] as const;
export type ResourceId = typeof RESOURCES[number] | `history/${string}`;
export type SitePage = PageId | ResourceId;

export function resourceFromPath(pathname: string): ResourceId | null {
  const path = pathname.replace(/\/$/, '');
  if (/^\/history\/[12]\d{3}-(0[1-9]|1[0-2])$/.test(path)) return path.slice(1) as ResourceId;
  return RESOURCES.find(id => `/${id}` === path) ?? null;
}

export function isResource(id: SitePage): id is ResourceId {
  return id !== null && !Object.hasOwn(PROVIDERS, id);
}

export function pagePath(id: SitePage, locale: Locale): string {
  const path = isResource(id) ? `/${id}` : id ? PROVIDERS[id].path : '/';
  return path + (locale === 'en' ? '' : `?lang=${locale}`);
}

export function providerFromPath(pathname: string): PageId {
  const path = pathname.replace(/\/$/, '');
  return PROVIDER_IDS.find(id => PROVIDERS[id].path === path) ?? null;
}

// Workers Static Assets ignores query strings. Only the Worker uses this path.
export function assetPath(id: SitePage, locale: Locale): string {
  return (locale === 'en' ? '' : `/_lang/${locale}`) + pagePath(id, 'en');
}
