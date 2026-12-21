import { INITIAL_PROVIDERS, generateSeedEvents } from '../data/seedProviders';
import type {
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  MonitorSnapshot,
  UpcomingChannel,
} from '../types/monitor';

// Reuse the original demo storage key so existing local preferences survive.
const STORAGE_KEY = 'ai_resets_monitor_state_v3';
type LocalState = Pick<MonitorSnapshot, 'providers' | 'events' | 'subscriptions' | 'thankedProviderIds' | 'beggedProviderIds'> & {
  channelNudges?: Partial<Record<UpcomingChannel, number>>;
};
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
      ) {
        // Old demo totals included synthetic likes. Only this browser's votes are real here.
        parsed.beggedProviderIds ??= [];
        // Legacy demo addresses never went through mailbox confirmation.
        parsed.subscriptions = parsed.subscriptions.filter(sub => sub.channel !== 'email');
        for (const provider of parsed.providers) {
          provider.thanksCount = Number(parsed.thankedProviderIds.includes(provider.id));
          provider.begCount = Number(parsed.beggedProviderIds.includes(provider.id));
        }
        return (memory = parsed);
      }
    } catch {
      // Corrupt or unavailable storage falls back to a new demo.
    }
    const state: LocalState = {
      providers: INITIAL_PROVIDERS.map((provider) => ({ ...provider })),
      // Generate once per browser, keeping event timestamps stable on refresh.
      events: generateSeedEvents(Date.now()),
      subscriptions: [],
      thankedProviderIds: [],
      beggedProviderIds: [],
    };
    save(state);
    return state;
  }

  function toggleReaction(providerId: AIProviderId, action: 'thanks' | 'beg') {
    const state = read();
    const provider = state.providers.find((item) => item.id === providerId);
    if (!provider) throw new Error('Provider not found.');
    const idsKey = action === 'thanks' ? 'thankedProviderIds' : 'beggedProviderIds';
    const countKey = action === 'thanks' ? 'thanksCount' : 'begCount';
    const ids = state[idsKey];
    const active = !ids.includes(providerId);
    const count = Math.max(0, provider[countKey] + (active ? 1 : -1));
    save({
      ...state,
      providers: state.providers.map((item) => item.id === providerId ? { ...item, [countKey]: count } : item),
      [idsKey]: active ? [...ids, providerId] : ids.filter((id) => id !== providerId),
    });
    return { active, count };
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

    channelNudges(channel: UpcomingChannel, toggle: boolean) {
      const state = read();
      // Older demo data may contain multiple clicks from this browser.
      const active = (state.channelNudges?.[channel] ?? 0) > 0;
      const nudged = toggle ? !active : active;
      const count = Number(nudged);
      if (toggle) save({ ...state, channelNudges: { ...state.channelNudges, [channel]: count } });
      return { count, nudged };
    },

    toggleThanks(providerId: AIProviderId) {
      const { active, count } = toggleReaction(providerId, 'thanks');
      return { providerId, thanksCount: count, thanked: active };
    },

    toggleBeg(providerId: AIProviderId) {
      const { active, count } = toggleReaction(providerId, 'beg');
      return { providerId, begCount: count, begged: active };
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
