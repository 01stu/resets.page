import { DATA_LABELS } from '../i18n/dataLabels';
import type { AIProvider, Locale } from '../types/monitor';

export function ProviderDataBadge({ provider, locale }: { provider: AIProvider; locale: Locale }) {
  const mode = provider.dataMode ?? 'demo';
  return (
    <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${
      mode === 'live'
        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
        : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
    }`}>
      {DATA_LABELS[locale][mode]}
    </span>
  );
}
