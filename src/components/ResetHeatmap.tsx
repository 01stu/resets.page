import { useMemo, useState } from 'react';
import { TRANSLATIONS, pickLocalized } from '../i18n/translations';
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
    if (cell.primaryType === 'regular') {
      return `bg-[#EA580C] border-[#C2410C]/40 hover:opacity-90 dark:bg-[#F97316] dark:border-[#FB923C]/50 cursor-pointer ${ring}`;
    }
    if (cell.primaryType === 'banked') {
      return `bg-[#FDBA74] border-[#EA580C]/30 hover:opacity-90 dark:bg-[#FBBF24] dark:border-[#FDE68A]/50 cursor-pointer ${ring}`;
    }
    return `bg-zinc-100 border-zinc-200/80 hover:border-zinc-400 dark:bg-[#181D27] dark:border-[#242B39] dark:hover:border-zinc-500 cursor-pointer ${ring}`;
  };

  return (
    <section id="heatmap" aria-label={t.sectionLabel} className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {scope === 'all' ? t.headingAll : `${selectedProvider.name} ${t.headingSuffix}`}
          </h2>
          <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-[3px] bg-[#EA580C] dark:bg-[#F97316]"
                aria-hidden="true"
              />
              {t.legendRegular}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-[3px] bg-[#FDBA74] dark:bg-[#FBBF24]"
                aria-hidden="true"
              />
              {t.legendBanked}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-[3px] border border-zinc-200 bg-zinc-100 dark:border-[#242B39] dark:bg-[#181D27]"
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
        <div className="overflow-x-auto p-5 sm:p-6">
          <div className="min-w-[660px]">
            <div className="mb-2 flex items-center pl-10">
              <div className="grid flex-1 grid-cols-[repeat(26,minmax(0,1fr))] gap-1.5">
                {grid.weeks.map((_, weekIdx) => (
                  <div
                    key={weekIdx}
                    className="h-4 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap"
                  >
                    {monthLabelByWeek.get(weekIdx) ?? ''}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-stretch gap-2.5">
              <div className="grid w-8 shrink-0 grid-rows-7 gap-1.5 text-right text-[11px] text-zinc-400 dark:text-zinc-500">
                {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => (
                  <div key={dayIdx} className="flex items-center justify-end leading-none">
                    {t.weekdays[dayIdx] ?? ''}
                  </div>
                ))}
              </div>

              <div
                data-testid="heatmap-grid"
                className="grid flex-1 grid-cols-[repeat(26,minmax(0,1fr))] gap-1.5"
              >
                {grid.weeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="grid grid-rows-7 gap-1.5">
                    {week.map((cell) => {
                      const isSelected = selectedCellKey === cell.dateKey;
                      const typeLabel =
                        cell.primaryType === 'regular'
                          ? t.legendRegular
                          : cell.primaryType === 'banked'
                          ? t.legendBanked
                          : t.legendNone;
                      const dateLabel = formatFullDateLabel(cell.date, locale);
                      const ariaLabel = cell.isFuture
                        ? `${dateLabel} (${t.futureLabel})`
                        : `${dateLabel}, ${typeLabel}${
                            cell.count > 0 ? ` (${cell.count} ${t.recordsUnit})` : ''
                          }`;

                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          disabled={cell.isFuture}
                          aria-label={ariaLabel}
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
                          className={`aspect-square w-full min-h-[16px] rounded-[4px] border transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${cellStyleClass(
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
          className="flex flex-col gap-2 rounded-b-2xl border-t border-zinc-100 bg-zinc-50/40 px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-[#1E232E] dark:bg-[#0D1016]/50"
        >
          {activeCell ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-zinc-700 dark:text-zinc-300">
              <span className="font-mono-tabular font-semibold text-zinc-950 dark:text-zinc-50">
                {formatFullDateLabel(activeCell.date, locale)}
              </span>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                ·
              </span>
              {activeCell.events.length === 0 ? (
                <span className="text-zinc-500 dark:text-zinc-400">{t.noResetDay}</span>
              ) : (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {activeCell.events.map((ev, idx) => {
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
                      <span key={ev.id} className="inline-flex flex-wrap items-center gap-1.5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                            /
                          </span>
                        )}
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {p?.name ?? ev.providerId}
                        </span>
                        <span
                          className={
                            ev.type === 'banked'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-[#C2410C] dark:text-[#FB923C]'
                          }
                        >
                          {ev.type === 'banked' ? t.legendBanked : t.legendRegular}
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">{evTitle}</span>
                        <span className="font-mono-tabular text-zinc-400 dark:text-zinc-500">
                          {formattedTime}
                        </span>
                      </span>
                    );
                  })}
                </span>
              )}
            </div>
          ) : (
            <span className="text-zinc-500 dark:text-zinc-400">{t.hoverPrompt}</span>
          )}

          <div className="shrink-0 font-mono-tabular text-zinc-500 dark:text-zinc-400">
            {t.rangeSummaryPrefix} {grid.totalEventsInRange} {t.rangeSummarySuffix}
          </div>
        </div>
      </div>
    </section>
  );
}
