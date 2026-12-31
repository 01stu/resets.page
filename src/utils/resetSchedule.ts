import { SCHEDULE_TEXT } from '../i18n/resetSchedule';
import { INTL_LOCALES } from '../i18n/translations';
import type { AIProvider, Locale, ResetAnnouncement, ResetEvent, TimeZoneMode } from '../types/monitor';
import { formatRelativeDuration, formatTimestampForZone } from './resetAnalytics';

const DAY = 86_400_000;
const zoneLabels: Record<string, string> = {
  'Etc/GMT+8': 'PST', 'Etc/GMT+7': 'PDT', 'Etc/GMT+5': 'EST', 'Etc/GMT+4': 'EDT',
  'America/Los_Angeles': 'PT', 'America/New_York': 'ET', UTC: 'UTC',
};

export function countdownText(ms: number, locale: Locale) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((value, i) => String(value).padStart(2, '0') + SCHEDULE_TEXT[locale].units[i]).join(' ');
}

export function resetDisplay(provider: AIProvider, latest: ResetEvent | null, announcements: ResetAnnouncement[],
  nowMs: number, locale: Locale, mode: TimeZoneMode) {
  const t = SCHEDULE_TEXT[locale];
  const pending = announcements.filter(a => a.providerId === provider.id)
    .sort((a, b) => Date.parse(b.announcedAt) - Date.parse(a.announcedAt));
  const newest = pending[0];
  const eventTime = latest?.completedAt ?? latest?.timestamp;
  const age = eventTime ? nowMs - Date.parse(eventTime) : Infinity;
  // A single post can confirm a reset and schedule the next one at the same instant.
  const samePost = latest?.executionStatus === 'completed' && newest?.status === 'scheduled' &&
    !!latest.sourceUrl && latest.sourceUrl === newest.sourceUrl && Date.parse(newest.announcedAt) === Date.parse(eventTime!);
  const plan = newest && (!latest || (newest.resetType ?? 'regular') !== latest.type ||
    samePost || Date.parse(newest.announcedAt) > Date.parse(eventTime!)) ? newest : undefined;
  const progress = plan?.status === 'in_progress' || (!plan && latest?.executionStatus === 'in_progress' && age < DAY);
  const recent = !plan && latest?.executionStatus === 'completed' && age >= 0 && age < 60_000;
  const target = plan?.scheduledFor ? Date.parse(plan.scheduledFor) : NaN;
  const timed = !progress && Number.isFinite(target);
  const estimated = plan?.scheduleType === 'approximate';
  const waiting = !!plan && !progress && (timed ? target <= nowMs : nowMs - Date.parse(plan.announcedAt) >= DAY);
  const deadline = plan?.scheduleType === 'deadline';
  const zone = plan?.scheduledTimeZone && zoneLabels[plan.scheduledTimeZone]
    ? plan.scheduledTimeZone : provider.sourceTimeZone;
  const zoneLabel = plan?.scheduledTimeZone ? zoneLabels[zone] ?? provider.sourceTimeZoneLabel : provider.sourceTimeZoneLabel;
  const scheduledDay = plan?.scheduledDate ? Date.parse(plan.scheduledDate) : NaN;
  const tomorrow = Number.isFinite(scheduledDay) && new Intl.DateTimeFormat('sv-SE', {
    timeZone: mode === 'source' ? zone : undefined,
  }).format(nowMs) === new Date(scheduledDay - DAY).toISOString().slice(0, 10);
  const primary = progress ? t.progress : waiting ? t.waiting : plan ? (tomorrow ? t.tomorrow : t.planned)
    : latest ? formatRelativeDuration(recent ? eventTime! : latest.timestamp, nowMs, locale) : null;
  const timestamp = timed ? plan!.scheduledFor! : plan?.announcedAt ?? (recent ? eventTime : latest?.timestamp);
  const formatted = timestamp ? formatTimestampForZone(timestamp, mode, zone, zoneLabel, locale) : '--';
  const exact = timed ? (estimated ? t.estimated : deadline ? t.expected : t.at).replace('{time}', formatted)
    : plan ? `${t.announced} · ${formatted}` : formatted;
  let compact = waiting ? t.pending : primary;
  if (timed && !waiting) {
    const date = new Intl.DateTimeFormat(INTL_LOCALES[locale], {
      timeZone: mode === 'source' ? zone : undefined,
      month: locale === 'en' ? 'short' : 'numeric', day: 'numeric', hour: 'numeric',
      minute: locale === 'en' && (mode === 'source' ? target % 3_600_000 === 0 : !new Date(target).getMinutes())
        ? undefined : '2-digit', hour12: locale === 'en',
    }).format(target);
    compact = estimated ? `≈ ${date}` : deadline ? t.by.replace('{time}', date) : date;
  }
  const color = progress ? 'text-blue-700 dark:text-blue-300' : plan ? 'text-amber-800 dark:text-[#ffbc70]'
    : recent ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-950 dark:text-zinc-50';
  return { plan, primary, compact, exact, timestamp, zoneLabel,
    progress, waiting, deadline, color, countdown: timed && !waiting ? target : null };
}

export type ResetDisplay = ReturnType<typeof resetDisplay>;
