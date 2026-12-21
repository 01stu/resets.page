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
    themeSystem: string;
    themeAuto: string;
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
    nudge: string;
    nudged: string;
    nudgeError: string;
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
      title: 'AI Reset Tracker for Codex, Claude, Gemini and Grok | Resets.Page',
      description:
        'Track public quota reset announcements for Codex, Claude, Gemini and Grok. Subscribe to alerts via your browser, Telegram, QQ groups and more.',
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
      themeSystem: 'System',
      themeAuto: 'Auto theme',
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
        email: 'Email',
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
          question: 'Is the reset time on Resets.Page the time my quota renews?',
          answer: 'Resets.Page shows when a provider posted an announcement or when the community observed a reset. Your personal renewal time depends on your account. Check the usage screen in the product you use.',
        },
        {
          question: 'How can I get reset alerts for just one provider?',
          answer: 'Choose Browser under Reset alerts, select the provider and allow notifications. To follow all four providers, join the Telegram channel or QQ group.',
        },
        {
          question: 'Did Codex, Claude, Gemini or Grok reset today?',
          answer: 'Select a provider to see whether we recorded a new reset post today in UTC. Open the original post to check which plans it covers. A personal quota can renew without a public announcement.',
        },
        {
          question: 'What is the difference between an immediate reset and a Banked Reset?',
          answer: 'An immediate reset restores eligible usage automatically. A Banked Reset gives you a reset to redeem yourself. We record it on the day it is issued, even if you use it later.',
        },
        {
          question: 'Can the reset heatmap predict the next reset?',
          answer: 'No. The 26-week heatmap shows past events. The monthly archive lets you compare the gaps between records for one provider. Those gaps do not tell you when a provider will announce another reset.',
        },
      ],
    },
    subModal: {
      title: 'Reset Alert Subscriptions',
      subtitle: 'Browser alerts use Web Push.',
      groupNumber: 'Group ID',
      comingSoon: 'Coming soon',
      nudge: 'Give us a nudge',
      nudged: 'Nudged',
      nudgeError: 'Couldn’t update the count. Try again.',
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
      tagline: 'Independent AI quota reset tracker',
    },
  },
  zh: {
    seo: {
      title: 'AI 额度重置追踪与历史记录 | Codex、Claude、Gemini、Grok',
      description:
        '追踪 Codex、Claude、Gemini 和 Grok 的公开额度重置公告，你也可以通过浏览器、Telegram、QQ群组等订阅提醒',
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
      themeSystem: '跟随系统',
      themeAuto: '自动主题',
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
        email: '邮件',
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
      heading: '常见问题',
      items: [
        {
          question: 'Resets.Page 上的重置时间就是我的额度恢复时间吗？',
          answer: '不一定。这里记录的是平台发布公告的时间，或标明的社区观察时间。你的额度何时恢复，取决于账号当前的用量和套餐，请在对应产品的用量页查看。',
        },
        {
          question: '怎么只接收某个平台的额度重置提醒？',
          answer: '在「重置提醒」里点击「浏览器」，只勾选你关注的平台，并允许浏览器发送通知。想同时接收四个平台的消息，也可以加入 Telegram 频道或 QQ 群。',
        },
        {
          question: '怎么看 Codex、Claude、Gemini 和 Grok 今天有没有重置？',
          answer: '选择想查的平台，页面顶部会显示今天（UTC）是否收录了新的重置公告。打开原帖可以核对适用套餐。即使没有新公告，个人额度也可能按原定时间恢复。',
        },
        {
          question: '立即重置和手动重置（Banked Reset）有什么区别？',
          answer: '立即重置由平台自动恢复适用账号的额度。手动重置是平台发给你的一次重置机会，需要你自己使用。本站按发放时间记录这次机会，即使你过几天才使用。',
        },
        {
          question: '能用历史热力图预测下次额度重置吗？',
          answer: '不能。热力图展示过去 26 周的重置记录，按月归档可以看出同一平台两次公告之间隔了多久。历史平均间隔无法确定下一次公告的日期。',
        },
      ],
    },
    subModal: {
      title: '重置提醒订阅',
      subtitle: '浏览器提醒通过 Web Push 发送。',
      groupNumber: '群号：',
      comingSoon: '即将支持',
      nudge: '催促一下',
      nudged: '已催促',
      nudgeError: '计数更新失败，请重试。',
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
      tagline: '独立的 AI 额度重置追踪平台',
    },
  },
  ja: {
    seo: {
      title: 'AI 利用制限のリセット履歴 | Codex・Claude・Gemini・Grok',
      description:
        'Codex、Claude、Gemini、Grok の利用制限のリセットに関する公開告知を追跡できます。ブラウザ、Telegram、QQグループなどで通知を受け取ることもできます。',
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
      themeSystem: 'システム設定',
      themeAuto: '自動テーマ',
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
        email: 'メール',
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
          question: '表示されるリセット時刻は何を示していますか？',
          answer: '時刻は告知またはコミュニティの観測時点です。投稿を AI で分類し、可能な限り原文にリンクします。実施中と完了の記録を履歴に、予定は別に表示します。個人の利用枠は各サービスで確認してください。',
        },
        {
          question: '特定のサービスだけリセット通知を受け取れますか？',
          answer: 'ブラウザ通知で対象のサービスを選び、通知を許可してください。全サービスの通知は Telegram チャンネルまたは QQ グループで受け取れます。',
        },
        {
          question: 'Codex、Claude、Gemini、Grok で今日リセットがありましたか？',
          answer: 'サービスを選ぶと、本日（UTC）の告知の有無が表示されます。元の投稿で対象プランを確認してください。個人の利用枠は告知がなくても更新されることがあります。',
        },
        {
          question: '即時リセットと Banked Reset の違いは何ですか？',
          answer: '即時リセットでは対象の利用枠が自動的に戻ります。Banked Reset は自分で使うリセット枠です。履歴には実際に使った日ではなく付与日を記録します。',
        },
        {
          question: 'ヒートマップから次のリセットを予測できますか？',
          answer: '予測できません。ヒートマップでは過去 26 週間の記録、月別履歴ではサービスごとの平均間隔を確認できます。次の告知日を算出することはできません。',
        },
      ],
    },
    subModal: {
      title: 'リセット通知の購読設定',
      subtitle: 'ブラウザ通知は Web Push で配信します。',
      groupNumber: 'グループ番号',
      comingSoon: '近日対応予定',
      nudge: '対応をリクエスト',
      nudged: 'リクエスト済み',
      nudgeError: '件数を更新できませんでした。もう一度お試しください。',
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
      tagline: 'AI 利用枠のリセットを追跡する独立サイト',
    },
  },
};
