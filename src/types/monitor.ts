export type Locale = 'en' | 'zh' | 'zh-TW' | 'ja' | 'ko' | 'fr' | 'es' | 'pt' | 'ru';

export type AIProviderId = 'chatgpt' | 'claude' | 'gemini' | 'grok';

export type ResetType = 'regular' | 'banked';

export type TimeZoneMode = 'local' | 'source';

export type UpcomingChannel = 'feishu' | 'dingtalk' | 'slack';
export type ChannelNudgeState = { count: number; nudged: boolean };
export type NotificationChannel = 'browser' | 'telegram' | UpcomingChannel;
export type SubscriptionOption = NotificationChannel | 'email' | 'qq';
export type SubscriptionDialogChannel = Exclude<SubscriptionOption, 'telegram'>;

export interface LocalizedString {
  en: string;
  zh: string;
  ja: string;
  'zh-TW'?: string;
  ko?: string;
  fr?: string;
  es?: string;
  pt?: string;
  ru?: string;
}

export interface ResetEvent {
  id: string;
  providerId: AIProviderId;
  timestamp: string; // ISO-8601 UTC string
  type: ResetType;
  title: string;
  note: string;
  titleI18n?: LocalizedString;
  noteI18n?: LocalizedString;
  sourceHandle: string;
  sourceUrl?: string;
  sourceType?: 'x_post' | 'observed';
  affectedPlans: string[];
  classification?: 'llm';
  executionStatus?: 'completed' | 'in_progress';
  completedAt?: string;
  notificationEligible?: boolean;
}

export interface AIProvider {
  id: AIProviderId;
  name: string;
  productName: string;
  company: string;
  description: string;
  descriptionI18n?: LocalizedString;
  sourceHandle: string;
  additionalSourceHandles?: string[];
  sourceLabel: string;
  sourceTimeZone: string;
  sourceTimeZoneLabel: string;
  accentHex: string;
  thanksCount: number;
  begCount: number;
  onlineWatchers: number;
  resetCadenceHint: string;
  resetCadenceHintI18n?: LocalizedString;
  dataMode?: 'live' | 'demo' | 'pending';
}

export interface ProviderStats {
  totalResets: number;
  regularCount: number;
  bankedCount: number;
  avgIntervalDays: number | null;
  longestWaitDays: number | null;
  latestEvent: ResetEvent | null;
}

export interface HeatmapDayCell {
  dateKey: string; // YYYY-MM-DD in local calendar
  date: Date;
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  events: ResetEvent[];
  primaryType: ResetType | 'mixed' | 'none';
  regularCount: number;
  bankedCount: number;
  count: number;
  isFuture: boolean;
}

export interface HeatmapMonthLabel {
  label: string;
  weekIndex: number;
}

export interface HeatmapGridData {
  weeks: HeatmapDayCell[][];
  monthLabels: HeatmapMonthLabel[];
  totalEventsInRange: number;
}

export interface AlertSubscription {
  id: string;
  channel: NotificationChannel | 'email';
  target: string;
  providerIds: AIProviderId[];
  createdAt: string;
  enabled: boolean;
  deliveryStatus?: 'active' | 'needs-setup' | 'suppressed';
}

export interface EmailPreferences {
  locale: Locale;
  timezone: string;
  providerIds: AIProviderId[];
  notificationTypes: ('regular' | 'banked' | 'scheduled')[];
}
export type EmailLink = { target: string } & (
  { purpose: 'unsubscribe' } | (EmailPreferences & { purpose: 'verify' | 'manage' })
);

export interface BrowserPushSubscription {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
}

export interface CreateSubscriptionPayload {
  channel: NotificationChannel;
  target: string;
  providerIds: AIProviderId[];
  push?: BrowserPushSubscription;
  locale?: Locale;
}

export interface MonitorSnapshot {
  xUsername?: string;
  providers: AIProvider[];
  events: ResetEvent[];
  subscriptions: AlertSubscription[];
  thankedProviderIds: AIProviderId[];
  beggedProviderIds: AIProviderId[];
  lastSyncedAt: string;
  dataSource: 'remote-api' | 'local-adapter';
  demoMode: boolean;
  codexSync?: CodexSyncStatus;
  announcements?: ResetAnnouncement[];
  monitorSync?: ResetMonitorSync;
}

export interface ResetAnnouncement {
  id: string;
  providerId: AIProviderId;
  product: string;
  resetType?: ResetType;
  status: 'scheduled' | 'in_progress';
  announcedAt: string;
  scheduledFor?: string | null;
  scheduleType?: 'exact' | 'deadline' | 'approximate';
  scheduledTimeZone?: string;
  scheduledDate?: string;
  text: string;
  textI18n?: LocalizedString;
  summary: string;
  sourceUrl: string;
  sourceHandle: string;
}
export interface ResetMonitorSync {
  source: 'x-llm';
  captureEnabled: boolean;
  analysisEnabled: boolean;
  analysisReason: string | null;
  analysisBacklog: number;
  analysisFailed: boolean;
  lastAnalysisAt: string | null;
  accounts: {
    providerId: AIProviderId; username: string; lastSuccessAt: string | null;
    stale: boolean; error: string | null; nextRetryAt: string | null;
  }[];
}

export type UpstreamSource =
  | { type: 'x_post'; author: 'thsottiaux'; url: string }
  | { type: 'observed'; url?: string };

export interface ScheduledReset {
  id: string;
  status: 'scheduled';
  reset_type: ResetType;
  announced_at: string;
  scheduled_for: string | null;
  text: string;
  source: UpstreamSource;
}

export interface ResetWatch {
  level: 'elevated' | 'strong';
  reset_chance_percent: number | null;
  forecast_window: string;
  observed_at: string;
  expires_at: string;
  text: string;
  source: UpstreamSource;
}

export interface CodexSyncStatus {
  source: { name: string; url: string };
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastFullSyncAt: string | null;
  nextRetryAt: string | null;
  stale: boolean;
  syncFailed: boolean;
  importing: boolean;
  scheduledReset: ScheduledReset | null;
  activeWatch: ResetWatch | null;
}
