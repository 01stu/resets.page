import { DATA_LABELS } from '../i18n/dataLabels';
import { INTL_LOCALES } from '../i18n/translations';
import type { AIProviderId, Locale, ResetMonitorSync } from '../types/monitor';

const COPY = {
  ru: { title: 'Объявления в X',
    off: 'Мониторинг или анализ отключён.', queue: 'Публикаций в очереди на анализ', failed: 'Некоторые результаты анализа требуют проверки.' },
  en: { title: 'X announcements',
    off: 'Monitoring or analysis is not enabled.', queue: 'Posts awaiting analysis', failed: 'Some analyses need attention.' },
  zh: { title: 'X 公告监控',
    off: '抓取或分析尚未启用。', queue: '等待分析的推文', failed: '部分分析失败，请检查处理状态。' },
  'zh-TW': { title: 'X 公告監控',
    off: '擷取或分析尚未啟用。', queue: '等待分析的貼文', failed: '部分分析失敗，請檢查處理狀態。' },
  ja: { title: 'X 発表の監視',
    off: '取得または分析が有効ではありません。', queue: '分析待ちの投稿', failed: '一部の分析に問題があります。' },
  ko: { title: 'X 발표 모니터링',
    off: '수집 또는 분석이 활성화되지 않았습니다.', queue: '분석 대기 게시물', failed: '일부 분석을 확인해야 합니다.' },
  fr: { title: 'Annonces X',
    off: 'Collecte ou analyse désactivée.', queue: 'Publications à analyser', failed: 'Certaines analyses nécessitent une vérification.' },
  es: { title: 'Anuncios de X',
    off: 'La recopilación o el análisis no están activados.', queue: 'Publicaciones pendientes', failed: 'Algunos análisis necesitan revisión.' },
  pt: { title: 'Anúncios do X',
    off: 'A recolha ou análise não está ativada.', queue: 'Publicações por analisar', failed: 'Algumas análises precisam de atenção.' },
};

export function ResetMonitorPanel({ status, providerId, locale }: {
  status: ResetMonitorSync; providerId: AIProviderId; locale: Locale;
}) {
  const t = COPY[locale];
  const labels = DATA_LABELS[locale];
  const accounts = status.accounts.filter((item) => item.providerId === providerId);
  // Only the server knows whether a newer capture has succeeded since this snapshot.
  const warnings = accounts.filter(account => account.error || (status.captureEnabled && account.stale));
  const disabled = !status.captureEnabled || !status.analysisEnabled;
  if (!disabled && !warnings.length && !status.analysisFailed && !status.analysisBacklog) return null;

  const timestamp = (value: string) => new Date(value).toLocaleString(INTL_LOCALES[locale],
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <aside aria-label={t.title} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
      {disabled && <p role="status" className="text-amber-700 dark:text-amber-300">{t.off}</p>}
      {warnings.map(account => (
        <p key={account.username} role="status" className="text-amber-700 dark:text-amber-300">
          {accounts.length > 1 && `@${account.username} `}
          {account.error ? labels.failed : labels.stale}
          {account.nextRetryAt && <> {labels.retry}: {timestamp(account.nextRetryAt)}</>}
        </p>
      ))}
      {status.analysisFailed && <p role="status" className="text-amber-700 dark:text-amber-300">{t.failed}</p>}
      {status.analysisBacklog > 0 && <p role="status">{t.queue}: {status.analysisBacklog}</p>}
    </aside>
  );
}
