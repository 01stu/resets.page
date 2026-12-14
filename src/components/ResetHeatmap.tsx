import { useMemo, useState } from 'react';
import { TRANSLATIONS, pickLocalized } from '../i18n/translations';
import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { ResetTypeBadge } from './ResetTypeBadge';
import type {
  AIProvider,
  AIProviderId,
  HeatmapDayCell,
  Locale,
  ResetEvent,
  TimeZoneMode,
} from '../types/monitor';
import {
  buildHeatmapGrid,
  formatFullDateLabel,
  formatTimestampForZone,
} from '../utils/resetAnalytics';

interface ResetHeatmapProps {
  locale: Locale;
  selectedProvider: AIProvider;
  providersById: Record<AIProviderId, AIProvider>;
  allEvents: ResetEvent[];
  timeZoneMode: TimeZoneMode;
  nowMs: number;
}

export function ResetHeatmap({
  locale,
  selectedProvider,
  providersById,
  allEvents,
  timeZoneMode,
  nowMs,
}: ResetHeatmapProps) {
  const t = TRANSLATIONS[locale].heatmap;
  const typeLabels = RESET_TYPE_LABELS[locale];
  const [scope, setScope] = useState<'current' | 'all'>('current');
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);
  const [hoveredCellKey, setHoveredCellKey] = useState<string | null>(null);

  const scopedEvents = useMemo(() => {
    if (scope === 'all') return allEvents;
    return allEvents.filter((event) => event.providerId === selectedProvider.id);
  }, [allEvents, scope, selectedProvider.id]);

  const grid = useMemo(
    () => buildHeatmapGrid(scopedEvents, nowMs, 26, locale),
    [scopedEvents, nowMs, locale]
  );

  const cellsByKey = useMemo(() => {
    const map = new Map<string, HeatmapDayCell>();
    for (const week of grid.weeks) {
      for (const cell of week) {
        map.set(cell.dateKey, cell);
      }
    }
    return map;
  }, [grid]);

  const activeCell = useMemo(() => {
    const key = hoveredCellKey ?? selectedCellKey;
    if (key && cellsByKey.has(key)) {
      return cellsByKey.get(key) ?? null;
    }
    const flat = grid.weeks.flat();
    for (let i = flat.length - 1; i >= 0; i -= 1) {
      if (flat[i].events.length > 0) {
        return flat[i];
      }
    }
    return null;
  }, [hoveredCellKey, selectedCellKey, cellsByKey, grid]);

  const monthLabelByWeek = useMemo(() => {
    const map = new Map<number, string>();
    for (const m of grid.monthLabels) {
      map.set(m.weekIndex, m.label);
    }
    return map;
  }, [grid.monthLabels]);

  const cellStyleClass = (cell: HeatmapDayCell, isSelected: boolean) => {
    const ring = isSelected
      ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-[#11141A]'
      : '';
    if (cell.isFuture) {
      return `bg-zinc-50/80 dark:bg-[#0D1016] border-transparent cursor-default ${ring}`;
    }
    if (cell.count > 0) {
      if (cell.primaryType === 'mixed') {
        return `bg-[linear-gradient(135deg,#EA580C_50%,#8B5CF6_50%)] border-violet-500/40 hover:opacity-90 cursor-pointer ${ring}`;
      }
      if (cell.primaryType === 'banked') {
        return `bg-violet-500 border-violet-600/40 hover:opacity-90 dark:bg-violet-400 dark:border-violet-300/50 cursor-pointer ${ring}`;
      }
      return `bg-[#EA580C] border-[#C2410C]/40 hover:opacity-90 dark:bg-[#F97316] dark:border-[#FB923C]/50 cursor-pointer ${ring}`;
    }
    return `bg-zinc-100 border-zinc-200/80 hover:border-zinc-400 dark:bg-[#181D27] dark:border-[#242B39] dark:hover:border-zinc-500 cursor-pointer ${ring}`;
  };

  return (
    <section id="heatmap" aria-label={t.sectionLabel} className="scroll-mt-20 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {scope === 'all' ? t.headingAll : `${selectedProvider.name} ${t.headingSuffix}`}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[3px] bg-[#EA580C] dark:bg-[#F97316]"
                aria-hidden="true"
              />
              {typeLabels.regular}
            </span>
            <span className="inline-flex items-center gap-1.5" title={typeLabels.bankedHint}>
              <span className="h-2.5 w-2.5 rounded-[3px] bg-violet-500 dark:bg-violet-400" aria-hidden="true" />
              {typeLabels.banked}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[linear-gradient(135deg,#EA580C_50%,#8B5CF6_50%)]" aria-hidden="true" />
              {typeLabels.mixed}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[3px] border border-zinc-200 bg-zinc-100 dark:border-[#242B39] dark:bg-[#181D27]"
                aria-hidden="true"
              />
              {t.legendNone}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label={t.scopeGroupLabel}
          className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-[#242936] dark:bg-[#0D1016]"
        >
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
            {t.scopeCurrent}
          </button>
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
            {t.scopeAll}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          <div className="overflow-x-auto px-4 py-3.5 sm:px-5 sm:py-4 lg:shrink-0">
            <div className="w-max">
              <div className="mb-1.5 flex items-center pl-9">
                <div className="grid grid-cols-[repeat(26,14px)] gap-1">
                  {grid.weeks.map((_, weekIdx) => (
                    <div
                      key={weekIdx}
                      className="h-3.5 text-[10px] leading-none font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap"
                    >
                      {monthLabelByWeek.get(weekIdx) ?? ''}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="grid w-7 shrink-0 grid-rows-[repeat(7,14px)] gap-1 text-right text-[10px] text-zinc-400 dark:text-zinc-500">
                  {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => (
                    <div key={dayIdx} className="flex items-center justify-end leading-none">
                      {t.weekdays[dayIdx] ?? ''}
                    </div>
                  ))}
                </div>

                <div
                  data-testid="heatmap-grid"
                  className="grid grid-cols-[repeat(26,14px)] gap-1"
                >
                  {grid.weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="grid grid-rows-[repeat(7,14px)] gap-1">
                      {week.map((cell) => {
                        const isSelected = selectedCellKey === cell.dateKey;
                        const statusLabel = cell.count > 0
                          ? `${typeLabels.regular}: ${cell.regularCount}, ${typeLabels.banked}: ${cell.bankedCount}`
                          : t.legendNone;
                        const dateLabel = formatFullDateLabel(cell.date, locale);
                        const ariaLabel = cell.isFuture
                          ? `${dateLabel} (${t.futureLabel})`
                          : `${dateLabel}, ${statusLabel}${
                              cell.count > 0 ? ` (${cell.count} ${t.recordsUnit})` : ''
                            }`;

                        return (
                          <button
                            key={cell.dateKey}
                            type="button"
                            disabled={cell.isFuture}
                            aria-label={ariaLabel}
                            title={ariaLabel}
                            data-reset-type={cell.primaryType}
                            aria-pressed={isSelected}
                            onMouseEnter={() => !cell.isFuture && setHoveredCellKey(cell.dateKey)}
                            onMouseLeave={() => setHoveredCellKey(null)}
                            onFocus={() => !cell.isFuture && setHoveredCellKey(cell.dateKey)}
                            onBlur={() => setHoveredCellKey(null)}
                            onClick={() =>
                              !cell.isFuture &&
                              setSelectedCellKey((prev) =>
                                prev === cell.dateKey ? null : cell.dateKey
                              )
                            }
                            className={`h-3.5 w-3.5 rounded-[3px] border transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${cellStyleClass(
                              cell,
                              isSelected
                            )}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            data-testid="heatmap-detail"
            className="flex flex-1 flex-col justify-between gap-2.5 rounded-b-2xl border-t border-zinc-100 bg-zinc-50/40 px-4 py-3 text-xs sm:px-5 lg:rounded-r-2xl lg:rounded-bl-none lg:border-t-0 lg:border-l lg:py-4 dark:border-[#1E232E] dark:bg-[#0D1016]/50"
          >
            {activeCell ? (
              <div className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatFullDateLabel(activeCell.date, locale)}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400">
                    {t.rangeSummaryPrefix} {grid.totalEventsInRange} {t.rangeSummarySuffix}
                  </span>
                </div>
                {activeCell.events.length === 0 ? (
                  <p className="text-zinc-500 dark:text-zinc-400">{t.noResetDay}</p>
                ) : (
                  <div className="space-y-1.5 lg:max-h-[120px] lg:overflow-y-auto lg:pr-1">
                    {activeCell.events.map((ev) => {
                      const p = providersById[ev.providerId];
                      const formattedTime = formatTimestampForZone(
                        ev.timestamp,
                        timeZoneMode,
                        p?.sourceTimeZone ?? 'UTC',
                        p?.sourceTimeZoneLabel ?? 'UTC',
                        locale
                      );
                      const evTitle = pickLocalized(ev.title, ev.titleI18n, locale);
                      return (
                        <div key={ev.id} className="leading-snug">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">
                              {p?.name ?? ev.providerId}
                            </span>
                            <ResetTypeBadge type={ev.type} locale={locale} />
                            <span className="font-mono-tabular text-[11px] text-zinc-400 dark:text-zinc-500">
                              {formattedTime}
                            </span>
                          </div>
                          <div className="truncate text-zinc-600 dark:text-zinc-400" title={evTitle}>
                            {evTitle}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-2 h-full">
                <span className="text-zinc-500 dark:text-zinc-400">{t.hoverPrompt}</span>
                <span className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.rangeSummaryPrefix} {grid.totalEventsInRange} {t.rangeSummarySuffix}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
