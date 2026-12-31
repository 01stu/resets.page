import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { EventHistoryTable } from './components/EventHistoryTable';
import { Footer } from './components/Footer';
import { Header, type ThemeMode } from './components/Header';
import { LatestResetHero } from './components/LatestResetHero';
import { ProviderOverviewStrip } from './components/ProviderOverviewStrip';
import { PageHeading, ResetGuideFaq } from './components/ResetGuideFaq';
import { ResetHeatmap } from './components/ResetHeatmap';
import { ResourceContent } from './components/ResourceContent';
import { SeoHead } from './components/SeoHead';
import { SubscriptionModal } from './components/SubscriptionModal';
import { CodexStatusPanel } from './components/CodexStatusPanel';
import { ResetMonitorPanel } from './components/ResetMonitorPanel';
import { DEFAULT_LOCALE, TRANSLATIONS, resolveLocale } from './i18n/translations';
import { monitorApi } from './services/monitorApi';
import { startSnapshotPolling } from './services/snapshotPolling';
import { savedPosts, savePosts } from './services/savedPosts';
import { DATA_LABELS } from './i18n/dataLabels';
import { RESOURCES_TEXT } from './i18n/resources';
import { INITIAL_PROVIDERS } from './data/seedProviders';
import { requestBrowserPushPermission, subscribeBrowserPush, updateBrowserPushWorker } from './services/browserPush';
import { BROWSER_PUSH_TEXT } from './i18n/browserPush';
import type {
  AIProvider,
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  Locale,
  MonitorSnapshot,
  ProviderStats,
  ResetEvent,
  SubscriptionDialogChannel,
  TimeZoneMode,
} from './types/monitor';
import { computeProviderStats } from './utils/resetAnalytics';
import { resetDisplay, type ResetDisplay } from './utils/resetSchedule';
import { pagePath, providerFromPath, resourceFromPath, PROVIDERS, PROVIDER_IDS, type PageId } from './seo/routes';
import { publicArchive, recentAnnouncements, type Archive } from './seo/archive';

const THEME_STORAGE_KEY = 'ai_resets_theme_mode';
const LOCALE_STORAGE_KEY = 'ai_resets_locale_v1';

function getInitialLocale(): Locale {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('lang');
    if (fromQuery !== null) {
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
  // Resources use normal document navigation. Product tabs share the dashboard.
  const resource = resourceFromPath(window.location.pathname);
  const [archive, setArchive] = useState<Archive | null>(() => {
    const data = document.getElementById('public-archive')?.textContent;
    return data ? JSON.parse(data) : resource ? null : savedPosts();
  });
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [events, setEvents] = useState<ResetEvent[]>([]);
  const [subscriptions, setSubscriptions] = useState<AlertSubscription[]>([]);
  const [thankedIds, setThankedIds] = useState<AIProviderId[]>([]);
  const [beggedIds, setBeggedIds] = useState<AIProviderId[]>([]);
  const [lastSync, setLastSync] = useState<string>();
  const [page, setPage] = useState<PageId>(() => providerFromPath(window.location.pathname));
  const selectedProviderId = page ?? 'chatgpt';
  const [timeZoneMode, setTimeZoneMode] = useState<TimeZoneMode>('local');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isThanking, setIsThanking] = useState(false);
  const [isBegging, setIsBegging] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [codexSync, setCodexSync] = useState<MonitorSnapshot['codexSync']>();
  const [monitorSync, setMonitorSync] = useState<MonitorSnapshot['monitorSync']>();
  const [xUsername, setXUsername] = useState<string>();
  const [announcements, setAnnouncements] = useState<NonNullable<MonitorSnapshot['announcements']>>([]);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const snapshotPending = useRef(false);
  const interactionVersion = useRef(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [notice, setNotice] = useState<string | null>(null);

  const [emailToken, setEmailToken] = useState(() => window.location.hash.match(/^#email=([a-f0-9-]{72})$/)?.[1]);
  const [subModalChannel, setSubModalChannel] = useState<SubscriptionDialogChannel | null>(emailToken ? 'email' : null);

  useEffect(() => {
    if (emailToken) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, [emailToken]);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access failures
    }
    return 'system';
  });

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    // Reflect a saved language in the shareable URL, including on the first visit.
    const url = new URL(window.location.href);
    if (locale === DEFAULT_LOCALE) url.searchParams.delete('lang');
    else url.searchParams.set('lang', locale);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  }, [locale]);

  useEffect(() => {
    if (isLoading || !lastSync) return;
    // The dashboard replaces the initial document after the snapshot arrives.
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [isLoading, !!lastSync]);

  function selectProvider(id: AIProviderId) {
    if (id === page) return;
    window.history.pushState({}, '', pagePath(id, locale));
    setPage(id);
  }

  useEffect(() => {
    const restorePage = () => {
      setPage(providerFromPath(window.location.pathname));
      setLocale(resolveLocale(new URLSearchParams(window.location.search).get('lang')));
    };
    window.addEventListener('popstate', restorePage);
    return () => window.removeEventListener('popstate', restorePage);
  }, []);

  const handleChangeLocale = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // The URL remains usable even when storage is unavailable.
    }
  }, []);

  useLayoutEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      document.documentElement.classList.toggle('dark', theme === 'system' ? system.matches : theme === 'dark');
    };
    applyTheme();
    if (theme !== 'system') return;
    system.addEventListener('change', applyTheme);
    return () => system.removeEventListener('change', applyTheme);
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failures
    }
  }, [theme]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  const applySnapshot = useCallback((snapshot: MonitorSnapshot) => {
    if (resource && resource !== 'guides') {
      const next = publicArchive(snapshot);
      if (next) setArchive(next);
    } else if (!resource && !snapshot.demoMode) {
      const next = publicArchive(snapshot);
      if (next) savePosts(next);
    }
    setLastSync(snapshot.lastSyncedAt);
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
    setXUsername(snapshot.xUsername);
    setAnnouncements(snapshot.announcements ?? []);
    setNowMs(Date.now());
  }, [resource]);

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
      setIsSyncing(true);
      try {
        const snapshot = await monitorApi.getSnapshot({ allowDemoFallback: mode !== 'auto' });
        // A completed interaction may be newer than the response we just received.
        if (mode === 'auto' && version !== interactionVersion.current) return false;
        applySnapshot(snapshot);
        return snapshot.dataSource === 'remote-api';
      } catch {
        setRefreshFailed(true);
        return false;
      } finally {
        snapshotPending.current = false;
        setIsLoading(false);
        setIsSyncing(false);
      }
    },
    [applySnapshot]
  );

  useEffect(() => {
    void loadSnapshot();
    if (resource) return;
    return startSnapshotPolling(() => void loadSnapshot('auto'));
  }, [loadSnapshot, resource]);

  useEffect(() => {
    updateBrowserPushWorker();
  }, []);

  useEffect(() => {
    if (resource) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, [resource]);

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

  const displays = useMemo(() => Object.fromEntries(providers.map(provider => [
    provider.id, resetDisplay(provider, statsByProvider[provider.id].latestEvent, announcements, nowMs, locale, timeZoneMode),
  ])) as Record<AIProviderId, ResetDisplay>, [providers, statsByProvider, announcements, nowMs, locale, timeZoneMode]);

  // Update both surfaces at the deadline without re-rendering the heatmap every second.
  const nextDeadline = Math.min(...Object.values(displays).map(display => display.countdown ?? Infinity));
  useEffect(() => {
    if (!Number.isFinite(nextDeadline)) return;
    const timer = window.setTimeout(() => setNowMs(Date.now()), Math.max(0, nextDeadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [nextDeadline]);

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

  const handleRefreshSync = async () => {
    const remote = await loadSnapshot();
    if (remote) showNotice(t.notices.synced);
    else if (monitorApi.isLocalMode()) showNotice(t.notices.localDemoNotice);
  };

  const fallbackPosts = !resource && !lastSync ? recentAnnouncements(archive?.events ?? [], page) : [];
  const savedAt = lastSync ?? archive?.syncedAt;

  return (
    <div className="min-h-screen text-zinc-950 dark:text-zinc-100">
      <SeoHead locale={locale} page={resource ?? page} archive={archive} />

      <Header
        locale={locale}
        onChangeLocale={handleChangeLocale}
        theme={theme}
        dashboardHref={resource ? pagePath(null, locale) : undefined}
        onSetTheme={setTheme}
        onOpenSubscriptions={() => setSubModalChannel('browser')}
      />

      <main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {!resource && !isLoading && demoMode && (isLocalMode || !codexSync) && (
          <p role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            {isLocalMode ? t.notices.localDemoNotice : t.notices.demoNotice}
          </p>
        )}
        {!resource && refreshFailed && !isLocalMode && (
          <div role="status" data-nosnippet="" className="flex flex-wrap items-center gap-3 text-sm text-amber-800 dark:text-amber-300">
            <span>{lastSync || fallbackPosts.length ? DATA_LABELS[locale].failed : t.notices.loadErrorFallback}</span>
            {savedAt && (lastSync || fallbackPosts.length > 0) && <span>{RESOURCES_TEXT[locale].checked} <time dateTime={savedAt}>
              {savedAt.slice(0, 16).replace('T', ' ')} UTC
            </time></span>}
            <button type="button" disabled={isSyncing} onClick={() => void loadSnapshot('retry')}
              className="cursor-pointer font-medium underline underline-offset-4 disabled:opacity-50">{t.notices.retry}</button>
          </div>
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

        {resource ? (
          <ResourceContent page={resource} locale={locale} archive={archive} loading={isLoading} />
        ) : isLoading ? (
          <div className="space-y-6" aria-busy="true" aria-label={t.notices.loadingLabel}>
            <PageHeading page={page} locale={locale} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
        ) : !lastSync ? (
          <section id="overview" className="space-y-5">
            <PageHeading page={page} locale={locale} />
            <nav className="flex flex-wrap gap-4 text-sm underline" aria-label={t.overview.sectionLabel}>
              {PROVIDER_IDS.map(id => <a key={id} href={pagePath(id, locale)}>{PROVIDERS[id].name}</a>)}
            </nav>
            {fallbackPosts.length > 0 && <section id="history">
              <h2 className="font-semibold">{t.history.heading}</h2>
              <ol className="divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
                {fallbackPosts.map(post => <li key={post.providerId + post.sourceUrl} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <time dateTime={post.timestamp} className="font-mono-tabular text-xs">{post.timestamp.slice(0, 16).replace('T', ' ')} UTC</time>
                  <span>{post.titles[locale] ?? post.titles.en}</span>
                  <a className="underline" href={post.sourceUrl}>{DATA_LABELS[locale].sourcePost}</a>
                </li>)}
              </ol>
            </section>}
          </section>
        ) : (
          <>
            <ProviderOverviewStrip
              locale={locale}
              providers={providers}
              statsByProvider={statsByProvider}
              displays={displays}
              selectedProviderId={selectedProvider?.id ?? 'chatgpt'}
              page={page}
              demoMode={demoMode}
              onSelectProvider={selectProvider}
              nowMs={nowMs}
            />

            {selectedProvider && (
              <div className="space-y-10" data-nosnippet={demoMode ? '' : undefined}>
                {monitorSync && (
                  <ResetMonitorPanel status={monitorSync} providerId={selectedProvider.id} locale={locale} />
                )}
                {!monitorSync && selectedProvider.id === 'chatgpt' && codexSync && (
                  <CodexStatusPanel status={codexSync} locale={locale} nowMs={nowMs} />
                )}
                <LatestResetHero
                  xUsername={xUsername}
                  locale={locale}
                  provider={selectedProvider}
                  stats={selectedStats}
                  display={displays[selectedProvider.id]}
                  timeZoneMode={timeZoneMode}
                  onChangeTimeZoneMode={setTimeZoneMode}
                  thanked={thankedIds.includes(selectedProvider.id)}
                  isThanking={isThanking}
                  onToggleThanks={() => void handleToggleReaction('thanks')}
                  begged={beggedIds.includes(selectedProvider.id)}
                  isBegging={isBegging}
                  onToggleBeg={() => void handleToggleReaction('beg')}
                  subscriptions={subscriptions}
                  onOpenSubscribeChannel={setSubModalChannel}
                  isSyncing={isSyncing}
                  onRefreshSync={() => void handleRefreshSync()}
                  nowMs={nowMs}
                />

                <ResetHeatmap
                  key={`heatmap-${page}`}
                  locale={locale}
                  initialScope={page ?? 'all'}
                  providersById={providersById}
                  allEvents={events}
                  timeZoneMode={timeZoneMode}
                  nowMs={nowMs}
                />

                <EventHistoryTable
                  key={`history-${page}`}
                  announcements={announcements}
                  featuredPlanId={displays[selectedProvider.id].plan?.id}
                  initialScope={page ? 'current' : 'all'}
                  locale={locale}
                  selectedProvider={selectedProvider}
                  providersById={providersById}
                  allEvents={events}
                  timeZoneMode={timeZoneMode}
                  nowMs={nowMs}
                />

              </div>
            )}
          </>
        )}
        {!resource && <ResetGuideFaq page={page} locale={locale} />}
      </main>

      <Footer locale={locale} page={resource ?? page} />

      {subModalChannel && (
        <SubscriptionModal
          xUsername={xUsername}
          locale={locale}
          emailToken={emailToken}
          onEmailChange={() => { interactionVersion.current++; void loadSnapshot('auto'); }}
          channel={subModalChannel}
          onChangeChannel={setSubModalChannel}
          providers={providers.length ? providers : INITIAL_PROVIDERS}
          subscriptions={subscriptions}
          onClose={() => { setEmailToken(undefined); setSubModalChannel(null); }}
          onCreateSubscription={handleCreateSubscription}
          onDeleteSubscription={handleDeleteSubscription}
          onTestBrowserPush={() => monitorApi.sendTestPush().then(() => {})}
        />
      )}
    </div>
  );
}
