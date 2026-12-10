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
    thankedLabel: string;
    thanksLabel: string;
    plansPrefix: string;
    cadencePrefix: string;
    kpiTotalResets: string;
    kpiAvgInterval: string;
    kpiLongestWait: string;
    daysUnit: string;
  };
  heatmap: {
    sectionLabel: string;
    headingAll: string;
    headingSuffix: string;
    legendReset: string;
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
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearchLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    clearFiltersBtn: string;
    colPlatform: string;
    colDetails: string;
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
      title: 'Resets.Page – All AI Resets, on One Page | ChatGPT, Claude, Gemini & Grok',
      description:
        'All AI resets, on one page. Track live usage limit resets for ChatGPT, Codex, Claude, Gemini, and Grok with 26-week heatmaps and instant alerts.',
      keywords:
        'ChatGPT limit reset, Codex reset tracker, Claude 5 hour limit reset, Gemini quota reset, Grok reset monitor, AI usage limits',
    },
    nav: {
      overview: 'Overview',
      heatmap: 'Heatmap',
      history: 'History',
      faq: 'FAQ',
      alerts: 'Alerts',
      ariaMainNav: 'Primary navigation',
      ariaSkipToContent: 'Skip to main content',
      themeGroupLabel: 'Theme appearance',
      themeLight: 'Light theme',
      themeDark: 'Dark theme',
    },
    overview: {
      sectionLabel: 'Multi-AI live reset overview',
      heading: 'AI Quota Resets',
      subtitle: 'All AI resets, on one page.',
      activeBadge: 'Active',
      noRecord: 'No records',
      watchingSuffix: '',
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
      localTimeLabel: 'Local',
      syncButtonLabel: 'Sync latest reset data',
      themeToDarkLabel: 'Switch to dark mode',
      themeToLightLabel: 'Switch to light mode',
      languageLabel: 'Interface language',
      latestResetTitleSuffix: 'Latest Reset',
      sourcePrefix: 'Source',
      watchingText: 'watching',
      viewOfficialSource: 'Source',
      noRecordYet: 'No reset recorded yet',
      thankedLabel: 'Thanked',
      thanksLabel: 'Thanks',
      plansPrefix: '',
      cadencePrefix: '',
      kpiTotalResets: 'Total Resets',
      kpiAvgInterval: 'Avg. Interval',
      kpiLongestWait: 'Longest Wait',
      daysUnit: 'days',
    },
    heatmap: {
      sectionLabel: 'Historical reset heatmap',
      headingAll: 'All Platforms',
      headingSuffix: 'History',
      legendReset: 'Reset',
      legendNone: 'None',
      scopeGroupLabel: 'Heatmap scope',
      scopeCurrent: 'Selected',
      scopeAll: 'All',
      futureLabel: 'upcoming date',
      recordsUnit: 'events',
      noResetDay: 'No resets on this day',
      hoverPrompt: 'Select a day to inspect events',
      rangeSummaryPrefix: '26w:',
      rangeSummarySuffix: 'resets',
      weekdays: { 1: 'Mon', 3: 'Wed', 5: 'Fri' },
    },
    history: {
      sectionLabel: 'Reset event history',
      heading: 'Recent Resets',
      countPrefix: '',
      countSuffix: '',
      providerGroupLabel: 'Filter by platform',
      allAi: 'All',
      onlyPrefix: '',
      searchPlaceholder: 'Search...',
      searchAriaLabel: 'Search reset events',
      clearSearchLabel: 'Clear search query',
      emptyTitle: 'No matching resets',
      emptyDesc: 'Try adjusting your filter or search.',
      clearFiltersBtn: 'Reset filters',
      colPlatform: 'Platform',
      colDetails: 'Event',
      colTime: 'Time',
      collapseRows: 'Show fewer',
      expandPrefix: 'Show all ',
      expandSuffix: '',
    },
    faq: {
      sectionLabel: 'AI Reset Cadence Reference & FAQ',
      heading: 'Schedules & FAQ',
      subtitle: '',
      cadenceTableTitle: '',
      colProvider: 'Platform',
      colSource: 'Source',
      colWindow: 'Cadence',
      colTimeZone: 'Timezone',
      items: [
        {
          question: 'How often do ChatGPT Codex, Claude, Gemini, and Grok limits reset?',
          answer:
            'ChatGPT / Codex refreshes weekly or via early peak-load resets (@thsottiaux). Claude uses a 5-hour rolling window plus weekly Pro/Max quotas. Gemini resets daily at midnight Pacific Time, and Grok uses a 2-hour rolling chat window with daily DeepSearch resets.',
        },
        {
          question: 'How do multi-channel reset alerts work?',
          answer:
            'Subscribe via Browser, Telegram, Email, or Webhook and pick the AI platforms you want to track.',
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
      tagline: 'Resets.Page',
      webhookLink: 'Webhook',
    },
  },
  zh: {
    seo: {
      title: 'Resets.Page — 所有 AI 重置，一页掌握（ChatGPT / Claude / Gemini / Grok）',
      description:
        '所有 AI 重置，一页掌握。实时追踪 ChatGPT、Codex、Claude、Gemini 与 Grok 的额度重置动态、26 周热力图与多渠道提醒。',
      keywords:
        'ChatGPT 额度重置, Codex 重置监控, Claude 5小时限流, Gemini 配额刷新, Grok 限额监控',
    },
    nav: {
      overview: '总览',
      heatmap: '热力图',
      history: '记录',
      faq: '问答',
      alerts: '订阅',
      ariaMainNav: '主导航',
      ariaSkipToContent: '跳转到主要内容',
      themeGroupLabel: '主题外观切换',
      themeLight: '浅色主题',
      themeDark: '深色主题',
    },
    overview: {
      sectionLabel: '多平台 AI 实时状态总览',
      heading: 'AI 额度重置',
      subtitle: '所有 AI 重置，一页掌握',
      activeBadge: '当前',
      noRecord: '暂无记录',
      watchingSuffix: '',
    },
    hero: {
      sectionSuffix: '最新重置状态',
      channels: {
        browser: '浏览器',
        telegram: 'Telegram',
        email: '邮件',
        webhook: 'Webhook',
      },
      timezoneGroupLabel: '时区显示切换',
      sourceZonePrefix: '源时区',
      localTimeLabel: '本地',
      syncButtonLabel: '同步最新数据',
      themeToDarkLabel: '切换到深色模式',
      themeToLightLabel: '切换到浅色模式',
      languageLabel: '界面语言',
      latestResetTitleSuffix: '最新重置',
      sourcePrefix: '源',
      watchingText: '关注',
      viewOfficialSource: '官方源',
      noRecordYet: '暂无重置记录',
      thankedLabel: '已感谢',
      thanksLabel: '感谢',
      plansPrefix: '',
      cadencePrefix: '',
      kpiTotalResets: '累计重置',
      kpiAvgInterval: '平均间隔',
      kpiLongestWait: '最长等待',
      daysUnit: '天',
    },
    heatmap: {
      sectionLabel: '历史重置热力图',
      headingAll: '全部平台',
      headingSuffix: '历史',
      legendReset: '有重置',
      legendNone: '无',
      scopeGroupLabel: '热力图展示范围',
      scopeCurrent: '当前',
      scopeAll: '全部',
      futureLabel: '未来日期',
      recordsUnit: '条',
      noResetDay: '当日无重置记录',
      hoverPrompt: '点击日期查看重置详情',
      rangeSummaryPrefix: '近 26 周:',
      rangeSummarySuffix: '次',
      weekdays: { 1: '周一', 3: '周三', 5: '周五' },
    },
    history: {
      sectionLabel: '重置历史记录列表',
      heading: '重置记录',
      countPrefix: '',
      countSuffix: ' 条',
      providerGroupLabel: '平台筛选',
      allAi: '全部',
      onlyPrefix: '',
      searchPlaceholder: '搜索...',
      searchAriaLabel: '搜索重置事件',
      clearSearchLabel: '清除搜索关键词',
      emptyTitle: '无匹配记录',
      emptyDesc: '可切换筛选条件或清空关键词。',
      clearFiltersBtn: '重置筛选',
      colPlatform: '平台',
      colDetails: '事件',
      colTime: '时间',
      collapseRows: '收起',
      expandPrefix: '展开全部 ',
      expandSuffix: '',
    },
    faq: {
      sectionLabel: '各平台重置规律与常见问题',
      heading: '周期与问答',
      subtitle: '',
      cadenceTableTitle: '',
      colProvider: '平台',
      colSource: '监控源',
      colWindow: '重置周期',
      colTimeZone: '时区',
      items: [
        {
          question: 'ChatGPT Codex、Claude、Gemini 和 Grok 多久重置一次额度？',
          answer:
            'ChatGPT / Codex 按周刷新或由 @thsottiaux 提前重置；Claude 为 5 小时滑动窗口加周度限额；Gemini 在太平洋时间午夜刷新；Grok 为 2 小时滑动对话窗口及每日 DeepSearch 刷新。',
        },
        {
          question: '如何开启重置通知提醒？',
          answer:
            '点击上方浏览器、Telegram、邮件或 Webhook 按钮，勾选关注平台即可订阅。',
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
      tagline: 'Resets.Page',
      webhookLink: 'Webhook',
    },
  },
  ja: {
    seo: {
      title: 'Resets.Page – すべての AI リセットを、1ページで。（ChatGPT・Claude・Gemini・Grok）',
      description:
        'すべての AI リセットを、1ページで。ChatGPT、Codex、Claude、Gemini、Grok の利用制限リセットをリアルタイム追跡。',
      keywords:
        'ChatGPT リセット, Codex 制限解除, Claude 5時間制限, Gemini クォータ, Grok 監視',
    },
    nav: {
      overview: '概要',
      heatmap: 'ヒートマップ',
      history: '履歴',
      faq: 'FAQ',
      alerts: '通知',
      ariaMainNav: 'メインナビゲーション',
      ariaSkipToContent: '本文へ移動',
      themeGroupLabel: 'テーマ外観切替',
      themeLight: 'ライトテーマ',
      themeDark: 'ダークテーマ',
    },
    overview: {
      sectionLabel: 'マルチAI リアルタイムリセット概要',
      heading: 'AI 利用枠リセット',
      subtitle: 'すべての AI リセットを、1ページで。',
      activeBadge: '選択中',
      noRecord: '記録なし',
      watchingSuffix: '',
    },
    hero: {
      sectionSuffix: '最新のリセット状況',
      channels: {
        browser: 'ブラウザ',
        telegram: 'Telegram',
        email: 'メール',
        webhook: 'Webhook',
      },
      timezoneGroupLabel: 'タイムゾーン切替',
      sourceZonePrefix: '公式',
      localTimeLabel: '現地',
      syncButtonLabel: '最新データを同期',
      themeToDarkLabel: 'ダークモードへ切替',
      themeToLightLabel: 'ライトモードへ切替',
      languageLabel: '表示言語',
      latestResetTitleSuffix: '最新リセット',
      sourcePrefix: 'ソース',
      watchingText: '監視中',
      viewOfficialSource: '公式',
      noRecordYet: '記録なし',
      thankedLabel: '感謝済み',
      thanksLabel: 'ありがとう',
      plansPrefix: '',
      cadencePrefix: '',
      kpiTotalResets: '累計リセット',
      kpiAvgInterval: '平均間隔',
      kpiLongestWait: '最長待機',
      daysUnit: '日',
    },
    heatmap: {
      sectionLabel: 'リセット履歴ヒートマップ',
      headingAll: '全プラットフォーム',
      headingSuffix: '履歴',
      legendReset: 'リセットあり',
      legendNone: 'なし',
      scopeGroupLabel: '表示範囲',
      scopeCurrent: '選択中',
      scopeAll: 'すべて',
      futureLabel: '将来の日付',
      recordsUnit: '件',
      noResetDay: 'この日の記録はありません',
      hoverPrompt: '日付を選択して詳細を表示',
      rangeSummaryPrefix: '過去26週:',
      rangeSummarySuffix: '回',
      weekdays: { 1: '月', 3: '水', 5: '金' },
    },
    history: {
      sectionLabel: 'リセットイベント履歴',
      heading: 'リセット履歴',
      countPrefix: '',
      countSuffix: ' 件',
      providerGroupLabel: 'プラットフォーム絞り込み',
      allAi: 'すべて',
      onlyPrefix: '',
      searchPlaceholder: '検索...',
      searchAriaLabel: 'リセットイベントを検索',
      clearSearchLabel: '検索をクリア',
      emptyTitle: '一致する記録がありません',
      emptyDesc: '条件やキーワードを変更してください。',
      clearFiltersBtn: 'リセット',
      colPlatform: 'プラットフォーム',
      colDetails: 'イベント',
      colTime: '日時',
      collapseRows: '折りたたむ',
      expandPrefix: '全 ',
      expandSuffix: ' 件',
    },
    faq: {
      sectionLabel: 'AIリセット周期とFAQ',
      heading: '周期・FAQ',
      subtitle: '',
      cadenceTableTitle: '',
      colProvider: 'プラットフォーム',
      colSource: 'ソース',
      colWindow: 'リセット周期',
      colTimeZone: 'タイムゾーン',
      items: [
        {
          question: 'ChatGPT Codex・Claude・Gemini・Grok の制限はどのくらいでリセットされますか？',
          answer:
            'ChatGPT / Codex は週次または高負荷後の早期リセット、Claude は5時間ローリング枠＋週次枠、Gemini は太平洋時間00:00の日次更新、Grok は2時間ローリング枠＋日次 DeepSearch 更新です。',
        },
        {
          question: '通知アラートはどのように機能しますか？',
          answer:
            'ブラウザ、Telegram、メール、Webhook から通知先を選び、監視したいAIを指定して保存できます。',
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
      tagline: 'Resets.Page',
      webhookLink: 'Webhook',
    },
  },
};
