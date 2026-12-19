import { useEffect, useState } from 'react';
import {
  ExternalLink,
  HandHeart,
  Heart,
  RefreshCw,
} from 'lucide-react';
import { SubscriptionChannels } from './SubscriptionChannels';
import { INTL_LOCALES, TRANSLATIONS, pickLocalized } from '../i18n/translations';
import type {
  AIProvider,
  AlertSubscription,
  Locale,
  ProviderStats,
  ResetAnnouncement,
  SubscriptionDialogChannel,
  TimeZoneMode,
} from '../types/monitor';
import { countdownText, type ResetDisplay } from '../utils/resetSchedule';
import { SCHEDULE_TEXT } from '../i18n/resetSchedule';
import { ResetTypeBadge } from './ResetTypeBadge';
import { ProviderIcon } from './ProviderIcons';
import { ProviderDataBadge } from './ProviderDataBadge';
import { DATA_LABELS } from '../i18n/dataLabels';

interface LatestResetHeroProps {
  locale: Locale;
  provider: AIProvider;
  stats: ProviderStats;
  display: ResetDisplay;
  timeZoneMode: TimeZoneMode;
  onChangeTimeZoneMode: (mode: TimeZoneMode) => void;
  thanked: boolean;
  isThanking: boolean;
  onToggleThanks: () => void;
  begged: boolean;
  isBegging: boolean;
  onToggleBeg: () => void;
  subscriptions: AlertSubscription[];
  onOpenSubscribeChannel: (channel: SubscriptionDialogChannel) => void;
  isSyncing: boolean;
  onRefreshSync: () => void;
  nowMs: number;
}

function Countdown({ target, locale, nowMs }: { target: number; locale: Locale; nowMs: number }) {
  const [now, setNow] = useState(nowMs);
  useEffect(() => {
    let timer: number;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (target > current) timer = window.setTimeout(tick, (target - current) % 1000 || 1000);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [target]);
  return <span role="timer" className="whitespace-nowrap">{countdownText(target - now, locale)}</span>;
}

function announcementBody(plan: ResetAnnouncement, locale: Locale) {
  return pickLocalized(locale === 'zh' ? plan.summary : plan.text, plan.textI18n, locale);
}

export function LatestResetHero({
  locale,
  provider,
  stats,
  display,
  timeZoneMode,
  onChangeTimeZoneMode,
  thanked,
  isThanking,
  onToggleThanks,
  begged,
  isBegging,
  onToggleBeg,
  subscriptions,
  onOpenSubscribeChannel,
  isSyncing,
  onRefreshSync,
  nowMs,
}: LatestResetHeroProps) {
  const t = TRANSLATIONS[locale].hero;
  const latest = stats.latestEvent;
  const labels = SCHEDULE_TEXT[locale];
  const { plan, countdown, deadline } = display;
  const sourceUrl = plan ? plan.sourceUrl : latest?.sourceUrl;
  const body = plan ? announcementBody(plan, locale)
    : latest?.sourceType && pickLocalized(latest.note, latest.noteI18n, locale);

  const latestTitle = latest
    ? pickLocalized(latest.title, latest.titleI18n, locale)
    : pickLocalized(provider.description, provider.descriptionI18n, locale);

  const activeBrowserCount = subscriptions.filter((sub) =>
    sub.channel === 'browser' && sub.enabled && sub.deliveryStatus === 'active').length;

  return (
    <section aria-label={`${provider.name} ${t.sectionSuffix}`} className="space-y-4">
      {/* Workspace Utility Toolbar: Notification channels on left; Timezone & Sync on right */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-labelledby="subscription-channels-label" className="flex flex-wrap items-center gap-2">
          <span id="subscription-channels-label" className="scroll-mt-24 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {t.resetAlerts}
          </span>
          <SubscriptionChannels
            variant="toolbar"
            locale={locale}
            activeBrowserCount={activeBrowserCount}
            onOpen={onOpenSubscribeChannel}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Timezone Control */}
          <div
            role="group"
            aria-label={t.timezoneGroupLabel}
            className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-[#242936] dark:bg-[#0D1016]"
          >
            <button
              type="button"
              onClick={() => onChangeTimeZoneMode('source')}
              aria-pressed={timeZoneMode === 'source'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                timeZoneMode === 'source'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.sourceZonePrefix} ({display.zoneLabel})
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeZoneMode('local')}
              aria-pressed={timeZoneMode === 'local'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                timeZoneMode === 'local'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.localTimeLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={onRefreshSync}
            disabled={isSyncing}
            aria-label={t.syncButtonLabel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-zinc-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-50 dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Main Hero Surface */}
      <article className="rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_12px_32px_-16px_rgba(0,0,0,0.65)]">
        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                <ProviderIcon providerId={provider.id} className="h-4 w-4" />
                {provider.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{plan?.sourceHandle ?? (latest?.sourceType === 'observed' ? DATA_LABELS[locale].observed : latest?.sourceHandle ?? provider.sourceHandle)}</span>
              {plan && !display.progress ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-900 dark:bg-orange-400/15 dark:text-[#ffbc70]">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                  {labels.planned}
                </span>
              ) : <ProviderDataBadge provider={provider} locale={locale} />}
            </div>

            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span>{plan || latest?.sourceType ? DATA_LABELS[locale].sourcePost : t.viewOfficialSource}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Primary focal time and community reactions */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0">
              <div
                data-testid="hero-relative-time"
                className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums font-bold [overflow-wrap:anywhere] ${display.color} ${
                  countdown ? 'text-2xl min-[390px]:text-3xl sm:text-5xl' : 'text-3xl sm:text-5xl'
                }`}
              >
                {countdown ? <>
                  <span className={`text-sm font-medium text-zinc-600 sm:text-lg dark:text-zinc-300 ${deadline && locale === 'en' ? 'sm:order-last' : ''}`}>
                    {deadline ? labels.until : labels.resetIn}
                  </span>
                  <Countdown target={countdown} locale={locale} nowMs={nowMs} />
                </> : display.primary ?? t.noRecordYet}
              </div>
              <div
                data-testid="hero-exact-timestamp"
                className="mt-2 font-mono-tabular text-sm text-zinc-500 dark:text-zinc-400"
              >
                {display.timestamp ? <time dateTime={display.timestamp}>{display.exact}</time> : display.exact}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'thanks', Icon: Heart, active: thanked, pending: isThanking, toggle: onToggleThanks,
                  label: t.thanksLabel, activeLabel: t.thankedLabel, count: provider.thanksCount },
                { id: 'beg', Icon: HandHeart, active: begged, pending: isBegging, toggle: onToggleBeg,
                  label: t.begLabel, activeLabel: t.beggedLabel, count: provider.begCount },
              ].map(({ id, Icon, active, pending, toggle, label, activeLabel, count }) => (
                <button
                  key={id}
                  type="button"
                  onClick={toggle}
                  disabled={pending}
                  aria-pressed={active}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-sm font-medium transition-colors duration-150 sm:gap-2 sm:px-4 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-zinc-200/90 bg-zinc-50 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 dark:border-[#2A303E] dark:bg-[#171C25] dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-[#1D232F]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active && id === 'thanks' ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span className="grid">
                    <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                      {active ? label : activeLabel}
                    </span>
                    <span className="col-start-1 row-start-1">{active ? activeLabel : label}</span>
                  </span>
                  <span data-testid={`${id}-count`} className="font-mono-tabular font-semibold">
                    {count.toLocaleString(INTL_LOCALES[locale])}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 border-t border-zinc-100 pt-3.5 dark:border-[#1E232E]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {plan?.product ?? latestTitle}
                {plan?.resetType === 'banked' && <ResetTypeBadge type="banked" locale={locale} />}
              </h2>
              {plan && latest && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {labels.last} · <time dateTime={latest.timestamp}>{display.relative}</time>
                </span>
              )}
            </div>
            {body && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-600 dark:text-zinc-300">{body}</p>}
            {display.others.length > 0 && (
              <details className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                <summary className="cursor-pointer">{labels.more} ({display.others.length})</summary>
                {display.others.map(item => <p key={item.id} className="break-words">
                  <a className="underline" href={item.sourceUrl} target="_blank" rel="noreferrer">{item.product} ↗</a>
                  {' · '}{announcementBody(item, locale)}
                </p>)}
              </details>
            )}
          </div>
        </div>

        {/* 3-Column KPI Strip */}
        <dl className="grid grid-cols-1 divide-y divide-zinc-200/80 border-t border-zinc-200/80 bg-zinc-50/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-[#1E232E] dark:border-[#1E232E] dark:bg-[#0D1016]/60 rounded-b-2xl">
          <div className="px-6 py-4 sm:px-8">
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.kpiTotalResets}
            </dt>
            <dd className="mt-1 flex items-baseline gap-2">
              <span
                data-testid="stat-total-resets"
                className="font-mono-tabular text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {stats.totalResets}
              </span>
            </dd>
          </div>

          <div className="px-6 py-4 sm:px-8">
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.kpiAvgInterval}
            </dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span
                data-testid="stat-avg-interval"
                className="font-mono-tabular text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {stats.avgIntervalDays !== null ? `${stats.avgIntervalDays}` : '--'}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.daysUnit}
              </span>
            </dd>
          </div>

          <div className="px-6 py-4 sm:px-8">
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.kpiLongestWait}
            </dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span
                data-testid="stat-longest-wait"
                className="font-mono-tabular text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {stats.longestWaitDays !== null ? `${stats.longestWaitDays}` : '--'}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.daysUnit}
              </span>
            </dd>
          </div>
        </dl>
      </article>
    </section>
  );
}
