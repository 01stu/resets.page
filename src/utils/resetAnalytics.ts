import type {
  AIProviderId,
  HeatmapDayCell,
  HeatmapGridData,
  HeatmapMonthLabel,
  Locale,
  NotificationChannel,
  ProviderStats,
  ResetEvent,
  ResetType,
  TimeZoneMode,
} from '../types/monitor';

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatRelativeDuration(
  timestampIso: string,
  nowMs: number = Date.now(),
  locale: Locale = 'en'
): string {
  const targetMs = Date.parse(timestampIso);
  if (Number.isNaN(targetMs)) {
    if (locale === 'zh') return '时间未知';
    if (locale === 'ja') return '不明';
    return 'Unknown';
  }

  const diffMs = Math.max(0, nowMs - targetMs);
  if (diffMs < MS_PER_MINUTE) {
    if (locale === 'zh') return '刚刚';
    if (locale === 'ja') return 'たった今';
    return 'Just now';
  }
  if (diffMs < MS_PER_HOUR) {
    const minutes = Math.floor(diffMs / MS_PER_MINUTE);
    if (locale === 'zh') return `${minutes} 分钟前`;
    if (locale === 'ja') return `${minutes}分前`;
    return `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;
  }
  if (diffMs < MS_PER_DAY) {
    const hours = Math.floor(diffMs / MS_PER_HOUR);
    if (locale === 'zh') return `${hours} 小时前`;
    if (locale === 'ja') return `${hours}時間前`;
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }
  const days = Math.floor(diffMs / MS_PER_DAY);
  if (days < 30) {
    if (locale === 'zh') return `${days} 天前`;
    if (locale === 'ja') return `${days}日前`;
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
  const months = Math.floor(days / 30);
  if (locale === 'zh') return `${months} 个月前`;
  if (locale === 'ja') return `${months}か月前`;
  return `${months} ${months === 1 ? 'month' : 'months'} ago`;
}

export function formatTimestampForZone(
  timestampIso: string,
  mode: TimeZoneMode,
  sourceTimeZone: string,
  sourceTimeZoneLabel: string,
  locale: Locale = 'en'
): string {
  const date = new Date(timestampIso);
  if (Number.isNaN(date.getTime())) {
    return '--';
  }

  const intlLocale = locale === 'zh' ? 'zh-CN' : locale === 'ja' ? 'ja-JP' : 'en-US';

  try {
    const formatter = new Intl.DateTimeFormat(intlLocale, {
      month: locale === 'en' ? 'short' : 'numeric',
      day: 'numeric',
      hour: locale === 'en' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: locale === 'en',
      ...(mode === 'source' ? { timeZone: sourceTimeZone } : {}),
    });
    const formatted = formatter.format(date);
    if (mode === 'source') {
      return `${formatted} (${sourceTimeZoneLabel})`;
    }
    const localSuffix =
      locale === 'zh' ? '本地时间' : locale === 'ja' ? '現地時間' : 'Local time';
    return `${formatted} (${localSuffix})`;
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function formatFullDateLabel(date: Date, locale: Locale = 'en'): string {
  if (locale === 'zh') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  if (locale === 'ja') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function formatMonthLabel(monthIndex: number, locale: Locale): string {
  if (locale === 'zh' || locale === 'ja') {
    return `${monthIndex + 1}月`;
  }
  const enMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return enMonths[monthIndex] ?? '';
}

export function computeProviderStats(
  events: ResetEvent[],
  nowMs: number = Date.now()
): ProviderStats {
  if (events.length === 0) {
    return {
      totalResets: 0,
      regularCount: 0,
      bankedCount: 0,
      avgIntervalDays: null,
      longestWaitDays: null,
      latestEvent: null,
    };
  }

  const sorted = [...events].sort(
    (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
  );

  let regularCount = 0;
  let bankedCount = 0;
  for (const event of sorted) {
    if (event.type === 'regular') {
      regularCount += 1;
    } else {
      bankedCount += 1;
    }
  }

  const intervals: number[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const prevMs = Date.parse(sorted[i - 1].timestamp);
    const currMs = Date.parse(sorted[i].timestamp);
    if (!Number.isNaN(prevMs) && !Number.isNaN(currMs) && currMs >= prevMs) {
      intervals.push((currMs - prevMs) / MS_PER_DAY);
    }
  }

  const latestEvent = sorted[sorted.length - 1];
  const latestMs = Date.parse(latestEvent.timestamp);
  const currentWaitDays =
    !Number.isNaN(latestMs) && nowMs > latestMs ? (nowMs - latestMs) / MS_PER_DAY : 0;

  const avgIntervalDays =
    intervals.length > 0
      ? Number((intervals.reduce((acc, v) => acc + v, 0) / intervals.length).toFixed(1))
      : null;

  const maxHistoricalGap = intervals.length > 0 ? Math.max(...intervals) : 0;
  const longestWaitDays = Number(Math.max(maxHistoricalGap, currentWaitDays).toFixed(1));

  return {
    totalResets: sorted.length,
    regularCount,
    bankedCount,
    avgIntervalDays,
    longestWaitDays,
    latestEvent,
  };
}

export function buildHeatmapGrid(
  events: ResetEvent[],
  nowMs: number = Date.now(),
  weeksCount: number = 26,
  locale: Locale = 'en'
): HeatmapGridData {
  const today = new Date(nowMs);
  today.setHours(0, 0, 0, 0);

  const endOfGrid = new Date(today);
  endOfGrid.setDate(today.getDate() + (6 - today.getDay()));

  const totalDays = weeksCount * 7;
  const startOfGrid = new Date(endOfGrid);
  startOfGrid.setDate(endOfGrid.getDate() - (totalDays - 1));

  const eventsByDate = new Map<string, ResetEvent[]>();
  for (const event of events) {
    const parsed = new Date(event.timestamp);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toLocalDateKey(parsed);
    const existing = eventsByDate.get(key);
    if (existing) {
      existing.push(event);
    } else {
      eventsByDate.set(key, [event]);
    }
  }

  const weeks: HeatmapDayCell[][] = [];
  const monthLabels: HeatmapMonthLabel[] = [];
  let lastMonthLabeled = -1;
  let totalEventsInRange = 0;

  for (let w = 0; w < weeksCount; w += 1) {
    const weekDays: HeatmapDayCell[] = [];
    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(startOfGrid);
      cellDate.setDate(startOfGrid.getDate() + w * 7 + d);
      const dateKey = toLocalDateKey(cellDate);
      const isFuture = cellDate.getTime() > today.getTime();
      const dayEvents = isFuture ? [] : eventsByDate.get(dateKey) ?? [];

      totalEventsInRange += dayEvents.length;

      let primaryType: ResetType | 'none' = 'none';
      if (dayEvents.some((ev) => ev.type === 'regular')) {
        primaryType = 'regular';
      } else if (dayEvents.length > 0) {
        primaryType = 'banked';
      }

      weekDays.push({
        dateKey,
        date: cellDate,
        dayOfWeek: d,
        events: dayEvents,
        primaryType,
        count: dayEvents.length,
        isFuture,
      });
    }

    const monthAnchorDay =
      weekDays.find((cell) => cell.date.getDate() === 1) ?? (w === 0 ? weekDays[0] : null);
    if (monthAnchorDay) {
      const monthIdx = monthAnchorDay.date.getMonth();
      if (monthIdx !== lastMonthLabeled) {
        if (
          w === 0 ||
          monthLabels.length === 0 ||
          w - monthLabels[monthLabels.length - 1].weekIndex >= 2
        ) {
          monthLabels.push({
            label: formatMonthLabel(monthIdx, locale),
            weekIndex: w,
          });
          lastMonthLabeled = monthIdx;
        }
      }
    }

    weeks.push(weekDays);
  }

  return {
    weeks,
    monthLabels,
    totalEventsInRange,
  };
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateSubscriptionInput(
  channel: NotificationChannel,
  target: string,
  providerIds: AIProviderId[],
  locale: Locale = 'en'
): ValidationResult {
  if (!providerIds || providerIds.length === 0) {
    return {
      valid: false,
      error:
        locale === 'zh'
          ? '请至少选择一个需要监控的 AI 平台。'
          : locale === 'ja'
          ? '監視するAIプラットフォームを1つ以上選択してください。'
          : 'Please select at least one AI platform to monitor.',
    };
  }

  const trimmed = target.trim();

  if (channel === 'browser') {
    return { valid: true };
  }

  if (channel === 'email') {
    if (!trimmed) {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '请输入接收提醒的邮箱地址。'
            : locale === 'ja'
            ? '通知を受け取るメールアドレスを入力してください。'
            : 'Please enter an email address for alerts.',
      };
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '邮箱格式不正确，请输入有效邮箱（例如 name@domain.com）。'
            : locale === 'ja'
            ? '有効なメールアドレスを入力してください（例: name@domain.com）。'
            : 'Invalid email format. Please enter a valid address (e.g. name@domain.com).',
      };
    }
    return { valid: true };
  }

  if (channel === 'telegram') {
    if (!trimmed) {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '请输入 Telegram 用户名（@username）或 Chat ID。'
            : locale === 'ja'
            ? 'Telegram ユーザー名（@username）または Chat ID を入力してください。'
            : 'Please enter a Telegram @username or Chat ID.',
      };
    }
    const tgPattern = /^(@[a-zA-Z0-9_]{4,32}|-?\d{5,20})$/;
    if (!tgPattern.test(trimmed)) {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '格式应为 @username（至少 4 位）或数字 Chat ID。'
            : locale === 'ja'
            ? '@username（4文字以上）または数字の Chat ID を入力してください。'
            : 'Enter a valid @username (min 4 chars) or numeric Chat ID.',
      };
    }
    return { valid: true };
  }

  if (channel === 'webhook') {
    if (!trimmed) {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '请输入 Webhook 回调地址（https://...）。'
            : locale === 'ja'
            ? 'Webhook URL（https://...）を入力してください。'
            : 'Please enter a Webhook URL (https://...).',
      };
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return {
          valid: false,
          error:
            locale === 'zh'
              ? 'Webhook 地址必须以 http:// 或 https:// 开头。'
              : locale === 'ja'
              ? 'Webhook URL は http:// または https:// で始まる必要があります。'
              : 'Webhook URL must start with http:// or https://.',
        };
      }
    } catch {
      return {
        valid: false,
        error:
          locale === 'zh'
            ? '请输入有效的 URL 地址。'
            : locale === 'ja'
            ? '有効な URL を入力してください。'
            : 'Please enter a valid URL.',
      };
    }
    return { valid: true };
  }

  return { valid: true };
}

export interface EventFilterOptions {
  providerId: AIProviderId | 'all';
  type?: ResetType | 'all';
  query: string;
}

export function filterResetEvents(
  events: ResetEvent[],
  options: EventFilterOptions
): ResetEvent[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return [...events]
    .filter((event) => {
      if (options.providerId !== 'all' && event.providerId !== options.providerId) {
        return false;
      }
      if (options.type && options.type !== 'all' && event.type !== options.type) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          event.title,
          event.note,
          event.titleI18n?.en ?? '',
          event.titleI18n?.zh ?? '',
          event.titleI18n?.ja ?? '',
          event.noteI18n?.en ?? '',
          event.noteI18n?.zh ?? '',
          event.noteI18n?.ja ?? '',
          event.sourceHandle,
          ...event.affectedPlans,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}
