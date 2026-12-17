import type { AIProviderId, Locale } from '../types/monitor';

export const REFERENCES = {
  chatgpt: [
    ['OpenAI · Codex limits', 'https://developers.openai.com/codex/pricing/'],
    ['Codex · Usage', 'https://chatgpt.com/codex/settings/usage'],
  ],
  claude: [
    ['Anthropic · Usage limits', 'https://support.claude.com/en/articles/11647753-understanding-usage-and-length-limits'],
    ['Claude · Usage', 'https://claude.ai/settings/usage'],
  ],
  gemini: [
    ['Google · Gemini Apps', 'https://support.google.com/gemini/answer/16275805'],
    ['Google · Gemini API', 'https://ai.google.dev/gemini-api/docs/rate-limits'],
  ],
  grok: [
    ['Grok', 'https://grok.com/'],
    ['xAI · API limits', 'https://docs.x.ai/developers/rate-limits'],
  ],
} as const;

interface Guide {
  title: string;
  summary: string;
  question: string;
  answer: string;
}

// The first answer is visible above the tracker. The follow-up goes in the FAQ.
export const GUIDES: Record<Locale, Record<AIProviderId, Guide>> = {
  en: {
    chatgpt: {
      title: 'Codex Reset Tracker and Usage Limit History',
      summary: 'Check the latest Codex reset announcement and its source. For your own limits, open Codex Usage or run /status in the Codex CLI.',
      question: 'Did Codex reset today, and when is the next reset?',
      answer: 'The tracker checks today’s public posts in UTC. Switch the history to local time to compare dates. A Banked Reset counts when issued and requires manual use. Check Codex for the limits on your plan, which may include a 5-hour or weekly window. The average gap between announcements cannot predict your next reset.',
    },
    claude: {
      title: 'Claude Reset Tracker and Weekly Limits Guide',
      summary: 'Claude’s 5-hour session and weekly limits can reset at different times. Open Settings → Usage in Claude to see which limit you reached and when it resets.',
      question: 'Why is Claude Code still limited after a session reset?',
      answer: 'Claude and Claude Code share usage on a subscription. If the weekly limit is exhausted, a fresh session may still be blocked. Check the weekly meter and whether a reset offer needs to be redeemed before it expires.',
    },
    gemini: {
      title: 'Gemini Reset Tracker and Quota Reset Times',
      summary: 'Gemini Apps shows when your limit resets. The Gemini API resets daily request quotas at midnight Pacific time. Antigravity has its own usage limits.',
      question: 'Does a Gemini reset in Antigravity also refresh my API quota?',
      answer: 'Check which product the announcement names. An Antigravity reset does not establish a change to your Google AI Studio project. If an API call fails, check the project’s per-minute limits as well as its daily quota.',
    },
    grok: {
      title: 'Grok Reset Tracker and Weekly Usage Limits',
      summary: 'Check the product named in each Grok reset announcement. A weekly limit reset for Grok Bot may not apply to Grok chat, SuperGrok or the xAI API.',
      question: 'How do I find my Grok reset time?',
      answer: 'Look for a retry time in the limit notice for the feature you used. For API errors, check the model’s request and token limits in the xAI console. A chat timer cannot tell you when an API request will succeed.',
    },
  },
  zh: {
    chatgpt: {
      title: 'Codex 额度重置时间与历史记录',
      summary: '这里记录 Codex 最近一次重置公告和原帖。查看自己的额度和恢复时间，请打开 Codex 用量页，或在 Codex CLI 输入 /status。',
      question: 'Codex 今天重置了吗？下次什么时候重置？',
      answer: '本站按 UTC 判断今天是否收录新公告，历史记录可切换到本地时间。Banked Reset 代表发放了一次手动重置机会，使用后才会恢复额度。是否有 5 小时或每周限额取决于套餐，具体恢复时间请查看用量页。历史公告的平均间隔无法预测下次重置。',
    },
    claude: {
      title: 'Claude 额度重置时间与每周限额',
      summary: 'Claude 的 5 小时会话额度和每周额度会分别重置。打开 Claude 的「设置 → 用量」，可以查看触发了哪项限制以及对应的恢复时间。',
      question: '为什么会话额度重置后，Claude Code 仍然用不了？',
      answer: '同一订阅下 Claude 与 Claude Code 共享用量。如果周额度已耗尽，即使会话额度恢复也可能无法继续使用。请检查周用量，以及是否有需要在到期前手动使用的重置机会。',
    },
    gemini: {
      title: 'Gemini 额度重置时间与配额记录',
      summary: 'Gemini 应用会提示个人额度何时恢复。Gemini API 的每日请求配额在太平洋时间零点重置，Antigravity 的用量限制单独计算。',
      question: 'Antigravity 的 Gemini 重置会同时恢复 API 配额吗？',
      answer: '先核对原帖提到的产品。仅凭 Antigravity 的重置公告，无法判断 Google AI Studio 项目的额度是否变化。若 API 请求仍然失败，除了每日配额，也要检查每分钟的请求和令牌上限。',
    },
    grok: {
      title: 'Grok 额度重置时间与每周限额',
      summary: '请先核对 Grok 重置公告中的产品。Grok Bot 的每周额度恢复，不一定适用于 Grok 聊天、SuperGrok 订阅或 xAI API。',
      question: 'Grok 额度用完后多久恢复？',
      answer: '查看当前功能的限额提示中是否标注了重试时间。使用 API 时，请在 xAI 控制台检查对应模型的请求和令牌上限。聊天界面的倒计时无法判断 API 何时恢复。',
    },
  },
  'zh-TW': {
    chatgpt: {
      title: 'Codex 額度重設時間與歷史紀錄',
      summary: '查看最新的 Codex 重設公告及原文。想知道個人額度何時恢復，請開啟 Codex 用量頁面，或在 Codex CLI 輸入 /status。',
      question: 'Codex 今天重設了嗎？下次何時重設？',
      answer: '切換至本地時間，查看最新公告的日期與類型。Banked Reset 是一次可手動使用的重設機會。是否有 5 小時或每週上限取決於方案，請在用量頁面查看重設時間，無法從公告的平均間隔推算。',
    },
    claude: {
      title: 'Claude 額度重設時間與每週上限',
      summary: 'Claude 的 5 小時工作階段與每週額度分別重設。請在「設定 → 用量」查看達到哪項上限及恢復時間。',
      question: '工作階段重設後，為何仍無法使用 Claude Code？',
      answer: '同一訂閱的 Claude 與 Claude Code 共用額度。每週額度用完後，新工作階段也可能受限。請查看每週用量，以及是否有需要在到期前手動使用的重設機會。',
    },
    gemini: {
      title: 'Gemini 額度重設時間與配額紀錄',
      summary: 'Gemini 應用程式會提示額度何時恢復。Gemini API 的每日要求配額在太平洋時間午夜重設，Antigravity 另有用量限制。',
      question: 'Antigravity 的 Gemini 重設也會恢復 API 配額嗎？',
      answer: '請核對原文提到的產品。Antigravity 的公告無法證實 Google AI Studio 專案的配額變動。API 呼叫失敗時，除了每日配額，也請查看每分鐘的要求和權杖上限。',
    },
    grok: {
      title: 'Grok 額度重設時間與每週上限',
      summary: '請先核對 Grok 公告提到的產品。Grok Bot 的每週額度重設未必適用於 Grok 聊天、SuperGrok 或 xAI API。',
      question: 'Grok 額度用完後多久恢復？',
      answer: '請查看正在使用的功能是否提示重試時間。若使用 API，請在 xAI 控制台查看該模型的要求及權杖上限，聊天倒數無法判斷 API 的恢復時間。',
    },
  },
  ja: {
    chatgpt: {
      title: 'Codex の利用制限リセット時間と履歴',
      summary: 'Codex の最新リセット告知と原文を確認できます。自分の残りの利用枠は Codex の使用量画面か、Codex CLI の /status で確認してください。',
      question: 'Codex は今日リセットされましたか？次はいつですか？',
      answer: '現地時間で最新の投稿日時と種類を確認してください。Banked Reset は自分で使えるリセット枠の付与です。5 時間枠や週間枠の更新はプランによって異なり、告知の平均間隔からは予測できません。',
    },
    claude: {
      title: 'Claude の利用制限リセット時間と週間上限',
      summary: 'Claude の 5 時間のセッション枠と週間枠は別々に更新されます。「設定 → 使用量」で上限に達した枠と次の更新時刻を確認できます。',
      question: 'セッションの更新後も Claude Code が使えないのはなぜですか？',
      answer: '同じ契約の Claude と Claude Code は利用枠を共有します。週間枠を使い切ると、新しいセッションでも制限されます。週間の使用量と、期限内に使う必要のあるリセット枠を確認してください。',
    },
    gemini: {
      title: 'Gemini の利用枠リセット時間と履歴',
      summary: 'Gemini アプリでは制限の解除時刻が表示されます。Gemini API の 1 日のリクエスト枠は太平洋時間の午前 0 時に更新されます。Antigravity の上限は別です。',
      question: 'Antigravity のリセットで Gemini API の枠も戻りますか？',
      answer: '原文で対象製品を確認してください。Antigravity の告知だけでは Google AI Studio のプロジェクト枠の変更は分かりません。API のエラー時は 1 分あたりの上限も確認してください。',
    },
    grok: {
      title: 'Grok の利用制限リセット時間と週間上限',
      summary: 'Grok の告知で対象製品を確認してください。Grok Bot の週間枠のリセットがチャット、SuperGrok、xAI API にも適用されるとは限りません。',
      question: 'Grok の利用枠はいつ戻りますか？',
      answer: '利用した機能の制限メッセージに再試行時刻があるか確認してください。API ではチャットのタイマーに頼らず、xAI コンソールでモデルごとのリクエストとトークンの上限を確認します。',
    },
  },
  ko: {
    chatgpt: {
      title: 'Codex 사용량 초기화 시간과 기록',
      summary: 'Codex의 최근 초기화 공지와 원문을 확인하세요. 내 한도와 갱신 시간은 Codex 사용량 화면 또는 Codex CLI의 /status에서 확인할 수 있습니다.',
      question: '오늘 Codex가 초기화됐나요? 다음 초기화는 언제인가요?',
      answer: '현지 시간으로 최근 공지의 날짜와 유형을 확인하세요. Banked Reset은 직접 쓸 수 있는 초기화 기회입니다. 요금제별 5시간 또는 주간 한도는 공지 사이의 평균 간격으로 예측할 수 없습니다.',
    },
    claude: {
      title: 'Claude 사용량 초기화 시간과 주간 한도',
      summary: 'Claude의 5시간 세션 한도와 주간 한도는 별도로 갱신됩니다. 설정 → 사용량에서 어떤 한도에 도달했는지와 갱신 시간을 확인하세요.',
      question: '세션이 초기화됐는데 왜 Claude Code를 쓸 수 없나요?',
      answer: '같은 구독에서 Claude와 Claude Code는 사용량을 공유합니다. 주간 한도를 소진하면 새 세션에서도 제한될 수 있습니다. 주간 사용량과 만료 전에 직접 사용해야 하는 초기화 기회를 확인하세요.',
    },
    gemini: {
      title: 'Gemini 할당량 초기화 시간과 기록',
      summary: 'Gemini 앱은 한도 갱신 시간을 표시합니다. Gemini API의 일일 요청 한도는 태평양 시간 자정에 갱신됩니다. Antigravity는 별도의 한도가 있습니다.',
      question: 'Antigravity 초기화로 Gemini API 한도도 복구되나요?',
      answer: '공지 원문에서 적용 제품을 확인하세요. Antigravity 공지만으로는 Google AI Studio 프로젝트 한도가 바뀌었는지 알 수 없습니다. API 오류가 발생하면 분당 제한도 확인하세요.',
    },
    grok: {
      title: 'Grok 사용량 초기화 시간과 주간 한도',
      summary: 'Grok 공지에서 적용 제품을 확인하세요. Grok Bot 주간 한도 초기화가 채팅, SuperGrok 또는 xAI API에도 적용된다고 볼 수는 없습니다.',
      question: 'Grok 한도는 언제 복구되나요?',
      answer: '사용 중인 기능의 한도 안내에서 재시도 시간을 확인하세요. API 오류의 경우 채팅 타이머 대신 xAI 콘솔에서 해당 모델의 요청 및 토큰 한도를 확인하세요.',
    },
  },
  fr: {
    chatgpt: {
      title: 'Réinitialisation de Codex et historique des quotas',
      summary: 'Consultez la dernière annonce de réinitialisation de Codex. Pour vos propres limites, ouvrez la page Usage de Codex ou tapez /status dans Codex CLI.',
      question: 'Codex a-t-il été réinitialisé aujourd’hui ? Quand mon quota revient-il ?',
      answer: 'Vérifiez la date locale du dernier message. Un Banked Reset est un droit à utiliser manuellement. Les limites sur cinq heures ou sur une semaine dépendent de votre abonnement. Consultez Codex pour connaître vos horaires. La moyenne entre les annonces ne prédit pas leur renouvellement.',
    },
    claude: {
      title: 'Réinitialisation de Claude et limites hebdomadaires',
      summary: 'Les limites de session de cinq heures et les limites hebdomadaires de Claude se renouvellent séparément. Consultez Paramètres → Utilisation pour connaître les horaires.',
      question: 'Pourquoi Claude Code reste-t-il bloqué après la fin de ma session ?',
      answer: 'Claude et Claude Code partagent le quota de votre abonnement. Une limite hebdomadaire atteinte peut bloquer une nouvelle session. Vérifiez votre consommation et la date d’expiration des réinitialisations à activer.',
    },
    gemini: {
      title: 'Horaires de réinitialisation des quotas Gemini',
      summary: 'L’application Gemini affiche votre heure de renouvellement. Le quota quotidien de requêtes de l’API Gemini revient à minuit, heure du Pacifique. Antigravity a ses propres limites.',
      question: 'Une réinitialisation dans Antigravity rétablit-elle le quota de l’API Gemini ?',
      answer: 'Vérifiez le produit cité. Une annonce pour Antigravity ne confirme aucun changement pour votre projet Google AI Studio. En cas d’erreur de l’API, vérifiez aussi les limites par minute.',
    },
    grok: {
      title: 'Réinitialisation de Grok et limites hebdomadaires',
      summary: 'Vérifiez le produit cité dans l’annonce. Une réinitialisation du quota hebdomadaire de Grok Bot ne concerne pas forcément le chat, SuperGrok ou l’API xAI.',
      question: 'Quand pourrai-je réutiliser Grok ?',
      answer: 'Consultez l’heure de reprise dans le message de la fonctionnalité concernée. Pour l’API, vérifiez les limites de requêtes et de jetons du modèle dans la console xAI, indépendamment du minuteur du chat.',
    },
  },
  es: {
    chatgpt: {
      title: 'Reinicio de Codex e historial de límites de uso',
      summary: 'Consulta el último anuncio de reinicio de Codex y su fuente. Para ver tus límites, abre la página de uso de Codex o escribe /status en Codex CLI.',
      question: '¿Se reinició Codex hoy? ¿Cuándo se renueva mi cuota?',
      answer: 'Comprueba la fecha local del anuncio. Un Banked Reset es un reinicio que puedes activar manualmente. Consulta en Codex si tu plan tiene límites de cinco horas o semanales. El intervalo medio entre anuncios no predice tu próxima renovación.',
    },
    claude: {
      title: 'Reinicio de Claude y límites semanales',
      summary: 'Los límites de sesión de cinco horas y los semanales de Claude se renuevan por separado. Consulta Configuración → Uso para ver el límite alcanzado y la hora de reinicio.',
      question: '¿Por qué Claude Code sigue bloqueado tras el reinicio de sesión?',
      answer: 'Claude y Claude Code comparten el uso de la suscripción. Si agotaste la cuota semanal, una sesión nueva puede seguir bloqueada. Revisa tu uso semanal y si hay reinicios que debas activar antes de que caduquen.',
    },
    gemini: {
      title: 'Horarios de reinicio de las cuotas de Gemini',
      summary: 'La aplicación Gemini indica cuándo se renueva tu límite. La cuota diaria de solicitudes de la API se reinicia a medianoche del Pacífico. Antigravity tiene sus propios límites.',
      question: '¿Un reinicio en Antigravity también renueva la cuota de la API de Gemini?',
      answer: 'Comprueba qué producto menciona el anuncio. Un reinicio de Antigravity no confirma cambios para tu proyecto de Google AI Studio. Si falla la API, revisa también los límites por minuto.',
    },
    grok: {
      title: 'Reinicio de Grok y límites semanales',
      summary: 'Comprueba a qué producto se refiere el anuncio. Un reinicio semanal de Grok Bot podría no afectar al chat, a SuperGrok ni a la API de xAI.',
      question: '¿Cuándo se restablece mi límite de Grok?',
      answer: 'Busca la hora del próximo intento en el aviso de la función que usaste. Para la API, revisa los límites de solicitudes y tokens del modelo en la consola de xAI, independientemente del contador del chat.',
    },
  },
  pt: {
    chatgpt: {
      title: 'Reposição do Codex e histórico de limites de uso',
      summary: 'Consulte o último anúncio de reposição do Codex e a fonte. Para ver os seus limites, abra a página de utilização do Codex ou escreva /status no Codex CLI.',
      question: 'O Codex teve uma reposição hoje? Quando se renova a minha quota?',
      answer: 'Confira a data local da publicação. Um Banked Reset é uma reposição que pode ativar manualmente. Consulte o Codex para saber se o seu plano tem limites de cinco horas ou semanais. O intervalo médio entre anúncios não prevê a próxima renovação.',
    },
    claude: {
      title: 'Reposição do Claude e limites semanais',
      summary: 'O limite de sessão de cinco horas e os limites semanais do Claude são repostos em separado. Veja em Definições → Utilização qual atingiu e quando será reposto.',
      question: 'Porque continua o Claude Code bloqueado após a renovação da sessão?',
      answer: 'O Claude e o Claude Code partilham a quota da subscrição. Se esgotou o limite semanal, uma nova sessão pode continuar bloqueada. Veja o consumo semanal e se tem reposições para ativar antes de expirarem.',
    },
    gemini: {
      title: 'Horários de reposição das quotas do Gemini',
      summary: 'A aplicação Gemini mostra a hora de renovação. A quota diária de pedidos da API Gemini é reposta à meia-noite do Pacífico. O Antigravity tem limites próprios.',
      question: 'Uma reposição no Antigravity também renova a quota da API Gemini?',
      answer: 'Confira o produto citado no anúncio. Uma reposição no Antigravity não confirma alterações no projeto do Google AI Studio. Se a API falhar, verifique também os limites por minuto.',
    },
    grok: {
      title: 'Reposição do Grok e limites semanais',
      summary: 'Veja a que produto se refere o anúncio. Uma reposição do limite semanal do Grok Bot pode não abranger o chat, o SuperGrok ou a API da xAI.',
      question: 'Quando recupero a minha quota do Grok?',
      answer: 'Consulte a hora de nova tentativa no aviso da funcionalidade em uso. Para a API, verifique os limites de pedidos e tokens do modelo na consola da xAI, independentemente da contagem do chat.',
    },
  },
};
