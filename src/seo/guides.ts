import type { AIProviderId, Locale } from '../types/monitor';

type Reference = readonly [label: string, url: string];

const codexLimits: Reference = ['OpenAI · Codex limits', 'https://developers.openai.com/codex/pricing/'];
const codexUsage: Reference = ['Codex · Usage', 'https://chatgpt.com/codex/settings/usage'];
const codexResets: Reference = ['OpenAI · Codex resets', 'https://help.openai.com/en/articles/20001498-how-resets-work-in-codex'];
const claudeLimits: Reference = ['Anthropic · Usage limits', 'https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work'];
const claudeUsage: Reference = ['Claude · Usage', 'https://claude.ai/settings/usage'];
const claudeCode: Reference = ['Anthropic · Claude Code', 'https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan'];
const geminiApps: Reference = ['Google · Gemini Apps', 'https://support.google.com/gemini/answer/16275805'];
const geminiApi: Reference = ['Google · Gemini API', 'https://ai.google.dev/gemini-api/docs/rate-limits'];
const aiStudio: Reference = ['Google AI Studio', 'https://aistudio.google.com/rate-limit'];
const grokUsage: Reference = ['Grok · Usage', 'https://docs.grok.com/grok/faq'];
const grokApi: Reference = ['Grok · API limits', 'https://docs.grok.com/developers/rate-limits'];

export const REFERENCES = {
  chatgpt: [codexLimits, codexUsage, codexResets],
  claude: [claudeLimits, claudeUsage, claudeCode],
  gemini: [geminiApps, geminiApi, aiStudio],
  grok: [['Grok', 'https://grok.com/'], grokUsage, grokApi],
} as const;

const russianReferenceLabels = new Map([
  [codexLimits[0], 'OpenAI · Лимиты Codex'], [codexUsage[0], 'Codex · Использование'],
  [codexResets[0], 'OpenAI · Сбросы Codex'], [claudeLimits[0], 'Anthropic · Лимиты использования'],
  [claudeUsage[0], 'Claude · Использование'], [geminiApps[0], 'Google · Приложения Gemini'],
  [grokUsage[0], 'Grok · Использование'], [grokApi[0], 'Grok · Лимиты API'],
]);

export function referenceLabel(label: string, locale: Locale) {
  return locale === 'ru' ? russianReferenceLabels.get(label) ?? label : label;
}

export interface FaqItem {
  question: string;
  answer: string;
  source?: Reference;
}

function qa(question: string, answer: string, source?: Reference): FaqItem {
  return { question, answer, source };
}

interface Guide {
  title: string;
  summary: string;
  faq: FaqItem[];
}

export const GUIDES: Record<Locale, Record<AIProviderId, Guide>> = {
  ru: {
    chatgpt: {
      title: 'Сброс лимитов Codex и история изменений',
      summary: 'Здесь можно посмотреть последнее объявление о сбросе лимитов Codex и перейти к оригиналу. Чтобы проверить свои лимиты, откройте раздел Usage в Codex или введите /status в Codex CLI.',
      faq: [
        qa('Сбрасывались ли сегодня лимиты Codex?', 'Вверху страницы указано, зафиксировал ли Resets.Page сегодня по UTC объявление о сбросе. Проверьте в исходной публикации, каких тарифов и лимитов оно касается. Ваш лимит может обновиться по расписанию и без объявления.'),
        qa('Где посмотреть остаток лимита Codex и время следующего сброса?', 'В разделе Usage в Codex указано время обновления каждого лимита. Во время сеанса Codex CLI введите /status, чтобы проверить доступный остаток.', codexUsage),
        qa('Восстанавливается ли недельный лимит Codex при сбросе пятичасового?', 'Нет. Если на вашем тарифе действуют оба лимита, обычный пятичасовой сброс обновляет только лимит на пять часов. Если недельный лимит исчерпан, проверьте время его обновления отдельно.', codexResets),
        qa('Как активировать Banked Reset в Codex?', 'Banked Reset даёт право один раз сбросить лимиты вручную. Выберите его в разделе Usage, проверьте срок действия и список лимитов, затем подтвердите сброс. В поддерживаемых версиях CLI откройте /usage и выберите Redeem reset.', codexResets),
        qa('Можно ли по истории предсказать следующий общий сброс Codex?', 'Нет. На тепловой карте показаны прошлые объявления. У OpenAI нет гарантированного расписания разовых сбросов, поэтому средний интервал между публикациями не позволяет предсказать следующий сброс.', codexResets),
      ],
    },
    claude: {
      title: 'Сброс лимитов Claude и недельные ограничения',
      summary: 'Лимиты Claude на пять часов и на неделю могут обновляться в разное время. Откройте Settings → Usage в Claude, чтобы узнать, какой лимит исчерпан и когда он обновится.',
      faq: [
        qa('Когда обновляется пятичасовой лимит Claude?', 'Если на тарифе есть пятичасовой лимит, отсчёт начинается с первого сообщения за этот период. Если вы начали сеанс в 9:00, лимит обновится в 14:00, даже если вы исчерпали его уже в 10:00.', claudeLimits),
        qa('В какой день обновляется недельный лимит Claude?', 'Claude назначает день и время сброса для вашего аккаунта. В разделе Settings → Usage указано, когда обновится каждый недельный лимит.', claudeUsage),
        qa('У Claude и Claude Code общий лимит?', 'Да, если вы используете одну подписку. Работа в Claude Code и чаты в браузере расходуют общий лимит. Использование API с оплатой по ключу учитывается отдельно.', claudeCode),
        qa('Почему после сброса лимита сеанса Claude Code всё ещё недоступен?', 'Возможно, вы исчерпали недельный лимит. В разделе Settings → Usage проверьте общий недельный лимит и ограничения для отдельных моделей. Время их обновления может отличаться от времени сброса лимита сеанса.', claudeLimits),
        qa('Обновится ли лимит, если начать новый чат в Claude?', 'Нет. В новом чате будет свободное окно контекста, что полезно для слишком длинных бесед. Остаток лимитов на сеанс и на неделю при этом не изменится.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Сброс лимитов Gemini и время обновления квот',
      summary: 'В приложении Gemini можно узнать время обновления лимита. Суточная квота запросов Gemini API обновляется в полночь по тихоокеанскому времени. У Antigravity свои лимиты.',
      faq: [
        qa('Когда обновляется лимит в приложении Gemini?', 'В личных аккаунтах лимит обновляется каждые пять часов, пока не исчерпан недельный лимит. Время следующего обновления указано в уведомлении о лимите и в разделе Settings → Usage Limits.', geminiApps),
        qa('Во сколько обновляется суточная квота Gemini API?', 'Лимит запросов в сутки (RPD) обновляется в полночь по тихоокеанскому времени. Летом это 07:00 UTC, зимой — 08:00 UTC.', geminiApi),
        qa('Почему Gemini API по-прежнему возвращает ошибку 429 после суточного сброса?', 'Суточный сброс восстанавливает только дневную квоту. Изучите сообщение об ошибке и проверьте в Google AI Studio лимиты модели на число запросов (RPM) и входных токенов (TPM) в минуту.', geminiApi),
        qa('Восстановится ли квота, если создать новый ключ Gemini API?', 'Нет. Все ключи Gemini API в одном проекте используют общие лимиты. Выберите проект в Google AI Studio, чтобы посмотреть ограничения для его моделей.', aiStudio),
        qa('Обновляется ли квота Gemini API при сбросе лимитов Antigravity?', 'Объявление о сбросе в Antigravity само по себе не подтверждает сброс квоты Gemini API. Уточните, какой продукт упомянут в публикации, и проверьте нужный проект в Google AI Studio.', aiStudio),
      ],
    },
    grok: {
      title: 'Сброс лимитов Grok и недельные квоты',
      summary: 'Проверяйте, какой продукт указан в объявлении. Сброс недельного лимита Grok Bot может не распространяться на чат Grok, SuperGrok или xAI API.',
      faq: [
        qa('Когда обновляется недельный лимит SuperGrok?', 'Откройте Settings → Usage в веб-версии Grok или в мобильном приложении. В разделе недельного лимита видны дата и время следующего сброса, а также доля израсходованной квоты.', grokUsage),
        qa('У чата, изображений и видео в Grok общий недельный лимит?', 'На тарифах SuperGrok с общей недельной квотой эти функции расходуют один лимит. В разделе Usage можно посмотреть расход по каждой функции.', grokUsage),
        qa('Почему чат Grok работает, хотя недельный лимит исчерпан?', 'После исчерпания платной квоты Grok может сохранить бесплатный доступ к чату и голосовому режиму. Их лимиты обновляются по отдельному расписанию. Проверьте уведомление для нужной функции.', grokUsage),
        qa('Распространяется ли сброс Grok Bot на приложение Grok?', 'Объявление о Grok Bot само по себе не подтверждает сброс в приложении. Проверьте список продуктов в исходной публикации и остаток лимита в приложении Grok.', grokUsage),
        qa('Когда повторить запрос после ошибки 429 в Grok API?', 'Если в ответе есть заголовок Retry-After, подождите как минимум указанное время. Изучите сообщение об ошибке и проверьте лимиты запросов и токенов модели в Grok Console. Время сброса недельного лимита чата здесь не поможет.', grokApi),
      ],
    },
  },
  en: {
    chatgpt: {
      title: 'Codex Reset Tracker and Usage Limit History',
      summary: 'Check the latest Codex reset announcement and its source. For your own limits, open Codex Usage or run /status in the Codex CLI.',
      faq: [
        qa('Did Codex reset today?', 'The latest Codex post shows whether Resets.Page recorded an announcement today in UTC. Open the original post to check which plans and limits it covers. Your regular reset can happen without a public announcement.'),
        qa('Where can I see my remaining Codex usage and next reset time?', 'Open the Codex usage dashboard to see when each limit resets. During a Codex CLI session, run /status to check how much usage you have left.', codexUsage),
        qa('Does a 5-hour Codex reset also refill my weekly allowance?', 'No. On plans with both limits, the regular 5-hour reset only renews the shorter allowance. If you have used up the weekly allowance, check its own reset time.', codexResets),
        qa('How do I use a Codex Banked Reset?', 'A Banked Reset is a one-time reset saved to your account. Select it in Usage, check the covered limits and expiration date, then confirm. In supported CLI versions, open /usage and choose Redeem reset.', codexResets),
        qa('Can Codex reset history predict the next global reset?', 'No. The heatmap shows past announcements. OpenAI has no guaranteed schedule for one-time resets, so the average gap between posts cannot tell you when the next one will happen.', codexResets),
      ],
    },
    claude: {
      title: 'Claude Reset Tracker and Weekly Limits Guide',
      summary: 'Claude’s 5-hour session and weekly limits can reset at different times. Open Settings → Usage in Claude to see which limit you reached and when it resets.',
      faq: [
        qa('When does Claude’s 5-hour usage limit reset?', 'If your plan has a 5-hour limit, the clock starts with your first message in that period. A session that starts at 9 a.m. resets at 2 p.m., even if you reach the limit at 10 a.m.', claudeLimits),
        qa('What day does my Claude weekly limit reset?', 'Claude assigns a weekly reset day and time to your account. Open Settings → Usage to find the next reset for each weekly limit.', claudeUsage),
        qa('Do Claude and Claude Code share usage limits?', 'Yes, when you sign in with the same subscription. Work in Claude Code and chats on the web count toward the same allowance. Usage billed through an API key is tracked separately.', claudeCode),
        qa('Why is Claude Code still limited after a session reset?', 'Your weekly allowance may be exhausted. Check both the overall weekly limit and any model-specific limit under Settings → Usage. Each can renew at a different time from your session.', claudeLimits),
        qa('Does starting a new Claude chat reset my usage?', 'No. A new chat gives you a fresh context window, which can help when a conversation is too long. It does not replenish your session or weekly allowance.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Gemini Reset Tracker and Quota Reset Times',
      summary: 'Gemini Apps shows when your limit resets. The Gemini API resets daily request quotas at midnight Pacific time. Antigravity has its own usage limits.',
      faq: [
        qa('When does my Gemini app limit reset?', 'For personal accounts, Gemini refreshes usage every 5 hours until you hit your weekly limit. Check the limit notice or open Settings → Usage Limits for your next refresh.', geminiApps),
        qa('What time does the Gemini API daily quota reset?', 'The Gemini API resets requests per day (RPD) at midnight Pacific time. That is 07:00 UTC during Pacific daylight time and 08:00 UTC during Pacific standard time.', geminiApi),
        qa('Why does the Gemini API still return 429 after the daily reset?', 'A daily reset only refreshes the daily allowance. Check the error details and your model’s limits for requests per minute (RPM) and input tokens per minute (TPM) in Google AI Studio.', geminiApi),
        qa('Will a new Gemini API key reset my quota?', 'No. Gemini API keys in the same project share rate limits. Select the project in Google AI Studio to see the limits that apply to its models.', aiStudio),
        qa('Does an Antigravity reset also refresh my Gemini API quota?', 'An announcement about Antigravity alone does not confirm a Gemini API reset. Check the product named in the post and verify the affected project in Google AI Studio.', aiStudio),
      ],
    },
    grok: {
      title: 'Grok Reset Tracker and Weekly Usage Limits',
      summary: 'Check the product named in each Grok reset announcement. A weekly limit reset for Grok Bot may not apply to Grok chat, SuperGrok or the xAI API.',
      faq: [
        qa('When does my SuperGrok weekly limit reset?', 'Open Settings → Usage in Grok on the web or mobile. The weekly usage panel shows your next reset date and time, along with the percentage you have used.', grokUsage),
        qa('Do Grok chat, images and video share a weekly limit?', 'On SuperGrok plans with a shared weekly allowance, these features draw from the same pool. The breakdown in Usage shows how much each feature used.', grokUsage),
        qa('Why can I still chat after reaching my Grok weekly limit?', 'Grok can still offer free Chat and Voice usage after you exhaust your paid allowance. Those free limits refresh on their own schedule. Check the notice for the feature you are using.', grokUsage),
        qa('Does a Grok Bot reset apply to my Grok app?', 'A Grok Bot announcement alone does not confirm an app reset. Check the products listed in the original post, then verify your balance in the Grok app.', grokUsage),
        qa('How long should I wait after a Grok API 429 error?', 'If the response includes Retry-After, wait at least that long. Check the error details and the model’s request and token limits in the Grok Console. Your weekly chat reset time does not tell you when to retry.', grokApi),
      ],
    },
  },
  zh: {
    chatgpt: {
      title: 'Codex 额度重置时间与历史记录',
      summary: '这里记录 Codex 最近一次重置公告和原帖。查看自己的额度和恢复时间，请打开 Codex 用量页，或在 Codex CLI 输入 /status。',
      faq: [
        qa('Codex 今天重置了吗？为什么我的额度没变？', '页面顶部按 UTC 显示今天是否收录了 Codex 重置公告。打开原帖，先看你的套餐和用完的那项额度是否在范围内。即使是全局重置，也可能只覆盖部分账号。', codexResets),
        qa('在哪里查 Codex 剩余额度和下次重置时间？', '打开 Codex 用量页，可以分别查看各项额度的剩余量和下次刷新时间。在 Codex CLI 会话中输入 /status，也能查看剩余额度。', codexUsage),
        qa('Codex 的 5 小时额度恢复了，周额度也会重置吗？', '如果套餐同时有这两项限制，它们各有自己的重置时间。即使 5 小时额度已恢复到 100%，周额度用完后仍可能无法继续使用。请查看用量页中的每周限额。', codexResets),
        qa('Codex 的手动重置机会（Banked Reset）怎么用？', '收到重置机会后，额度不会自动恢复。在 Codex 用量页选择可用的重置机会，核对适用额度和到期时间后确认使用。支持该功能的 CLI 版本也可输入 /usage，选择 Redeem reset。', codexResets),
        qa('能根据 Codex 重置历史预测下次全局重置吗？', '不能。OpenAI 没有为额外重置承诺固定周期。热力图和平均间隔可以帮你回顾过去的公告，个人额度何时恢复请以 Codex 用量页为准。', codexResets),
      ],
    },
    claude: {
      title: 'Claude 额度重置时间与每周限额',
      summary: 'Claude 的 5 小时会话额度和每周额度会分别重置。打开 Claude 的「设置 → 用量」，可以查看触发了哪项限制以及对应的恢复时间。',
      faq: [
        qa('Claude 的 5 小时限额从什么时候开始算？', '如果你的套餐有 5 小时限额，计时从这一轮的第一条消息开始。例如上午 9 点发出第一条消息，10 点用完额度，这一轮会在下午 2 点重置。', claudeLimits),
        qa('Claude 的周额度每周几重置？', 'Claude 会为每个账号指定每周固定的重置时间。打开「设置 → 用量」，查看每周限额旁的日期和时间，无需根据订阅日推算。', claudeUsage),
        qa('Claude 网页版和 Claude Code 共用额度吗？', '使用同一订阅登录时，两边共用额度。在 Claude Code 里运行任务也会消耗网页版可用的额度。通过 API 密钥单独计费的请求另算。', claudeCode),
        qa('为什么 5 小时额度重置后，Claude Code 仍然提示限额？', '可能是周额度已经用完。请在「设置 → 用量」里查看所有模型的每周总用量。如果套餐还为某个模型设置了单独的周限额，也要检查这一项。', claudeLimits),
        qa('新开一个 Claude 对话能恢复额度吗？', '不能。新对话可以解决当前对话太长、上下文空间不足的问题。已经用掉的会话额度和周额度仍会计入本轮用量。', claudeLimits),
      ],
    },
    gemini: {
      title: 'Gemini 额度重置时间与配额记录',
      summary: 'Gemini 应用会提示个人额度何时恢复。Gemini API 的每日请求配额在太平洋时间零点重置，Antigravity 的用量限制单独计算。',
      faq: [
        qa('Gemini 应用的额度用完后多久恢复？', '个人账号的 Gemini 应用额度每 5 小时刷新一次，达到周限额后要等周额度恢复。具体时间可以看限额提示，或打开「设置 → 用量限制」查看。', geminiApps),
        qa('Gemini API 每日配额在北京时间几点重置？', 'Gemini API 的每日请求次数（RPD）在美国太平洋时间零点重置。换算成北京时间，美国实行夏令时期间是下午 3 点，标准时期间是下午 4 点。', geminiApi),
        qa('为什么 Gemini API 每日配额重置后仍然报 429？', '请求还可能触发每分钟请求数（RPM）或每分钟输入令牌数（TPM）限制。查看报错信息，再到 Google AI Studio 核对当前项目和模型的对应限额。', geminiApi),
        qa('换一个 Gemini API 密钥能重置配额吗？', '不能。Gemini API 按项目计算限额，同一项目下的多个密钥共用配额。打开 Google AI Studio，选择发起请求的项目即可查看各模型的限额。', aiStudio),
        qa('Antigravity 宣布重置，Gemini API 配额也会恢复吗？', '只提到 Antigravity 的公告无法确认 Gemini API 配额是否变化。先看原帖列出了哪些产品，再到 Google AI Studio 查看实际调用的项目。', aiStudio),
      ],
    },
    grok: {
      title: 'Grok 额度重置时间与每周限额',
      summary: '请先核对 Grok 重置公告中的产品。Grok Bot 的每周额度恢复，不一定适用于 Grok 聊天、SuperGrok 订阅或 xAI API。',
      faq: [
        qa('SuperGrok 的周额度什么时候重置？', '在 Grok 网页版或手机端打开「设置 → 用量」。每周用量进度条旁会显示下次重置的日期和时间，以及本周已用的百分比。', grokUsage),
        qa('Grok 聊天、生成图片和视频共用额度吗？', '采用每周共享额度的 SuperGrok 套餐会把这些功能的消耗合并计算。打开用量明细，可以看到聊天、图片和视频分别用了多少额度。', grokUsage),
        qa('为什么 Grok 周额度用完了还能聊天？', '付费周额度用完后，Grok 的聊天和语音仍可能有免费额度。免费额度有自己的恢复时间，请查看对应功能的限额提示。', grokUsage),
        qa('Grok Bot 重置后，Grok 应用的额度也会恢复吗？', '不一定。先看原帖是否提到了你使用的产品。如果公告只提到 Grok Bot，请在 Grok 应用的用量页确认自己的额度是否变化。', grokUsage),
        qa('Grok API 返回 429，多久后可以重试？', '如果响应头包含 Retry-After，至少等待它指定的秒数再重试。还可以在 Grok 控制台查看对应模型的请求和令牌限制。聊天的周额度重置时间不适用于 API 重试。', grokApi),
      ],
    },
  },
  'zh-TW': {
    chatgpt: {
      title: 'Codex 額度重設時間與歷史紀錄',
      summary: '查看最新的 Codex 重設公告及原文。想知道個人額度何時恢復，請開啟 Codex 用量頁面，或在 Codex CLI 輸入 /status。',
      faq: [
        qa('Codex 今天重設了嗎？為什麼我的額度沒變？', '頁面上方會顯示今天（UTC）是否收錄了 Codex 重設公告。請開啟原文確認適用方案和額度，即使是全域重設，也可能只適用於部分帳號。', codexResets),
        qa('如何查詢 Codex 剩餘額度和下次重設時間？', '開啟 Codex 用量頁面，即可查看各項剩餘額度和更新時間。在 Codex CLI 輸入 /status 也能查詢剩餘額度。', codexUsage),
        qa('Codex 的 5 小時額度恢復時，每週額度也會重設嗎？', '若方案同時有兩項限制，兩者會分別重設。即使 5 小時額度已恢復，每週額度用完後仍可能無法繼續使用。', codexResets),
        qa('如何使用 Codex 的手動重設機會（Banked Reset）？', '收到重設機會後，請在用量頁面選取可用的重設機會，核對適用額度和到期日後確認使用。支援此功能的 CLI 也可輸入 /usage，再選擇 Redeem reset。', codexResets),
        qa('能從 Codex 歷史紀錄預測下次全域重設嗎？', '無法預測。OpenAI 沒有承諾額外重設的固定週期。熱力圖和平均間隔只反映過往公告，個人額度的更新時間請查看用量頁面。', codexResets),
      ],
    },
    claude: {
      title: 'Claude 額度重設時間與每週上限',
      summary: 'Claude 的 5 小時工作階段與每週額度分別重設。請在「設定 → 用量」查看達到哪項上限及恢復時間。',
      faq: [
        qa('Claude 的 5 小時上限從何時起算？', '若方案有 5 小時上限，會從這一輪送出的第一則訊息開始計時。例如上午 9 點傳送第一則訊息，10 點用完額度，下午 2 點就會重設。', claudeLimits),
        qa('Claude 每週額度在星期幾重設？', 'Claude 會為每個帳號指定每週固定的重設時間。請到「設定 → 用量」查看下次重設的日期和時間。', claudeUsage),
        qa('Claude 網頁版和 Claude Code 共用額度嗎？', '使用相同訂閱登入時，兩者會共用額度。在 Claude Code 執行工作也會消耗網頁版的可用額度。透過 API 金鑰計費的用量另計。', claudeCode),
        qa('為什麼 5 小時額度恢復後，Claude Code 仍然受限？', '每週額度可能已用完。在「設定 → 用量」檢查所有模型的每週總用量，並確認使用中的模型是否另有每週上限。', claudeLimits),
        qa('開啟新的 Claude 對話能恢復額度嗎？', '不能。若目前對話過長，開啟新對話可以取得新的上下文空間，但本次工作階段和每週已用的額度仍會保留紀錄。', claudeLimits),
      ],
    },
    gemini: {
      title: 'Gemini 額度重設時間與配額紀錄',
      summary: 'Gemini 應用程式會提示額度何時恢復。Gemini API 的每日要求配額在太平洋時間午夜重設，Antigravity 另有用量限制。',
      faq: [
        qa('Gemini 應用程式的額度多久恢復？', '個人帳號的額度每 5 小時更新一次，達到每週上限後要等每週額度恢復。請查看上限通知或「設定 → 用量限制」中的更新時間。', geminiApps),
        qa('Gemini API 每日配額在台灣時間幾點重設？', 'Gemini API 的每日要求次數（RPD）在美國太平洋時間午夜重設。換算成台灣時間，美國實施日光節約時間時為下午 3 點，標準時間為下午 4 點。', geminiApi),
        qa('Gemini API 每日配額重設後為何仍出現 429 錯誤？', '每分鐘要求次數（RPM）或每分鐘輸入 Token 數（TPM）也可能已達上限。請對照錯誤訊息，在 Google AI Studio 檢查專案與模型的各項限制。', geminiApi),
        qa('更換 Gemini API 金鑰可以重設配額嗎？', '不行。Gemini API 依專案計算用量，同一專案的金鑰共用配額。在 Google AI Studio 選取專案即可查看各模型的上限。', aiStudio),
        qa('Antigravity 重設後，Gemini API 配額也會恢復嗎？', '僅提及 Antigravity 的公告無法確認 Gemini API 的配額是否變更。請核對原文列出的產品，再到 Google AI Studio 查看實際使用的專案。', aiStudio),
      ],
    },
    grok: {
      title: 'Grok 額度重設時間與每週上限',
      summary: '請先核對 Grok 公告提到的產品。Grok Bot 的每週額度重設未必適用於 Grok 聊天、SuperGrok 或 xAI API。',
      faq: [
        qa('SuperGrok 的每週額度何時重設？', '在 Grok 網頁版或手機上開啟「設定 → 用量」，即可看到本週已用的百分比，以及下次重設的日期和時間。', grokUsage),
        qa('Grok 聊天、產生圖片和影片共用額度嗎？', '採用每週共用額度的 SuperGrok 方案會合併計算這些功能的用量。在用量明細中可查看各功能分別用了多少。', grokUsage),
        qa('Grok 每週額度用完了，為什麼還能聊天？', '付費額度用完後，聊天和語音可能還有免費額度。免費額度有自己的更新時間，請查看該功能的提示。', grokUsage),
        qa('Grok Bot 重設後，Grok 應用程式的額度也會恢復嗎？', '不一定。請確認原文提到的產品。若公告只提到 Grok Bot，請到 Grok 應用程式查看個人用量。', grokUsage),
        qa('Grok API 傳回 429 錯誤，多久後可以重試？', '若回應標頭含有 Retry-After，請至少等候指定的秒數。再到 Grok 控制台確認模型的要求和 Token 上限，聊天的每週重設時間不適用於 API 重試。', grokApi),
      ],
    },
  },
  ja: {
    chatgpt: {
      title: 'Codex の利用制限リセット時間と履歴',
      summary: 'Codex の最新リセット告知と原文を確認できます。自分の残りの利用枠は Codex の使用量画面か、Codex CLI の /status で確認してください。',
      faq: [
        qa('今日の Codex リセットは自分にも適用されますか？', 'ページ上部に本日（UTC）の告知の有無が表示されます。全体リセットでも一部のアカウントだけが対象になる場合があるため、元の投稿で対象プランと利用枠を確認してください。', codexResets),
        qa('Codex の残りの利用枠と次回のリセット時刻はどこで確認できますか？', 'Codex の使用量画面に各枠の残量と更新時刻が表示されます。Codex CLI では /status でも残量を確認できます。', codexUsage),
        qa('Codex の 5 時間枠が戻ると週間枠もリセットされますか？', '両方の上限があるプランでは、更新時刻が別々です。週間枠を使い切ると、5 時間枠が回復しても利用できない場合があります。', codexResets),
        qa('Codex の Banked Reset はどう使いますか？', '使用量画面で付与されたリセット枠を選び、対象と有効期限を確認してから適用します。対応する CLI では /usage を入力し、Redeem reset を選べます。', codexResets),
        qa('履歴から次の Codex 全体リセットを予測できますか？', '予測できません。OpenAI は臨時リセットの実施間隔を保証していません。ヒートマップは過去の告知を示すもので、個人の更新時刻は使用量画面で確認できます。', codexResets),
      ],
    },
    claude: {
      title: 'Claude の利用制限リセット時間と週間上限',
      summary: 'Claude の 5 時間のセッション枠と週間枠は別々に更新されます。「設定 → 使用量」で上限に達した枠と次の更新時刻を確認できます。',
      faq: [
        qa('Claude の 5 時間制限はいつから数えますか？', '5 時間制限のあるプランでは、最初のメッセージを送った時点から数えます。午前 9 時に開始し、10 時に使い切った場合、午後 2 時にリセットされます。', claudeLimits),
        qa('Claude の週間上限は毎週何曜日にリセットされますか？', '曜日と時刻はアカウントごとに決まります。「設定 → 使用量」の週間上限で次回のリセット日時を確認できます。', claudeUsage),
        qa('Claude のウェブ版と Claude Code は利用枠を共有しますか？', '同じサブスクリプションでログインすると利用枠を共有します。API キーで課金されるリクエストは別に集計されます。', claudeCode),
        qa('5 時間枠が戻っても Claude Code が使えないのはなぜですか？', '週間上限に達した可能性があります。「設定 → 使用量」で全モデルの週間使用量と、対象モデルに個別の週間上限があればその残量を確認してください。', claudeLimits),
        qa('Claude で新しいチャットを始めると利用枠は戻りますか？', '戻りません。長い会話でコンテキストが不足した場合は新しいチャットが役立ちますが、セッション枠や週間枠の使用量は引き継がれます。', claudeLimits),
      ],
    },
    gemini: {
      title: 'Gemini の利用枠リセット時間と履歴',
      summary: 'Gemini アプリでは制限の解除時刻が表示されます。Gemini API の 1 日のリクエスト枠は太平洋時間の午前 0 時に更新されます。Antigravity の上限は別です。',
      faq: [
        qa('Gemini アプリの利用制限はいつ解除されますか？', '個人アカウントの利用枠は週間上限に達するまで 5 時間ごとに更新されます。次回の更新時刻は制限の通知や設定の使用量画面で確認できます。', geminiApps),
        qa('Gemini API の日次上限は日本時間の何時にリセットされますか？', '1 日のリクエスト枠（RPD）は米国太平洋時間の午前 0 時に更新されます。日本時間では米国の夏時間中は 16 時、標準時間中は 17 時です。', geminiApi),
        qa('日次枠が戻っても Gemini API で 429 エラーが出るのはなぜですか？', '1 分あたりのリクエスト数（RPM）や入力トークン数（TPM）が上限に達した可能性があります。エラーの内容と Google AI Studio のモデル別の上限を照らし合わせてください。', geminiApi),
        qa('Gemini API キーを作り直すと上限はリセットされますか？', 'リセットされません。同じプロジェクトのキーは利用枠を共有します。Google AI Studio で対象プロジェクトを開くと上限を確認できます。', aiStudio),
        qa('Antigravity のリセットで Gemini API の利用枠も戻りますか？', 'Antigravity の告知だけでは判断できません。元の投稿で対象製品を確認し、Google AI Studio で実際に使っているプロジェクトの利用状況を確認してください。', aiStudio),
      ],
    },
    grok: {
      title: 'Grok の利用制限リセット時間と週間上限',
      summary: 'Grok の告知で対象製品を確認してください。Grok Bot の週間枠のリセットがチャット、SuperGrok、xAI API にも適用されるとは限りません。',
      faq: [
        qa('SuperGrok の週間枠はいつリセットされますか？', 'ウェブ版またはモバイル版の Grok で「設定 → 使用量」を開くと、次回のリセット日時と今週の使用率が表示されます。', grokUsage),
        qa('Grok のチャットと画像・動画生成は同じ枠を使いますか？', '週間枠を共有する SuperGrok プランでは、これらの機能の使用量が合算されます。使用量画面で機能別の内訳を確認できます。', grokUsage),
        qa('Grok の週間上限に達してもチャットが使えるのはなぜですか？', '有料枠を使い切っても、チャットと音声には無料枠が残っている場合があります。無料枠の更新時刻は各機能の通知で確認してください。', grokUsage),
        qa('Grok Bot のリセットは Grok アプリにも適用されますか？', '告知が Grok Bot のみに言及している場合、アプリの枠が戻ったとは限りません。元の投稿とアプリの使用量画面を確認してください。', grokUsage),
        qa('Grok API で 429 エラーが出たらいつ再試行できますか？', 'Retry-After ヘッダーがあれば、指定された秒数以上待ってください。Grok コンソールでモデル別のリクエスト数とトークン数の上限を確認できます。', grokApi),
      ],
    },
  },
  ko: {
    chatgpt: {
      title: 'Codex 사용량 초기화 시간과 기록',
      summary: 'Codex의 최근 초기화 공지와 원문을 확인하세요. 내 한도와 갱신 시간은 Codex 사용량 화면 또는 Codex CLI의 /status에서 확인할 수 있습니다.',
      faq: [
        qa('오늘 Codex 초기화가 내 계정에도 적용되나요?', '페이지 상단에 오늘(UTC) 수집한 공지가 있는지 표시됩니다. 전체 초기화도 일부 계정에만 적용될 수 있으니 원문에서 해당 요금제와 한도를 확인하세요.', codexResets),
        qa('Codex 잔여 한도와 다음 초기화 시간은 어디서 확인하나요?', 'Codex 사용량 화면에서 항목별 잔여량과 갱신 시각을 확인하세요. Codex CLI에서는 /status로 잔여량을 볼 수 있습니다.', codexUsage),
        qa('Codex 5시간 한도가 초기화되면 주간 한도도 복구되나요?', '두 한도가 있는 요금제에서는 각각 다른 시각에 갱신됩니다. 주간 한도를 소진했다면 5시간 한도가 복구돼도 사용이 제한될 수 있습니다.', codexResets),
        qa('Codex의 Banked Reset은 어떻게 사용하나요?', '사용량 화면에서 지급된 초기화 기회를 선택하고 적용 범위와 만료일을 확인한 후 사용하세요. 지원되는 CLI 버전에서는 /usage를 입력하고 Redeem reset을 선택할 수 있습니다.', codexResets),
        qa('과거 기록으로 다음 Codex 전체 초기화를 예측할 수 있나요?', '예측할 수 없습니다. OpenAI는 추가 초기화 주기를 보장하지 않습니다. 히트맵은 과거 공지를 보여 주며 개인 갱신 시각은 사용량 화면에서 확인할 수 있습니다.', codexResets),
      ],
    },
    claude: {
      title: 'Claude 사용량 초기화 시간과 주간 한도',
      summary: 'Claude의 5시간 세션 한도와 주간 한도는 별도로 갱신됩니다. 설정 → 사용량에서 어떤 한도에 도달했는지와 갱신 시간을 확인하세요.',
      faq: [
        qa('Claude의 5시간 제한은 언제부터 계산하나요?', '5시간 제한이 있는 요금제에서는 첫 메시지를 보낸 시점부터 계산합니다. 오전 9시에 시작해 10시에 한도를 소진했다면 오후 2시에 초기화됩니다.', claudeLimits),
        qa('Claude 주간 한도는 무슨 요일에 초기화되나요?', '계정마다 주간 초기화 요일과 시각이 정해져 있습니다. 설정 → 사용량에서 다음 초기화 날짜와 시각을 확인하세요.', claudeUsage),
        qa('Claude 웹과 Claude Code가 사용량을 공유하나요?', '같은 구독으로 로그인하면 사용량을 공유합니다. API 키를 통해 별도로 과금되는 요청은 따로 집계합니다.', claudeCode),
        qa('5시간 한도가 복구됐는데 왜 Claude Code를 쓸 수 없나요?', '주간 한도를 소진했을 수 있습니다. 설정 → 사용량에서 전체 모델의 주간 사용량과 사용 중인 모델에 별도 주간 한도가 있는지 확인하세요.', claudeLimits),
        qa('Claude에서 새 대화를 시작하면 사용량이 초기화되나요?', '아니요. 대화가 너무 길 때는 새 대화로 컨텍스트 공간을 확보할 수 있지만 세션과 주간 사용량은 그대로 유지됩니다.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Gemini 할당량 초기화 시간과 기록',
      summary: 'Gemini 앱은 한도 갱신 시간을 표시합니다. Gemini API의 일일 요청 한도는 태평양 시간 자정에 갱신됩니다. Antigravity는 별도의 한도가 있습니다.',
      faq: [
        qa('Gemini 앱 사용 한도는 언제 복구되나요?', '개인 계정에서는 주간 한도에 도달할 때까지 5시간마다 갱신됩니다. 한도 알림이나 설정의 사용량 제한 화면에서 다음 갱신 시각을 확인하세요.', geminiApps),
        qa('Gemini API 일일 할당량은 한국 시간으로 몇 시에 초기화되나요?', '일일 요청 수(RPD)는 미국 태평양 시간 자정에 초기화됩니다. 한국 시간으로는 미국 서머타임 기간에 오후 4시, 표준시 기간에 오후 5시입니다.', geminiApi),
        qa('일일 한도가 복구된 후에도 Gemini API에서 429 오류가 나는 이유는 무엇인가요?', '분당 요청 수(RPM)나 분당 입력 토큰 수(TPM)가 한도에 도달했을 수 있습니다. 오류 메시지와 Google AI Studio의 모델별 한도를 비교하세요.', geminiApi),
        qa('Gemini API 키를 새로 만들면 한도가 초기화되나요?', '아니요. 같은 프로젝트의 키는 할당량을 공유합니다. Google AI Studio에서 프로젝트를 선택하면 모델별 한도를 확인할 수 있습니다.', aiStudio),
        qa('Antigravity 초기화로 Gemini API 한도도 복구되나요?', 'Antigravity 공지만으로는 알 수 없습니다. 공지에 명시된 제품을 확인하고 Google AI Studio에서 실제로 사용하는 프로젝트의 할당량을 확인하세요.', aiStudio),
      ],
    },
    grok: {
      title: 'Grok 사용량 초기화 시간과 주간 한도',
      summary: 'Grok 공지에서 적용 제품을 확인하세요. Grok Bot 주간 한도 초기화가 채팅, SuperGrok 또는 xAI API에도 적용된다고 볼 수는 없습니다.',
      faq: [
        qa('SuperGrok 주간 한도는 언제 초기화되나요?', 'Grok 웹이나 모바일 앱에서 설정 → 사용량을 열면 이번 주 사용 비율과 다음 초기화 날짜 및 시각이 표시됩니다.', grokUsage),
        qa('Grok 채팅과 이미지·동영상 생성은 한도를 공유하나요?', '주간 한도를 공유하는 SuperGrok 요금제에서는 각 기능의 사용량을 합산합니다. 사용량 화면에서 기능별 비율을 확인할 수 있습니다.', grokUsage),
        qa('Grok 주간 한도를 소진해도 채팅이 가능한 이유는 무엇인가요?', '유료 한도를 소진해도 채팅과 음성의 무료 한도가 남아 있을 수 있습니다. 무료 한도는 별도 일정에 따라 갱신되므로 해당 기능의 알림을 확인하세요.', grokUsage),
        qa('Grok Bot 초기화가 Grok 앱에도 적용되나요?', 'Grok Bot만 언급한 공지로는 앱 한도 복구 여부를 알 수 없습니다. 원문에 명시된 제품과 앱의 사용량을 확인하세요.', grokUsage),
        qa('Grok API에서 429 오류가 발생하면 언제 재시도할 수 있나요?', '응답에 Retry-After 헤더가 있으면 지정된 초 이상 기다리세요. Grok 콘솔에서 모델별 요청 수와 토큰 한도도 확인하세요.', grokApi),
      ],
    },
  },
  fr: {
    chatgpt: {
      title: 'Réinitialisation de Codex et historique des quotas',
      summary: 'Consultez la dernière annonce de réinitialisation de Codex. Pour vos propres limites, ouvrez la page Usage de Codex ou tapez /status dans Codex CLI.',
      faq: [
        qa('La réinitialisation de Codex annoncée aujourd’hui me concerne-t-elle ?', 'Le haut de la page indique si une annonce a été recensée aujourd’hui en UTC. Vérifiez les abonnements et les quotas visés dans le message original. Même une opération globale peut concerner seulement certains comptes.', codexResets),
        qa('Où trouver mon quota Codex restant et la prochaine heure de renouvellement ?', 'La page d’utilisation de Codex affiche le solde et la prochaine échéance de chaque quota. Dans Codex CLI, tapez /status pour consulter le solde.', codexUsage),
        qa('Le renouvellement des cinq heures rétablit-il aussi le quota hebdomadaire de Codex ?', 'Ces deux quotas ont chacun leur échéance. Si vous avez épuisé le quota hebdomadaire, le renouvellement du quota de cinq heures peut ne pas suffire pour reprendre le travail.', codexResets),
        qa('Comment utiliser un Banked Reset dans Codex ?', 'Sélectionnez la réinitialisation disponible sur la page d’utilisation. Vérifiez les quotas couverts et la date d’expiration avant de confirmer. Dans les versions compatibles de la CLI, tapez /usage puis choisissez Redeem reset.', codexResets),
        qa('L’historique permet-il de prévoir la prochaine réinitialisation globale de Codex ?', 'Non. OpenAI ne garantit aucun calendrier pour ces opérations ponctuelles. Le calendrier des annonces passées ne permet donc pas de prévoir la suivante.', codexResets),
      ],
    },
    claude: {
      title: 'Réinitialisation de Claude et limites hebdomadaires',
      summary: 'Les limites de session de cinq heures et les limites hebdomadaires de Claude se renouvellent séparément. Consultez Paramètres → Utilisation pour connaître les horaires.',
      faq: [
        qa('Quand les cinq heures de Claude commencent-elles ?', 'Si votre formule prévoit cette limite, le premier message de la session lance le décompte. Si vous commencez à 9 h et épuisez le quota à 10 h, il revient à 14 h.', claudeLimits),
        qa('Quel jour mon quota hebdomadaire Claude est-il renouvelé ?', 'Claude attribue un jour et une heure fixes à votre compte. Ouvrez Paramètres → Utilisation pour consulter la prochaine échéance de chaque quota hebdomadaire.', claudeUsage),
        qa('Claude sur le Web et Claude Code partagent-ils mon quota ?', 'Oui, si vous utilisez le même abonnement. Les tâches dans Claude Code et les conversations sur le Web consomment le même quota. Les requêtes facturées via une clé API sont comptées à part.', claudeCode),
        qa('Pourquoi Claude Code reste-t-il bloqué après les cinq heures ?', 'Vous avez peut-être atteint une limite hebdomadaire. Dans Paramètres → Utilisation, vérifiez le total pour tous les modèles et la limite propre au modèle utilisé, si elle existe.', claudeLimits),
        qa('Une nouvelle conversation Claude rétablit-elle mon quota ?', 'Non. Elle libère de la place dans la fenêtre de contexte si la discussion était trop longue. La consommation de la session et de la semaine reste comptabilisée.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Horaires de réinitialisation des quotas Gemini',
      summary: 'L’application Gemini affiche votre heure de renouvellement. Le quota quotidien de requêtes de l’API Gemini revient à minuit, heure du Pacifique. Antigravity a ses propres limites.',
      faq: [
        qa('Quand le quota de l’application Gemini revient-il ?', 'Pour les comptes personnels, le quota se renouvelle toutes les cinq heures jusqu’à la limite hebdomadaire. Consultez le message de limite ou les paramètres d’utilisation pour connaître la prochaine échéance.', geminiApps),
        qa('À quelle heure le quota quotidien de l’API Gemini est-il renouvelé ?', 'Le quota de requêtes par jour (RPD) se renouvelle à minuit, heure du Pacifique, soit 7 h UTC quand la Californie est à l’heure d’été et 8 h UTC à l’heure d’hiver.', geminiApi),
        qa('Pourquoi l’API Gemini renvoie-t-elle encore une erreur 429 après minuit ?', 'Vous avez peut-être atteint la limite de requêtes (RPM) ou de jetons en entrée (TPM) par minute. Comparez l’erreur aux limites du modèle dans Google AI Studio.', geminiApi),
        qa('Une nouvelle clé API Gemini rétablit-elle mon quota ?', 'Non. Les clés d’un même projet partagent les limites. Sélectionnez votre projet dans Google AI Studio pour voir les quotas par modèle.', aiStudio),
        qa('Une réinitialisation dans Antigravity rétablit-elle le quota de l’API Gemini ?', 'Une annonce limitée à Antigravity ne le confirme pas. Vérifiez les produits cités dans le message et le quota du projet concerné dans Google AI Studio.', aiStudio),
      ],
    },
    grok: {
      title: 'Réinitialisation de Grok et limites hebdomadaires',
      summary: 'Vérifiez le produit cité dans l’annonce. Une réinitialisation du quota hebdomadaire de Grok Bot ne concerne pas forcément le chat, SuperGrok ou l’API xAI.',
      faq: [
        qa('Quand mon quota hebdomadaire SuperGrok revient-il ?', 'Dans Grok, ouvrez Paramètres → Utilisation sur le Web ou sur mobile. Vous y trouverez la date et l’heure du prochain renouvellement et le pourcentage déjà consommé.', grokUsage),
        qa('Le chat, les images et les vidéos de Grok partagent-ils un quota ?', 'Les formules SuperGrok à quota hebdomadaire partagé regroupent la consommation de ces fonctions. Le détail de l’utilisation indique la part de chacune.', grokUsage),
        qa('Pourquoi le chat Grok fonctionne-t-il encore après la limite hebdomadaire ?', 'Le chat et la voix peuvent encore disposer d’un quota gratuit. Son calendrier de renouvellement est indépendant de celui de votre quota payant.', grokUsage),
        qa('Une réinitialisation de Grok Bot concerne-t-elle aussi l’application Grok ?', 'Une annonce concernant uniquement Grok Bot ne permet pas de le savoir. Vérifiez les produits cités dans le message et le solde affiché dans l’application.', grokUsage),
        qa('Quand réessayer après une erreur 429 de l’API Grok ?', 'Si la réponse contient l’en-tête Retry-After, attendez au moins le nombre de secondes indiqué. Vérifiez les limites de requêtes et de jetons du modèle dans la console Grok.', grokApi),
      ],
    },
  },
  es: {
    chatgpt: {
      title: 'Reinicio de Codex e historial de límites de uso',
      summary: 'Consulta el último anuncio de reinicio de Codex y su fuente. Para ver tus límites, abre la página de uso de Codex o escribe /status en Codex CLI.',
      faq: [
        qa('¿Me afecta el reinicio de Codex anunciado hoy?', 'La parte superior de la página indica si se registró un anuncio hoy en UTC. Comprueba qué planes y límites menciona el original. Incluso un reinicio global puede aplicarse solo a algunas cuentas.', codexResets),
        qa('¿Dónde veo cuánto me queda en Codex y cuándo se renueva?', 'La página de uso de Codex muestra el saldo y la próxima renovación de cada cuota. En Codex CLI, escribe /status para ver cuánto te queda.', codexUsage),
        qa('¿El reinicio de cinco horas de Codex también renueva la cuota semanal?', 'Cada cuota tiene su propio horario. Si agotaste la semanal, puede que sigas sin poder usar Codex aunque se haya renovado la de cinco horas.', codexResets),
        qa('¿Cómo uso un Banked Reset en Codex?', 'Selecciona el reinicio disponible en la página de uso, revisa las cuotas que cubre y la fecha de caducidad y confirma. En las versiones compatibles de la CLI, escribe /usage y elige Redeem reset.', codexResets),
        qa('¿Se puede predecir el próximo reinicio global de Codex con el historial?', 'No. OpenAI no garantiza un calendario para estos reinicios puntuales. El intervalo medio entre anuncios anteriores no permite calcular la fecha del siguiente.', codexResets),
      ],
    },
    claude: {
      title: 'Reinicio de Claude y límites semanales',
      summary: 'Los límites de sesión de cinco horas y los semanales de Claude se renuevan por separado. Consulta Configuración → Uso para ver el límite alcanzado y la hora de reinicio.',
      faq: [
        qa('¿Cuándo empiezan a contar las cinco horas de Claude?', 'Si tu plan tiene este límite, el plazo comienza con el primer mensaje de la sesión. Si empiezas a las 9 y agotas la cuota a las 10, se renueva a las 14.', claudeLimits),
        qa('¿Qué día se reinicia la cuota semanal de Claude?', 'Claude asigna un día y una hora fijos a tu cuenta. En Configuración → Uso puedes ver la próxima renovación de cada cuota semanal.', claudeUsage),
        qa('¿Claude en la web y Claude Code comparten cuota?', 'Sí, si utilizas la misma suscripción. Tanto las tareas en Claude Code como los chats web consumen esa cuota. Las solicitudes facturadas mediante una clave de API se contabilizan aparte.', claudeCode),
        qa('¿Por qué Claude Code sigue limitado tras el reinicio de cinco horas?', 'Es posible que hayas agotado una cuota semanal. En Configuración → Uso comprueba el total de todos los modelos y si el que utilizas tiene un límite semanal propio.', claudeLimits),
        qa('¿Abrir otro chat en Claude reinicia mi cuota?', 'No. Un chat nuevo libera espacio de contexto cuando la conversación se alarga. El uso de la sesión y de la semana sigue contando.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Horarios de reinicio de las cuotas de Gemini',
      summary: 'La aplicación Gemini indica cuándo se renueva tu límite. La cuota diaria de solicitudes de la API se reinicia a medianoche del Pacífico. Antigravity tiene sus propios límites.',
      faq: [
        qa('¿Cuándo se renueva mi cuota en la aplicación Gemini?', 'En las cuentas personales se renueva cada cinco horas hasta alcanzar el límite semanal. Consulta el aviso o la sección de límites de uso de la configuración para ver la hora exacta.', geminiApps),
        qa('¿A qué hora se reinicia la cuota diaria de la API de Gemini?', 'El límite de solicitudes diarias (RPD) se renueva a medianoche del Pacífico. En horario de verano de California son las 07:00 UTC y en horario estándar las 08:00 UTC.', geminiApi),
        qa('¿Por qué la API de Gemini sigue dando el error 429 tras el reinicio diario?', 'Es posible que hayas alcanzado el límite de solicitudes (RPM) o de tokens de entrada (TPM) por minuto. Compara el mensaje de error con los límites del modelo en Google AI Studio.', geminiApi),
        qa('¿Una clave nueva de la API de Gemini reinicia la cuota?', 'No. Las claves del mismo proyecto comparten límites. Selecciona el proyecto en Google AI Studio para consultar las cuotas de cada modelo.', aiStudio),
        qa('¿Un reinicio de Antigravity también renueva la cuota de la API de Gemini?', 'Un anuncio que solo menciona Antigravity no lo confirma. Comprueba qué productos incluye y revisa la cuota del proyecto en Google AI Studio.', aiStudio),
      ],
    },
    grok: {
      title: 'Reinicio de Grok y límites semanales',
      summary: 'Comprueba a qué producto se refiere el anuncio. Un reinicio semanal de Grok Bot podría no afectar al chat, a SuperGrok ni a la API de xAI.',
      faq: [
        qa('¿Cuándo se reinicia mi cuota semanal de SuperGrok?', 'En la web o la aplicación móvil de Grok, abre Configuración → Uso. Verás el porcentaje consumido y la fecha y hora del próximo reinicio semanal.', grokUsage),
        qa('¿El chat, las imágenes y los vídeos de Grok comparten cuota?', 'Los planes de SuperGrok con cuota semanal compartida suman el consumo de esas funciones. En Uso puedes ver qué porcentaje corresponde a cada una.', grokUsage),
        qa('¿Por qué puedo chatear tras agotar mi cuota semanal de Grok?', 'El chat y la voz pueden seguir disponibles con los límites gratuitos. Sus cuotas se renuevan según un calendario independiente del de tu plan de pago.', grokUsage),
        qa('¿Un reinicio de Grok Bot se aplica a la aplicación Grok?', 'Si el anuncio solo menciona Grok Bot, no confirma que tu cuota en la aplicación haya cambiado. Comprueba el mensaje original y el saldo en la aplicación.', grokUsage),
        qa('¿Cuánto debo esperar tras un error 429 de la API de Grok?', 'Si la respuesta incluye Retry-After, espera al menos los segundos indicados. Revisa también los límites de solicitudes y tokens del modelo en la consola de Grok.', grokApi),
      ],
    },
  },
  pt: {
    chatgpt: {
      title: 'Reposição do Codex e histórico de limites de uso',
      summary: 'Consulte o último anúncio de reposição do Codex e a fonte. Para ver os seus limites, abra a página de utilização do Codex ou escreva /status no Codex CLI.',
      faq: [
        qa('A reposição do Codex anunciada hoje aplica-se à minha conta?', 'O topo da página indica se registámos um anúncio hoje em UTC. Consulte os planos e limites abrangidos na publicação original. Mesmo uma reposição global pode abranger apenas algumas contas.', codexResets),
        qa('Onde posso ver a quota disponível do Codex e a próxima reposição?', 'A página de utilização do Codex mostra o saldo e a hora de renovação de cada quota. Na CLI do Codex, escreva /status para consultar o saldo.', codexUsage),
        qa('A reposição de cinco horas do Codex também renova a quota semanal?', 'Cada quota tem o seu horário. Se esgotou a quota semanal, a renovação da quota de cinco horas pode não ser suficiente para voltar a utilizar o Codex.', codexResets),
        qa('Como utilizo um Banked Reset no Codex?', 'Selecione a reposição disponível na página de utilização. Verifique as quotas abrangidas e a validade antes de confirmar. Nas versões compatíveis da CLI, escreva /usage e escolha Redeem reset.', codexResets),
        qa('O histórico permite prever a próxima reposição global do Codex?', 'Não. A OpenAI não garante um calendário para estas reposições pontuais. O intervalo médio entre anúncios anteriores não permite calcular a data do próximo.', codexResets),
      ],
    },
    claude: {
      title: 'Reposição do Claude e limites semanais',
      summary: 'O limite de sessão de cinco horas e os limites semanais do Claude são repostos em separado. Veja em Definições → Utilização qual atingiu e quando será reposto.',
      faq: [
        qa('Quando começam a contar as cinco horas do Claude?', 'Se o plano tiver este limite, a contagem começa com a primeira mensagem da sessão. Se começar às 9 h e esgotar a quota às 10 h, a reposição ocorre às 14 h.', claudeLimits),
        qa('Em que dia é reposta a quota semanal do Claude?', 'O Claude atribui um dia e uma hora fixos à sua conta. Abra Definições → Utilização para consultar a próxima reposição de cada quota semanal.', claudeUsage),
        qa('O Claude na Web e o Claude Code partilham a quota?', 'Sim, se usar a mesma subscrição. As tarefas no Claude Code e as conversas na Web consomem a mesma quota. Os pedidos faturados através de uma chave de API são contabilizados à parte.', claudeCode),
        qa('Porque continua o Claude Code limitado ao fim das cinco horas?', 'Pode ter atingido um limite semanal. Em Definições → Utilização, verifique o total de todos os modelos e se o modelo que utiliza tem um limite semanal próprio.', claudeLimits),
        qa('Começar uma nova conversa no Claude repõe a quota?', 'Não. Uma nova conversa dá-lhe espaço de contexto quando a anterior já é demasiado longa. A utilização da sessão e da semana continua a contar.', claudeLimits),
      ],
    },
    gemini: {
      title: 'Horários de reposição das quotas do Gemini',
      summary: 'A aplicação Gemini mostra a hora de renovação. A quota diária de pedidos da API Gemini é reposta à meia-noite do Pacífico. O Antigravity tem limites próprios.',
      faq: [
        qa('Quando se renova a quota na aplicação Gemini?', 'Nas contas pessoais, a quota renova-se a cada cinco horas até atingir o limite semanal. Consulte o aviso ou os limites de utilização nas definições para saber a hora exata.', geminiApps),
        qa('A que horas é reposta a quota diária da API Gemini?', 'O limite de pedidos por dia (RPD) é reposto à meia-noite do Pacífico. Corresponde às 07:00 UTC no horário de verão da Califórnia e às 08:00 UTC no horário de inverno.', geminiApi),
        qa('Porque é que a API Gemini ainda devolve o erro 429 após a reposição diária?', 'Pode ter atingido o limite de pedidos (RPM) ou de tokens de entrada (TPM) por minuto. Compare a mensagem de erro com os limites do modelo no Google AI Studio.', geminiApi),
        qa('Uma nova chave da API Gemini repõe a quota?', 'Não. As chaves do mesmo projeto partilham os limites. Selecione o projeto no Google AI Studio para consultar as quotas de cada modelo.', aiStudio),
        qa('Uma reposição no Antigravity também renova a quota da API Gemini?', 'Um anúncio que mencione apenas o Antigravity não confirma a reposição na API Gemini. Verifique os produtos indicados e consulte a quota do projeto no Google AI Studio.', aiStudio),
      ],
    },
    grok: {
      title: 'Reposição do Grok e limites semanais',
      summary: 'Veja a que produto se refere o anúncio. Uma reposição do limite semanal do Grok Bot pode não abranger o chat, o SuperGrok ou a API da xAI.',
      faq: [
        qa('Quando é reposta a minha quota semanal do SuperGrok?', 'No Grok, abra Definições → Utilização na Web ou no telemóvel. Verá a percentagem consumida e a data e hora da próxima reposição semanal.', grokUsage),
        qa('As conversas, as imagens e os vídeos do Grok partilham a quota?', 'Nos planos SuperGrok com quota semanal partilhada, o consumo destas funções é somado. Consulte o detalhe da utilização para ver quanto gastou em cada uma.', grokUsage),
        qa('Porque posso conversar depois de esgotar a quota semanal do Grok?', 'As conversas e a voz ainda podem ter quota gratuita disponível. Os limites gratuitos seguem o seu próprio calendário de renovação.', grokUsage),
        qa('Uma reposição do Grok Bot também se aplica à aplicação Grok?', 'Se o anúncio mencionar apenas o Grok Bot, não confirma uma alteração na aplicação. Consulte a publicação original e o saldo na aplicação.', grokUsage),
        qa('Quanto tempo devo esperar após o erro 429 da API Grok?', 'Se a resposta incluir o cabeçalho Retry-After, aguarde pelo menos os segundos indicados. Consulte também os limites de pedidos e de tokens do modelo na consola do Grok.', grokApi),
      ],
    },
  },
};
