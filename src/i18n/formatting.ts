import type { Locale } from '../types/monitor';

const ruPlurals = new Intl.PluralRules('ru');

export function heatmapUnit(locale: Locale, count: number, unit: 'events' | 'resets', fallback: string) {
  if (locale !== 'ru') return fallback;
  const form = ruPlurals.select(count);
  if (unit === 'events') return form === 'one' ? 'событие' : form === 'few' ? 'события' : 'событий';
  return form === 'one' ? 'сброс' : form === 'few' ? 'сброса' : 'сбросов';
}

interface FormattingText {
  unknown: string;
  justNow: string;
  localTime: string;
  validation: {
    providers: string;
    telegramRequired: string;
    telegramInvalid: string;
    webhookRequired: string;
    webhookProtocol: string;
    urlInvalid: string;
  };
}

export const FORMATTING_TEXT = {
  ru: {
    unknown: 'Время неизвестно', justNow: 'Только что', localTime: 'Местное время',
    validation: {
      providers: 'Выберите хотя бы одну платформу ИИ.',
      telegramRequired: 'Введите имя пользователя Telegram (@username) или ID чата.',
      telegramInvalid: 'Укажите имя пользователя с @ (от 4 символов) или числовой ID чата.',
      webhookRequired: 'Введите URL вебхука (https://…).',
      webhookProtocol: 'URL вебхука должен начинаться с http:// или https://.',
      urlInvalid: 'Введите корректный URL.',
    },
  },
  en: {
    unknown: 'Unknown', justNow: 'Just now', localTime: 'Local time',
    validation: {
      providers: 'Please select at least one AI platform to monitor.',
      telegramRequired: 'Please enter a Telegram @username or Chat ID.',
      telegramInvalid: 'Enter a valid @username (min 4 chars) or numeric Chat ID.',
      webhookRequired: 'Please enter a Webhook URL (https://...).',
      webhookProtocol: 'Webhook URL must start with http:// or https://.',
      urlInvalid: 'Please enter a valid URL.',
    },
  },
  zh: {
    unknown: '时间未知', justNow: '刚刚', localTime: '本地时间',
    validation: {
      providers: '请至少选择一个需要监控的 AI 平台。',
      telegramRequired: '请输入 Telegram 用户名（@username）或 Chat ID。',
      telegramInvalid: '格式应为 @username（至少 4 位）或数字 Chat ID。',
      webhookRequired: '请输入 Webhook 回调地址（https://...）。',
      webhookProtocol: 'Webhook 地址必须以 http:// 或 https:// 开头。',
      urlInvalid: '请输入有效的 URL 地址。',
    },
  },
  ja: {
    unknown: '不明', justNow: 'たった今', localTime: '現地時間',
    validation: {
      providers: '監視するAIプラットフォームを1つ以上選択してください。',
      telegramRequired: 'Telegram ユーザー名（@username）または Chat ID を入力してください。',
      telegramInvalid: '@username（4文字以上）または数字の Chat ID を入力してください。',
      webhookRequired: 'Webhook URL（https://...）を入力してください。',
      webhookProtocol: 'Webhook URL は http:// または https:// で始まる必要があります。',
      urlInvalid: '有効な URL を入力してください。',
    },
  },
  'zh-TW': {
    unknown: '時間未知', justNow: '剛剛', localTime: '本地時間',
    validation: {
      providers: '請至少選擇一個要追蹤的 AI 平台。',
      telegramRequired: '請輸入 Telegram 使用者名稱（@username）或 Chat ID。',
      telegramInvalid: '請輸入 @username（至少 4 個字元）或數字 Chat ID。',
      webhookRequired: '請輸入 Webhook 網址（https://...）。',
      webhookProtocol: 'Webhook 網址必須以 http:// 或 https:// 開頭。',
      urlInvalid: '請輸入有效的 URL 網址。',
    },
  },
  ko: {
    unknown: '시간 알 수 없음', justNow: '방금', localTime: '현지 시간',
    validation: {
      providers: '추적할 AI 플랫폼을 하나 이상 선택하세요.',
      telegramRequired: 'Telegram @username 또는 Chat ID를 입력하세요.',
      telegramInvalid: '올바른 @username(4자 이상) 또는 숫자 Chat ID를 입력하세요.',
      webhookRequired: 'Webhook URL(https://...)을 입력하세요.',
      webhookProtocol: 'Webhook URL은 http:// 또는 https://로 시작해야 합니다.',
      urlInvalid: '올바른 URL을 입력하세요.',
    },
  },
  fr: {
    unknown: 'Date inconnue', justNow: 'À l’instant', localTime: 'Heure locale',
    validation: {
      providers: 'Sélectionnez au moins une plateforme IA à suivre.',
      telegramRequired: 'Saisissez un @username Telegram ou un Chat ID.',
      telegramInvalid: 'Saisissez un @username valide (4 caractères minimum) ou un Chat ID numérique.',
      webhookRequired: 'Saisissez une URL Webhook (https://...).',
      webhookProtocol: 'L’URL Webhook doit commencer par http:// ou https://.',
      urlInvalid: 'Saisissez une URL valide.',
    },
  },
  es: {
    unknown: 'Fecha desconocida', justNow: 'Ahora mismo', localTime: 'Hora local',
    validation: {
      providers: 'Selecciona al menos una plataforma de IA.',
      telegramRequired: 'Introduce un @username de Telegram o un Chat ID.',
      telegramInvalid: 'Introduce un @username válido (mínimo 4 caracteres) o un Chat ID numérico.',
      webhookRequired: 'Introduce una URL Webhook (https://...).',
      webhookProtocol: 'La URL Webhook debe comenzar por http:// o https://.',
      urlInvalid: 'Introduce una URL válida.',
    },
  },
  pt: {
    unknown: 'Data desconhecida', justNow: 'Agora mesmo', localTime: 'Hora local',
    validation: {
      providers: 'Selecione pelo menos uma plataforma de IA.',
      telegramRequired: 'Introduza um @username do Telegram ou um Chat ID.',
      telegramInvalid: 'Introduza um @username válido (mínimo de 4 caracteres) ou um Chat ID numérico.',
      webhookRequired: 'Introduza um URL Webhook (https://...).',
      webhookProtocol: 'O URL Webhook deve começar por http:// ou https://.',
      urlInvalid: 'Introduza um URL válido.',
    },
  },
} satisfies Record<Locale, FormattingText>;
