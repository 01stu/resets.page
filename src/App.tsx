import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventHistoryTable } from './components/EventHistoryTable';
import { Header } from './components/Header';
import { LatestResetHero } from './components/LatestResetHero';
import { ProviderOverviewStrip } from './components/ProviderOverviewStrip';
import { ResetGuideFaq } from './components/ResetGuideFaq';
import { ResetHeatmap } from './components/ResetHeatmap';
import { SeoHead } from './components/SeoHead';
import { SubscriptionModal } from './components/SubscriptionModal';
import { CodexStatusPanel } from './components/CodexStatusPanel';
import { ResetMonitorPanel } from './components/ResetMonitorPanel';
import { DEFAULT_LOCALE, TRANSLATIONS, resolveLocale } from './i18n/translations';
import { monitorApi } from './services/monitorApi';
import { startSnapshotPolling } from './services/snapshotPolling';
import { requestBrowserPushPermission, subscribeBrowserPush, updateBrowserPushWorker } from './services/browserPush';
import { BROWSER_PUSH_TEXT } from './i18n/browserPush';
import type {
  AIProvider,
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  Locale,
  MonitorSnapshot,
  NotificationChannel,
  ProviderStats,
  ResetEvent,
  TimeZoneMode,
} from './types/monitor';
import { computeProviderStats } from './utils/resetAnalytics';

const THEME_STORAGE_KEY = 'ai_resets_theme_mode';
const LOCALE_STORAGE_KEY = 'ai_resets_locale_v1';

function getInitialLocale(): Locale {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('lang');
    if (fromQuery) {
      return resolveLocale(fromQuery);
    }
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved) {
      return resolveLocale(saved);
    }
  } catch {
    // Ignore URL/storage access failures
  }
  return DEFAULT_LOCALE;
}

export default function App() {
  const [initialSnapshot] = useState(() => monitorApi.getDemoSnapshot());
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [providers, setProviders] = useState<AIProvider[]>(initialSnapshot.providers);
  const [events, setEvents] = useState<ResetEvent[]>(initialSnapshot.events);
  const [subscriptions, setSubscriptions] = useState<AlertSubscription[]>(initialSnapshot.subscriptions);
  const [thankedIds, setThankedIds] = useState<AIProviderId[]>(initialSnapshot.thankedProviderIds);
  const [beggedIds, setBeggedIds] = useState<AIProviderId[]>(initialSnapshot.beggedProviderIds);
  const [selectedProviderId, setSelectedProviderId] = useState<AIProviderId>('chatgpt');
  const [timeZoneMode, setTimeZoneMode] = useState<TimeZoneMode>('local');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isThanking, setIsThanking] = useState(false);
  const [isBegging, setIsBegging] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(true);
  const [codexSync, setCodexSync] = useState<MonitorSnapshot['codexSync']>();
  const [monitorSync, setMonitorSync] = useState<MonitorSnapshot['monitorSync']>();
  const [announcements, setAnnouncements] = useState<NonNullable<MonitorSnapshot['announcements']>>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const snapshotPending = useRef(false);
  const interactionVersion = useRef(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [notice, setNotice] = useState<string | null>(null);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subModalChannel, setSubModalChannel] = useState<NotificationChannel>('browser');

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore storage access failures
    }
    return false;
  });

  const t = TRANSLATIONS[locale];

  const handleChangeLocale = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
      const url = new URL(window.location.href);
      if (nextLocale === DEFAULT_LOCALE) {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', nextLocale);
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history/storage write failures
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage write failures
    }
  }, [isDark]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  const applySnapshot = useCallback((snapshot: MonitorSnapshot) => {
    setRefreshFailed(false);
    setProviders(snapshot.providers);
    setEvents(snapshot.events);
    setSubscriptions(snapshot.subscriptions);
    setThankedIds(snapshot.thankedProviderIds);
    setBeggedIds(snapshot.beggedProviderIds);
    setDemoMode(snapshot.demoMode);
    setIsLocalMode(snapshot.dataSource === 'local-adapter');
    setCodexSync(snapshot.codexSync);
    setMonitorSync(snapshot.monitorSync);
    setAnnouncements(snapshot.announcements ?? []);
    setNowMs(Date.now());
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadSnapshot = useCallback(
    async (mode: 'sync' | 'retry' | 'auto' = 'sync') => {
      if (snapshotPending.current) return false;
      snapshotPending.current = true;
      const version = interactionVersion.current;
      if (mode === 'retry') {
        setIsLoading(true);
      } else {
        setIsSyncing(true);
      }
      if (mode !== 'auto') setLoadError(null);
      try {
        const snapshot = await monitorApi.getSnapshot({ allowDemoFallback: mode !== 'auto' });
        // A completed interaction may be newer than the response we just received.
        if (mode === 'auto' && version !== interactionVersion.current) return false;
        setLoadError(null);
        applySnapshot(snapshot);
        return snapshot.dataSource === 'remote-api';
      } catch (err) {
        if (mode === 'auto') setRefreshFailed(true);
        else setLoadError(err instanceof Error ? err.message : t.notices.loadErrorFallback);
        return false;
      } finally {
        snapshotPending.current = false;
        setIsLoading(false);
        setIsSyncing(false);
      }
    },
    [applySnapshot, t.notices.loadErrorFallback]
  );

  useEffect(() => {
    void loadSnapshot();
    return startSnapshotPolling(() => void loadSnapshot('auto'));
  }, [loadSnapshot]);

  useEffect(() => {
    updateBrowserPushWorker();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const providersById = useMemo(() => {
    return providers.reduce<Record<AIProviderId, AIProvider>>((acc, provider) => {
      acc[provider.id] = provider;
      return acc;
    }, {} as Record<AIProviderId, AIProvider>);
  }, [providers]);

  const statsByProvider = useMemo(() => {
    return providers.reduce<Record<AIProviderId, ProviderStats>>((acc, provider) => {
      const providerEvents = events.filter((e) => e.providerId === provider.id);
      acc[provider.id] = computeProviderStats(providerEvents, nowMs);
      return acc;
    }, {} as Record<AIProviderId, ProviderStats>);
  }, [providers, events, nowMs]);

  const selectedProvider = providersById[selectedProviderId] ?? providers[0] ?? null;
  const selectedStats: ProviderStats = selectedProvider
    ? statsByProvider[selectedProvider.id] ?? {
        totalResets: 0,
        regularCount: 0,
        bankedCount: 0,
        avgIntervalDays: null,
        longestWaitDays: null,
        latestEvent: null,
      }
    : {
        totalResets: 0,
        regularCount: 0,
        bankedCount: 0,
        avgIntervalDays: null,
        longestWaitDays: null,
        latestEvent: null,
      };

  const handleToggleReaction = async (action: 'thanks' | 'beg') => {
    if (!selectedProvider || (action === 'thanks' ? isThanking : isBegging)) return;
    const setPending = action === 'thanks' ? setIsThanking : setIsBegging;
    setPending(true);
    try {
      const result = action === 'thanks'
        ? await monitorApi.toggleThanks(selectedProvider.id)
        : await monitorApi.toggleBeg(selectedProvider.id);
      if (monitorApi.isLocalMode()) {
        applySnapshot(monitorApi.getDemoSnapshot());
        return;
      }
      interactionVersion.current++;
      const counts = 'thanked' in result ? { thanksCount: result.thanksCount } : { begCount: result.begCount };
      const active = 'thanked' in result ? result.thanked : result.begged;
      const setIds = action === 'thanks' ? setThankedIds : setBeggedIds;
      setProviders((prev) => prev.map((p) => p.id === result.providerId ? { ...p, ...counts } : p));
      setIds((prev) =>
        active
          ? Array.from(new Set([...prev, result.providerId]))
          : prev.filter((id) => id !== result.providerId)
      );
    } catch (err) {
      showNotice(err instanceof Error ? err.message : t.notices.loadErrorFallback);
    } finally {
      setPending(false);
    }
  };

  const handleCreateSubscription = async (payload: CreateSubscriptionPayload) => {
    if (payload.channel === 'browser') {
      await requestBrowserPushPermission(locale);
      const config = await monitorApi.getPushConfig().catch(() => {
        throw new Error(BROWSER_PUSH_TEXT[locale].unavailable);
      });
      if (!config.enabled || !config.publicKey) throw new Error(BROWSER_PUSH_TEXT[locale].unconfigured);
      payload = { ...payload, push: await subscribeBrowserPush(config.publicKey, locale), locale };
    }
    const created = await monitorApi.createSubscription(payload);
    if (monitorApi.isLocalMode()) {
      applySnapshot(monitorApi.getDemoSnapshot());
    } else {
      interactionVersion.current++;
      setSubscriptions((prev) => [created, ...prev.filter((sub) => sub.id !== created.id && !(created.channel === 'browser' && sub.channel === 'browser'))]);
    }
    if (created.channel === 'browser') {
      showNotice(BROWSER_PUSH_TEXT[locale].saved);
      return;
    }
    showNotice(
      `${t.notices.subscribedPrefix}${created.providerIds.length}${t.notices.subscribedSuffix}`
    );
  };

  const handleDeleteSubscription = async (id: string) => {
    const browser = subscriptions.some((sub) => sub.id === id && sub.channel === 'browser' && sub.deliveryStatus === 'active');
    await monitorApi.deleteSubscription(id, browser);
    if (monitorApi.isLocalMode()) {
      applySnapshot(monitorApi.getDemoSnapshot());
    } else {
      interactionVersion.current++;
      setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
    }
    showNotice(t.notices.unsubscribed);
  };

  const handleOpenSubscribeChannel = (channel: NotificationChannel) => {
    setSubModalChannel(channel);
    setSubModalOpen(true);
  };

  const handleRefreshSync = async () => {
    const remote = await loadSnapshot();
    showNotice(remote ? t.notices.synced : t.notices.localDemoNotice);
  };

  return (
    <div className="min-h-screen text-zinc-950 dark:text-zinc-100">
      <SeoHead locale={locale} />

      <Header
        locale={locale}
        onChangeLocale={handleChangeLocale}
        isDark={isDark}
        onSetTheme={setIsDark}
        onOpenSubscriptions={() => handleOpenSubscribeChannel('browser')}
      />

      <main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {demoMode && (isLocalMode || !codexSync) && (
          <p role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            {isLocalMode ? t.notices.localDemoNotice : t.notices.demoNotice}
          </p>
        )}
        {refreshFailed && !isLocalMode && (
          <p role="status" className="text-xs text-amber-700 dark:text-amber-300">{t.notices.loadErrorFallback}</p>
        )}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              {t.notices.dismiss}
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-6" aria-busy="true" aria-label={t.notices.loadingLabel}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-32 animate-pulse rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            <div className="h-56 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900/50 dark:bg-zinc-900">
            <p className="text-sm font-medium text-red-700 dark:text-red-400">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadSnapshot('retry')}
              className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 cursor-pointer"
            >
              {t.notices.retry}
            </button>
          </div>
        ) : (
          <>
            <ProviderOverviewStrip
              locale={locale}
              providers={providers}
              statsByProvider={statsByProvider}
              selectedProviderId={selectedProvider?.id ?? 'chatgpt'}
              onSelectProvider={setSelectedProviderId}
              nowMs={nowMs}
            />

            {selectedProvider && (
              <>
                {monitorSync && (
                  <ResetMonitorPanel status={monitorSync} announcements={announcements}
                    providerId={selectedProvider.id} locale={locale} nowMs={nowMs} />
                )}
                {!monitorSync && selectedProvider.id === 'chatgpt' && codexSync && (
                  <CodexStatusPanel status={codexSync} locale={locale} nowMs={nowMs} />
                )}
                <LatestResetHero
                  locale={locale}
                  provider={selectedProvider}
                  stats={selectedStats}
                  timeZoneMode={timeZoneMode}
                  onChangeTimeZoneMode={setTimeZoneMode}
                  thanked={thankedIds.includes(selectedProvider.id)}
                  isThanking={isThanking}
                  onToggleThanks={() => void handleToggleReaction('thanks')}
                  begged={beggedIds.includes(selectedProvider.id)}
                  isBegging={isBegging}
                  onToggleBeg={() => void handleToggleReaction('beg')}
                  subscriptions={subscriptions}
                  onOpenSubscribeChannel={handleOpenSubscribeChannel}
                  isSyncing={isSyncing}
                  onRefreshSync={() => void handleRefreshSync()}
                  nowMs={nowMs}
                />

                <ResetHeatmap
                  locale={locale}
                  selectedProvider={selectedProvider}
                  providersById={providersById}
                  allEvents={events}
                  timeZoneMode={timeZoneMode}
                  nowMs={nowMs}
                />

                <EventHistoryTable
                  locale={locale}
                  selectedProvider={selectedProvider}
                  providersById={providersById}
                  allEvents={events}
                  timeZoneMode={timeZoneMode}
                  nowMs={nowMs}
                />

                <ResetGuideFaq locale={locale} />
              </>
            )}
          </>
        )}
      </main>

      <footer className="mt-12 border-t border-zinc-200/80 dark:border-[#1E232E]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8 dark:text-zinc-400">
          <div>{t.footer.tagline}</div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              llms.txt
            </a>
            {(['feishu', 'dingtalk', 'slack'] as const).map((channel) => (
              <button
                key={channel}
                type="button"
                onClick={() => handleOpenSubscribeChannel(channel)}
                className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                {t.hero.channels[channel]}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <SubscriptionModal
        locale={locale}
        isOpen={subModalOpen}
        initialChannel={subModalChannel}
        providers={providers}
        subscriptions={subscriptions}
        onClose={() => setSubModalOpen(false)}
        onCreateSubscription={handleCreateSubscription}
        onDeleteSubscription={handleDeleteSubscription}
        onTestBrowserPush={() => monitorApi.sendTestPush().then(() => {})}
      />
    </div>
  );
}
