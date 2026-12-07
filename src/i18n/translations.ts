import type { Locale, LocalizedString } from '../types/monitor';

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_OPTIONS: {
  id: Locale;
  label: string;
  nativeLabel: string;
  shortCode: string;
  htmlLang: string;
  ogLocale: string;
}[] = [
  { id: 'en', label: 'EN', nativeLabel: 'English', shortCode: 'EN', htmlLang: 'en', ogLocale: 'en_US' },
  { id: 'zh', label: '中文', nativeLabel: '简体中文', shortCode: 'ZH', htmlLang: 'zh_CN', ogLocale: 'zh_CN' },
  { id: 'ja', label: '日本語', nativeLabel: '日本語', shortCode: 'JA', htmlLang: 'ja', ogLocale: 'ja_JP' },
];

export function resolveLocale(input?: string | null): Locale {
  if (!input) return DEFAULT_LOCALE;
  const normalized = input.trim().toLowerCase();
  if (normalized === 'zh' || normalized.startsWith('zh-')) return 'zh';
  if (normalized === 'ja' || normalized.startsWith('ja-')) return 'ja';
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en';
  return DEFAULT_LOCALE;
}

export function pickLocalized(
  fallback: string,
  localized: LocalizedString | undefined,
  locale: Locale
): string {
  if (!localized) return fallback;
  return localized[locale] ?? localized.en ?? fallback;
}

export interface TranslationDictionary {
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  nav: {
    overview: string;
    heatmap: string;
    history: string;
    faq: string;
    alerts: string;
    ariaMainNav: string;
    ariaSkipToContent: string;
    themeGroupLabel: string;
    themeLight: string;
    themeDark: string;
  };
  overview: {
    sectionLabel: string;
    heading: string;
    subtitle: string;
    activeBadge: string;
    noRecord: string;
    regularShort: string;
    bankedShort: string;
    waitingShort: string;
    resetsCountPrefix: string;
    resetsCountSuffix: string;
    watchingSuffix: string;
  };
  hero: {
    sectionSuffix: string;
    channels: {
      browser: string;
      telegram: string;
      email: string;
      webhook: string;
    };
    timezoneGroupLabel: string;
    sourceZonePrefix: string;
    localTimeLabel: string;
    syncButtonLabel: string;
    themeToDarkLabel: string;
    themeToLightLabel: string;
    languageLabel: string;
    latestResetTitleSuffix: string;
    sourcePrefix: string;
    watchingText: string;
    viewOfficialSource: string;
    noRecordYet: string;
    bankedLabel: string;
    regularLabel: string;
    thankedLabel: string;
    thanksLabel: string;
    plansPrefix: string;
    cadencePrefix: string;
    kpiTotalResets: string;
    kpiRegularPrefix: string;
    kpiBankedPrefix: string;
    kpiAvgInterval: string;
    kpiLongestWait: string;
    daysUnit: string;
  };
  heatmap: {
    sectionLabel: string;
    headingAll: string;
    headingSuffix: string;
    legendRegular: string;
    legendBanked: string;
    legendNone: string;
    scopeGroupLabel: string;
    scopeCurrent: string;
    scopeAll: string;
    futureLabel: string;
    recordsUnit: string;
    noResetDay: string;
    hoverPrompt: string;
    rangeSummaryPrefix: string;
    rangeSummarySuffix: string;
    weekdays: Record<number, string>;
  };
  history: {
    sectionLabel: string;
    heading: string;
    countPrefix: string;
    countSuffix: string;
    providerGroupLabel: string;
    allAi: string;
    onlyPrefix: string;
    typeGroupLabel: string;
    allTypes: string;
    regularType: string;
    bankedType: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearchLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    clearFiltersBtn: string;
    colPlatform: string;
    colType: string;
    colDetails: string;
    colPlans: string;
    colTime: string;
    collapseRows: string;
    expandPrefix: string;
    expandSuffix: string;
  };
  faq: {
    sectionLabel: string;
    heading: string;
    subtitle: string;
    cadenceTableTitle: string;
    colProvider: string;
    colSource: string;
    colWindow: string;
    colTimeZone: string;
    items: { question: string; answer: string }[];
  };
  subModal: {
    title: string;
    subtitle: string;
    closeLabel: string;
    channelLabel: string;
    channels: {
      browser: { label: string; helper: string; placeholder: string };
      telegram: { label: string; helper: string; placeholder: string };
      email: { label: string; helper: string; placeholder: string };
      webhook: { label: string; helper: string; placeholder: string };
    };
    targetLabels: {
      email: string;
      telegram: string;
      webhook: string;
    };
    providersLabel: string;
    cancel: string;
    saving: string;
    save: string;
    activeListTitle: string;
    browserTargetName: string;
    deleteLabelPrefix: string;
  };
  notices: {
    subscribedPrefix: string;
    subscribedSuffix: string;
    unsubscribed: string;
    synced: string;
    dismiss: string;
    loadingLabel: string;
    loadErrorFallback: string;
    retry: string;
  };
  footer: {
    tagline: string;
    webhookLink: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en: {
    seo: {
      title: 'Resets.Page – Live ChatGPT, Claude, Gemini & Grok Limit Tracker',
      description:
        'Track live AI usage limit resets for ChatGPT, Codex, Claude, Gemini, and Grok with 26-week heatmaps and instant alerts.',
      keywords:
        'ChatGPT limit reset, Codex reset tracker, Claude 5 hour limit reset, Gemini quota reset, Grok reset monitor, AI usage limits',
    },
    nav: {
      overview: 'Overview',
      heatmap: 'Heatmap',
      history: 'History',
      faq: 'Guide & FAQ',
      alerts: 'Alerts',
      ariaMainNav: 'Primary navigation',
      ariaSkipToContent: 'Skip to main content',
      themeGroupLabel: 'Theme appearance',
      themeLight: 'Light theme',
      themeDark: 'Dark theme',
    },
    overview: {
      sectionLabel: 'Multi-AI live reset overview',
      heading: 'Multi-AI Quota Reset Monitor',
      subtitle: 'Tracking 4 leading AI platforms simultaneously · Select any card to inspect details',
      activeBadge: 'Active',
      noRecord: 'No records',
      regularShort: 'Regular',
      bankedShort: 'Banked',
      waitingShort: 'Waiting',
      resetsCountPrefix: '',
      resetsCountSuffix: ' resets',
      watchingSuffix: ' watching',
    },
    hero: {
      sectionSuffix: 'latest reset status',
      channels: {
        browser: 'Browser',
        telegram: 'Telegram',
        email: 'Email',
        webhook: 'Webhook',
      },
      timezoneGroupLabel: 'Timezone display switch',
      sourceZonePrefix: 'Source',
      localTimeLabel: 'Local time',
      syncButtonLabel: 'Sync latest reset data',
      themeToDarkLabel: 'Switch to dark mode',
      themeToLightLabel: 'Switch to light mode',
      languageLabel: 'Interface language',
      latestResetTitleSuffix: 'Latest Quota Reset',
      sourcePrefix: 'Source',
      watchingText: 'watching now',
      viewOfficialSource: 'Official source',
      noRecordYet: 'No reset recorded yet',
      bankedLabel: 'Banked / Rollover reset',
      regularLabel: 'Regular quota reset',
      thankedLabel: 'Thanked',
      thanksLabel: 'Thanks',
      plansPrefix: 'Plans:',
      cadencePrefix: 'Cadence:',
      kpiTotalResets: 'Total Resets',
      kpiRegularPrefix: 'Regular',
      kpiBankedPrefix: 'Banked',
      kpiAvgInterval: 'Avg. Reset Interval',
      kpiLongestWait: 'Longest Wait',
      daysUnit: 'days',
    },
    heatmap: {
      sectionLabel: 'Historical reset heatmap',
      headingAll: 'All AI Platforms Reset History',
      headingSuffix: 'Reset History',
      legendRegular: 'Regular',
      legendBanked: 'Banked / Bonus',
      legendNone: 'No reset',
      scopeGroupLabel: 'Heatmap scope',
      scopeCurrent: 'Selected AI',
      scopeAll: 'All Platforms',
      futureLabel: 'upcoming date',
      recordsUnit: 'events',
      noResetDay: 'No quota resets recorded on this day',
      hoverPrompt: 'Hover or click any day cell to inspect reset events',
      rangeSummaryPrefix: 'Past 26 weeks:',
      rangeSummarySuffix: 'resets',
      weekdays: { 1: 'Mon', 3: 'Wed', 5: 'Fri' },
    },
    history: {
      sectionLabel: 'Reset event history',
      heading: 'Reset Event Feed',
      countPrefix: '',
      countSuffix: ' events',
      providerGroupLabel: 'Filter by platform',
      allAi: 'All AI',
      onlyPrefix: 'Only ',
      typeGroupLabel: 'Filter by reset type',
      allTypes: 'All types',
      regularType: 'Regular',
      bankedType: 'Banked',
      searchPlaceholder: 'Search events, plans, or source...',
      searchAriaLabel: 'Search reset events',
      clearSearchLabel: 'Clear search query',
      emptyTitle: 'No matching reset events found',
      emptyDesc: 'Try switching the platform filter or clearing your search query.',
      clearFiltersBtn: 'Clear filters',
      colPlatform: 'Platform',
      colType: 'Type',
      colDetails: 'Event Details',
      colPlans: 'Plans',
      colTime: 'Reset Time',
      collapseRows: 'Show fewer events',
      expandPrefix: 'Show all ',
      expandSuffix: ' events',
    },
    faq: {
      sectionLabel: 'AI Reset Cadence Reference & FAQ',
      heading: 'Reset Cadence & Frequently Asked Questions',
      subtitle:
        'Verified quota refresh windows and terminology across ChatGPT / Codex, Claude, Gemini, and Grok.',
      cadenceTableTitle: 'Platform Reset Schedules at a Glance',
      colProvider: 'AI Platform',
      colSource: 'Primary Signal',
      colWindow: 'Typical Reset Window',
      colTimeZone: 'Reference Timezone',
      items: [
        {
          question: 'How often do ChatGPT Codex, Claude, Gemini, and Grok limits reset?',
          answer:
            'ChatGPT / Codex typically refreshes weekly or via early manual resets announced by @thsottiaux after peak load. Claude uses a rolling 5-hour session window paired with weekly Pro/Max quotas. Gemini resets daily limits at midnight Pacific Time (PST/PDT), and Grok uses a 2-hour rolling chat window paired with daily DeepSearch and SuperGrok resets.',
        },
        {
          question: 'What is the difference between a Regular reset and a Banked reset?',
          answer:
            'A Regular reset clears your standard usage counter on a scheduled cadence or global release. A Banked (or bonus rollover) reset happens when a provider restores consumed quota after service outages, latency spikes, or promotional capacity expansions.',
        },
        {
          question: 'How do multi-channel reset alerts work?',
          answer:
            'You can subscribe via Browser notifications, Telegram, Email, or Webhook and choose any combination of AI platforms. Once connected to a backend worker, new verified reset announcements trigger instant notifications to your chosen endpoints.',
        },
      ],
    },
    subModal: {
      title: 'Reset Alert Subscriptions',
      subtitle: 'Choose a delivery channel and the AI platforms you want to monitor',
      closeLabel: 'Close subscription dialog',
      channelLabel: 'Delivery Channel',
      channels: {
        browser: {
          label: 'Browser',
          helper: 'Receive instant desktop push alerts in this browser when selected limits reset.',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: 'Send reset notifications directly to your Telegram handle or group Chat ID.',
          placeholder: 'e.g. @your_handle or 123456789',
        },
        email: {
          label: 'Email',
          helper: 'Receive a concise email digest whenever a monitored AI resets quotas.',
          placeholder: 'e.g. dev@example.com',
        },
        webhook: {
          label: 'Webhook',
          helper: 'Forward JSON reset payloads to Slack, Discord, Lark, or your custom endpoint.',
          placeholder: 'https://hooks.example.com/ai-resets',
        },
      },
      targetLabels: {
        email: 'Email address',
        telegram: 'Telegram username or Chat ID',
        webhook: 'Webhook endpoint URL',
      },
      providersLabel: 'AI Platforms to Monitor',
      cancel: 'Cancel',
      saving: 'Saving...',
      save: 'Save Subscription',
      activeListTitle: 'Active Subscriptions',
      browserTargetName: 'Browser Push',
      deleteLabelPrefix: 'Delete subscription',
    },
    notices: {
      subscribedPrefix: 'Alert subscription saved covering ',
      subscribedSuffix: ' AI platform(s).',
      unsubscribed: 'Subscription removed.',
      synced: 'Synchronized latest reset status across all AI platforms.',
      dismiss: 'Dismiss',
      loadingLabel: 'Loading multi-AI reset monitor',
      loadErrorFallback: 'Failed to load monitoring data. Please try again.',
      retry: 'Retry',
    },
    footer: {
      tagline: 'Resets.Page · Multi-Platform AI Quota Reset Monitor',
      webhookLink: 'Webhook API',
    },
  },
  zh: {
    seo: {
      title: 'Resets.Page — 多平台 AI 额度重置监控（ChatGPT / Claude / Gemini / Grok）',
      description:
        '实时监控 ChatGPT、Codex、Claude、Gemini 与 Grok 的额度重置动态、26 周历史热力图与多渠道重置提醒。',
      keywords:
        'ChatGPT 额度重置, Codex 重置监控, Claude 5小时限流, Gemini 配额刷新, Grok 限额监控',
    },
    nav: {
      overview: '多平台总览',
      heatmap: '重置热力图',
      history: '历史记录',
      faq: '规则与问答',
      alerts: '提醒订阅',
      ariaMainNav: '主导航',
      ariaSkipToContent: '跳转到主要内容',
      themeGroupLabel: '主题外观切换',
      themeLight: '浅色主题',
      themeDark: '深色主题',
    },
    overview: {
      sectionLabel: '多平台 AI 实时状态总览',
      heading: '多平台额度重置监控',
      subtitle: '同时追踪 4 个主流 AI 平台 · 点击卡片切换详情',
      activeBadge: '当前',
      noRecord: '暂无记录',
      regularShort: '常规重置',
      bankedShort: '补偿重置',
      waitingShort: '等待中',
      resetsCountPrefix: '累计 ',
      resetsCountSuffix: ' 次',
      watchingSuffix: ' 在看',
    },
    hero: {
      sectionSuffix: '最新重置状态',
      channels: {
        browser: '浏览器通知',
        telegram: 'Telegram',
        email: '邮件提醒',
        webhook: 'Webhook',
      },
      timezoneGroupLabel: '时区显示切换',
      sourceZonePrefix: '源时区',
      localTimeLabel: '本地时间',
      syncButtonLabel: '同步最新数据',
      themeToDarkLabel: '切换到深色模式',
      themeToLightLabel: '切换到浅色模式',
      languageLabel: '界面语言',
      latestResetTitleSuffix: '最新额度重置',
      sourcePrefix: '监控源',
      watchingText: '人正在关注',
      viewOfficialSource: '查看官方动态',
      noRecordYet: '暂无重置记录',
      bankedLabel: '补偿 / 顺延重置',
      regularLabel: '常规限额重置',
      thankedLabel: '已致谢',
      thanksLabel: '感谢提醒',
      plansPrefix: '适用套餐：',
      cadencePrefix: '重置规律：',
      kpiTotalResets: '累计重置次数',
      kpiRegularPrefix: '常规',
      kpiBankedPrefix: '补偿',
      kpiAvgInterval: '平均重置间隔',
      kpiLongestWait: '最长等待周期',
      daysUnit: '天',
    },
    heatmap: {
      sectionLabel: '历史重置热力图',
      headingAll: '全部 AI 重置历史',
      headingSuffix: '重置历史',
      legendRegular: '常规重置',
      legendBanked: '补偿 / 顺延',
      legendNone: '无重置',
      scopeGroupLabel: '热力图展示范围',
      scopeCurrent: '仅当前 AI',
      scopeAll: '全部平台合并',
      futureLabel: '未来日期',
      recordsUnit: '条记录',
      noResetDay: '当日无额度重置记录',
      hoverPrompt: '悬停或点击日历方块查看当日重置详情',
      rangeSummaryPrefix: '近 26 周共',
      rangeSummarySuffix: '次重置',
      weekdays: { 1: '周一', 3: '周三', 5: '周五' },
    },
    history: {
      sectionLabel: '重置历史记录列表',
      heading: '重置事件流',
      countPrefix: '共 ',
      countSuffix: ' 条记录',
      providerGroupLabel: '平台筛选',
      allAi: '全部 AI',
      onlyPrefix: '仅 ',
      typeGroupLabel: '重置类型筛选',
      allTypes: '全部类型',
      regularType: '常规',
      bankedType: '补偿',
      searchPlaceholder: '搜索事件、套餐或来源...',
      searchAriaLabel: '搜索重置事件',
      clearSearchLabel: '清除搜索关键词',
      emptyTitle: '未找到匹配的重置记录',
      emptyDesc: '尝试切换 AI 平台范围或清空关键词重新检索。',
      clearFiltersBtn: '清除筛选条件',
      colPlatform: '平台',
      colType: '类型',
      colDetails: '事件说明',
      colPlans: '适用套餐',
      colTime: '重置时间',
      collapseRows: '收起部分记录',
      expandPrefix: '展开全部 ',
      expandSuffix: ' 条记录',
    },
    faq: {
      sectionLabel: '各平台重置规律与常见问题',
      heading: '平台重置规律与常见问题',
      subtitle: '汇总 ChatGPT / Codex、Claude、Gemini 与 Grok 的常规配额刷新机制与名词说明。',
      cadenceTableTitle: '主流平台重置周期速览',
      colProvider: 'AI 平台',
      colSource: '核心监控源',
      colWindow: '典型重置周期',
      colTimeZone: '参考时区',
      items: [
        {
          question: 'ChatGPT Codex、Claude、Gemini 和 Grok 通常多久重置一次额度？',
          answer:
            'ChatGPT / Codex 通常按周刷新，或在高峰限流后由 @thsottiaux 发布提前重置公告；Claude 采用 5 小时滑动窗口与周度配额结合；Gemini 在太平洋时间（PST/PDT）午夜 00:00 刷新每日额度；Grok 采用 2 小时滑动对话窗口，并按日刷新 DeepSearch 与 SuperGrok / X Premium+ 配额。',
        },
        {
          question: '「常规重置」和「补偿 / 顺延」有什么区别？',
          answer:
            '常规重置指平台按固定周期或版本发布清零当前消耗计数；补偿/顺延重置指当官方出现 529 过载、排队延迟或集群波动后，向受影响用户额外返还或顺延的配额窗口。',
        },
        {
          question: '如何开启多渠道重置通知提醒？',
          answer:
            '点击上方“浏览器通知”、“Telegram”、“邮件提醒”或“Webhook”按钮，勾选需要关注的 AI 平台即可保存订阅。接入后台监控 Worker 后，一旦捕获新重置将立即触发推送。',
        },
      ],
    },
    subModal: {
      title: '重置提醒订阅',
      subtitle: '选择通知渠道与需要监控的 AI 平台，额度刷新时自动通知',
      closeLabel: '关闭订阅弹窗',
      channelLabel: '通知渠道',
      channels: {
        browser: {
          label: '浏览器通知',
          helper: '通过浏览器桌面推送第一时间提醒所选 AI 平台的额度重置。',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: '接入后端 Bot 后将直接推送至你的 Telegram 账号或群组 Chat ID。',
          placeholder: '例如 @your_handle 或 123456789',
        },
        email: {
          label: '邮件提醒',
          helper: '检测到新重置公告后发送一封简洁的邮件摘要，无多余营销信息。',
          placeholder: '例如 dev@example.com',
        },
        webhook: {
          label: 'Webhook',
          helper: '将重置事件 JSON 推送到飞书、钉钉、Slack 或自建自动化服务。',
          placeholder: 'https://hooks.example.com/ai-resets',
        },
      },
      targetLabels: {
        email: '接收邮箱地址',
        telegram: 'Telegram 用户名或 Chat ID',
        webhook: 'Webhook 回调地址',
      },
      providersLabel: '订阅监控的 AI 平台',
      cancel: '取消',
      saving: '保存中...',
      save: '保存提醒订阅',
      activeListTitle: '已生效的订阅',
      browserTargetName: '当前浏览器推送',
      deleteLabelPrefix: '删除订阅',
    },
    notices: {
      subscribedPrefix: '已开启提醒订阅，覆盖 ',
      subscribedSuffix: ' 个 AI 平台。',
      unsubscribed: '已移除该提醒订阅。',
      synced: '已同步全部平台最新重置状态。',
      dismiss: '关闭',
      loadingLabel: '正在加载监控面板',
      loadErrorFallback: '加载监控数据失败，请稍后重试。',
      retry: '重新加载',
    },
    footer: {
      tagline: 'Resets.Page · 多平台 AI 额度重置追踪看板',
      webhookLink: 'Webhook 接入',
    },
  },
  ja: {
    seo: {
      title: 'Resets.Page – ChatGPT・Claude・Gemini・Grok 利用枠リセット監視',
      description:
        'ChatGPT、Codex、Claude、Gemini、Grok の利用制限リセットをリアルタイムで追跡。26週間の履歴ヒートマップと即時アラートに対応。',
      keywords:
        'ChatGPT リセット, Codex 制限解除, Claude 5時間制限, Gemini クォータ, Grok 監視',
    },
    nav: {
      overview: '概要',
      heatmap: 'ヒートマップ',
      history: '履歴',
      faq: 'ガイド・FAQ',
      alerts: '通知設定',
      ariaMainNav: 'メインナビゲーション',
      ariaSkipToContent: '本文へ移動',
      themeGroupLabel: 'テーマ外観切替',
      themeLight: 'ライトテーマ',
      themeDark: 'ダークテーマ',
    },
    overview: {
      sectionLabel: 'マルチAI リアルタイムリセット概要',
      heading: 'マルチAI 利用枠リセット監視',
      subtitle: '主要4プラットフォームを同時追跡 · カード選択で詳細を表示',
      activeBadge: '選択中',
      noRecord: '記録なし',
      regularShort: '定期',
      bankedShort: '補填',
      waitingShort: '待機中',
      resetsCountPrefix: '計',
      resetsCountSuffix: '回',
      watchingSuffix: '監視中',
    },
    hero: {
      sectionSuffix: '最新のリセット状況',
      channels: {
        browser: 'ブラウザ通知',
        telegram: 'Telegram',
        email: 'メール通知',
        webhook: 'Webhook',
      },
      timezoneGroupLabel: 'タイムゾーン切替',
      sourceZonePrefix: '公式',
      localTimeLabel: '現地時間',
      syncButtonLabel: '最新データを同期',
      themeToDarkLabel: 'ダークモードへ切替',
      themeToLightLabel: 'ライトモードへ切替',
      languageLabel: '表示言語',
      latestResetTitleSuffix: '最新の利用枠リセット',
      sourcePrefix: '監視ソース',
      watchingText: '人が監視中',
      viewOfficialSource: '公式ソース',
      noRecordYet: 'まだリセット記録がありません',
      bankedLabel: '補填・繰越リセット',
      regularLabel: '定期クォータリセット',
      thankedLabel: '感謝済み',
      thanksLabel: 'ありがとう',
      plansPrefix: '対象プラン：',
      cadencePrefix: '周期：',
      kpiTotalResets: '累計リセット回数',
      kpiRegularPrefix: '定期',
      kpiBankedPrefix: '補填',
      kpiAvgInterval: '平均リセット間隔',
      kpiLongestWait: '最長待機期間',
      daysUnit: '日',
    },
    heatmap: {
      sectionLabel: 'リセット履歴ヒートマップ',
      headingAll: '全AIプラットフォーム リセット履歴',
      headingSuffix: 'リセット履歴',
      legendRegular: '定期リセット',
      legendBanked: '補填・繰越',
      legendNone: 'リセットなし',
      scopeGroupLabel: '表示範囲',
      scopeCurrent: '選択中のAI',
      scopeAll: '全プラットフォーム',
      futureLabel: '将来の日付',
      recordsUnit: '件',
      noResetDay: 'この日のリセット記録はありません',
      hoverPrompt: 'セルにカーソルを合わせるかクリックして詳細を確認',
      rangeSummaryPrefix: '過去26週間：計',
      rangeSummarySuffix: '回',
      weekdays: { 1: '月', 3: '水', 5: '金' },
    },
    history: {
      sectionLabel: 'リセットイベント履歴',
      heading: 'リセットイベント一覧',
      countPrefix: '全 ',
      countSuffix: ' 件',
      providerGroupLabel: 'プラットフォーム絞り込み',
      allAi: 'すべて',
      onlyPrefix: '',
      typeGroupLabel: 'リセット種別',
      allTypes: 'すべて',
      regularType: '定期',
      bankedType: '補填',
      searchPlaceholder: 'イベント、プラン、ソースを検索...',
      searchAriaLabel: 'リセットイベントを検索',
      clearSearchLabel: '検索をクリア',
      emptyTitle: '一致するリセット記録がありません',
      emptyDesc: 'プラットフォームや検索キーワードを変更してお試しください。',
      clearFiltersBtn: '条件をクリア',
      colPlatform: 'プラットフォーム',
      colType: '種別',
      colDetails: '詳細',
      colPlans: '対象プラン',
      colTime: 'リセット日時',
      collapseRows: '折りたたむ',
      expandPrefix: '全 ',
      expandSuffix: ' 件を表示',
    },
    faq: {
      sectionLabel: 'AIリセット周期とFAQ',
      heading: 'リセット周期とよくある質問',
      subtitle: 'ChatGPT / Codex、Claude、Gemini、Grok の公式リセット仕様と用語ガイド。',
      cadenceTableTitle: 'プラットフォーム別リセット周期一覧',
      colProvider: 'AI プラットフォーム',
      colSource: '主な監視ソース',
      colWindow: '一般的なリセット周期',
      colTimeZone: '基準タイムゾーン',
      items: [
        {
          question: 'ChatGPT Codex・Claude・Gemini・Grok の制限はどのくらいでリセットされますか？',
          answer:
            'ChatGPT / Codex は主に週次リセットおよび高負荷後の臨時の早期リセットが行われます。Claude は5時間ローリング枠と週次枠を併用しています。Gemini は米国太平洋時間（PST/PDT）の00:00に日次枠が更新され、Grok は2時間ローリング会話枠と日次の DeepSearch / SuperGrok 更新を採用しています。',
        },
        {
          question: '「定期リセット」と「補填・繰越」の違いは何ですか？',
          answer:
            '定期リセットは規定スケジュールや新モデル公開に伴う通常の初期化です。補填・繰越は障害や高遅延発生後に提供元が消費済み枠を返還・延長する特別なリセットを指します。',
        },
        {
          question: '通知アラートはどのように機能しますか？',
          answer:
            'ブラウザ通知、Telegram、メール、Webhook から配信先を選び、監視したいAIプラットフォームを複数指定できます。バックエンドワーカー連携後は即座に通知が送信されます。',
        },
      ],
    },
    subModal: {
      title: 'リセット通知の購読設定',
      subtitle: '通知チャンネルと監視対象のAIプラットフォームを選択してください',
      closeLabel: 'ダイアログを閉じる',
      channelLabel: '通知チャンネル',
      channels: {
        browser: {
          label: 'ブラウザ通知',
          helper: '選択したAIの利用枠がリセットされるとデスクトップ通知でお知らせします。',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: 'Telegram アカウントまたはグループ Chat ID へ通知を送信します。',
          placeholder: '例: @your_handle または 123456789',
        },
        email: {
          label: 'メール通知',
          helper: 'リセット検知時に簡潔なメール通知を送信します。',
          placeholder: '例: dev@example.com',
        },
        webhook: {
          label: 'Webhook',
          helper: 'Slack、Discord、任意の自動化エンドポイントへ JSON を送信します。',
          placeholder: 'https://hooks.example.com/ai-resets',
        },
      },
      targetLabels: {
        email: 'メールアドレス',
        telegram: 'Telegram ユーザー名 / Chat ID',
        webhook: 'Webhook URL',
      },
      providersLabel: '監視するAIプラットフォーム',
      cancel: 'キャンセル',
      saving: '保存中...',
      save: '購読を保存',
      activeListTitle: '有効な通知設定',
      browserTargetName: 'ブラウザプッシュ通知',
      deleteLabelPrefix: '通知設定を削除',
    },
    notices: {
      subscribedPrefix: '通知設定を保存しました（対象: ',
      subscribedSuffix: ' プラットフォーム）。',
      unsubscribed: '通知設定を削除しました。',
      synced: '全AIプラットフォームの最新状況を同期しました。',
      dismiss: '閉じる',
      loadingLabel: '監視ダッシュボードを読み込み中',
      loadErrorFallback: 'データの読み込みに失敗しました。',
      retry: '再読み込み',
    },
    footer: {
      tagline: 'Resets.Page · マルチAI 利用枠リセット監視ダッシュボード',
      webhookLink: 'Webhook 連携',
    },
  },
};
