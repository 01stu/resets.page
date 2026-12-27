import type { Locale, ResetEvent } from '../types/monitor';

export function isPostUrl(url: unknown): url is string {
  return typeof url === 'string' && /^https:\/\/(?:x|twitter)\.com\/\w+\/status\/\d+$/.test(url);
}

export function isPublicPost(event: ResetEvent): event is ResetEvent & { sourceUrl: string } {
  return event.sourceType === 'x_post' && isPostUrl(event.sourceUrl)
    && typeof event.timestamp === 'string' && Number.isFinite(Date.parse(event.timestamp))
    && typeof event.title === 'string' && event.title.trim().length > 0;
}

// These statements describe only the posts recorded here, never a personal reset.
const dailyStatus: Record<Locale, [string, string]> = {
  ru: ['Сегодня по UTC новых объявлений о сбросе пока нет', 'Сегодня по UTC зафиксировано объявление о сбросе'],
  en: ['No new reset post recorded today (UTC)', 'Reset post recorded today (UTC)'],
  zh: ['今天（UTC）尚未收录新重置公告', '今天（UTC）已收录重置公告'],
  'zh-TW': ['今天（UTC）尚未收錄新的重設公告', '今天（UTC）已收錄重設公告'],
  ja: ['本日（UTC）の新しいリセット告知の記録はありません', '本日（UTC）のリセット告知を記録しました'],
  ko: ['오늘(UTC) 기록된 새 초기화 공지가 없습니다', '오늘(UTC) 초기화 공지가 기록되었습니다'],
  fr: ['Aucune nouvelle annonce de réinitialisation enregistrée aujourd’hui (UTC)', 'Annonce de réinitialisation enregistrée aujourd’hui (UTC)'],
  es: ['Hoy (UTC) no se han registrado nuevos anuncios de reinicio', 'Se ha registrado un anuncio de reinicio hoy (UTC)'],
  pt: ['Hoje (UTC) ainda não há novos anúncios de reposição registados', 'Foi registado um anúncio de reposição hoje (UTC)'],
};

export function postStatus(timestamp: string, locale: Locale, nowMs: number): string {
  const today = new Date(nowMs).toISOString().slice(0, 10);
  const published = new Date(timestamp).toISOString().slice(0, 10);
  if (published > today) return '';
  return dailyStatus[locale][published === today ? 1 : 0];
}
