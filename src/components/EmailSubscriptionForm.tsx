import { useEffect, useRef, useState } from 'react';
import { EMAIL_TEXT } from '../i18n/email';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import { ApiError, monitorApi } from '../services/monitorApi';
import type { AIProvider, AlertSubscription, EmailLink, EmailPreferences, Locale } from '../types/monitor';

export function detectTimeZone(locale: Locale) {
  try {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (detected) return detected;
  } catch { /* Browser does not expose its time zone. */ }
  return locale.startsWith('zh') ? 'Asia/Shanghai' : 'UTC';
}

interface Turnstile {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}
let loading: Promise<Turnstile> | undefined;
function loadTurnstile() {
  if (!loading) loading = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      const api = (window as Window & { turnstile?: Turnstile }).turnstile;
      if (api) resolve(api);
      else { loading = undefined; reject(); }
    };
    script.onerror = () => { loading = undefined; reject(); };
    document.head.appendChild(script);
  });
  return loading;
}

function Challenge({ siteKey, onToken }: { siteKey: string; onToken: (token: string | null) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    let remove: (() => void) | undefined;
    loadTurnstile().then(api => {
      if (!active || !ref.current) return;
      const id = api.render(ref.current, {
        sitekey: siteKey, action: 'email', size: ref.current.clientWidth < 300 ? 'compact' : 'flexible', callback: onToken,
        'expired-callback': () => onToken(''), 'error-callback': () => onToken(null),
      });
      remove = () => api.remove(id);
    }).catch(() => { if (active) onToken(null); });
    return () => { active = false; remove?.(); };
  }, [siteKey, onToken]);
  return <div ref={ref} />;
}

const field = 'mt-1 block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900';
const button = 'rounded-lg bg-zinc-900 px-4 py-2.5 font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 cursor-pointer disabled:cursor-default';
const option = 'flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 has-checked:bg-zinc-50 dark:border-zinc-700 dark:has-checked:bg-zinc-800 cursor-pointer';
function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter(x => x !== item) : [...list, item];
}

interface Props {
  locale: Locale;
  providers: AIProvider[];
  subscriptions: AlertSubscription[];
  emailToken?: string;
  onEmailChange?: () => void;
  onClose: () => void;
}
export function EmailSubscriptionForm({ locale, providers, subscriptions, emailToken, onEmailChange, onClose }: Props) {
  const t = EMAIL_TEXT[locale];
  const ui = TRANSLATIONS[locale];
  const [address, setAddress] = useState('');
  const [prefs, setPrefs] = useState<EmailPreferences>(() => ({ locale, timezone: detectTimeZone(locale),
    providerIds: providers.map(item => item.id), notificationTypes: ['regular', 'banked'] }));
  const [zones] = useState(() => Intl.supportedValuesOf?.('timeZone') ?? ['Asia/Shanghai', 'Asia/Tokyo', 'America/New_York', 'America/Los_Angeles', 'Europe/London']);
  const [siteKey, setSiteKey] = useState('');
  const [challenge, setChallenge] = useState<string | null>('');
  const [attempt, setAttempt] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [link, setLink] = useState<EmailLink>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let active = true;
    if (emailToken) {
      monitorApi.inspectEmail(emailToken).then(info => {
        if (!active) return;
        setLink(info);
        if (info.purpose !== 'unsubscribe') {
          const { locale, timezone, providerIds, notificationTypes } = info;
          setPrefs({ locale, timezone, providerIds, notificationTypes });
        }
      }).catch(cause => { if (active) setError(cause instanceof ApiError && cause.status === 410 ? t.expired : t.failed); });
    } else {
      monitorApi.emailConfig().then(config => {
        if (active) config.siteKey ? setSiteKey(config.siteKey) : setError(t.unavailable);
      }).catch(() => { if (active) setError(t.unavailable); });
    }
    return () => { active = false; };
  }, [emailToken, t]);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function submit(unsubscribe = false) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (emailToken && link) {
        const action = unsubscribe ? 'unsubscribe' : link.purpose === 'verify' ? 'verify' : 'preferences';
        await monitorApi.editEmail(action, emailToken, action === 'preferences' ? prefs : undefined);
        setDone(unsubscribe ? ui.notices.unsubscribed : action === 'verify' ? t.done : t.saved);
        onEmailChange?.();
      } else if (!emailToken && challenge) {
        await monitorApi.requestEmail(address, prefs, challenge);
        setSent(true);
        setCooldown(60);
      }
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0;
      setError(status === 410 ? t.expired : status === 429 ? t.limited : t.failed);
    } finally {
      setBusy(false);
      if (!emailToken) { setChallenge(''); setAttempt(n => n + 1); }
    }
  }
  if (done) return <p role="status" className="p-6 text-sm">{done}</p>;
  if (emailToken && !link) return <p role="status" className="p-6 text-sm">{error || '…'}</p>;
  const cancelOnly = link?.purpose === 'unsubscribe';
  const verify = link?.purpose === 'verify';
  const disabled = busy || (!link && (!challenge || !!cooldown)) || !prefs.providerIds.length || !prefs.notificationTypes.length;
  return (
    <form className="space-y-4 px-6 py-5 text-xs text-zinc-800 dark:text-zinc-200" onSubmit={event => { event.preventDefault(); if (!disabled && !cancelOnly) void submit(); }}>
      {link ? <p className="break-all text-sm font-medium">{link.target}</p> : <>
        {subscriptions.filter(sub => sub.channel === 'email').map(sub => <p key={sub.id} className="break-all">{sub.target} · {sub.enabled ? t.done : t.suppressed}</p>)}
        <label className="block">{t.address}
          <input className={field} required type="email" autoComplete="email" maxLength={254} value={address} placeholder="you@example.com"
            onChange={e => { setAddress(e.target.value); setSent(false); }} />
        </label>
        <p className="text-zinc-500 dark:text-zinc-400">{t.help}</p>
      </>}
      {!cancelOnly && <fieldset disabled={verify || busy} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[2fr_3fr]">
          <label className="min-w-0">{t.language}
            <select className={field} value={prefs.locale} onChange={e => setPrefs({ ...prefs, locale: e.target.value as Locale })}>
              {LOCALE_OPTIONS.map(item => <option key={item.id} value={item.id}>{item.nativeLabel}</option>)}
            </select>
          </label>
          <label className="min-w-0">{t.timezone}
            <select className={field} value={prefs.timezone} onChange={e => setPrefs({ ...prefs, timezone: e.target.value })}>
              {[...new Set(['UTC', prefs.timezone, ...zones])].map(zone => <option key={zone}>{zone}</option>)}
            </select>
          </label>
        </div>
        <fieldset><legend className="mb-2">{ui.subModal.providersLabel}</legend>
          <div className="grid grid-cols-2 gap-2">{providers.map(({ id, name }) => <label className={option} key={id}>
            <input type="checkbox" checked={prefs.providerIds.includes(id)} onChange={() => setPrefs({ ...prefs, providerIds: toggle(prefs.providerIds, id) })} />{name}
          </label>)}</div>
        </fieldset>
        <fieldset><legend className="mb-2">{t.types}</legend>
          <div className="flex flex-wrap gap-2">{(['regular', 'banked', 'scheduled'] as const).map(kind => <label key={kind} className={option}>
            <input type="checkbox" checked={prefs.notificationTypes.includes(kind)} onChange={() => setPrefs({ ...prefs, notificationTypes: toggle(prefs.notificationTypes, kind) })} />{t[kind]}
          </label>)}</div>
        </fieldset>
      </fieldset>}
      {sent && <p className="text-emerald-700 dark:text-emerald-400" role="status">{t.sent}</p>}
      {siteKey && !cooldown && <Challenge key={attempt} siteKey={siteKey} onToken={setChallenge} />}
      {(error || challenge === null) && <p role="alert" className="text-red-600 dark:text-red-400">{error || t.unavailable}</p>}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {link && !verify && <button type="button" className="cursor-pointer text-red-600 dark:text-red-400" disabled={busy} onClick={() => void submit(true)}>{t.unsubscribe}</button>}
        <button type="button" className="cursor-pointer" onClick={onClose}>{ui.subModal.cancel}</button>
        {!cancelOnly && <button className={button} disabled={disabled} type="submit">
          {busy ? ui.subModal.saving : verify ? t.verify : link ? t.save : sent ? t.resend : t.request}{cooldown ? ` (${cooldown}s)` : ''}
        </button>}
      </div>
    </form>
  );
}
