import type { AIProviderId, Locale } from '../types/monitor';

export const SITE_ORIGIN = 'https://resets.page';
export const PROVIDERS = {
  chatgpt: { path: '/codex-reset', name: 'Codex', handle: 'thsottiaux' },
  claude: { path: '/claude-reset', name: 'Claude', handle: 'lydiahallie' },
  gemini: { path: '/gemini-reset', name: 'Gemini', handle: '_mohansolo' },
  grok: { path: '/grok-reset', name: 'Grok', handle: 'bot' },
} as const satisfies Record<AIProviderId, object>;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as AIProviderId[];
export type PageId = AIProviderId | null;

export function pagePath(id: PageId, locale: Locale): string {
  return (id ? PROVIDERS[id].path : '/') + (locale === 'en' ? '' : `?lang=${locale}`);
}

export function providerFromPath(pathname: string): PageId {
  const path = pathname.replace(/\/$/, '');
  return PROVIDER_IDS.find(id => PROVIDERS[id].path === path) ?? null;
}

// Workers Static Assets ignores query strings. Only the Worker uses this path.
export function assetPath(id: PageId, locale: Locale): string {
  return (locale === 'en' ? '' : `/_lang/${locale}`) + pagePath(id, 'en');
}
