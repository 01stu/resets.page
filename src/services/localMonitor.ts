import { INITIAL_PROVIDERS, generateSeedEvents } from '../data/seedProviders';
import type {
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  MonitorSnapshot,
} from '../types/monitor';

// Reuse the original demo storage key so existing local preferences survive.
const STORAGE_KEY = 'ai_resets_monitor_state_v3';
type LocalState = Pick<MonitorSnapshot, 'providers' | 'events' | 'subscriptions' | 'thankedProviderIds'>;
type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;

export function createLocalMonitor(getStorage: () => StorageAdapter = () => window.localStorage) {
  let memory: LocalState | undefined;

  function save(state: LocalState): void {
    memory = state;
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Still usable for this page session when storage is disabled or full.
    }
  }

  function read(): LocalState {
    if (memory) return memory;
    try {
      const raw = getStorage().getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) as LocalState : null;
      if (
        parsed && Array.isArray(parsed.providers) && parsed.providers.length > 0 &&
        Array.isArray(parsed.events) && Array.isArray(parsed.subscriptions) &&
        Array.isArray(parsed.thankedProviderIds)
      ) return (memory = parsed);
    } catch {
      // Corrupt or unavailable storage falls back to a new demo.
    }
    const state: LocalState = {
      providers: INITIAL_PROVIDERS.map((provider) => ({ ...provider })),
      // Generate once per browser, keeping event timestamps stable on refresh.
      events: generateSeedEvents(Date.now()),
      subscriptions: [],
      thankedProviderIds: [],
    };
    save(state);
    return state;
  }

  return {
    getSnapshot(): MonitorSnapshot {
      return structuredClone({
        ...read(),
        providers: read().providers.map((provider) => ({ ...provider, dataMode: 'demo' as const })),
        lastSyncedAt: new Date().toISOString(),
        dataSource: 'local-adapter' as const, demoMode: true,
      });
    },

    toggleThanks(providerId: AIProviderId) {
      const state = read();
      const provider = state.providers.find((item) => item.id === providerId);
      if (!provider) throw new Error('Provider not found.');
      const alreadyThanked = state.thankedProviderIds.includes(providerId);
      const thanksCount = Math.max(0, provider.thanksCount + (alreadyThanked ? -1 : 1));
      save({
        ...state,
        providers: state.providers.map((item) => item.id === providerId ? { ...item, thanksCount } : item),
        thankedProviderIds: alreadyThanked
          ? state.thankedProviderIds.filter((id) => id !== providerId)
          : [...state.thankedProviderIds, providerId],
      });
      return { providerId, thanksCount, thanked: !alreadyThanked };
    },

    createSubscription(payload: CreateSubscriptionPayload): AlertSubscription {
      if (payload.channel === 'browser') throw new Error('Browser push requires the notification server.');
      const state = read();
      const created: AlertSubscription = {
        ...payload, id: `local-${crypto.randomUUID()}`,
        target: payload.target.trim(),
        providerIds: [...payload.providerIds],
        createdAt: new Date().toISOString(), enabled: true,
      };
      save({ ...state, subscriptions: [created, ...state.subscriptions] });
      return structuredClone(created);
    },

    deleteSubscription(id: string) {
      const state = read();
      save({ ...state, subscriptions: state.subscriptions.filter((item) => item.id !== id) });
      return { deleted: true };
    },
  };
}
