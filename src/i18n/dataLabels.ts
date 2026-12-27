import type { Locale } from '../types/monitor';

interface DataLabels {
  demo: string; pending: string; syncStatus: string; stale: string; importing: string;
  failed: string; retry: string; scheduled: string; scheduledFor: string; scheduledNote: string;
  watch: string; expires: string; sourcePost: string; observed: string;
}

export const DATA_LABELS = {
  ru: {
    demo: 'Демо', pending: 'Ожидание', syncStatus: 'Состояние синхронизации',
    stale: 'Обновление задерживается. Сохранённые записи доступны.',
    importing: 'Идёт импорт истории. Пока показаны сохранённые записи.',
    failed: 'Обновить данные не удалось. Показаны сохранённые записи.', retry: 'Следующая попытка',
    scheduled: 'Сброс объявлен, ждём выполнения', scheduledFor: 'Объявленное время',
    scheduledNote: 'Даже если указанное время прошло, сброс ещё требует подтверждения.',
    watch: 'Прогноз без гарантий со стороны OpenAI', expires: 'Действует до',
    sourcePost: 'Открыть объявление', observed: 'По данным сообщества',
  },
  en: {
    demo: 'Demo', pending: 'Awaiting confirmed reset',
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
    demo: '演示', pending: '暂无重置公告',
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
    demo: 'デモ', pending: 'リセット発表待ち',
    syncStatus: '同期状況',
    stale: '同期が遅れています。保存済みの記録を表示しています。',
    importing: '履歴を取込中です。保存できた記録を表示しています。',
    failed: '同期に失敗しました。保存済みの記録を表示しています。', retry: '次の再試行',
    scheduled: '発表済み・実行確認待ち', scheduledFor: '発表された予定時刻',
    scheduledNote: '予定時刻を過ぎても完了を意味しません。',
    watch: '予測・OpenAI による確約ではありません', expires: '有効期限',
    sourcePost: '原文を見る', observed: 'コミュニティの観測',
  },
  'zh-TW': {
    demo: '示範', pending: '暫無重設公告', syncStatus: '同步狀態',
    stale: '同步延遲，仍顯示已儲存的紀錄。', importing: '正在匯入歷史紀錄，目前顯示已儲存的部分。',
    failed: '同步失敗，仍顯示已儲存的紀錄。', retry: '下次重試',
    scheduled: '已公告 · 等待執行確認', scheduledFor: '公告預定時間', scheduledNote: '超過預定時間不代表重設已完成。',
    watch: '預測資訊 · 非 OpenAI 官方承諾', expires: '有效期限', sourcePost: '查看原文', observed: '社群觀察',
  },
  ko: {
    demo: '데모', pending: '초기화 발표 대기', syncStatus: '동기화 상태',
    stale: '동기화가 지연되어 저장된 기록을 표시합니다.', importing: '기록을 가져오는 중입니다. 저장된 기록을 표시합니다.',
    failed: '동기화에 실패하여 저장된 기록을 표시합니다.', retry: '다음 재시도',
    scheduled: '발표됨 · 실행 확인 대기', scheduledFor: '발표된 예정 시간', scheduledNote: '예정 시간이 지나도 완료된 것은 아닙니다.',
    watch: '예측 · OpenAI의 확약이 아닙니다', expires: '만료', sourcePost: '발표 보기', observed: '커뮤니티 관측',
  },
  fr: {
    demo: 'Démo', pending: 'Confirmation en attente', syncStatus: 'État de la synchronisation',
    stale: 'Synchronisation retardée. Les données enregistrées restent disponibles.', importing: 'Import en cours. Les données enregistrées sont affichées.',
    failed: 'Échec de la synchronisation. Affichage des données enregistrées.', retry: 'Prochain essai',
    scheduled: 'Annoncé · en attente de confirmation', scheduledFor: 'Date prévue annoncée', scheduledNote: 'Le dépassement de l’heure prévue ne confirme pas l’exécution.',
    watch: 'Prévision · sans engagement d’OpenAI', expires: 'Expiration', sourcePost: 'Voir l’annonce', observed: 'Observation communautaire',
  },
  es: {
    demo: 'Demo', pending: 'Confirmación pendiente', syncStatus: 'Estado de sincronización',
    stale: 'La sincronización se ha retrasado. Se muestran los datos guardados.', importing: 'Importando el historial. Se muestran los datos guardados.',
    failed: 'Error de sincronización. Se muestran los datos guardados.', retry: 'Próximo intento',
    scheduled: 'Anunciado · pendiente de confirmación', scheduledFor: 'Fecha prevista anunciada', scheduledNote: 'Que haya pasado la hora prevista no confirma que se haya completado.',
    watch: 'Previsión · sin compromiso de OpenAI', expires: 'Caduca', sourcePost: 'Ver anuncio', observed: 'Observación de la comunidad',
  },
  pt: {
    demo: 'Demo', pending: 'Confirmação pendente', syncStatus: 'Estado da sincronização',
    stale: 'A sincronização está atrasada. Os dados guardados continuam disponíveis.', importing: 'A importar o histórico. São apresentados os dados guardados.',
    failed: 'Falha na sincronização. São apresentados os dados guardados.', retry: 'Próxima tentativa',
    scheduled: 'Anunciado · a aguardar confirmação', scheduledFor: 'Data prevista anunciada', scheduledNote: 'A passagem da hora prevista não confirma a conclusão.',
    watch: 'Previsão · sem compromisso da OpenAI', expires: 'Expira', sourcePost: 'Ver anúncio', observed: 'Observação da comunidade',
  },
} satisfies Record<Locale, DataLabels>;
