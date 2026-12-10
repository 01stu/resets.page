import { TRANSLATIONS } from '../i18n/translations';
import type { AIProvider, AIProviderId, Locale, ProviderStats } from '../types/monitor';
import { formatRelativeDuration } from '../utils/resetAnalytics';
import { ProviderIcon } from './ProviderIcons';
import { ProviderDataBadge } from './ProviderDataBadge';

interface ProviderOverviewStripProps {
  locale: Locale;
  providers: AIProvider[];
  statsByProvider: Record<AIProviderId, ProviderStats>;
  selectedProviderId: AIProviderId;
  onSelectProvider: (id: AIProviderId) => void;
  nowMs: number;
}

export function ProviderOverviewStrip({
  locale,
  providers,
  statsByProvider,
  selectedProviderId,
  onSelectProvider,
  nowMs,
}: ProviderOverviewStripProps) {
  const t = TRANSLATIONS[locale].overview;

  return (
    <section id="overview" aria-label={t.sectionLabel} className="scroll-mt-20">
      <div className="mb-3">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {t.heading}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {providers.map((provider) => {
          const stats = statsByProvider[provider.id];
          const isSelected = provider.id === selectedProviderId;
          const latest = stats?.latestEvent ?? null;
          const relativeTime = latest
            ? formatRelativeDuration(latest.timestamp, nowMs, locale)
            : t.noRecord;

          return (
            <button
              key={provider.id}
              type="button"
              onClick={() => onSelectProvider(provider.id)}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer ${
                isSelected
                  ? 'border-zinc-900 bg-white shadow-[0_6px_20px_-8px_rgba(15,23,42,0.16)] dark:border-zinc-200/85 dark:bg-[#141820] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_12px_28px_-14px_rgba(0,0,0,0.8)]'
                  : 'border-zinc-200/90 bg-white/80 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:border-zinc-400 hover:bg-white dark:border-[#222733] dark:bg-[#0E1117]/90 dark:hover:border-[#343C4F] dark:hover:bg-[#12161E]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-zinc-900/20 bg-zinc-100 text-zinc-950 dark:border-zinc-300/25 dark:bg-[#1D2330] dark:text-zinc-50'
                        : 'border-zinc-200/90 bg-zinc-50 text-zinc-800 dark:border-[#2A303E] dark:bg-[#171C25] dark:text-zinc-200'
                    }`}
                  >
                    <ProviderIcon providerId={provider.id} className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {provider.name}
                    </div>
                    <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {provider.sourceHandle}
                    </div>
                    <ProviderDataBadge provider={provider} locale={locale} />
                  </div>
                </div>
                {isSelected && (
                  <span className="shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {t.activeBadge}
                  </span>
                )}
              </div>

              <div className="mt-3.5">
                <div className="tabular-nums text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {relativeTime}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
