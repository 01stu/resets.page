import {
  INITIAL_PROVIDERS,
  INITIAL_SUBSCRIPTIONS,
  generateSeedEvents,
} from '../data/seedProviders';
import type {
  AIProvider,
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  MonitorSnapshot,
  ResetEvent,
} from '../types/monitor';

/**
 * Reserved Backend API Endpoint Contract
 *
 * When a backend service is ready, set `VITE_API_BASE_URL` (e.g. https://api.yoursite.com/v1)
 * in your environment variables. All frontend calls automatically switch from the local
 * persistence adapter to real REST endpoints matching the specification below:
 *
 *   GET    /api/monitor/snapshot         -> MonitorSnapshot
 *   POST   /api/providers/:id/thanks     -> { providerId, thanksCount, thanked }
 *   GET    /api/subscriptions            -> AlertSubscription[]
 *   POST   /api/subscriptions            -> AlertSubscription
 *   DELETE /api/subscriptions/:id        -> { deleted: true }
 *   WS     /api/ws/resets                -> Real-time push stream for new ResetEvent
 */
export const BACKEND_API_ENDPOINTS = {
  snapshot: '/api/monitor/snapshot',
  thanks: (providerId: AIProviderId) => `/api/providers/${providerId}/thanks`,
  subscriptions: '/api/subscriptions',
  deleteSubscription: (id: string) => `/api/subscriptions/${id}`,
  liveWebSocket: '/api/ws/resets',
} as const;

const STORAGE_KEY = 'ai_resets_monitor_state_v2';

interface PersistedLocalState {
  providers: AIProvider[];
  events: ResetEvent[];
  subscriptions: AlertSubscription[];
  thankedProviderIds: AIProviderId[];
  seededAtMs: number;
}

function getApiBaseUrl(): string {
  try {
    const base = import.meta.env?.VITE_API_BASE_URL;
    return typeof base === 'string' ? base.trim().replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
}

function readLocalState(): PersistedLocalState {
  const nowMs = Date.now();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedLocalState;
      if (
        Array.isArray(parsed.providers) &&
        parsed.providers.length > 0 &&
        Array.isArray(parsed.events)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and re-seed cleanly
  }

  const fresh: PersistedLocalState = {
    providers: INITIAL_PROVIDERS.map((p) => ({ ...p })),
    events: generateSeedEvents(nowMs),
    subscriptions: INITIAL_SUBSCRIPTIONS.map((s) => ({ ...s })),
    thankedProviderIds: [],
    seededAtMs: nowMs,
  };
  writeLocalState(fresh);
  return fresh;
}

function writeLocalState(state: PersistedLocalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private mode or quota)
  }
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export const monitorApi = {
  isRemoteConfigured(): boolean {
    return Boolean(getApiBaseUrl());
  },

  async getSnapshot(): Promise<MonitorSnapshot> {
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      const remote = await fetchJson<MonitorSnapshot>(`${baseUrl}${BACKEND_API_ENDPOINTS.snapshot}`);
      return { ...remote, dataSource: 'remote-api' };
    }

    const local = readLocalState();
    return {
      providers: local.providers,
      events: local.events,
      subscriptions: local.subscriptions,
      thankedProviderIds: local.thankedProviderIds,
      lastSyncedAt: new Date().toISOString(),
      dataSource: 'local-adapter',
    };
  },

  async toggleThanks(
    providerId: AIProviderId
  ): Promise<{ providerId: AIProviderId; thanksCount: number; thanked: boolean }> {
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      return fetchJson(`${baseUrl}${BACKEND_API_ENDPOINTS.thanks(providerId)}`, {
        method: 'POST',
      });
    }

    const state = readLocalState();
    const alreadyThanked = state.thankedProviderIds.includes(providerId);
    const nextThankedIds = alreadyThanked
      ? state.thankedProviderIds.filter((id) => id !== providerId)
      : [...state.thankedProviderIds, providerId];

    let updatedCount = 0;
    const nextProviders = state.providers.map((provider) => {
      if (provider.id !== providerId) return provider;
      updatedCount = Math.max(0, provider.thanksCount + (alreadyThanked ? -1 : 1));
      return { ...provider, thanksCount: updatedCount };
    });

    writeLocalState({
      ...state,
      providers: nextProviders,
      thankedProviderIds: nextThankedIds,
    });

    return {
      providerId,
      thanksCount: updatedCount,
      thanked: !alreadyThanked,
    };
  },

  async createSubscription(payload: CreateSubscriptionPayload): Promise<AlertSubscription> {
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      return fetchJson<AlertSubscription>(`${baseUrl}${BACKEND_API_ENDPOINTS.subscriptions}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    const state = readLocalState();
    const created: AlertSubscription = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      channel: payload.channel,
      target:
        payload.channel === 'browser'
          ? 'Browser Push'
          : payload.target.trim(),
      providerIds: [...payload.providerIds],
      createdAt: new Date().toISOString(),
      enabled: true,
    };

    writeLocalState({
      ...state,
      subscriptions: [created, ...state.subscriptions],
    });

    return created;
  },

  async deleteSubscription(id: string): Promise<{ deleted: boolean }> {
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      return fetchJson<{ deleted: boolean }>(
        `${baseUrl}${BACKEND_API_ENDPOINTS.deleteSubscription(id)}`,
        { method: 'DELETE' }
      );
    }

    const state = readLocalState();
    writeLocalState({
      ...state,
      subscriptions: state.subscriptions.filter((sub) => sub.id !== id),
    });

    return { deleted: true };
  },
};
