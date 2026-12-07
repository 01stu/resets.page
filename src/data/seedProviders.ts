import type {
  AIProvider,
  AlertSubscription,
  LocalizedString,
  ResetEvent,
} from '../types/monitor';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function isoHoursAgo(nowMs: number, hoursAgo: number): string {
  return new Date(nowMs - Math.round(hoursAgo * HOUR_MS)).toISOString();
}

function isoDaysAgo(nowMs: number, daysAgo: number, hourOffset: number = 9): string {
  const base = nowMs - Math.round(daysAgo * DAY_MS);
  const d = new Date(base);
  d.setHours(hourOffset, (Math.round(daysAgo * 13) % 50) + 5, 0, 0);
  return d.toISOString();
}

export const INITIAL_PROVIDERS: AIProvider[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT / Codex',
    productName: 'OpenAI Codex & Plus',
    company: 'OpenAI',
    description:
      'Live tracking of @thsottiaux and official OpenAI announcements for Codex & ChatGPT usage limit resets.',
    descriptionI18n: {
      en: 'Live tracking of @thsottiaux and official OpenAI announcements for Codex & ChatGPT usage limit resets.',
      zh: '实时追踪 @thsottiaux 与 OpenAI 官方关于 Codex / GPT 限额重置与临时扩容公告。',
      ja: '@thsottiaux および OpenAI 公式による Codex / ChatGPT 利用制限リセット発表をリアルタイム追跡。',
    },
    sourceHandle: '@thsottiaux',
    sourceLabel: 'OpenAI Codex Official',
    sourceTimeZone: 'America/Los_Angeles',
    sourceTimeZoneLabel: 'PST',
    accentHex: '#EA580C',
    thanksCount: 20517,
    onlineWatchers: 341,
    resetCadenceHint: 'Weekly cycle / Early resets during peak capacity events',
    resetCadenceHintI18n: {
      en: 'Weekly cycle / Early resets during peak capacity events',
      zh: '常规每周 / 突发限流后提前重置',
      ja: '週次サイクル / 高負荷時の臨時早期リセット',
    },
  },
  {
    id: 'claude',
    name: 'Claude',
    productName: 'Claude Code & Max',
    company: 'Anthropic',
    description:
      'Monitors Claude 5-hour rolling windows, weekly Pro/Max quotas, and outage recovery quota credits.',
    descriptionI18n: {
      en: 'Monitors Claude 5-hour rolling windows, weekly Pro/Max quotas, and outage recovery quota credits.',
      zh: '监控 Claude 5 小时滑动窗口、每周配额重置及高峰期异常限流后的官方额度返还。',
      ja: 'Claude の5時間ローリング枠、週次 Pro/Max クォータ、障害回復時の補填を監視。',
    },
    sourceHandle: '@claudeai',
    sourceLabel: 'Anthropic Status & X',
    sourceTimeZone: 'America/Los_Angeles',
    sourceTimeZoneLabel: 'PST',
    accentHex: '#C2410C',
    thanksCount: 12840,
    onlineWatchers: 268,
    resetCadenceHint: '5-hour rolling window + Weekly quota rollover',
    resetCadenceHintI18n: {
      en: '5-hour rolling window + Weekly quota rollover',
      zh: '5 小时窗口 + 周度配额补偿',
      ja: '5時間ローリング枠 + 週次クォータ補填',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini',
    productName: 'Gemini Pro & CLI',
    company: 'Google',
    description:
      'Tracks Gemini AI Pro/Ultra, AI Studio, and Gemini CLI daily resets and model limit expansions.',
    descriptionI18n: {
      en: 'Tracks Gemini AI Pro/Ultra, AI Studio, and Gemini CLI daily resets and model limit expansions.',
      zh: '追踪 Gemini Advanced、AI Studio 与 Gemini CLI 每日/周期配额刷新及模型限额放宽通知。',
      ja: 'Gemini AI Pro/Ultra、AI Studio、Gemini CLI の日次リセットおよび上限拡大を追跡。',
    },
    sourceHandle: '@GoogleAI',
    sourceLabel: 'Google AI Developers',
    sourceTimeZone: 'America/Los_Angeles',
    sourceTimeZoneLabel: 'PST',
    accentHex: '#2563EB',
    thanksCount: 9412,
    onlineWatchers: 194,
    resetCadenceHint: 'Midnight Pacific Time / Model launch refreshes',
    resetCadenceHintI18n: {
      en: 'Midnight Pacific Time / Model launch refreshes',
      zh: '太平洋时间午夜 / 新模型上线刷新',
      ja: '太平洋時間 00:00 / 新モデル公開時リセット',
    },
  },
  {
    id: 'grok',
    name: 'Grok',
    productName: 'Grok SuperGrok & API',
    company: 'xAI',
    description:
      'Monitors Grok 2-hour rolling windows, DeepSearch daily caps, and SuperGrok / X Premium+ quota resets.',
    descriptionI18n: {
      en: 'Monitors Grok 2-hour rolling windows, DeepSearch daily caps, and SuperGrok / X Premium+ quota resets.',
      zh: '监控 Grok 2 小时滑动对话窗口、DeepSearch 每日配额及 SuperGrok / X Premium+ 额度重置动态。',
      ja: 'Grok の2時間ローリング枠、DeepSearch 日次上限、SuperGrok / X Premium+ の制限解除を監視。',
    },
    sourceHandle: '@grok',
    sourceLabel: 'xAI / Grok Official',
    sourceTimeZone: 'America/Los_Angeles',
    sourceTimeZoneLabel: 'PST',
    accentHex: '#18181B',
    thanksCount: 7845,
    onlineWatchers: 186,
    resetCadenceHint: '2-hour rolling window + Daily DeepSearch reset',
    resetCadenceHintI18n: {
      en: '2-hour rolling window + Daily DeepSearch reset',
      zh: '2 小时滑动窗口 + 每日 DeepSearch 刷新',
      ja: '2時間ローリング枠 + DeepSearch 日次リセット',
    },
  },
];

interface SeedOffsetSpec {
  daysAgo: number;
  type: 'regular' | 'banked';
  title: LocalizedString;
  note: LocalizedString;
  plans: string[];
}

const CHATGPT_HISTORY_OFFSETS: SeedOffsetSpec[] = [
  {
    daysAgo: 3,
    type: 'regular',
    title: {
      en: 'Codex weekly quota cleared early',
      zh: 'Codex 周度额度提前清零',
      ja: 'Codex 週次クォータ早期クリア',
    },
    note: {
      en: 'Plus and Pro accounts received a full weekly Codex task reset.',
      zh: 'Plus / Pro 用户本周 Codex 任务配额全部刷新。',
      ja: 'Plus・Pro ユーザーの週間 Codex タスク枠がすべて更新されました。',
    },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 5,
    type: 'banked',
    title: {
      en: 'Weekend capacity rollover bonus',
      zh: '周末算力扩容顺延额度',
      ja: '週末キャパシティ増強による繰越',
    },
    note: {
      en: 'Unused burst quota rolled over cleanly into the next billing window.',
      zh: '未用完的突发配额顺延至下一周期。',
      ja: '未使用のバースト枠が次の周期へ繰り越されました。',
    },
    plans: ['Pro', 'Team'],
  },
  {
    daysAgo: 9,
    type: 'regular',
    title: {
      en: 'Codex scheduled limit reset',
      zh: 'Codex 常规限额重置',
      ja: 'Codex 定期制限リセット',
    },
    note: {
      en: 'Global Codex rate-limit counters restarted across all regions.',
      zh: '官方确认全局限制窗口重新计数。',
      ja: '全リージョンでグローバル制限カウンターが再計測されました。',
    },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 15,
    type: 'banked',
    title: {
      en: 'Latency spike credit restoration',
      zh: '服务波动补偿重置',
      ja: '遅延障害に伴う補填リセット',
    },
    note: {
      en: 'Bonus quota credited to compensate for morning queue delays.',
      zh: '针对当日早间排队延迟发放额外额度补偿。',
      ja: '午前中のキュー遅延に対する補填枠が付与されました。',
    },
    plans: ['Plus', 'Pro', 'Team'],
  },
  {
    daysAgo: 21,
    type: 'regular',
    title: {
      en: 'Codex CLI full quota refresh',
      zh: 'Codex CLI 配额全面刷新',
      ja: 'Codex CLI クォータ全面更新',
    },
    note: {
      en: 'All active accounts reset alongside the latest CLI release.',
      zh: '新版本发布同步重置所有活跃账号额度。',
      ja: 'CLI最新版のリリースに合わせて全アカウントの枠が初期化されました。',
    },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 26,
    type: 'regular',
    title: { en: 'Regular weekly cycle reset', zh: '常规周期重置', ja: '定期週次リセット' },
    note: { en: 'Standard weekly quota refresh completed.', zh: '按周度策略完成常规重置。', ja: '通常の週次ポリシーによりリセット完了。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 33,
    type: 'regular',
    title: { en: 'Codex regular window refresh', zh: 'Codex 限额常规刷新', ja: 'Codex 通常枠リフレッシュ' },
    note: { en: 'Full capacity restored after peak window.', zh: '高负载窗口结束后重新开放完整额度。', ja: '高負荷時間帯終了後にフル枠を再開放。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 39,
    type: 'banked',
    title: { en: 'Holiday double-quota rollover', zh: '节日活动额外额度累积', ja: 'ホリデー倍増枠の繰越' },
    note: { en: 'Promotional 2x quota banked into the next week.', zh: '活动期间双倍配额可顺延至下周使用。', ja: 'キャンペーン期間中の2倍枠を翌週へ繰越。' },
    plans: ['Pro'],
  },
  {
    daysAgo: 44,
    type: 'regular',
    title: { en: 'Codex global reset confirmed', zh: 'Codex 常规限额重置', ja: 'Codex 全域リセット確定' },
    note: { en: '@thsottiaux confirmed all tiers were reset.', zh: '@thsottiaux 发文确认全量重置完成。', ja: '@thsottiaux が全プランのリセット完了を報告。' },
    plans: ['Plus', 'Pro', 'Team'],
  },
  {
    daysAgo: 51,
    type: 'regular',
    title: { en: 'Model upgrade usage counter wipe', zh: '模型升级伴随额度清零', ja: 'モデル更新に伴う使用量リセット' },
    note: { en: 'Reasoning model rollout triggered a fresh quota baseline.', zh: '推理模型更新后统一重置使用量。', ja: '推論モデル展開に伴い使用量を一斉初期化。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 59,
    type: 'banked',
    title: { en: 'Maintenance window credit refund', zh: '维护窗口补偿返还', ja: 'メンテナンス補填返還' },
    note: { en: 'Same-day usage refunded after scheduled maintenance.', zh: '计划内维护结束后返还当日消耗次数。', ja: '計画メンテナンス後に当日消費分を返還。' },
    plans: ['Pro', 'Team'],
  },
  {
    daysAgo: 68,
    type: 'regular',
    title: { en: 'Codex regular quota reset', zh: 'Codex 常规限额重置', ja: 'Codex 定期クォータリセット' },
    note: { en: 'All Plus and Pro usage counters cleared.', zh: '所有 Plus 与 Pro 账号限额已归零。', ja: 'Plus / Pro の消費カウンターをゼロクリア。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 74,
    type: 'regular',
    title: { en: 'Scheduled weekly refresh', zh: '周期额度刷新', ja: '定期クォータ更新' },
    note: { en: 'Standard weekly quota reset triggered.', zh: '常规周度重置触发。', ja: '定期週次リセットが実行されました。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 82,
    type: 'regular',
    title: { en: 'Early cooldown unlock for coding', zh: 'Codex 配额提前解锁', ja: 'コーディング枠の早期解除' },
    note: { en: 'Heavy coding sessions unlocked ahead of schedule.', zh: '针对高频编码用户提前解除本周冷却。', ja: '高頻度コーディング向けにクールダウンを早期解除。' },
    plans: ['Pro'],
  },
  {
    daysAgo: 95,
    type: 'banked',
    title: { en: 'Timeout incident quota credit', zh: '延迟故障额度补偿', ja: 'タイムアウト障害の補填' },
    note: { en: 'Compensated API and Web timeouts from the prior day.', zh: '补偿前一日 API 与 Web 端超时消耗。', ja: '前日の API / Web タイムアウト分を補填。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 109,
    type: 'regular',
    title: { en: 'Global Codex limit reset', zh: 'Codex 常规限额重置', ja: 'Codex グローバルリセット' },
    note: { en: 'All regions refreshed in sync.', zh: '官方公告确认全区额度已刷新。', ja: '全リージョンで一斉更新を確認。' },
    plans: ['Plus', 'Pro', 'Team'],
  },
  {
    daysAgo: 121,
    type: 'regular',
    title: { en: 'Concurrent tasks launch reset', zh: '新功能上线全员重置', ja: '並列タスク公開記念リセット' },
    note: { en: 'Cleared current counters alongside parallel task support.', zh: '上线并发任务能力并清空当前消耗计数。', ja: '並列タスク対応と合わせて消費カウントを初期化。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 136,
    type: 'regular',
    title: { en: 'Regular cycle reset', zh: '常规周期重置', ja: '定期サイクルリセット' },
    note: { en: 'Weekly quota automatically refreshed.', zh: '周度配额完成自动刷新。', ja: '週次クォータが自動更新されました。' },
    plans: ['Plus', 'Pro'],
  },
  {
    daysAgo: 152,
    type: 'banked',
    title: { en: 'Early preview rollover reward', zh: '早期测试用户顺延奖励', ja: '早期プレビュー繰越特典' },
    note: { en: 'Remaining preview credits carried forward.', zh: '未耗尽的测试额度转入下一周期。', ja: '未使用のプレビュー枠を翌期へ繰越。' },
    plans: ['Pro'],
  },
  {
    daysAgo: 168,
    type: 'regular',
    title: { en: 'Initial Codex reset baseline', zh: 'Codex 常规限额重置', ja: 'Codex 初期リセット記録' },
    note: { en: 'First archived full reset cycle.', zh: '首批全量重置记录归档。', ja: '初期の全面リセット記録をアーカイブ。' },
    plans: ['Plus', 'Pro'],
  },
];

const CLAUDE_HISTORY_OFFSETS: SeedOffsetSpec[] = [
  {
    daysAgo: 2,
    type: 'banked',
    title: {
      en: 'Claude Code peak throttle 2x credit',
      zh: 'Claude Code 高峰限流补偿',
      ja: 'Claude Code ピーク制限の2倍補填',
    },
    note: {
      en: 'Anthropic granted 2x bonus headroom after 5-hour window spikes.',
      zh: 'Anthropic 针对 5 小时窗口异常提前触发返还额外 2x 额度。',
      ja: '5時間枠のスパイクに伴い Anthropic が追加の2倍枠を返還。',
    },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 6,
    type: 'regular',
    title: {
      en: 'Claude weekly usage quota reset',
      zh: 'Claude 每周使用限额重置',
      ja: 'Claude 週次利用上限リセット',
    },
    note: {
      en: 'Combined Opus and Sonnet weekly caps restored to 100%.',
      zh: 'Opus 与 Sonnet 联合周度配额已全部恢复。',
      ja: 'Opus / Sonnet の週間合算枠が100%に回復しました。',
    },
    plans: ['Pro', 'Max', 'Team'],
  },
  {
    daysAgo: 11,
    type: 'regular',
    title: { en: 'Claude Code weekly refresh', zh: 'Claude Code 周期刷新', ja: 'Claude Code 週次更新' },
    note: { en: 'All Pro and Max seats cleared.', zh: '全量账号完成周度额度清空。', ja: '全アカウントの週次枠を初期化。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 18,
    type: 'banked',
    title: { en: '529 overload credit restoration', zh: '服务降级返还额度', ja: '529 過負荷障害の枠返還' },
    note: { en: 'Automatic quota refund after brief 529 errors.', zh: '短时 529 过载修复后自动向受影响用户补发额度。', ja: '一時的な529過負荷復旧後に影響ユーザーへ枠を自動補填。' },
    plans: ['Max', 'Team'],
  },
  {
    daysAgo: 24,
    type: 'regular',
    title: { en: 'Scheduled weekly quota reset', zh: '常规周度配额重置', ja: '定期週次リセット' },
    note: { en: '5-hour and weekly counters reset.', zh: '周度计数器归零，5 小时窗口恢复标准上限。', ja: '週次カウンターをゼロにし5時間枠を標準上限へ回復。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 31,
    type: 'regular',
    title: { en: 'Model release full usage wipe', zh: '模型发布同步重置配额', ja: 'モデル公開に伴う全面リセット' },
    note: { en: 'Cleared weekly usage across all paid tiers.', zh: '新版本上线之际清空所有付费用户本周消耗。', ja: '新モデル公開時に全有料プランの消費量をクリア。' },
    plans: ['Pro', 'Max', 'Team'],
  },
  {
    daysAgo: 40,
    type: 'banked',
    title: { en: 'Weekend developer bonus pack', zh: '周末开发者额外额度包', ja: '週末開発者向け追加枠' },
    note: { en: 'Extra rollover credits for active Claude Code users.', zh: '面向 Claude Code 活跃用户的额外顺延配额。', ja: 'Claude Code 利用者向けの繰越追加枠。' },
    plans: ['Max'],
  },
  {
    daysAgo: 49,
    type: 'regular',
    title: { en: 'Claude weekly quota reset', zh: 'Claude 周度配额重置', ja: 'Claude 週次リセット' },
    note: { en: 'Standard cycle refresh completed.', zh: '常规周期重置完成。', ja: '定期サイクルのリセット完了。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 61,
    type: 'regular',
    title: { en: 'Opus long-context cap raised & reset', zh: 'Opus 限额窗口放宽并重置', ja: 'Opus 長文脈上限拡大・初期化' },
    note: { en: 'Expanded context limits with fresh counters.', zh: '官方调高长上下文会话上限并同步清空消耗。', ja: 'コンテキスト上限引き上げと同時に消費数をリセット。' },
    plans: ['Max', 'Team'],
  },
  {
    daysAgo: 76,
    type: 'banked',
    title: { en: 'Regional gateway jitter credit', zh: '区域网关异常补偿', ja: 'リージョン障害の補填枠' },
    note: { en: 'APAC & EU gateway jitter compensated.', zh: '亚太及欧洲节点抖动后发放顺延配额。', ja: 'APAC・EUノードの不安定化に対し繰越枠を付与。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 92,
    type: 'regular',
    title: { en: 'Regular weekly reset', zh: '常规周度重置', ja: '定期週次リセット' },
    note: { en: 'All subscription tiers reset.', zh: '所有订阅层级配额归零。', ja: '全サブスクリプション枠を初期化。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 114,
    type: 'regular',
    title: { en: 'Claude Code quota refresh', zh: 'Claude Code 限额刷新', ja: 'Claude Code 制限リフレッシュ' },
    note: { en: 'Scheduled refresh verified.', zh: '常规周期重置确认。', ja: '定期リセットを確認。' },
    plans: ['Pro', 'Max'],
  },
  {
    daysAgo: 139,
    type: 'regular',
    title: { en: 'Cluster scaling global reset', zh: '季度扩容全员重置', ja: 'クラスタ増強の全員リセット' },
    note: { en: 'Cleared throttling marks after cluster scaling.', zh: '推理集群扩容完成并清零当前限流记录。', ja: '推論クラスタ増強完了に伴い制限記録をクリア。' },
    plans: ['Pro', 'Max', 'Team'],
  },
  {
    daysAgo: 160,
    type: 'banked',
    title: { en: 'Early Pro 7-day rollover', zh: '早期 Pro 额度顺延活动', ja: '初期 Pro 7日間繰越' },
    note: { en: 'Unused allowance retained for 7 extra days.', zh: '未使用额度保留 7 天。', ja: '未使用分を7日間追加保持。' },
    plans: ['Pro'],
  },
];

const GEMINI_HISTORY_OFFSETS: SeedOffsetSpec[] = [
  {
    daysAgo: 1,
    type: 'regular',
    title: {
      en: 'Gemini CLI daily quota refresh',
      zh: 'Gemini CLI 每日配额刷新',
      ja: 'Gemini CLI 日次クォータ更新',
    },
    note: {
      en: 'Triggered at 00:00 Pacific Time across Free, AI Pro, and AI Ultra.',
      zh: '太平洋时间 00:00 触发全球免费与付费层级每日重置。',
      ja: '太平洋時間 00:00 に無料・有料プラン全体で日次リセットが実行されました。',
    },
    plans: ['Free', 'AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 4,
    type: 'regular',
    title: {
      en: 'Gemini 2.5 Pro limit reset',
      zh: 'Gemini 2.5 Pro 额度重置',
      ja: 'Gemini 2.5 Pro 制限リセット',
    },
    note: {
      en: 'High-frequency coding reasoning window refreshed.',
      zh: '高频代码推理窗口完成常规刷新。',
      ja: '高頻度コーディング推論枠が通常どおり更新されました。',
    },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 8,
    type: 'banked',
    title: { en: 'AI Studio Dev Week 2x RPD bonus', zh: 'AI Studio 免费层限额临时翻倍', ja: 'AI Studio 開発者週間 2倍RPD' },
    note: { en: 'Extra RPD allowance rolled into next cycle.', zh: '开发者活动周额外赠送 RPD 额度并顺延。', ja: '開発者週間としてRPD上限を増枠・繰越。' },
    plans: ['Free', 'AI Pro'],
  },
  {
    daysAgo: 14,
    type: 'regular',
    title: { en: 'Scheduled tier quota reset', zh: '周期配额常规重置', ja: '定期クォータリセット' },
    note: { en: 'Google AI subscription request quotas recalculated.', zh: 'Google AI 订阅层级请求配额已重新计算。', ja: 'Google AI サブスクリプションの枠を再計算。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 20,
    type: 'regular',
    title: { en: 'Gemini CLI limit refresh', zh: 'Gemini CLI 限额刷新', ja: 'Gemini CLI 上限更新' },
    note: { en: 'Raised long-context request limits and reset counters.', zh: '同步更新长上下文请求上限并重置计数。', ja: '長文脈リクエスト上限を引き上げカウントを初期化。' },
    plans: ['Free', 'AI Pro'],
  },
  {
    daysAgo: 28,
    type: 'banked',
    title: { en: 'Preview model queue credit', zh: '模型预览版额度补偿', ja: 'プレビュー版混雑補填' },
    note: { en: 'Refunded requests affected by preview congestion.', zh: '预览通道拥堵期间消耗次数全额返还。', ja: 'プレビュー混雑時の消費リクエストを全額返還。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 36,
    type: 'regular',
    title: { en: 'Regular cycle reset', zh: '常规周期重置', ja: '定期サイクルリセット' },
    note: { en: 'All active API & Web quotas zeroed.', zh: '所有活跃 API / Web 会话配额归零。', ja: 'API・Web の消費カウントをリセット。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 47,
    type: 'regular',
    title: { en: 'Multimodal model launch reset', zh: '新模型上线配额清零', ja: 'マルチモーダル公開リセット' },
    note: { en: 'Cleared prior usage for all tiers on release day.', zh: '上线全新多模态推理版本并清空历史占用。', ja: '新バージョン公開に伴い全プランの履歴消費を初期化。' },
    plans: ['Free', 'AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 58,
    type: 'regular',
    title: { en: 'Gemini cycle refresh', zh: 'Gemini 周期配额刷新', ja: 'Gemini 定期リフレッシュ' },
    note: { en: 'Routine cycle reset completed.', zh: '常规重置完成。', ja: '通常リセット完了。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 71,
    type: 'banked',
    title: { en: 'Weekend developer bonus credit', zh: '周末开发者额外额度', ja: '週末開発者ボーナス枠' },
    note: { en: 'Extended validity through Wednesday.', zh: '额外配额可顺延至次周三。', ja: '追加枠の有効期限を翌水曜まで延長。' },
    plans: ['AI Ultra'],
  },
  {
    daysAgo: 88,
    type: 'regular',
    title: { en: 'Midnight Pacific regular reset', zh: '常规周期重置', ja: '太平洋時間深夜リセット' },
    note: { en: 'Standard midnight Pacific refresh.', zh: '太平洋时间零点常规刷新。', ja: '太平洋時間0時の定例リセット。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 105,
    type: 'regular',
    title: { en: 'AI Studio TPM/RPD reset', zh: 'AI Studio 配额刷新', ja: 'AI Studio TPM/RPD 更新' },
    note: { en: 'Rate-limit windows cleared.', zh: 'TPM / RPD 限额窗口归零。', ja: 'TPM・RPD の制限ウィンドウを初期化。' },
    plans: ['Free', 'AI Pro'],
  },
  {
    daysAgo: 129,
    type: 'regular',
    title: { en: 'Quarterly quota policy update', zh: '季度配额策略更新', ja: '四半期クォータ改定' },
    note: { en: 'Reset legacy quota counters globally.', zh: '统一重置旧版额度计数器。', ja: '旧クォータカウンターを一斉リセット。' },
    plans: ['AI Pro', 'AI Ultra'],
  },
  {
    daysAgo: 155,
    type: 'banked',
    title: { en: 'Regional failover credit', zh: '维护补偿顺延额度', ja: 'リージョン切替補填' },
    note: { en: 'Compensated throttling during regional switchover.', zh: '补偿区域节点切换期间的限流消耗。', ja: 'リージョン切替中の制限消費分を補填。' },
    plans: ['AI Pro'],
  },
];

const GROK_HISTORY_OFFSETS: SeedOffsetSpec[] = [
  {
    daysAgo: 2,
    type: 'regular',
    title: {
      en: 'Grok DeepSearch daily quota reset',
      zh: 'Grok DeepSearch 每日配额重置',
      ja: 'Grok DeepSearch 日次クォータリセット',
    },
    note: {
      en: '2-hour chat window and daily DeepSearch / Think allowances refreshed across all tiers.',
      zh: '2 小时滑动对话窗口与每日 DeepSearch / Think 额度在各订阅层级同步刷新。',
      ja: '2時間チャット枠と日次 DeepSearch / Think 枠が全プランで更新されました。',
    },
    plans: ['SuperGrok', 'X Premium+'],
  },
  {
    daysAgo: 7,
    type: 'banked',
    title: {
      en: 'Colossus cluster expansion bonus quota',
      zh: 'Colossus 集群扩容额外放量',
      ja: 'Colossus クラスタ増強による追加枠',
    },
    note: {
      en: 'Temporary 2x Grok-3 reasoning headroom carried forward for active subscribers.',
      zh: 'Colossus 算力扩容后为活跃订阅用户开放临时双倍推理额度并顺延。',
      ja: 'Colossus クラスタ増強に伴いアクティブユーザー向けの2倍推論枠を繰越付与。',
    },
    plans: ['SuperGrok', 'Heavy'],
  },
  {
    daysAgo: 13,
    type: 'regular',
    title: {
      en: 'Regular 2-hour & daily cap refresh',
      zh: '常规周期与每日限额刷新',
      ja: '定期2時間・日次上限リフレッシュ',
    },
    note: {
      en: 'All active Grok Web and X app rate-limit counters cleared.',
      zh: 'Grok Web 端与 X 客户端限流计数器全部归零。',
      ja: 'Grok Web および X アプリの制限カウンターをすべて初期化。',
    },
    plans: ['SuperGrok', 'X Premium+'],
  },
  {
    daysAgo: 22,
    type: 'regular',
    title: {
      en: 'Grok model update usage reset',
      zh: 'Grok 模型升级伴随额度重置',
      ja: 'Grok モデル更新に伴うリセット',
    },
    note: {
      en: 'Reset rolling conversation counters following reasoning model release.',
      zh: '推理模型小版本迭代完成，全量用户限额归零。',
      ja: '推論モデルアップデート完了に伴い全ユーザー枠を初期化。',
    },
    plans: ['SuperGrok', 'X Premium+', 'Heavy'],
  },
  {
    daysAgo: 34,
    type: 'banked',
    title: {
      en: 'Peak traffic throttling credit',
      zh: '高峰期限流补偿配额',
      ja: 'ピーク混雑制限の補填枠',
    },
    note: {
      en: 'Extra Think turns granted after high-load queueing spikes.',
      zh: '针对高并发排队期间的触发限制，自动补发额外深度推理次数。',
      ja: '高負荷キュー発生時の制限に対し、追加の推論回数を自動付与。',
    },
    plans: ['SuperGrok'],
  },
  {
    daysAgo: 46,
    type: 'regular',
    title: {
      en: 'Scheduled DeepSearch quota reset',
      zh: '常规 DeepSearch 额度刷新',
      ja: '定例 DeepSearch 枠リフレッシュ',
    },
    note: {
      en: 'Daily UTC/PST cycle reset completed.',
      zh: '每日周期常规重置完成。',
      ja: '日次定例リセットが完了しました。',
    },
    plans: ['SuperGrok', 'X Premium+'],
  },
  {
    daysAgo: 63,
    type: 'regular',
    title: {
      en: 'xAI API & SuperGrok rate-limit reset',
      zh: 'xAI API 与 SuperGrok 并发重置',
      ja: 'xAI API・SuperGrok 制限リセット',
    },
    note: {
      en: 'Cleared legacy rate-limit flags and restored standard RPM caps.',
      zh: '释放历史限速标记并恢复标准并发阈值。',
      ja: '過去のレート制限フラグを解除し標準RPM上限へ復旧。',
    },
    plans: ['SuperGrok', 'Heavy'],
  },
  {
    daysAgo: 85,
    type: 'banked',
    title: {
      en: 'Weekend SuperGrok rollover allowance',
      zh: '周末 SuperGrok 额外额度顺延',
      ja: '週末 SuperGrok 枠の繰越',
    },
    note: {
      en: 'Unused DeepSearch quota retained into the next 24h cycle.',
      zh: '未耗尽的 DeepSearch 配额顺延至下一周期。',
      ja: '未使用の DeepSearch 枠を翌24時間サイクルへ延長。',
    },
    plans: ['SuperGrok'],
  },
  {
    daysAgo: 112,
    type: 'regular',
    title: {
      en: 'Platform-wide Grok quota reset',
      zh: '全平台 Grok 额度重置',
      ja: 'Grok 全プラットフォームリセット',
    },
    note: {
      en: 'All conversation and Think windows refreshed.',
      zh: '全平台对话与深度推理配额刷新完成。',
      ja: 'すべての対話・推論クォータを更新しました。',
    },
    plans: ['SuperGrok', 'X Premium+'],
  },
  {
    daysAgo: 145,
    type: 'regular',
    title: {
      en: 'Cluster scaling full unlock',
      zh: '集群扩容全员限额解除',
      ja: 'クラスタ増強の全面解除',
    },
    note: {
      en: 'Lifted peak-hour throttling across all Grok accounts.',
      zh: '全面解除高峰期对话速率限制。',
      ja: 'ピーク時の速度制限を全面解除しました。',
    },
    plans: ['SuperGrok', 'X Premium+'],
  },
];

export function generateSeedEvents(nowMs: number): ResetEvent[] {
  const events: ResetEvent[] = [
    {
      id: 'chatgpt-latest',
      providerId: 'chatgpt',
      timestamp: isoHoursAgo(nowMs, 4),
      type: 'regular',
      title: 'Codex global limit reset',
      note: '@thsottiaux confirmed weekly Codex usage limits have been cleared for all Plus, Pro, and Team accounts.',
      titleI18n: {
        en: 'Codex global limit reset',
        zh: 'Codex 限额全量重置',
        ja: 'Codex 利用枠の全面リセット',
      },
      noteI18n: {
        en: '@thsottiaux confirmed weekly Codex usage limits have been cleared for all Plus, Pro, and Team accounts.',
        zh: '@thsottiaux 刚刚确认已为所有 Plus、Pro 与 Team 用户清空本周 Codex 限额计数。',
        ja: '@thsottiaux より Plus・Pro・Team 全ユーザーの週間 Codex 制限カウント初期化が発表されました。',
      },
      sourceHandle: '@thsottiaux',
      sourceUrl: 'https://x.com/thsottiaux',
      affectedPlans: ['Plus', 'Pro', 'Team'],
    },
    {
      id: 'claude-latest',
      providerId: 'claude',
      timestamp: isoHoursAgo(nowMs, 1.5),
      type: 'banked',
      title: 'Claude Code peak throttle rollover credit',
      note: 'Anthropic granted banked bonus quota to Pro and Max subscribers affected by early morning rate-limiting.',
      titleI18n: {
        en: 'Claude Code peak throttle rollover credit',
        zh: 'Claude Code 高峰限流顺延补偿',
        ja: 'Claude Code ピーク制限の繰越補填',
      },
      noteI18n: {
        en: 'Anthropic granted banked bonus quota to Pro and Max subscribers affected by early morning rate-limiting.',
        zh: '针对北美早高峰触发的提前限速，Anthropic 已为 Pro / Max 账号释放额外顺延配额。',
        ja: '早朝ピーク時の早期制限を受けた Pro・Max アカウントに対し、Anthropic が補填枠を付与しました。',
      },
      sourceHandle: '@claudeai',
      sourceUrl: 'https://x.com/claudeai',
      affectedPlans: ['Pro', 'Max'],
    },
    {
      id: 'gemini-latest',
      providerId: 'gemini',
      timestamp: isoHoursAgo(nowMs, 11),
      type: 'regular',
      title: 'Gemini Pro & CLI daily quota refresh',
      note: 'Midnight Pacific Time reset completed—AI Studio and Gemini CLI daily request quotas are back at 100%.',
      titleI18n: {
        en: 'Gemini Pro & CLI daily quota refresh',
        zh: 'Gemini Pro & CLI 每日配额刷新',
        ja: 'Gemini Pro & CLI 日次クォータ更新',
      },
      noteI18n: {
        en: 'Midnight Pacific Time reset completed—AI Studio and Gemini CLI daily request quotas are back at 100%.',
        zh: '太平洋时间 00:00 常规配额重置已生效，AI Studio 与 CLI 每日额度全部恢复满额。',
        ja: '太平洋時間 00:00 の定例リセットが完了し、AI Studio と CLI の日次枠が100%回復しました。',
      },
      sourceHandle: '@GoogleAI',
      sourceUrl: 'https://x.com/GoogleAI',
      affectedPlans: ['Free', 'AI Pro', 'AI Ultra'],
    },
    {
      id: 'grok-latest',
      providerId: 'grok',
      timestamp: isoHoursAgo(nowMs, 6),
      type: 'regular',
      title: 'Grok 2-hour & DeepSearch quota reset',
      note: 'xAI inference capacity stabilized; SuperGrok and X Premium+ rolling 2-hour chat windows and DeepSearch limits refreshed.',
      titleI18n: {
        en: 'Grok 2-hour & DeepSearch quota reset',
        zh: 'Grok 2 小时与 DeepSearch 配额重置',
        ja: 'Grok 2時間・DeepSearch クォータリセット',
      },
      noteI18n: {
        en: 'xAI inference capacity stabilized; SuperGrok and X Premium+ rolling 2-hour chat windows and DeepSearch limits refreshed.',
        zh: 'xAI 推理集群负载回落，SuperGrok 与 X Premium+ 的 2 小时对话窗口及 DeepSearch 配额已恢复标准上限。',
        ja: 'xAI 推論クラスタが安定し、SuperGrok と X Premium+ の2時間チャット枠および DeepSearch 上限が回復しました。',
      },
      sourceHandle: '@grok',
      sourceUrl: 'https://x.com/grok',
      affectedPlans: ['SuperGrok', 'X Premium+', 'Heavy'],
    },
  ];

  const appendHistory = (
    providerId: ResetEvent['providerId'],
    handle: string,
    specs: SeedOffsetSpec[]
  ) => {
    specs.forEach((spec, idx) => {
      events.push({
        id: `${providerId}-hist-${idx + 1}`,
        providerId,
        timestamp: isoDaysAgo(nowMs, spec.daysAgo, (idx * 3 + 8) % 22),
        type: spec.type,
        title: spec.title.en,
        note: spec.note.en,
        titleI18n: spec.title,
        noteI18n: spec.note,
        sourceHandle: handle,
        affectedPlans: spec.plans,
      });
    });
  };

  appendHistory('chatgpt', '@thsottiaux', CHATGPT_HISTORY_OFFSETS);
  appendHistory('claude', '@claudeai', CLAUDE_HISTORY_OFFSETS);
  appendHistory('gemini', '@GoogleAI', GEMINI_HISTORY_OFFSETS);
  appendHistory('grok', '@grok', GROK_HISTORY_OFFSETS);

  return events.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

export const INITIAL_SUBSCRIPTIONS: AlertSubscription[] = [
  {
    id: 'sub-demo-browser',
    channel: 'browser',
    target: 'Browser Push',
    providerIds: ['chatgpt', 'claude', 'gemini'],
    createdAt: new Date(Date.now() - 3 * DAY_MS).toISOString(),
    enabled: true,
  },
];
