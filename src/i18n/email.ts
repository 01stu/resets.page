import type { Locale } from '../types/monitor';

const en = {
  address: 'Email address', language: 'Email language', timezone: 'Time zone', types: 'Alert types', regular: 'Quota resets', banked: 'Banked Resets', scheduled: 'Upcoming resets',
  help: 'We’ll email a confirmation link. Already subscribed? Enter the same address to manage your alerts.', request: 'Send link', sent: 'Check your inbox to confirm or manage your alerts. The link expires in 24 hours.', resend: 'Resend', verify: 'Confirm subscription', save: 'Save changes', unsubscribe: 'Unsubscribe', done: 'Email alerts enabled', saved: 'Preferences updated',
  unavailable: 'Email alerts are temporarily unavailable.', expired: 'This link expired or was used. Request a new link.', limited: 'Too many requests. Please try again later.', suppressed: 'Delivery paused', failed: 'Could not complete your request. Please try again.',
};
export const EMAIL_TEXT: Record<Locale, typeof en> = {
  en,
  ru: {
    address: 'Электронная почта', language: 'Язык писем', timezone: 'Часовой пояс', types: 'Типы уведомлений',
    regular: 'Сбросы лимитов', banked: 'Сбросы вручную', scheduled: 'Предстоящие сбросы',
    help: 'Мы отправим ссылку для подтверждения. Если вы уже подписаны, введите тот же адрес для управления подпиской.',
    request: 'Отправить ссылку', sent: 'Проверьте почту. Ссылка для подтверждения или настройки подписки действует 24 часа.',
    resend: 'Отправить повторно', verify: 'Подтвердить подписку', save: 'Сохранить изменения',
    unsubscribe: 'Отписаться', done: 'Уведомления по почте включены', saved: 'Настройки обновлены',
    unavailable: 'Уведомления по почте временно недоступны.', expired: 'Ссылка устарела или уже использована. Запросите новую.',
    limited: 'Слишком много запросов. Попробуйте позже.', suppressed: 'Доставка приостановлена',
    failed: 'Не удалось выполнить запрос. Попробуйте ещё раз.',
  },
  zh: {
    address: '邮箱地址', language: '邮件语言', timezone: '时区', types: '通知类型', regular: '额度重置', banked: '手动重置机会发放', scheduled: '重置预告',
    help: '我们会发送一封确认邮件。已有订阅？输入原邮箱即可获取管理链接。', request: '发送邮件链接', sent: '请查收邮件，确认订阅或管理已有提醒。链接在 24 小时内有效。', resend: '重新发送', verify: '确认订阅', save: '保存偏好', unsubscribe: '取消订阅', done: '邮件提醒已开启', saved: '订阅偏好已更新',
    unavailable: '邮件服务暂不可用。', expired: '链接已失效或已使用，请重新申请。', limited: '请求过于频繁，请稍后再试。', suppressed: '投递已暂停', failed: '操作未完成，请重试。',
  },
  'zh-TW': {
    address: '電子郵件地址', language: '郵件語言', timezone: '時區', types: '通知類型', regular: '額度重設', banked: '手動重設機會發放', scheduled: '重設預告',
    help: '我們會寄出確認信。已訂閱？輸入原信箱即可取得管理連結。', request: '寄送郵件連結', sent: '請查收郵件以確認或管理訂閱。連結在 24 小時內有效。', resend: '重新寄送', verify: '確認訂閱', save: '儲存偏好', unsubscribe: '取消訂閱', done: '已開啟郵件提醒', saved: '已更新訂閱偏好',
    unavailable: '郵件服務暫時無法使用。', expired: '連結已過期或已使用，請重新申請。', limited: '請求過於頻繁，請稍後再試。', suppressed: '已暫停寄送', failed: '操作未完成，請重試。',
  },
  ja: {
    address: 'メールアドレス', language: 'メールの言語', timezone: 'タイムゾーン', types: '通知の種類', regular: '利用枠のリセット', banked: '手動リセット枠の付与', scheduled: 'リセット予告',
    help: '確認メールを送信します。登録済みの場合は同じアドレスで管理リンクを取得できます。', request: 'リンクを送信', sent: 'メールから登録を確認または管理してください。リンクは24時間有効です。', resend: '再送信', verify: '登録を確認', save: '変更を保存', unsubscribe: '配信停止', done: 'メール通知を有効にしました', saved: '設定を更新しました',
    unavailable: 'メール通知は現在ご利用いただけません。', expired: 'リンクが無効です。再発行してください。', limited: 'しばらくしてからお試しください。', suppressed: '配信を一時停止中', failed: 'もう一度お試しください。',
  },
  ko: {
    address: '이메일 주소', language: '이메일 언어', timezone: '시간대', types: '알림 유형', regular: '한도 초기화', banked: '수동 초기화 기회 지급', scheduled: '초기화 예고',
    help: '확인 메일을 보내 드립니다. 이미 구독 중이면 같은 주소로 관리 링크를 받으세요.', request: '링크 보내기', sent: '이메일에서 구독을 확인하거나 관리하세요. 링크는 24시간 동안 유효합니다.', resend: '다시 보내기', verify: '구독 확인', save: '변경 사항 저장', unsubscribe: '구독 취소', done: '이메일 알림이 설정되었습니다', saved: '설정이 변경되었습니다',
    unavailable: '이메일 알림을 일시적으로 사용할 수 없습니다.', expired: '만료되었거나 사용된 링크입니다. 다시 요청하세요.', limited: '요청이 너무 많습니다. 나중에 다시 시도하세요.', suppressed: '발송 일시 중지', failed: '다시 시도하세요.',
  },
  fr: {
    address: 'Adresse e-mail', language: 'Langue des e-mails', timezone: 'Fuseau horaire', types: 'Types d’alertes', regular: 'Réinitialisation du quota', banked: 'Crédit de réinitialisation', scheduled: 'Réinitialisations prévues',
    help: 'Vous recevrez un lien de confirmation. Déjà inscrit ? Utilisez la même adresse pour gérer vos alertes.', request: 'Recevoir le lien', sent: 'Consultez vos e-mails pour confirmer ou gérer vos alertes. Lien valable 24 h.', resend: 'Renvoyer', verify: 'Confirmer l’inscription', save: 'Enregistrer', unsubscribe: 'Se désabonner', done: 'Alertes activées', saved: 'Préférences enregistrées',
    unavailable: 'Alertes par e-mail indisponibles.', expired: 'Lien expiré ou déjà utilisé. Demandez un autre lien.', limited: 'Trop de demandes. Réessayez plus tard.', suppressed: 'Envoi suspendu', failed: 'Échec de la demande. Réessayez.',
  },
  es: {
    address: 'Correo electrónico', language: 'Idioma del correo', timezone: 'Zona horaria', types: 'Tipos de alerta', regular: 'Reinicio de cuota', banked: 'Crédito de reinicio', scheduled: 'Próximos reinicios',
    help: 'Te enviaremos un enlace de confirmación. Si ya te suscribiste, usa el mismo correo para gestionar tus alertas.', request: 'Enviar enlace', sent: 'Revisa tu correo para confirmar o gestionar tus alertas. El enlace dura 24 horas.', resend: 'Reenviar', verify: 'Confirmar suscripción', save: 'Guardar cambios', unsubscribe: 'Cancelar suscripción', done: 'Alertas activadas', saved: 'Preferencias actualizadas',
    unavailable: 'Alertas por correo no disponibles.', expired: 'Enlace caducado o ya usado. Solicita otro.', limited: 'Demasiadas solicitudes. Inténtalo más tarde.', suppressed: 'Envío en pausa', failed: 'No se pudo completar la solicitud. Inténtalo de nuevo.',
  },
  pt: {
    address: 'Endereço de e-mail', language: 'Idioma do e-mail', timezone: 'Fuso horário', types: 'Tipos de alerta', regular: 'Reposição da quota', banked: 'Crédito de reposição', scheduled: 'Próximas reposições',
    help: 'Enviaremos uma ligação de confirmação. Já subscreveu? Use o mesmo endereço para gerir os alertas.', request: 'Enviar ligação', sent: 'Consulte o e-mail para confirmar ou gerir os alertas. A ligação é válida por 24 horas.', resend: 'Reenviar', verify: 'Confirmar subscrição', save: 'Guardar alterações', unsubscribe: 'Cancelar subscrição', done: 'Alertas ativados', saved: 'Preferências atualizadas',
    unavailable: 'Alertas por e-mail indisponíveis.', expired: 'Ligação expirada ou já usada. Peça outra.', limited: 'Demasiados pedidos. Tente mais tarde.', suppressed: 'Envio suspenso', failed: 'Não foi possível concluir o pedido. Tente novamente.',
  },
};
