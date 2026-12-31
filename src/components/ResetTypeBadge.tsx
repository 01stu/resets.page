import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { SCHEDULE_TEXT } from '../i18n/resetSchedule';
import type { Locale, ResetType } from '../types/monitor';

const badgeClass = 'inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium';

export function PlannedResetBadge({ locale }: { locale: Locale }) {
  return (
    <span className={`${badgeClass} bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300`}>
      {SCHEDULE_TEXT[locale].planned}
    </span>
  );
}

export function ResetTypeBadge({ type, locale }: { type: ResetType; locale: Locale }) {
  const labels = RESET_TYPE_LABELS[locale];
  const hint = type === 'banked' ? labels.bankedHint : labels.regularHint;
  return (
    <span
      title={hint}
      aria-label={`${labels[type]}: ${hint}`}
      data-reset-type={type}
      className={`${badgeClass} ${
        type === 'banked'
          ? 'bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300'
          : 'bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300'
      }`}
    >
      {labels[type]}
    </span>
  );
}
