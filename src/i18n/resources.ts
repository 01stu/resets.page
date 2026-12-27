import type { Locale } from '../types/monitor';

interface ResourceText {
  history: string;
  guides: string;
  sources: string;
  historyIntro: string;
  monthSummary: (immediate: number, banked: number) => string;
  guidesIntro: string;
  sourcesIntro: string;
  records: string;
  latest: string;
  checked: string;
  unavailable: string;
  methodology: string;
  selection: string;
  calculation: string;
  corrections: string;
  compare: string;
  banked: string;
}

export const RESOURCES_TEXT: Record<Locale, ResourceText> = {
  ru: {
    history: 'История сбросов', guides: 'Руководства', sources: 'Источники',
    historyIntro: 'Изучайте историю сбросов Codex, Claude, Gemini и Grok по месяцам. Сравнивайте число событий и интервалы между ними, открывайте исходные публикации. Даты указаны по UTC.',
    monthSummary: (i, b) => `Всего сбросов за месяц — ${i + b}. Автоматических — ${i}, выданных для ручной активации — ${b}. Время указано по UTC.`,
    guidesIntro: 'Узнайте, где посмотреть время обновления личного лимита, каких продуктов касается объявление и когда нужно активировать сброс вручную.',
    sourcesIntro: 'Resets.Page независимо отслеживает публичные объявления. У нас нет доступа к вашему аккаунту и возможности менять лимиты. Ниже указано время последней успешной проверки каждого аккаунта в X.',
    records: 'Всего', latest: 'Последняя запись', checked: 'Последняя проверка',
    unavailable: 'Архив временно недоступен. Попробуйте позже.', methodology: 'Как мы считаем сбросы',
    selection: 'Мы проверяем публикации каждую минуту. ИИ определяет продукт, находит подтверждение и уточняет статус сброса. Мы учитываем начавшиеся и завершённые сбросы, исключаем планы и неподтверждённые сообщения, а дубли объединяем. Наблюдения сообщества в архиве отмечены отдельно.',
    calculation: 'Мы группируем публикации и наблюдения по месяцам в UTC. Сброс вручную учитываем в день выдачи. Средний интервал рассчитываем между последовательными записями об одном продукте за месяц. Прочерк означает, что записей меньше двух. По прошлым интервалам нельзя предсказать следующий сброс.',
    corrections: 'ИИ может ошибаться при классификации публикаций. Чтобы сообщить об ошибке, пришлите в нашу группу QQ ссылку на оригинал, дату и предлагаемое исправление.',
    compare: 'Где проверить свои лимиты', banked: 'Что такое сброс вручную (Banked Reset)?',
  },
  en: {
    history: 'Reset History', guides: 'Reset Guides', sources: 'Sources',
    historyIntro: 'Browse monthly reset records for Codex, Claude, Gemini and Grok. Compare counts, intervals and original posts by UTC date.',
    monthSummary: (i, b) => `We recorded ${i + b} ${i + b === 1 ? 'reset' : 'resets'} during the month (${i} immediate, ${b} banked). All times are UTC.`,
    guidesIntro: 'Find your personal usage window, check which product an announcement covers and learn when a reset needs to be claimed.',
    sourcesIntro: 'Resets.Page independently tracks public announcements. We cannot see your account or change your limits. The times below show the last successful check of each X account.',
    records: 'Records', latest: 'Latest record', checked: 'Last checked', unavailable: 'The archive is temporarily unavailable. Please try again later.',
    methodology: 'How we count resets',
    selection: 'A job runs every minute to check for posts. AI identifies the product, evidence and status. We count resets underway or completed, skip plans and uncertain reports, and merge duplicate posts. Historic community observations are labeled separately.',
    calculation: 'We group posts and observations by UTC month. A Banked Reset counts when issued. The average is the time between consecutive records for one product within that month. A dash means fewer than two records. Past intervals cannot predict your next reset.',
    corrections: 'AI can misclassify posts. To report a correction, share the original link, date and proposed change in our QQ group.',
    compare: 'Where to check your usage', banked: 'What is a Banked Reset?',
  },
  zh: {
    history: '重置归档', guides: '重置指南', sources: '数据来源',
    historyIntro: '按月查看 Codex、Claude、Gemini 和 Grok 的重置次数、平均间隔和原始公告。所有记录按 UTC 时间归档。',
    monthSummary: (i, b) => `当月共收录 ${i + b} 条记录，其中立即重置 ${i} 条，手动重置 ${b} 条。所有时间均为 UTC。`,
    guidesIntro: '查看各平台的个人额度恢复时间，判断公告适用于哪个产品，了解哪些重置机会需要手动使用。',
    sourcesIntro: 'Resets.Page 独立追踪公开的额度重置公告，无法读取或更改你的个人额度。下方列出各平台的 X 账号及最近一次成功检查的时间。',
    records: '记录数', latest: '最近记录', checked: '最近检查', unavailable: '暂时无法读取归档，请稍后重试。',
    methodology: '收录与统计方法',
    selection: '系统每分钟运行一次采集任务，由 AI 识别原帖中的产品、证据和执行状态。归档收录执行中和已完成的重置，排除未来计划与无法确认的消息。同一原帖只计一次，历史社区观察单独标注。',
    calculation: '以公告发布时间或社区观察时间按 UTC 月份归档。手动重置机会在发放时计入。平均间隔取同一平台当月相邻两条记录的时间差均值，少于两条显示「—」。历史间隔无法预测下次重置时间。',
    corrections: 'AI 可能误判。发现记录有误时，可在 QQ 群反馈，并附上原帖链接、日期和建议修改的内容。',
    compare: '各平台的额度在哪里查？', banked: '什么是手动重置机会（Banked Reset）？',
  },
  'zh-TW': {
    history: '重設紀錄', guides: '重設指南', sources: '資料來源',
    historyIntro: '按月查看 Codex、Claude、Gemini 和 Grok 的重設次數、平均間隔與原始公告。所有紀錄均按 UTC 時間歸檔。',
    monthSummary: (i, b) => `當月共收錄 ${i + b} 筆紀錄，其中立即重設 ${i} 筆，手動重設 ${b} 筆。時間均為 UTC。`,
    guidesIntro: '查詢各平台的個人額度恢復時間，確認公告適用的產品，瞭解哪些重設機會需要手動使用。',
    sourcesIntro: 'Resets.Page 獨立追蹤公開的額度重設公告，無法讀取或變更你的個人額度。下方列出各平台的 X 帳號及最近一次成功檢查的時間。',
    records: '紀錄數', latest: '最近紀錄', checked: '最近檢查', unavailable: '暫時無法讀取紀錄，請稍後再試。',
    methodology: '收錄與統計方法',
    selection: '系統每分鐘執行一次擷取工作，由 AI 辨識原文中的產品、證據和執行狀態。收錄進行中及已完成的重設，排除未來計畫和未確認的消息。同一篇貼文僅計一次，歷史社群觀察另行標註。',
    calculation: '依公告發佈或社群觀察時間按 UTC 月份歸檔。手動重設機會於發放時計入。平均間隔為同一平台當月相鄰紀錄的時間差平均值，少於兩筆顯示「—」。歷史間隔無法預測下次重設時間。',
    corrections: 'AI 可能誤判。若發現紀錄有誤，請在 QQ 群提供原文連結、日期與建議修正的內容。',
    compare: '各平台的額度在哪裡查？', banked: '什麼是手動重設機會（Banked Reset）？',
  },
  ja: {
    history: 'リセット履歴', guides: 'リセットガイド', sources: '情報源',
    historyIntro: 'Codex、Claude、Gemini、Grok のリセット件数、平均間隔、元の投稿を月別に確認できます。日付は UTC 基準です。',
    monthSummary: (i, b) => `この月の記録は合計 ${i + b} 件です。即時リセットは ${i} 件、手動リセット枠の付与は ${b} 件です。時刻はすべて UTC です。`,
    guidesIntro: '自分の利用枠の回復時刻や告知の対象製品を確認し、手動で使うリセット枠の仕組みを理解しましょう。',
    sourcesIntro: 'Resets.Page は公開情報を独自に追跡しています。個人の利用枠を閲覧、変更することはできません。各 X アカウントの最終取得成功時刻を表示しています。',
    records: '件数', latest: '最新の記録', checked: '最終確認', unavailable: '現在履歴を取得できません。しばらくしてからお試しください。',
    methodology: '集計方法',
    selection: '毎分、収集処理を実行し、AI が対象製品、根拠、実施状況を判定します。実施中と完了分のみを数え、予定や未確認情報は除きます。同じ投稿は一度だけ数え、過去のコミュニティ観測には印を付けます。',
    calculation: '投稿時刻または観測時刻を UTC の月別に集計します。手動枠は付与時に数えます。平均間隔は同じ製品の同月内で連続する記録の時間差の平均で、2 件未満は「—」と表示します。次回の予測には使えません。',
    corrections: 'AI が誤判定することがあります。訂正は元の投稿のリンク、日付、修正案を QQ グループまでお寄せください。',
    compare: '製品ごとの利用枠の確認方法', banked: 'Banked Reset とは？',
  },
  ko: {
    history: '초기화 기록', guides: '초기화 안내', sources: '데이터 출처',
    historyIntro: 'Codex, Claude, Gemini, Grok의 월별 초기화 횟수와 평균 간격, 원문을 확인하세요. 날짜는 UTC 기준입니다.',
    monthSummary: (i, b) => `해당 월에는 즉시 초기화 ${i}건과 수동 초기화 기회 ${b}건을 합쳐 총 ${i + b}건이 기록되었습니다. 모든 시각은 UTC 기준입니다.`,
    guidesIntro: '개인 한도 복구 시간을 확인하고, 공지가 적용되는 제품과 직접 사용해야 하는 초기화 기회를 구분하세요.',
    sourcesIntro: 'Resets.Page는 공개 공지를 독립적으로 추적합니다. 개인 한도를 읽거나 바꿀 수 없습니다. 아래 시간은 각 X 계정의 마지막 수집 성공 시각입니다.',
    records: '기록 수', latest: '최근 기록', checked: '마지막 확인', unavailable: '기록을 불러올 수 없습니다. 잠시 후 다시 시도하세요.',
    methodology: '수집 및 집계 방식',
    selection: '매분 수집 작업을 실행하며 AI가 제품, 근거, 진행 상태를 판별합니다. 진행 중이거나 완료된 초기화만 집계하고 예정 및 미확인 공지는 제외합니다. 같은 게시물은 한 번만 집계하며 과거 커뮤니티 관측은 별도로 표시합니다.',
    calculation: '게시 또는 관측 시각을 UTC 기준으로 월별 집계합니다. 수동 초기화는 지급 시점에 포함합니다. 평균 간격은 같은 달 같은 제품의 연속 기록 간 시간 차이의 평균입니다. 두 건 미만은 ‘—’로 표시합니다. 다음 초기화 시각을 예측할 수는 없습니다.',
    corrections: 'AI가 잘못 분류할 수 있습니다. 오류는 원문 링크, 날짜, 수정 내용을 QQ 그룹에 알려 주세요.',
    compare: '제품별 한도 확인 방법', banked: 'Banked Reset이란 무엇인가요?',
  },
  fr: {
    history: 'Historique', guides: 'Guides', sources: 'Sources',
    historyIntro: 'Consultez les réinitialisations de Codex, Claude, Gemini et Grok par mois UTC, avec les intervalles moyens et les publications originales.',
    monthSummary: (i, b) => `Bilan du mois en UTC (${i + b} au total) · Réinitialisations immédiates (${i}) · Crédits manuels (${b})`,
    guidesIntro: 'Vérifiez quand votre quota revient, quel produit est concerné et dans quels cas vous devez activer une réinitialisation.',
    sourcesIntro: 'Resets.Page suit les annonces publiques de façon indépendante, sans pouvoir consulter ni modifier votre quota. Les heures indiquent la dernière vérification réussie de chaque compte X.',
    records: 'Nombre', latest: 'Dernier relevé', checked: 'Dernière vérification', unavailable: 'Historique temporairement indisponible. Réessayez plus tard.',
    methodology: 'Méthode de comptage',
    selection: 'La collecte est lancée chaque minute. Une IA identifie le produit, les preuves et le statut. Seules les réinitialisations en cours ou terminées sont comptées. Les projets, les cas incertains et les doublons sont exclus. Les observations de la communauté sont signalées.',
    calculation: 'Les publications et observations sont regroupées par mois UTC. Un crédit manuel compte dès son attribution. La moyenne porte sur les intervalles entre relevés consécutifs du même produit durant le mois. En dessous de deux relevés, « — » apparaît. Ce délai ne prédit pas la prochaine réinitialisation.',
    corrections: 'L’IA peut se tromper. Signalez une erreur dans le groupe QQ avec le lien original, la date et la correction proposée.',
    compare: 'Où consulter votre quota', banked: 'Qu’est-ce qu’un Banked Reset ?',
  },
  es: {
    history: 'Historial', guides: 'Guías de reinicio', sources: 'Fuentes',
    historyIntro: 'Consulta los reinicios de Codex, Claude, Gemini y Grok por mes UTC, con intervalos medios y publicaciones originales.',
    monthSummary: (i, b) => `Total del mes en UTC (${i + b}) · Reinicios inmediatos (${i}) · Créditos de reinicio manual (${b})`,
    guidesIntro: 'Consulta cuándo se recupera tu cuota, qué producto cubre cada anuncio y cuándo debes activar el reinicio.',
    sourcesIntro: 'Resets.Page sigue los anuncios públicos de forma independiente. No podemos ver ni modificar tu cuota. Las horas indican la última consulta correcta de cada cuenta de X.',
    records: 'Registros', latest: 'Último registro', checked: 'Última consulta', unavailable: 'El historial no está disponible. Vuelve a intentarlo más tarde.',
    methodology: 'Cómo contamos los reinicios',
    selection: 'La recopilación se ejecuta cada minuto. La IA identifica el producto, las pruebas y el estado. Contamos reinicios en curso o completados y descartamos planes, casos dudosos y duplicados. Marcamos las observaciones de la comunidad.',
    calculation: 'Agrupamos los registros por mes UTC según la publicación u observación. Los créditos manuales cuentan al emitirse. Calculamos la media entre registros consecutivos del mismo producto en el mes. Con menos de dos se muestra «—». Los intervalos no predicen el próximo reinicio.',
    corrections: 'La IA puede equivocarse. Para solicitar una corrección, comparte el enlace original, la fecha y el cambio propuesto en el grupo de QQ.',
    compare: 'Dónde consultar tu cuota', banked: '¿Qué es un Banked Reset?',
  },
  pt: {
    history: 'Histórico', guides: 'Guias de reposição', sources: 'Fontes',
    historyIntro: 'Consulte as reposições do Codex, Claude, Gemini e Grok por mês UTC, com intervalos médios e publicações originais.',
    monthSummary: (i, b) => `Total do mês em UTC (${i + b}) · Reposições imediatas (${i}) · Créditos de reposição manual (${b})`,
    guidesIntro: 'Veja quando recupera a sua quota, a que produto se aplica o anúncio e quando precisa de ativar uma reposição.',
    sourcesIntro: 'O Resets.Page acompanha anúncios públicos de forma independente. Não podemos consultar nem alterar a sua quota. As horas indicam a última consulta bem-sucedida de cada conta do X.',
    records: 'Registos', latest: 'Último registo', checked: 'Última consulta', unavailable: 'Histórico temporariamente indisponível. Tente novamente mais tarde.',
    methodology: 'Como contamos as reposições',
    selection: 'A recolha é executada a cada minuto. A IA identifica o produto, os indícios e o estado. Contamos reposições em curso ou concluídas, excluindo planos, casos incertos e duplicados. As observações da comunidade estão assinaladas.',
    calculation: 'Agrupamos publicações e observações por mês UTC. Os créditos manuais contam na emissão. A média considera os intervalos entre registos consecutivos do mesmo produto nesse mês. Com menos de dois, aparece «—». Os intervalos não permitem prever a próxima reposição.',
    corrections: 'A IA pode errar. Para pedir uma correção, partilhe a ligação original, a data e a alteração sugerida no grupo de QQ.',
    compare: 'Onde consultar a sua quota', banked: 'O que é um Banked Reset?',
  },
};
