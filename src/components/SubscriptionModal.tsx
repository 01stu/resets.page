import { useEffect, useState } from 'react';
import { Bell, Hash, MessageSquare, Send, Trash2, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  AIProvider,
  AIProviderId,
  AlertSubscription,
  CreateSubscriptionPayload,
  Locale,
  NotificationChannel,
} from '../types/monitor';
import { validateSubscriptionInput } from '../utils/resetAnalytics';
import { BROWSER_PUSH_TEXT } from '../i18n/browserPush';
import { browserPushPermission } from '../services/browserPush';

interface SubscriptionModalProps {
  locale: Locale;
  isOpen: boolean;
  initialChannel: NotificationChannel;
  providers: AIProvider[];
  subscriptions: AlertSubscription[];
  onClose: () => void;
  onCreateSubscription: (payload: CreateSubscriptionPayload) => Promise<void>;
  onDeleteSubscription: (id: string) => Promise<void>;
  onTestBrowserPush: () => Promise<void>;
}

const CHANNEL_ICONS: Record<NotificationChannel, typeof Bell> = {
  browser: Bell,
  telegram: Send,
  feishu: Send,
  dingtalk: MessageSquare,
  slack: Hash,
};

const CHANNEL_ORDER: NotificationChannel[] = ['browser', 'telegram', 'feishu', 'dingtalk', 'slack'];

export function SubscriptionModal({
  locale,
  isOpen,
  initialChannel,
  providers,
  subscriptions,
  onClose,
  onCreateSubscription,
  onDeleteSubscription,
  onTestBrowserPush,
}: SubscriptionModalProps) {
  const t = TRANSLATIONS[locale].subModal;
  const pushText = BROWSER_PUSH_TEXT[locale];
  const [channel, setChannel] = useState<NotificationChannel>(initialChannel);
  const [target, setTarget] = useState('');
  const [selectedProviderIds, setSelectedProviderIds] = useState<AIProviderId[]>(
    providers.map((p) => p.id)
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [testNotice, setTestNotice] = useState<string | null>(null);

  // Refreshing the provider list must not reset a draft while the dialog is open.
  useEffect(() => {
    if (isOpen) {
      setChannel(initialChannel);
      setTarget('');
      setError(null);
      setTestNotice(null);
      const existing = subscriptions.find((sub) => sub.channel === 'browser');
      setSelectedProviderIds(initialChannel === 'browser' && existing ? existing.providerIds : providers.map((p) => p.id));
    }
  }, [isOpen, initialChannel]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeChannelMeta = t.channels[channel];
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
    const validation = validateSubscriptionInput(channel, target, selectedProviderIds, locale);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid input.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreateSubscription({
        channel,
        target: channel === 'browser' ? t.browserTargetName : target.trim(),
        providerIds: selectedProviderIds,
      });
      setTarget('');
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscription-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-[#242936] dark:bg-[#11141A] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4 dark:border-[#1E232E]">
          <div>
            <h2
              id="subscription-modal-title"
              className="text-base font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-[#1A202B] dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5" noValidate>
          <div>
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {t.channelLabel}
            </span>
            <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200/90 bg-zinc-100/70 p-1 sm:grid-cols-5 dark:border-[#242936] dark:bg-[#0D1016]">
              {CHANNEL_ORDER.map((id) => {
                const Icon = CHANNEL_ICONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setChannel(id);
                      setTarget('');
                      setError(null);
                      setTestNotice(null);
                      if (id === 'browser') {
                        const existing = subscriptions.find((sub) => sub.channel === 'browser');
                        if (existing) setSelectedProviderIds(existing.providerIds);
                      }
                    }}
                    aria-pressed={channel === id}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      channel === id
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.channels[id].label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {activeChannelMeta.helper}
            </p>
            {channel === 'browser' && (
              <div className="mt-3 space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-zinc-600 dark:text-zinc-300">{pushText.help}</p>
                <p className="text-zinc-500 dark:text-zinc-400">{pushText.providerNote}</p>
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
            )}
          </div>

          {channel !== 'browser' && (
            <div>
              <label
                htmlFor="subscription-target-input"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                {t.targetLabels[channel]}
              </label>
              <input
                id="subscription-target-input"
                type={channel === 'telegram' ? 'text' : 'url'}
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  setError(null);
                }}
                placeholder={activeChannelMeta.placeholder}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-300"
              />
            </div>
          )}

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
                const channelLabel = t.channels[sub.channel]?.label ?? sub.channel;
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
      </div>
    </div>
  );
}
