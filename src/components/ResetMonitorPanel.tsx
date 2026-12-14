import { DATA_LABELS } from '../i18n/dataLabels';
import { INTL_LOCALES, pickLocalized } from '../i18n/translations';
import type { AIProviderId, Locale, ResetAnnouncement, ResetMonitorSync } from '../types/monitor';
import { ResetTypeBadge } from './ResetTypeBadge';

const COPY = {
  en: { title: 'X announcements', method: 'Posts checked by AI; follow the source for scope and details.',
    off: 'Monitoring or analysis is not enabled.', queue: 'Posts awaiting analysis', failed: 'Some analyses need attention.',
    scheduled: 'Planned reset', progress: 'Reset in progress', pending: 'Awaiting an explicit completion announcement; excluded from reset history.',
    old: 'This announcement is over 24 hours old; completion is still unconfirmed.' },
  zh: { title: 'X 公告监控', method: '公告由 AI 识别，适用范围与细节以原文为准。',
    off: '抓取或分析尚未启用。', queue: '等待分析的推文', failed: '部分分析失败，请检查处理状态。',
    scheduled: '计划重置', progress: '正在重置', pending: '等待明确完成公告，暂不计入重置历史。',
    old: '公告已超过 24 小时，仍未确认完成。' },
  'zh-TW': { title: 'X 公告監控', method: '公告由 AI 辨識，適用範圍與細節以原文為準。',
    off: '擷取或分析尚未啟用。', queue: '等待分析的貼文', failed: '部分分析失敗，請檢查處理狀態。',
    scheduled: '預定重設', progress: '正在重設', pending: '等待明確完成公告，暫不計入重設歷史。',
    old: '公告已超過 24 小時，仍未確認完成。' },
  ja: { title: 'X 発表の監視', method: 'AI が発表を判定します。範囲や詳細は原文をご確認ください。',
    off: '取得または分析が有効ではありません。', queue: '分析待ちの投稿', failed: '一部の分析に問題があります。',
    scheduled: 'リセット予定', progress: 'リセット実行中', pending: '完了の明示的な発表待ち。履歴には含まれません。',
    old: '発表から24時間以上経過しています。完了は未確認です。' },
  ko: { title: 'X 발표 모니터링', method: 'AI가 발표를 분류합니다. 적용 범위와 세부 정보는 원문을 확인하세요.',
    off: '수집 또는 분석이 활성화되지 않았습니다.', queue: '분석 대기 게시물', failed: '일부 분석을 확인해야 합니다.',
    scheduled: '초기화 예정', progress: '초기화 진행 중', pending: '명시적인 완료 발표를 기다리는 중이며 기록에 포함되지 않습니다.',
    old: '발표 후 24시간이 지났으며 완료가 확인되지 않았습니다.' },
  fr: { title: 'Annonces X', method: 'Annonces classées par IA. Consultez la source pour les détails.',
    off: 'Collecte ou analyse désactivée.', queue: 'Publications à analyser', failed: 'Certaines analyses nécessitent une vérification.',
    scheduled: 'Réinitialisation prévue', progress: 'Réinitialisation en cours', pending: 'En attente de confirmation ; exclue de l’historique.',
    old: 'Annonce de plus de 24 h ; exécution toujours non confirmée.' },
  es: { title: 'Anuncios de X', method: 'Anuncios clasificados por IA. Consulta la fuente para ver el alcance.',
    off: 'La recopilación o el análisis no están activados.', queue: 'Publicaciones pendientes', failed: 'Algunos análisis necesitan revisión.',
    scheduled: 'Reinicio previsto', progress: 'Reinicio en curso', pending: 'Esperando confirmación explícita; no se incluye en el historial.',
    old: 'Anuncio de hace más de 24 h; finalización sin confirmar.' },
  pt: { title: 'Anúncios do X', method: 'Anúncios classificados por IA. Consulte a fonte para os detalhes.',
    off: 'A recolha ou análise não está ativada.', queue: 'Publicações por analisar', failed: 'Algumas análises precisam de atenção.',
    scheduled: 'Reposição prevista', progress: 'Reposição em curso', pending: 'A aguardar confirmação explícita; excluída do histórico.',
    old: 'Anúncio com mais de 24 h; conclusão ainda não confirmada.' },
};

export function ResetMonitorPanel({ status, announcements, providerId, locale, nowMs }: {
  status: ResetMonitorSync; announcements: ResetAnnouncement[]; providerId: AIProviderId; locale: Locale; nowMs: number;
}) {
  const t = COPY[locale];
  const labels = DATA_LABELS[locale];
  const account = status.accounts.find((item) => item.providerId === providerId);
  const pending = announcements.filter((item) => item.providerId === providerId);
  // Only the server knows whether a newer capture has succeeded since this snapshot.
  const stale = status.captureEnabled && account?.stale;
  const timestamp = (value: string) => new Date(value).toLocaleString(INTL_LOCALES[locale],
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <aside aria-label={t.title} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
      <p>{t.method}</p>
      {(!status.captureEnabled || !status.analysisEnabled) && <p role="status" className="text-amber-700 dark:text-amber-300">{t.off}</p>}
      {(account?.error || stale) && (
        <p role="status" className="text-amber-700 dark:text-amber-300">
          {account?.error ? labels.failed : labels.stale}
          {account?.nextRetryAt && <> {labels.retry}: {timestamp(account.nextRetryAt)}</>}
        </p>
      )}
      {status.analysisFailed && <p role="status" className="text-amber-700 dark:text-amber-300">{t.failed}</p>}
      {status.analysisBacklog > 0 && <p role="status">{t.queue}: {status.analysisBacklog}</p>}
      {pending.map((item) => (
        <div key={item.id} className="space-y-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <p className="flex flex-wrap items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
            <span>{item.product} · {item.status === 'scheduled' ? t.scheduled : t.progress}</span>
            {item.resetType && <ResetTypeBadge type={item.resetType} locale={locale} />}
          </p>
          <p className="whitespace-pre-wrap break-words">
            {pickLocalized(locale === 'zh' ? item.summary : item.text, item.textI18n, locale)}
          </p>
          <p><time dateTime={item.announcedAt}>{timestamp(item.announcedAt)}</time> · {item.sourceHandle}</p>
          <p>{nowMs - Date.parse(item.announcedAt) > 86_400_000 ? t.old : t.pending}</p>
          <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-block underline">{labels.sourcePost}</a>
        </div>
      ))}
    </aside>
  );
}
