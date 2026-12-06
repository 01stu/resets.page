export type Locale = 'en' | 'zh' | 'ja';

export type AIProviderId = 'chatgpt' | 'claude' | 'gemini' | 'deepseek';

export type ResetType = 'regular' | 'banked';

export type TimeZoneMode = 'local' | 'source';

export type NotificationChannel = 'browser' | 'telegram' | 'email' | 'webhook';

export interface LocalizedString {
  en: string;
  zh: string;
  ja: string;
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
  affectedPlans: string[];
}

export interface AIProvider {
  id: AIProviderId;
  name: string;
  productName: string;
  company: string;
  description: string;
  descriptionI18n?: LocalizedString;
  sourceHandle: string;
  sourceLabel: string;
  sourceTimeZone: string;
  sourceTimeZoneLabel: string;
  accentHex: string;
  thanksCount: number;
  onlineWatchers: number;
  resetCadenceHint: string;
  resetCadenceHintI18n?: LocalizedString;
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
  primaryType: ResetType | 'none';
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
  channel: NotificationChannel;
  target: string;
  providerIds: AIProviderId[];
  createdAt: string;
  enabled: boolean;
}

export interface CreateSubscriptionPayload {
  channel: NotificationChannel;
  target: string;
  providerIds: AIProviderId[];
}

export interface MonitorSnapshot {
  providers: AIProvider[];
  events: ResetEvent[];
  subscriptions: AlertSubscription[];
  thankedProviderIds: AIProviderId[];
  lastSyncedAt: string;
  dataSource: 'local-adapter' | 'remote-api';
}
