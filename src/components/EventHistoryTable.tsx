import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { TRANSLATIONS, pickLocalized } from '../i18n/translations';
import { postBody } from '../i18n/resetPost';
import { PostQuote } from './PostQuote';
import type {
  AIProvider,
  AIProviderId,
  Locale,
  ResetAnnouncement,
  ResetEvent,
  ResetType,
  TimeZoneMode,
} from '../types/monitor';
import {
  filterResetEvents,
  formatRelativeDuration,
  formatTimestampForZone,
} from '../utils/resetAnalytics';
import { ProviderIcon } from './ProviderIcons';
import { ProviderDataBadge } from './ProviderDataBadge';
import { DATA_LABELS } from '../i18n/dataLabels';
import { resetHistoryTitles, SCHEDULE_TEXT } from '../i18n/resetSchedule';
import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { PlannedResetBadge, ResetTypeBadge } from './ResetTypeBadge';

interface EventHistoryTableProps {
  locale: Locale;
  selectedProvider: AIProvider;
  providersById: Record<AIProviderId, AIProvider>;
  allEvents: ResetEvent[];
  announcements?: ResetAnnouncement[];
  featuredPlanId?: string;
  timeZoneMode: TimeZoneMode;
  nowMs: number;
  initialScope?: 'current' | 'all';
}

export function EventHistoryTable({
  locale,
  selectedProvider,
  providersById,
  allEvents,
  announcements,
  featuredPlanId,
  timeZoneMode,
  nowMs,
  initialScope = 'all',
}: EventHistoryTableProps) {
  const t = TRANSLATIONS[locale].history;
  const [scope, setScope] = useState(initialScope);
  const [query, setQuery] = useState('');
  const [resetType, setResetType] = useState<ResetType | 'all'>('all');
  const typeLabels = RESET_TYPE_LABELS[locale];
  const [showAllRows, setShowAllRows] = useState(false);

  // Keep announcements local to the table so they never count as executed resets.
  const rows = useMemo(() => {
    const history: (ResetEvent & { planned?: boolean })[] = [...allEvents];
    const sources = new Set(allEvents.map(event => event.sourceUrl).filter(Boolean));
    for (const plan of announcements ?? []) {
      if (plan.id === featuredPlanId || plan.status !== 'scheduled' || sources.has(plan.sourceUrl)) continue;
      sources.add(plan.sourceUrl);
      history.push({
        id: plan.id, providerId: plan.providerId, timestamp: plan.announcedAt,
        type: plan.resetType ?? 'regular', planned: true,
        // Keep the original label searchable alongside the localized display titles.
        title: `${plan.product} · ${SCHEDULE_TEXT[locale].planned}`,
        titleI18n: resetHistoryTitles(plan.product),
        note: plan.text, noteI18n: plan.textI18n ?? { en: plan.text, zh: plan.summary, ja: plan.text },
        sourceType: 'x_post', sourceHandle: plan.sourceHandle, sourceUrl: plan.sourceUrl, affectedPlans: [],
      });
    }
    return history;
  }, [allEvents, announcements, featuredPlanId, locale]);

  const filteredEvents = useMemo(
    () =>
      filterResetEvents(rows, {
        providerId: scope === 'all' ? 'all' : selectedProvider.id,
        type: resetType,
        query,
      }),
    [rows, scope, selectedProvider.id, query, resetType]
  );

  const visibleEvents = showAllRows ? filteredEvents : filteredEvents.slice(0, 10);

  const handleClearFilters = () => {
    setScope(initialScope);
    setQuery('');
    setResetType('all');
  };

  return (
    <section id="history" aria-label={t.sectionLabel} className="scroll-mt-20 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {scope === 'current' ? `${selectedProvider.name} · ${t.heading}` : t.heading}
          </h2>
          <span className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
            {t.countPrefix}
            {filteredEvents.length}
            {t.countSuffix}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t.providerGroupLabel}
            className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-[#242936] dark:bg-[#0D1016]"
          >
            <button
              type="button"
              onClick={() => setScope('all')}
              aria-pressed={scope === 'all'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'all'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.allAi}
            </button>
            <button
              type="button"
              onClick={() => setScope('current')}
              aria-pressed={scope === 'current'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'current'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.onlyPrefix}
              {selectedProvider.name}
            </button>
          </div>

          <select
            aria-label={typeLabels.filter}
            value={resetType}
            onChange={(event) => {
              setResetType(event.target.value as ResetType | 'all');
              setShowAllRows(false);
            }}
            className="max-w-full rounded-lg border border-zinc-200/90 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-300"
          >
            <option value="all">{typeLabels.all}</option>
            <option value="regular">{typeLabels.regular}</option>
            <option value="banked">{typeLabels.banked}</option>
          </select>

          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAriaLabel}
              className="w-full rounded-lg border border-zinc-200/90 bg-white py-1.5 pr-7 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus:border-zinc-400 focus:outline-none dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.clearSearchLabel}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        {filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {t.emptyTitle}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {t.emptyDesc}
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
            >
              {t.clearFiltersBtn}
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm max-md:block">
                <thead className="max-md:sr-only">
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-xs font-medium text-zinc-500 dark:border-[#1E232E] dark:bg-[#0D1016]/70 dark:text-zinc-400">
                    <th className="py-2.5 pr-4 pl-5 font-medium whitespace-nowrap">{t.colPlatform}</th>
                    <th className="px-4 py-2.5 font-medium">{t.colDetails}</th>
                    <th className="py-2.5 pr-5 pl-4 text-right font-medium whitespace-nowrap">
                      {t.colTime}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 max-md:block dark:divide-[#1B202A]">
                  {visibleEvents.map((event) => {
                    const provider = providersById[event.providerId];
                    const formattedTime = formatTimestampForZone(
                      event.timestamp,
                      timeZoneMode,
                      provider?.sourceTimeZone ?? 'UTC',
                      provider?.sourceTimeZoneLabel ?? 'UTC',
                      locale
                    );
                    const relative = formatRelativeDuration(event.timestamp, nowMs, locale);
                    const eventTitle = pickLocalized(event.title, event.titleI18n, locale);
                    const eventNote = pickLocalized(event.note, event.noteI18n, locale);
                    const isPost = event.sourceType === 'x_post';
                    const noteTitle = isPost ? postBody(eventNote) : eventNote;

                    return (
                      <tr
                        key={event.id}
                        className="transition-colors hover:bg-zinc-50/80 max-md:grid max-md:grid-cols-2 max-md:items-center max-md:gap-y-2 max-md:px-4 max-md:py-3 dark:hover:bg-[#161B24]/70"
                      >
                        <td className="align-middle md:py-2.5 md:pr-4 md:pl-5 md:whitespace-nowrap">
                          <div className="flex items-center gap-2 max-md:text-xs">
                            <span className="shrink-0 text-zinc-900 dark:text-zinc-100">
                              <ProviderIcon providerId={event.providerId} className="h-4 w-4" />
                            </span>
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">
                              {provider?.name ?? event.providerId}
                            </span>
                            {provider && <ProviderDataBadge provider={provider} locale={locale} />}
                          </div>
                        </td>
                        <td className="align-middle max-md:col-span-2 max-md:row-start-2 max-md:min-w-0 max-md:[overflow-wrap:anywhere] md:px-4 md:py-2.5">
                          <div
                            className="flex flex-wrap items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100"
                            title={isPost && noteTitle ? `“${noteTitle}”` : noteTitle}
                          >
                            <span>{eventTitle}</span>
                            {event.planned && <PlannedResetBadge locale={locale} />}
                            {(!event.planned || event.type === 'banked') && <ResetTypeBadge type={event.type} locale={locale} />}
                          </div>
                          {event.sourceType && (
                            <>
                              <p className="mt-1 break-words text-xs text-zinc-500 md:line-clamp-2 dark:text-zinc-400">
                                {isPost ? <PostQuote>{eventNote}</PostQuote> : eventNote}
                              </p>
                              <span className="mt-1 inline-block text-[11px] text-zinc-500">
                                {event.sourceType === 'observed' && <>{DATA_LABELS[locale].observed}{' · '}</>}
                                {event.sourceUrl && (
                                  <a href={event.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{DATA_LABELS[locale].sourcePost}</a>
                                )}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="text-right align-middle max-md:col-start-2 max-md:row-start-1 md:py-2.5 md:pr-5 md:pl-4 md:whitespace-nowrap">
                          <div className="font-mono-tabular text-xs font-medium text-zinc-900 dark:text-zinc-100">
                            {relative}
                          </div>
                          <time
                            dateTime={event.timestamp}
                            className="mt-0.5 block font-mono-tabular text-[11px] text-zinc-400 dark:text-zinc-500"
                          >
                            {formattedTime}
                          </time>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredEvents.length > 10 && (
              <div className="border-t border-zinc-100 bg-zinc-50/30 px-5 py-3 text-center dark:border-[#1E232E] dark:bg-[#0D1016]/40">
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                >
                  {showAllRows
                    ? t.collapseRows
                    : `${t.expandPrefix}${filteredEvents.length}${t.expandSuffix}`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
