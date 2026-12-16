import type { Locale, LocalizedString, NotificationChannel, SubscriptionOption } from '../types/monitor';
import { NEW_TRANSLATIONS } from './additionalTranslations';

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
  { id: 'zh', label: '中文', nativeLabel: '简体中文', shortCode: 'ZH', htmlLang: 'zh-Hans', ogLocale: 'zh_CN' },
  { id: 'zh-TW', label: '繁體中文', nativeLabel: '繁體中文', shortCode: 'TW', htmlLang: 'zh-Hant', ogLocale: 'zh_TW' },
  { id: 'ja', label: '日本語', nativeLabel: '日本語', shortCode: 'JA', htmlLang: 'ja', ogLocale: 'ja_JP' },
  { id: 'ko', label: '한국어', nativeLabel: '한국어', shortCode: 'KO', htmlLang: 'ko', ogLocale: 'ko_KR' },
  { id: 'fr', label: 'Français', nativeLabel: 'Français', shortCode: 'FR', htmlLang: 'fr', ogLocale: 'fr_FR' },
  { id: 'es', label: 'Español', nativeLabel: 'Español', shortCode: 'ES', htmlLang: 'es', ogLocale: 'es_ES' },
  { id: 'pt', label: 'Português', nativeLabel: 'Português', shortCode: 'PT', htmlLang: 'pt', ogLocale: 'pt_PT' },
];

export const INTL_LOCALES: Record<Locale, string> = {
  en: 'en-US', zh: 'zh-CN', 'zh-TW': 'zh-TW', ja: 'ja-JP',
  ko: 'ko-KR', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT',
};

export function resolveLocale(input?: string | null): Locale {
  if (!input) return DEFAULT_LOCALE;
  const normalized = input.trim().toLowerCase().replaceAll('_', '-');
  const parts = normalized.split('-');
  if (parts[0] === 'zh') {
    if (parts.includes('hant')) return 'zh-TW';
    if (parts.includes('hans')) return 'zh';
    return parts.some((part) => ['tw', 'hk', 'mo'].includes(part)) ? 'zh-TW' : 'zh';
  }
  const option = LOCALE_OPTIONS.find((item) => item.id === parts[0]);
  if (option) return option.id;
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
    languageSearchPlaceholder: string;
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
    resetAlerts: string;
    channels: Record<SubscriptionOption, string>;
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
    begLabel: string;
    beggedLabel: string;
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
    items: { question: string; answer: string }[];
  };
  subModal: {
    title: string;
    subtitle: string;
    closeLabel: string;
    channelLabel: string;
    groupNumber: string;
    comingSoon: string;
    channels: Record<NotificationChannel, { label: string; helper: string; placeholder: string }>;
    targetLabels: Record<Exclude<NotificationChannel, 'browser'>, string>;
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
    demoNotice: string;
    localDemoNotice: string;
    loadErrorFallback: string;
    retry: string;
  };
  footer: {
    tagline: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  ...NEW_TRANSLATIONS,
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
      languageSearchPlaceholder: 'Search languages...',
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
      resetAlerts: 'Reset Alerts',
      channels: {
        browser: 'Browser',
        telegram: 'Telegram',
        qq: 'QQ Group',
        feishu: 'Feishu',
        dingtalk: 'DingTalk',
        slack: 'Slack',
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
      begLabel: 'Beg',
      beggedLabel: 'Begged',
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
      sectionLabel: 'Frequently asked questions',
      heading: 'FAQ',
      items: [
        {
          question: 'How often do ChatGPT Codex, Claude, Gemini, and Grok limits reset?',
          answer:
            'ChatGPT / Codex refreshes weekly or via early peak-load resets (@thsottiaux). Claude uses a 5-hour rolling window plus weekly Pro/Max quotas. Gemini resets daily at midnight Pacific Time, and Grok uses a 2-hour rolling chat window with daily DeepSearch resets.',
        },
        {
          question: 'How do multi-channel reset alerts work?',
          answer:
            'Choose the AI platforms you want to track in Browser alerts, or join the Telegram channel or QQ group for all updates.',
        },
      ],
    },
    subModal: {
      title: 'Reset Alert Subscriptions',
      subtitle: 'Browser alerts use Web Push.',
      groupNumber: 'Group ID',
      comingSoon: 'Coming soon',
      closeLabel: 'Close subscription dialog',
      channelLabel: 'Delivery Channel',
      channels: {
        browser: {
          label: 'Browser',
          helper: 'Receive system notifications for new real reset records on your selected platforms.',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: 'Send reset notifications directly to your Telegram handle or group Chat ID.',
          placeholder: 'e.g. @your_handle or 123456789',
        },
        feishu: {
          label: 'Feishu',
          helper: 'Save your Feishu bot Webhook URL for reset alerts.',
          placeholder: 'https://open.feishu.cn/open-apis/bot/v2/hook/...',
        },
        dingtalk: {
          label: 'DingTalk',
          helper: 'Save your DingTalk bot Webhook URL for reset alerts.',
          placeholder: 'https://oapi.dingtalk.com/robot/send?access_token=...',
        },
        slack: {
          label: 'Slack',
          helper: 'Save your Slack Incoming Webhook URL for reset alerts.',
          placeholder: 'https://hooks.slack.com/services/...',
        },
      },
      targetLabels: {
        telegram: 'Telegram username or Chat ID',
        feishu: 'Feishu bot Webhook URL',
        dingtalk: 'DingTalk bot Webhook URL',
        slack: 'Slack Incoming Webhook URL',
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
      demoNotice: 'Demo data: reset records and viewer counts are fixed examples. Demo records do not trigger browser notifications.',
      localDemoNotice: 'Local demo mode: showing sample data. Likes and other channel preferences are saved locally; browser push requires the backend. Use Sync to reconnect.',
      loadErrorFallback: 'Failed to load monitoring data. Please try again.',
      retry: 'Retry',
    },
    footer: {
      tagline: 'Resets.Page',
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
      languageSearchPlaceholder: '搜索语言...',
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
      resetAlerts: '重置提醒',
      channels: {
        browser: '浏览器',
        telegram: 'Telegram',
        qq: 'QQ群',
        feishu: '飞书',
        dingtalk: '钉钉',
        slack: 'Slack',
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
      begLabel: '求重置',
      beggedLabel: '已求重置',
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
      sectionLabel: '常见问题',
      heading: '问答',
      items: [
        {
          question: 'ChatGPT Codex、Claude、Gemini 和 Grok 多久重置一次额度？',
          answer:
            'ChatGPT / Codex 按周刷新或由 @thsottiaux 提前重置；Claude 为 5 小时滑动窗口加周度限额；Gemini 在太平洋时间午夜刷新；Grok 为 2 小时滑动对话窗口及每日 DeepSearch 刷新。',
        },
        {
          question: '如何开启重置通知提醒？',
          answer:
            '点击「浏览器」选择要关注的 AI 平台，或加入 Telegram 频道、QQ群接收所有平台的重置提醒。',
        },
      ],
    },
    subModal: {
      title: '重置提醒订阅',
      subtitle: '浏览器提醒通过 Web Push 发送。',
      groupNumber: '群号：',
      comingSoon: '即将支持',
      closeLabel: '关闭订阅弹窗',
      channelLabel: '通知渠道',
      channels: {
        browser: {
          label: '浏览器通知',
          helper: '所选平台出现新的真实重置记录时，通过系统通知提醒。',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: '接入后端 Bot 后将直接推送至你的 Telegram 账号或群组 Chat ID。',
          placeholder: '例如 @your_handle 或 123456789',
        },
        feishu: {
          label: '飞书',
          helper: '填写飞书群自定义机器人的 Webhook 地址，保存重置提醒配置。',
          placeholder: 'https://open.feishu.cn/open-apis/bot/v2/hook/...',
        },
        dingtalk: {
          label: '钉钉',
          helper: '填写钉钉群自定义机器人的 Webhook 地址，保存重置提醒配置。',
          placeholder: 'https://oapi.dingtalk.com/robot/send?access_token=...',
        },
        slack: {
          label: 'Slack',
          helper: '填写 Slack Incoming Webhook 地址，保存重置提醒配置。',
          placeholder: 'https://hooks.slack.com/services/...',
        },
      },
      targetLabels: {
        telegram: 'Telegram 用户名或 Chat ID',
        feishu: '飞书机器人 Webhook 地址',
        dingtalk: '钉钉机器人 Webhook 地址',
        slack: 'Slack Incoming Webhook 地址',
      },
      providersLabel: '订阅监控的 AI 平台',
      cancel: '取消',
      saving: '保存中...',
      save: '保存提醒订阅',
      activeListTitle: '已保存的订阅',
      browserTargetName: '当前浏览器推送',
      deleteLabelPrefix: '删除订阅',
    },
    notices: {
      subscribedPrefix: '已保存订阅配置，覆盖 ',
      subscribedSuffix: ' 个 AI 平台。',
      unsubscribed: '已移除该提醒订阅。',
      synced: '已同步全部平台最新重置状态。',
      dismiss: '关闭',
      loadingLabel: '正在加载监控面板',
      demoNotice: '演示模式：重置记录和在线人数为固定示例数据。演示记录不会触发浏览器通知。',
      localDemoNotice: '本地演示模式：正在展示示例数据，点赞和其他渠道配置保存在当前浏览器；浏览器推送需要连接后端。点击同步可重连。',
      loadErrorFallback: '加载监控数据失败，请稍后重试。',
      retry: '重新加载',
    },
    footer: {
      tagline: 'Resets.Page',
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
      languageSearchPlaceholder: '言語を検索...',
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
      resetAlerts: 'リセット通知',
      channels: {
        browser: 'ブラウザ',
        telegram: 'Telegram',
        qq: 'QQグループ',
        feishu: 'Feishu',
        dingtalk: 'DingTalk',
        slack: 'Slack',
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
      begLabel: 'リセット希望',
      beggedLabel: '希望済み',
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
      sectionLabel: 'よくある質問',
      heading: 'FAQ',
      items: [
        {
          question: 'ChatGPT Codex・Claude・Gemini・Grok の制限はどのくらいでリセットされますか？',
          answer:
            'ChatGPT / Codex は週次または高負荷後の早期リセット、Claude は5時間ローリング枠＋週次枠、Gemini は太平洋時間00:00の日次更新、Grok は2時間ローリング枠＋日次 DeepSearch 更新です。',
        },
        {
          question: '通知アラートはどのように機能しますか？',
          answer:
            'ブラウザ通知で対象の AI を選ぶか、Telegram チャンネルまたは QQ グループに参加して全プラットフォームの通知を受け取れます。',
        },
      ],
    },
    subModal: {
      title: 'リセット通知の購読設定',
      subtitle: 'ブラウザ通知は Web Push で配信します。',
      groupNumber: 'グループ番号',
      comingSoon: '近日対応予定',
      closeLabel: 'ダイアログを閉じる',
      channelLabel: '通知チャンネル',
      channels: {
        browser: {
          label: 'ブラウザ通知',
          helper: '選択したプラットフォームの新しい実際のリセット記録をシステム通知でお知らせします。',
          placeholder: '',
        },
        telegram: {
          label: 'Telegram',
          helper: 'Telegram アカウントまたはグループ Chat ID へ通知を送信します。',
          placeholder: '例: @your_handle または 123456789',
        },
        feishu: {
          label: 'Feishu',
          helper: 'リセット通知用の Feishu ボットの Webhook URL を保存します。',
          placeholder: 'https://open.feishu.cn/open-apis/bot/v2/hook/...',
        },
        dingtalk: {
          label: 'DingTalk',
          helper: 'リセット通知用の DingTalk ボットの Webhook URL を保存します。',
          placeholder: 'https://oapi.dingtalk.com/robot/send?access_token=...',
        },
        slack: {
          label: 'Slack',
          helper: 'リセット通知用の Slack Incoming Webhook URL を保存します。',
          placeholder: 'https://hooks.slack.com/services/...',
        },
      },
      targetLabels: {
        telegram: 'Telegram ユーザー名 / Chat ID',
        feishu: 'Feishu ボットの Webhook URL',
        dingtalk: 'DingTalk ボットの Webhook URL',
        slack: 'Slack Incoming Webhook URL',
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
      demoNotice: 'デモデータ：リセット履歴と閲覧者数は固定サンプルです。デモ記録のブラウザ通知は送信しません。',
      localDemoNotice: 'ローカルデモ：サンプルを表示しています。感謝と他のチャンネル設定はブラウザに保存します。Web Push はサーバー接続が必要です。同期で再接続できます。',
      loadErrorFallback: 'データの読み込みに失敗しました。',
      retry: '再読み込み',
    },
    footer: {
      tagline: 'Resets.Page',
    },
  },
};
