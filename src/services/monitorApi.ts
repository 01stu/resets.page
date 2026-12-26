import type {
  AIProviderId,
  AlertSubscription,
  ChannelNudgeState,
  CreateSubscriptionPayload,
  EmailLink,
  EmailPreferences,
  MonitorSnapshot,
  UpcomingChannel,
} from '../types/monitor';
import { createLocalMonitor } from './localMonitor';

export const BACKEND_API_ENDPOINTS = {
  snapshot: '/api/monitor/snapshot',
  thanks: (providerId: AIProviderId) => `/api/providers/${providerId}/thanks`,
  beg: (providerId: AIProviderId) => `/api/providers/${providerId}/beg`,
  channelNudges: (channel: UpcomingChannel) => `/api/channels/${channel}/nudges`,
  subscriptions: '/api/subscriptions',
  deleteSubscription: (id: string) => `/api/subscriptions/${encodeURIComponent(id)}`,
} as const;

const CLIENT_STORAGE_KEY = 'ai_resets_client_id_v1';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let clientId: string | undefined;

function getClientId(): string {
  if (clientId) return clientId;
  try {
    const saved = window.localStorage.getItem(CLIENT_STORAGE_KEY);
    if (saved && UUID.test(saved)) return (clientId = saved);
  } catch {
    // Keep the same identity for this page session if storage is unavailable.
  }
  clientId = crypto.randomUUID();
  try {
    window.localStorage.setItem(CLIENT_STORAGE_KEY, clientId);
  } catch {
    // Private browsing may disable persistence.
  }
  return clientId;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export function createMonitorApi({
  fetcher = fetch,
  baseUrl = (import.meta.env?.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, ''),
  allowDemo = !import.meta.env?.PROD,
  local = createLocalMonitor(),
}: {
  fetcher?: typeof fetch;
  baseUrl?: string;
  allowDemo?: boolean;
  local?: ReturnType<typeof createLocalMonitor>;
} = {}) {
  let localMode = allowDemo;

  async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    // Empty base uses the Vite proxy locally or a same-origin /api route in production.
    const headers = new Headers(init?.headers);
    headers.set('X-Client-Id', getClientId());
    if (init?.body) headers.set('Content-Type', 'application/json');
    const response = await fetcher(`${baseUrl}${path}`, {
      ...init,
      headers,
      signal: init?.signal ?? AbortSignal.timeout(3000),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { error?: string } | null;
      throw new ApiError(body?.error ?? `API request failed (${response.status})`, response.status);
    }
    return response.json() as Promise<T>;
  }

  async function mutate<T>(remote: () => Promise<T>, fallback: () => T): Promise<T> {
    if (!allowDemo) return remote();
    if (localMode) return fallback();
    try {
      return await remote();
    } catch (cause) {
      // Validation and authorization failures should remain visible to the user.
      if (cause instanceof ApiError && cause.status < 500) throw cause;
      localMode = true;
      return fallback();
    }
  }

  function emailPost<T>(action: string, body: object) {
    return fetchJson<T>(`/api/email/${action}`, {
      method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(20_000),
    });
  }

  return {
    emailConfig: () => fetchJson<{ siteKey: string | null }>('/api/email/config'),
    requestEmail: (email: string, prefs: EmailPreferences, challenge: string) =>
      emailPost('request', { email, ...prefs, challenge }),
    inspectEmail: (token: string) => emailPost<EmailLink>('inspect', { token }),
    editEmail: (action: 'verify' | 'preferences' | 'unsubscribe', token: string, prefs?: EmailPreferences) =>
      emailPost(action, { token, ...prefs }),
    getDemoSnapshot: () => {
      if (!allowDemo) throw new Error('Demo data is disabled.');
      return local.getSnapshot();
    },
    isLocalMode: () => localMode,

    async getPushConfig(): Promise<{ enabled: boolean; publicKey: string | null }> {
      return fetchJson('/api/push/config');
    },

    async sendTestPush(): Promise<{ sent: boolean }> {
      return fetchJson('/api/push/test', { method: 'POST', signal: AbortSignal.timeout(15_000) });
    },

    async getSnapshot({ allowDemoFallback = true } = {}): Promise<MonitorSnapshot> {
      try {
        const snapshot = await fetchJson<MonitorSnapshot>(BACKEND_API_ENDPOINTS.snapshot);
        if (
          !snapshot || !Array.isArray(snapshot.providers) || snapshot.providers.length === 0 ||
          !Array.isArray(snapshot.events) || !Array.isArray(snapshot.subscriptions) ||
          !Array.isArray(snapshot.thankedProviderIds) ||
          (!allowDemo && (snapshot.demoMode !== false || snapshot.dataSource !== 'remote-api' ||
            !Number.isFinite(Date.parse(snapshot.lastSyncedAt)) ||
            snapshot.providers.some(provider => provider.dataMode === 'demo')))
        ) throw new Error('Invalid monitor snapshot.');
        snapshot.beggedProviderIds ??= [];
        for (const provider of snapshot.providers) provider.begCount ??= 0;
        localMode = false;
        return { ...snapshot, dataSource: 'remote-api' };
      } catch (cause) {
        if (!allowDemo || !allowDemoFallback) throw cause;
        localMode = true;
        return local.getSnapshot();
      }
    },

    async channelNudges(channel: UpcomingChannel, method: 'GET' | 'POST'): Promise<ChannelNudgeState> {
      const { count, nudged } = localMode
        ? local.channelNudges(channel, method === 'POST')
        : await fetchJson<ChannelNudgeState>(BACKEND_API_ENDPOINTS.channelNudges(channel), { method });
      if (!Number.isSafeInteger(count) || count < 0 || typeof nudged !== 'boolean') {
        throw new Error('Invalid nudge state.');
      }
      return { count, nudged };
    },

    async toggleThanks(
      providerId: AIProviderId,
    ): Promise<{ providerId: AIProviderId; thanksCount: number; thanked: boolean }> {
      return mutate(
        () => fetchJson(BACKEND_API_ENDPOINTS.thanks(providerId), { method: 'POST' }),
        () => local.toggleThanks(providerId),
      );
    },

    async toggleBeg(
      providerId: AIProviderId,
    ): Promise<{ providerId: AIProviderId; begCount: number; begged: boolean }> {
      return mutate(
        () => fetchJson(BACKEND_API_ENDPOINTS.beg(providerId), { method: 'POST' }),
        () => local.toggleBeg(providerId),
      );
    },

    async createSubscription(payload: CreateSubscriptionPayload): Promise<AlertSubscription> {
      // A local preference cannot receive background push. Never report it as a successful browser subscription.
      if (payload.channel === 'browser') {
        const subscription = await fetchJson<AlertSubscription>(BACKEND_API_ENDPOINTS.subscriptions, {
          method: 'POST', body: JSON.stringify(payload),
        });
        localMode = false;
        return subscription;
      }
      return mutate(
        () => fetchJson(BACKEND_API_ENDPOINTS.subscriptions, {
          method: 'POST', body: JSON.stringify(payload),
        }),
        () => local.createSubscription(payload),
      );
    },

    async deleteSubscription(id: string, requireRemote = false): Promise<{ deleted: boolean }> {
      if (requireRemote) {
        return fetchJson(BACKEND_API_ENDPOINTS.deleteSubscription(id), { method: 'DELETE' });
      }
      return mutate(
        () => fetchJson(BACKEND_API_ENDPOINTS.deleteSubscription(id), { method: 'DELETE' }),
        () => local.deleteSubscription(id),
      );
    },
  };
}

export const monitorApi = createMonitorApi();
