import { useEffect, useState } from 'react';
import { Megaphone, Trash2, X } from 'lucide-react';
import { SubscriptionChannels } from './SubscriptionChannels';
import { EmailSubscriptionForm } from './EmailSubscriptionForm';
import { QQ_GROUP } from '../seo/community';
import { INTL_LOCALES, TRANSLATIONS } from '../i18n/translations';
import type {
  AIProvider,
  AIProviderId,
  AlertSubscription,
  ChannelNudgeState,
  CreateSubscriptionPayload,
  Locale,
  SubscriptionDialogChannel,
  UpcomingChannel,
} from '../types/monitor';
import { validateSubscriptionInput } from '../utils/resetAnalytics';
import { BROWSER_PUSH_TEXT } from '../i18n/browserPush';
import { browserPushPermission } from '../services/browserPush';
import { monitorApi } from '../services/monitorApi';

interface SubscriptionModalProps {
  xUsername?: string;
  emailToken?: string;
  onEmailChange?: () => void;
  locale: Locale;
  channel: SubscriptionDialogChannel;
  onChangeChannel: (channel: SubscriptionDialogChannel) => void;
  providers: AIProvider[];
  subscriptions: AlertSubscription[];
  onClose: () => void;
  onCreateSubscription: (payload: CreateSubscriptionPayload) => Promise<void>;
  onDeleteSubscription: (id: string) => Promise<void>;
  onTestBrowserPush: () => Promise<void>;
}

export function SubscriptionModal(props: SubscriptionModalProps) {
  const { locale, channel, onClose } = props;
  const { hero, subModal: t } = TRANSLATIONS[locale];
  const hasForm = channel === 'browser' || channel === 'email';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscription-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`max-h-[calc(100dvh-2rem)] w-full ${hasForm ? 'max-w-xl' : 'max-w-xs'} overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-[#242936] dark:bg-[#11141A] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]`}>
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4 dark:border-[#1E232E]">
          <div>
            <h2
              id="subscription-modal-title"
              className="text-base font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {hasForm ? t.title : hero.channels[channel]}
            </h2>
            {channel === 'browser' && <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{t.subtitle}</p>}
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-[#1A202B] dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {hasForm && !props.emailToken && (
          <div className="px-6 pt-5">
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">{t.channelLabel}</span>
            <div role="group" aria-label={t.channelLabel} className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200/90 bg-zinc-100/70 p-1 sm:grid-cols-4 dark:border-[#242936] dark:bg-[#0D1016]">
              <SubscriptionChannels variant="dialog" locale={locale} xUsername={props.xUsername} selected={channel} onOpen={props.onChangeChannel} />
            </div>
          </div>
        )}
        {channel === 'email' ? (
          <EmailSubscriptionForm {...props} />
        ) : channel === 'browser' ? (
          <BrowserSubscriptionForm {...props} subscriptions={props.subscriptions.filter(sub => sub.channel !== 'email')} />
        ) : channel === 'qq' ? (
          <p className="px-6 py-6 text-center text-sm text-zinc-700 dark:text-zinc-300">
            {t.groupNumber} <strong className="select-all font-mono-tabular text-lg text-zinc-950 dark:text-zinc-50">{QQ_GROUP}</strong>
          </p>
        ) : (
          <ChannelNudge key={channel} channel={channel} locale={locale} />
        )}
      </div>
    </div>
  );
}

function ChannelNudge({ channel, locale }: { channel: UpcomingChannel; locale: Locale }) {
  const { subModal: t, notices } = TRANSLATIONS[locale];
  const [state, setState] = useState<ChannelNudgeState | null>(null);
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  const active = !failed && !!state?.nudged;

  async function update(method: 'GET' | 'POST') {
    setPending(true);
    setFailed(false);
    try {
      setState(await monitorApi.channelNudges(channel, method));
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  useEffect(() => { void update('GET'); }, [channel]);

  return (
    <div className="space-y-4 px-6 py-6 text-center text-sm">
      <p className="text-zinc-700 dark:text-zinc-300">{t.comingSoon}</p>
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        aria-pressed={failed ? undefined : active}
        onClick={() => void update(failed ? 'GET' : 'POST')}
        className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-wait disabled:opacity-70 dark:focus-visible:outline-zinc-100 ${
          active
            ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
            : 'border-zinc-200/90 bg-zinc-50 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 dark:border-[#2A303E] dark:bg-[#171C25] dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-[#1D232F]'
        }`}
      >
        <Megaphone className="size-4 shrink-0" aria-hidden="true" />
        <span className="grid">
          <span className="invisible col-start-1 row-start-1" aria-hidden="true">{active ? t.nudge : t.nudged}</span>
          <span className="col-start-1 row-start-1">{failed ? notices.retry : active ? t.nudged : t.nudge}</span>
        </span>
        <span aria-live="polite" className="min-w-[2ch] border-l border-current/20 pl-2 font-mono-tabular">
          {state ? state.count.toLocaleString(INTL_LOCALES[locale]) : '…'}
        </span>
      </button>
      {failed && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{t.nudgeError}</p>}
    </div>
  );
}

function BrowserSubscriptionForm({
  locale,
  providers,
  subscriptions,
  onClose,
  onCreateSubscription,
  onDeleteSubscription,
  onTestBrowserPush,
}: SubscriptionModalProps) {
  const t = TRANSLATIONS[locale].subModal;
  const pushText = BROWSER_PUSH_TEXT[locale];
  const [selectedProviderIds, setSelectedProviderIds] = useState<AIProviderId[]>(() => {
    const existing = subscriptions.find((sub) => sub.channel === 'browser');
    return existing?.providerIds ?? providers.map((p) => p.id);
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [testNotice, setTestNotice] = useState<string | null>(null);

  const permission = browserPushPermission();
  const browserSaved = subscriptions.some((sub) =>
    sub.channel === 'browser' && sub.enabled && sub.deliveryStatus === 'active');

  const toggleProvider = (id: AIProviderId) => {
    setSelectedProviderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSubscriptionInput('browser', t.browserTargetName, selectedProviderIds, locale);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid input.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreateSubscription({
        channel: 'browser',
        target: t.browserTargetName,
        providerIds: selectedProviderIds,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save subscription.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    setError(null);
    try {
      await onDeleteSubscription(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove subscription.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5" noValidate>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.channels.browser.helper}
            </p>
            <div className="mt-3 space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-zinc-600 dark:text-zinc-300">{pushText.help}</p>
                {permission === 'unsupported' && <p role="alert" className="text-amber-700 dark:text-amber-400">{pushText.unsupported}</p>}
                {permission === 'denied' && <p role="alert" className="text-amber-700 dark:text-amber-400">{pushText.denied}</p>}
                {browserSaved && (
                  <button
                    type="button"
                    disabled={testing || submitting || permission !== 'granted'}
                    onClick={async () => {
                      setTesting(true);
                      setError(null);
                      setTestNotice(null);
                      try {
                        await onTestBrowserPush();
                        setTestNotice(pushText.testSent);
                      } catch (cause) {
                        setError(cause instanceof Error ? cause.message : pushText.testFailed);
                      } finally {
                        setTesting(false);
                      }
                    }}
                    className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
                  >
                    {testing ? pushText.testing : pushText.test}
                  </button>
                )}
                {testNotice && <p role="status" className="text-emerald-700 dark:text-emerald-400">{testNotice}</p>}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {t.providersLabel}
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {providers.map((provider) => {
                const checked = selectedProviderIds.includes(provider.id);
                return (
                  <label
                    key={provider.id}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'border-zinc-900 bg-zinc-50 text-zinc-950 dark:border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-50'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProvider(provider.id)}
                      className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
                    />
                    <span className="truncate">{provider.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || testing}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
            >
              {submitting ? t.saving : t.save}
            </button>
          </div>
        </form>

        {subscriptions.length > 0 && (
          <div className="border-t border-zinc-100 px-6 py-4 dark:border-zinc-800">
            <div className="mb-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.activeListTitle} ({subscriptions.length})
            </div>
            <ul className="max-h-40 space-y-2 overflow-y-auto">
              {subscriptions.map((sub) => {
                const names = sub.providerIds
                  .map((id) => providers.find((p) => p.id === id)?.name ?? id)
                  .join(' · ');
                const channelLabel = sub.channel === 'email' ? TRANSLATIONS[locale].hero.channels.email : t.channels[sub.channel]?.label ?? sub.channel;
                return (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-zinc-100 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                        <span>{channelLabel}</span>
                        <span aria-hidden="true" className="text-zinc-400">
                          ·
                        </span>
                        <span className="truncate font-mono-tabular">
                          {sub.channel === 'browser' ? t.browserTargetName : sub.target}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {names}
                      </div>
                      {sub.channel === 'browser' && (
                        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {sub.enabled && sub.deliveryStatus === 'active' && permission === 'granted' ? pushText.active : pushText.needsSetup}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDelete(sub.id)}
                      disabled={deletingId !== null}
                      aria-label={`${t.deleteLabelPrefix} ${channelLabel} ${sub.target}`}
                      className="shrink-0 rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
    </>
  );
}
