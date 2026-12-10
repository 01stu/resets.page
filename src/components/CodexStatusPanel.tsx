import { DATA_LABELS } from '../i18n/dataLabels';
import type { CodexSyncStatus, Locale } from '../types/monitor';

export function CodexStatusPanel({
  status, locale, nowMs,
}: { status: CodexSyncStatus; locale: Locale; nowMs: number }) {
  const t = DATA_LABELS[locale];
  const timestamp = (value: string) => new Date(value).toLocaleString(
    locale === 'zh' ? 'zh-CN' : locale === 'ja' ? 'ja-JP' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
  );
  const watch = status.activeWatch && Date.parse(status.activeWatch.expires_at) > nowMs
    ? status.activeWatch : null;
  const stale = status.stale || !status.lastSuccessAt ||
    nowMs - Date.parse(status.lastSuccessAt) > 15 * 60_000;
  return (
    <aside aria-label={t.syncStatus} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{status.lastSuccessAt
          ? <>{t.synced}: <time dateTime={status.lastSuccessAt}>{timestamp(status.lastSuccessAt)}</time></>
          : t.neverSynced}
        </span>
      </div>
      <p>{t.announcedTime}</p>
      {status.importing && <p role="status">{t.importing}</p>}
      {(status.syncFailed || stale) && (
        <p role="status" className="text-amber-700 dark:text-amber-300">
          {status.syncFailed ? t.failed : t.stale}
          {status.nextRetryAt && <> {t.retry}: {timestamp(status.nextRetryAt)}</>}
        </p>
      )}
      {status.scheduledReset && (
        <div className="space-y-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{t.scheduled}</p>
          <p className="whitespace-pre-wrap break-words">{status.scheduledReset.text}</p>
          {status.scheduledReset.scheduled_for && (
            <p>{t.scheduledFor}: <time dateTime={status.scheduledReset.scheduled_for}>{timestamp(status.scheduledReset.scheduled_for)}</time></p>
          )}
          <p>{t.scheduledNote}</p>
          {status.scheduledReset.source.url && (
            <a href={status.scheduledReset.source.url} target="_blank" rel="noreferrer" className="inline-block underline">{t.sourcePost}</a>
          )}
        </div>
      )}
      {watch && (
        <div className="space-y-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{t.watch}</p>
          <p>{watch.reset_chance_percent !== null && <>{watch.reset_chance_percent}% · </>}{watch.forecast_window}</p>
          <p className="whitespace-pre-wrap break-words">{watch.text}</p>
          <p>{t.expires}: <time dateTime={watch.expires_at}>{timestamp(watch.expires_at)}</time></p>
          {watch.source.url && <a href={watch.source.url} target="_blank" rel="noreferrer" className="inline-block underline">{t.sourcePost}</a>}
        </div>
      )}
    </aside>
  );
}
