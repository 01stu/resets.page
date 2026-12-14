import type { Locale } from '../types/monitor';

interface ResetTypeLabels {
  regular: string;
  banked: string;
  regularHint: string;
  bankedHint: string;
  mixed: string;
  filter: string;
  all: string;
}

export const RESET_TYPE_LABELS: Record<Locale, ResetTypeLabels> = {
  en: {
    regular: 'Immediate reset', banked: 'Banked Reset',
    regularHint: 'The provider resets usage without requiring you to redeem a credit.',
    bankedHint: 'A manual reset opportunity. Counted when issued; you choose when to use it.',
    mixed: 'Both types', filter: 'Reset type', all: 'All reset types',
  },
  zh: {
    regular: '立即重置', banked: 'Banked Reset',
    regularHint: '平台直接重置用量，无需用户主动使用重置机会。',
    bankedHint: '手动重置机会：发放时即计入 reset，由用户选择何时使用。',
    mixed: '两种都有', filter: '重置类型', all: '全部重置类型',
  },
  'zh-TW': {
    regular: '立即重設', banked: 'Banked Reset',
    regularHint: '平台直接重設用量，無需使用者主動使用重設機會。',
    bankedHint: '手動重設機會：發放時即計入 reset，由使用者選擇何時使用。',
    mixed: '兩種皆有', filter: '重設類型', all: '全部重設類型',
  },
  ja: {
    regular: '即時リセット', banked: 'Banked Reset',
    regularHint: 'ユーザーの操作なしで、提供元が使用量をリセットします。',
    bankedHint: '手動リセット枠。付与時に記録し、使う時期はユーザーが選べます。',
    mixed: '両タイプ', filter: 'リセットの種類', all: 'すべての種類',
  },
  ko: {
    regular: '즉시 초기화', banked: 'Banked Reset',
    regularHint: '사용자의 수동 사용 없이 제공자가 사용량을 초기화합니다.',
    bankedHint: '수동 초기화 기회. 지급 시 기록되며 사용 시점은 사용자가 선택합니다.',
    mixed: '두 유형 모두', filter: '초기화 유형', all: '모든 초기화 유형',
  },
  fr: {
    regular: 'Réinitialisation immédiate', banked: 'Banked Reset',
    regularHint: 'Le fournisseur réinitialise l’utilisation sans action de votre part.',
    bankedHint: 'Un droit de réinitialisation manuelle, compté à son attribution et utilisable à votre choix.',
    mixed: 'Les deux types', filter: 'Type de réinitialisation', all: 'Tous les types',
  },
  es: {
    regular: 'Reinicio inmediato', banked: 'Banked Reset',
    regularHint: 'El proveedor reinicia el uso sin que tengas que canjear un crédito.',
    bankedHint: 'Una oportunidad de reinicio manual. Se cuenta al otorgarse; tú eliges cuándo usarla.',
    mixed: 'Ambos tipos', filter: 'Tipo de reinicio', all: 'Todos los tipos',
  },
  pt: {
    regular: 'Reposição imediata', banked: 'Banked Reset',
    regularHint: 'O fornecedor repõe a utilização sem ser necessário resgatar um crédito.',
    bankedHint: 'Uma oportunidade de reposição manual. Conta na emissão; escolhe quando a utilizar.',
    mixed: 'Ambos os tipos', filter: 'Tipo de reposição', all: 'Todos os tipos',
  },
};
