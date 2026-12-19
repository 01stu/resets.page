import type { Locale } from '../types/monitor';

interface ScheduleText {
  badge: string; planned: string; waiting: string; pending: string; progress: string;
  by: string; expected: string; at: string; until: string; resetIn: string;
  last: string; announced: string; tomorrow: string; more: string;
  units: [string, string, string];
}

export const SCHEDULE_TEXT: Record<Locale, ScheduleText> = {
  en: {
    badge: 'Planned', planned: 'Planned reset', waiting: 'Awaiting confirmation', pending: 'Unconfirmed',
    progress: 'Resetting…', by: 'By {time}', expected: 'Expected by {time}', at: 'Scheduled for {time}',
    until: 'until deadline', resetIn: 'Reset in', last: 'Last reset', announced: 'Announced',
    tomorrow: 'Reset expected tomorrow', more: 'Other announcements', units: ['h', 'm', 's'],
  },
  zh: {
    badge: '已预告', planned: '计划重置', waiting: '等待确认', pending: '待确认',
    progress: '正在重置…', by: '{time} 前', expected: '预计最晚于 {time}', at: '计划于 {time}',
    until: '距预计截止', resetIn: '距离重置', last: '上次重置', announced: '发布于',
    tomorrow: '预计明天重置', more: '其他公告', units: ['时', '分', '秒'],
  },
  'zh-TW': {
    badge: '已預告', planned: '預定重設', waiting: '等待確認', pending: '待確認',
    progress: '正在重設…', by: '{time} 前', expected: '預計最晚於 {time}', at: '預定於 {time}',
    until: '距預計截止', resetIn: '距離重設', last: '上次重設', announced: '發布於',
    tomorrow: '預計明天重設', more: '其他公告', units: ['時', '分', '秒'],
  },
  ja: {
    badge: '予定', planned: 'リセット予定', waiting: '完了確認待ち', pending: '確認待ち',
    progress: 'リセット中…', by: '{time}まで', expected: '{time}までに完了予定', at: '{time}に予定',
    until: '期限まで', resetIn: 'リセットまで', last: '前回のリセット', announced: '発表日時',
    tomorrow: '明日リセット予定', more: 'その他の発表', units: ['時間', '分', '秒'],
  },
  ko: {
    badge: '예정', planned: '초기화 예정', waiting: '완료 확인 대기 중', pending: '확인 대기',
    progress: '초기화 중…', by: '{time}까지', expected: '{time}까지 완료 예정', at: '{time} 예정',
    until: '마감까지', resetIn: '초기화까지', last: '마지막 초기화', announced: '발표 시각',
    tomorrow: '내일 초기화 예정', more: '다른 공지', units: ['시간', '분', '초'],
  },
  fr: {
    badge: 'Prévue', planned: 'Réinitialisation prévue', waiting: 'En attente de confirmation', pending: 'À confirmer',
    progress: 'Réinitialisation en cours…', by: 'D’ici le {time}', expected: 'Au plus tard le {time}', at: 'Prévue le {time}',
    until: 'avant la limite', resetIn: 'Réinitialisation dans', last: 'Dernière réinitialisation', announced: 'Annonce du',
    tomorrow: 'Réinitialisation prévue demain', more: 'Autres annonces', units: ['h', 'min', 's'],
  },
  es: {
    badge: 'Previsto', planned: 'Reinicio previsto', waiting: 'Pendiente de confirmación', pending: 'Sin confirmar',
    progress: 'Reiniciando…', by: 'Hasta el {time}', expected: 'A más tardar el {time}', at: 'Previsto para el {time}',
    until: 'hasta el límite', resetIn: 'Reinicio en', last: 'Último reinicio', announced: 'Anunciado el',
    tomorrow: 'Reinicio previsto para mañana', more: 'Otros anuncios', units: ['h', 'min', 's'],
  },
  pt: {
    badge: 'Prevista', planned: 'Reposição prevista', waiting: 'A aguardar confirmação', pending: 'Por confirmar',
    progress: 'A repor…', by: 'Até {time}', expected: 'Prevista até {time}', at: 'Prevista para {time}',
    until: 'até ao limite', resetIn: 'Reposição em', last: 'Última reposição', announced: 'Anunciada em',
    tomorrow: 'Reposição prevista para amanhã', more: 'Outros anúncios', units: ['h', 'min', 's'],
  },
};
