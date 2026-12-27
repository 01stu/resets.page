import { Fragment, useMemo, useState } from 'react';
import { TRANSLATIONS, pickLocalized } from '../i18n/translations';
import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { heatmapUnit } from '../i18n/formatting';
import { PROVIDERS, PROVIDER_IDS } from '../seo/routes';
import { ProviderDot, providerColor } from './ProviderIcons';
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

type Scope = AIProviderId | 'all';

function providerFill(ids: AIProviderId[]) {
  if (ids.length === 1) return providerColor(ids[0]);
  const stops = ids.map((id, i) =>
    `${providerColor(id)} ${(100 * i) / ids.length}% ${(100 * (i + 1)) / ids.length}%`
  );
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}

function typeFill(id: AIProviderId, type: HeatmapDayCell['primaryType']) {
  const color = providerColor(id);
  if (type === 'banked') return `radial-gradient(circle, transparent 34%, ${color} 38%)`;
  if (type === 'mixed') {
    return `linear-gradient(135deg, ${color} 50%, color-mix(in srgb, ${color} 32%, transparent) 50%)`;
  }
  return color;
}

interface ResetHeatmapProps {
  locale: Locale;
  initialScope: Scope;
  providersById: Record<AIProviderId, AIProvider>;
  allEvents: ResetEvent[];
  timeZoneMode: TimeZoneMode;
  nowMs: number;
}

export function ResetHeatmap({
  locale,
  initialScope,
  providersById,
  allEvents,
  timeZoneMode,
  nowMs,
}: ResetHeatmapProps) {
  const t = TRANSLATIONS[locale].heatmap;
  const typeLabels = RESET_TYPE_LABELS[locale];
  const [scope, setScope] = useState(initialScope);
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);
  const [hoveredCellKey, setHoveredCellKey] = useState<string | null>(null);

  const scopedEvents = useMemo(() => {
    if (scope === 'all') return allEvents;
    return allEvents.filter((event) => event.providerId === scope);
  }, [allEvents, scope]);

  const grid = useMemo(
    () => buildHeatmapGrid(scopedEvents, nowMs, 26, locale),
    [scopedEvents, nowMs, locale]
  );

  const rangeUnit = heatmapUnit(locale, grid.totalEventsInRange, 'resets', t.rangeSummarySuffix);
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
      return `border-transparent hover:opacity-85 cursor-pointer ${ring}`;
    }
    return `bg-zinc-100 border-zinc-200/80 hover:border-zinc-400 dark:bg-[#181D27] dark:border-[#242B39] dark:hover:border-zinc-500 cursor-pointer ${ring}`;
  };

  return (
    <section id="heatmap" aria-label={t.sectionLabel} className="scroll-mt-20 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {t.sectionLabel}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            {scope === 'all' ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded-[3px]" aria-hidden="true"
                  style={{ background: providerFill(['chatgpt', 'gemini']) }} />
                {t.legendMultiple}
              </span>
            ) : (['regular', 'banked', 'mixed'] as const).map(type => (
              <span key={type} className="inline-flex items-center gap-1.5"
                title={type === 'banked' ? typeLabels.bankedHint : undefined}>
                <span className="size-3 rounded-[3px]" aria-hidden="true"
                  style={{ background: typeFill(scope, type) }} />
                {typeLabels[type]}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-[3px] border border-zinc-200 bg-zinc-100 dark:border-[#242B39] dark:bg-[#181D27]"
                aria-hidden="true" />
              {t.legendNone}
            </span>
          </div>
        </div>

        <div role="group" aria-label={t.scopeGroupLabel}
          className="inline-flex w-full flex-wrap items-center gap-0.5 rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 sm:w-auto dark:border-[#242936] dark:bg-[#0D1016]">
          {(['all', ...PROVIDER_IDS] as const).map(id => {
            if (id !== 'all' && !providersById[id]) return null;
            return (
              <button key={id} type="button" aria-pressed={scope === id}
                onClick={() => {
                  if (id === scope) return;
                  setScope(id);
                  setSelectedCellKey(null);
                  setHoveredCellKey(null);
                }}
                className={`inline-flex grow items-center justify-center gap-1 rounded-md px-1 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors sm:gap-1.5 sm:px-2.5 sm:py-1.5 ${
                  scope === id
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}>
                {id !== 'all' && <ProviderDot providerId={id} />}
                {id === 'all' ? t.scopeAll : (
                  <>
                    <span className="sm:hidden">{PROVIDERS[id].name}</span>
                    <span className="hidden sm:inline">{providersById[id].name}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          <div className="px-3 py-3.5 sm:px-5 sm:py-4 lg:shrink-0">
            <div data-testid="heatmap-grid"
              className="mx-auto grid max-w-[500px] grid-cols-[28px_repeat(13,minmax(0,1fr))] gap-x-1 gap-y-3 sm:grid-cols-[28px_repeat(26,14px)]">
              {grid.weeks.map((week, weekIdx) => (
                <Fragment key={weekIdx}>
                  {/* Narrow screens stack two 13-week rows, each with its own weekday labels. */}
                  {(weekIdx === 0 || weekIdx === 13) && (
                    <div className={`mt-5 grid grid-rows-7 gap-1 pr-1 text-[10px] text-zinc-500 dark:text-zinc-400 ${weekIdx === 13 ? 'sm:hidden' : ''}`}>
                      {week.map(cell => (
                        <div key={cell.dayOfWeek} className="flex items-center justify-end leading-none whitespace-nowrap">
                          {t.weekdays[cell.dayOfWeek] ?? ''}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid min-w-0 grid-cols-1 gap-1">
                    <div className={`flex h-4 text-[10px] leading-none font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap ${
                      weekIdx === 25 ? 'justify-end' : weekIdx === 12 ? 'justify-end sm:justify-start' : ''
                    }`}>
                      {monthLabelByWeek.get(weekIdx) ?? ''}
                    </div>
                    {week.map((cell) => {
                      const isSelected = selectedCellKey === cell.dateKey;
                      // A provider gets one equal-width stripe regardless of event count or order.
                      const ids = cell.count ? PROVIDER_IDS.filter(id =>
                        cell.events.some(event => event.providerId === id)
                      ) : [];
                      const background = ids.length === 0 ? undefined
                        : scope === 'all' ? providerFill(ids) : typeFill(scope, cell.primaryType);
                      const names = ids.map(id => providersById[id]?.name ?? id).join(', ');
                      const statusLabel = cell.count > 0
                        ? `${names}, ${typeLabels.regular}: ${cell.regularCount}, ${typeLabels.banked}: ${cell.bankedCount}`
                        : t.legendNone;
                      const dateLabel = formatFullDateLabel(cell.date, locale);
                      const ariaLabel = cell.isFuture
                        ? `${dateLabel} (${t.futureLabel})`
                        : `${dateLabel}, ${statusLabel}${
                            cell.count > 0 ? ` (${cell.count} ${heatmapUnit(locale, cell.count, 'events', t.recordsUnit)})` : ''
                          }`;

                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          disabled={cell.isFuture}
                          aria-label={ariaLabel}
                          title={ariaLabel}
                          style={{ background }}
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
                          className={`aspect-square w-full rounded-[3px] border focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${cellStyleClass(
                            cell,
                            isSelected
                          )}`}
                        />
                      );
                    })}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>

          <div
            data-testid="heatmap-detail"
            className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 rounded-b-2xl border-t border-zinc-100 bg-zinc-50/40 px-4 py-3 text-xs sm:px-5 lg:rounded-r-2xl lg:rounded-bl-none lg:border-t-0 lg:border-l lg:py-4 dark:border-[#1E232E] dark:bg-[#0D1016]/50"
          >
            {activeCell ? (
              <div className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatFullDateLabel(activeCell.date, locale)}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400">
                    {t.rangeSummaryPrefix} {grid.totalEventsInRange} {rangeUnit}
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
                            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                              <ProviderDot providerId={ev.providerId} />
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
                  {t.rangeSummaryPrefix} {grid.totalEventsInRange} {rangeUnit}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
