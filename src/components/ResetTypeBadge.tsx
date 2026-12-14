import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import type { Locale, ResetType } from '../types/monitor';

export function ResetTypeBadge({ type, locale }: { type: ResetType; locale: Locale }) {
  const labels = RESET_TYPE_LABELS[locale];
  const hint = type === 'banked' ? labels.bankedHint : labels.regularHint;
  return (
    <span
      title={hint}
      aria-label={`${labels[type]}: ${hint}`}
      data-reset-type={type}
      className={`inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
        type === 'banked'
          ? 'bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300'
          : 'bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300'
      }`}
    >
      {labels[type]}
    </span>
  );
}
