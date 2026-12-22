import { TRANSLATIONS } from '../i18n/translations';
import type { AIProvider, AIProviderId, Locale, ProviderStats } from '../types/monitor';
import type { ResetDisplay } from '../utils/resetSchedule';
import { SCHEDULE_TEXT } from '../i18n/resetSchedule';
import { ProviderDot, ProviderIcon } from './ProviderIcons';
import { ProviderDataBadge } from './ProviderDataBadge';
import { pagePath, type PageId } from '../seo/routes';
import { GUIDES } from '../seo/guides';
import { PageHeading } from './ResetGuideFaq';

interface ProviderOverviewStripProps {
  locale: Locale;
  providers: AIProvider[];
  statsByProvider: Record<AIProviderId, ProviderStats>;
  displays: Record<AIProviderId, ResetDisplay>;
  selectedProviderId: AIProviderId;
  page: PageId;
  demoMode: boolean;
  onSelectProvider: (id: AIProviderId) => void;
  nowMs: number;
}

export function ProviderOverviewStrip({
  locale,
  providers,
  statsByProvider,
  displays,
  selectedProviderId,
  page,
  demoMode,
  onSelectProvider,
  nowMs,
}: ProviderOverviewStripProps) {
  const t = TRANSLATIONS[locale].overview;
  const latest = page && !demoMode && providers.some(p => p.id === page && p.dataMode === 'live')
    ? statsByProvider[page]?.latestEvent : null;

  return (
    <section id="overview" aria-label={t.sectionLabel} className="scroll-mt-20">
      <PageHeading page={page} locale={locale} latest={latest} nowMs={nowMs} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        data-nosnippet={demoMode || providers.some(p => p.dataMode === 'demo') ? '' : undefined}>
        {providers.map((provider) => {
          const display = displays[provider.id];
          const isSelected = provider.id === selectedProviderId;
          const planned = display.plan && !display.progress;
          const labels = SCHEDULE_TEXT[locale];

          return (
            <a
              key={provider.id}
              href={pagePath(provider.id, locale)}
              title={GUIDES[locale][provider.id].title}
              aria-current={page === provider.id ? 'page' : undefined}
              onClick={(event) => {
                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                event.preventDefault();
                onSelectProvider(provider.id);
              }}
              className={`group flex min-w-0 flex-col justify-between rounded-xl border p-3 sm:p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer ${
                isSelected
                  ? 'border-zinc-900 bg-white shadow-[0_6px_20px_-8px_rgba(15,23,42,0.16)] dark:border-zinc-200/85 dark:bg-[#141820] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_12px_28px_-14px_rgba(0,0,0,0.8)]'
                  : 'border-zinc-200/90 bg-white/80 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:border-zinc-400 hover:bg-white dark:border-[#222733] dark:bg-[#0E1117]/90 dark:hover:border-[#343C4F] dark:hover:bg-[#12161E]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-zinc-900/20 bg-zinc-100 text-zinc-950 dark:border-zinc-300/25 dark:bg-[#1D2330] dark:text-zinc-50'
                        : 'border-zinc-200/90 bg-zinc-50 text-zinc-800 dark:border-[#2A303E] dark:bg-[#171C25] dark:text-zinc-200'
                    }`}
                  >
                    <ProviderIcon providerId={provider.id} className="h-[18px] w-[18px]" />
                    <span className="absolute -right-1 -bottom-1 flex rounded-full bg-white p-0.5 dark:bg-[#11141A]">
                      <ProviderDot providerId={provider.id} />
                    </span>
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {provider.id === 'chatgpt' ? <><span className="sm:hidden">Codex</span><span className="hidden sm:inline">{provider.name}</span></> : provider.name}
                    </div>
                    <div className="flex flex-wrap gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {[provider.sourceHandle, ...(provider.additionalSourceHandles ?? [])].map(handle => (
                        <span className="truncate" key={handle}>{handle}</span>
                      ))}
                    </div>
                    {!planned && <ProviderDataBadge provider={provider} locale={locale} />}
                  </div>
                </div>
                {planned ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-1 text-[11px] font-semibold text-amber-900 dark:bg-orange-400/15 dark:text-[#ffbc70]">
                    <span aria-hidden="true" className="size-1 rounded-full bg-current" />
                    {labels.badge}
                  </span>
                ) : isSelected && (
                  <span className="hidden shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:inline">
                    {t.activeBadge}
                  </span>
                )}
              </div>

              <div className="mt-3.5">
                <div className={`tabular-nums [overflow-wrap:anywhere] text-lg sm:text-2xl font-semibold ${display.color}`}>
                  {display.compact ?? t.noRecord}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
