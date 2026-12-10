import type { Locale } from '../types/monitor';

export const DATA_LABELS = {
  en: {
    demo: 'Demo', pending: 'Awaiting import',
    syncStatus: 'Sync status',
    stale: 'Sync is delayed; saved records remain available.',
    importing: 'Importing history; the currently saved records are shown.',
    failed: 'Sync failed; showing saved records.', retry: 'Next retry',
    scheduled: 'Announced · awaiting execution', scheduledFor: 'Announced schedule',
    scheduledNote: 'A passed scheduled time does not confirm completion.',
    watch: 'Forecast · not an OpenAI commitment', expires: 'Expires',
    sourcePost: 'View announcement', observed: 'Community observation',
  },
  zh: {
    demo: '演示', pending: '等待导入',
    syncStatus: '同步状态',
    stale: '同步延迟，仍展示已保存的记录。',
    importing: '历史记录导入中，当前展示已保存的部分。',
    failed: '同步失败，仍展示已保存的记录。', retry: '下次重试',
    scheduled: '已公告 · 等待执行确认', scheduledFor: '公告计划时间',
    scheduledNote: '计划时间已过也不代表重置已完成。',
    watch: '预测信息 · 非 OpenAI 官方承诺', expires: '有效期至',
    sourcePost: '查看原文', observed: '社区观察',
  },
  ja: {
    demo: 'デモ', pending: '取込待ち',
    syncStatus: '同期状況',
    stale: '同期が遅れています。保存済みの記録を表示しています。',
    importing: '履歴を取込中です。保存できた記録を表示しています。',
    failed: '同期に失敗しました。保存済みの記録を表示しています。', retry: '次の再試行',
    scheduled: '発表済み・実行確認待ち', scheduledFor: '発表された予定時刻',
    scheduledNote: '予定時刻を過ぎても完了を意味しません。',
    watch: '予測・OpenAI による確約ではありません', expires: '有効期限',
    sourcePost: '原文を見る', observed: 'コミュニティの観測',
  },
} satisfies Record<Locale, Record<string, string>>;
