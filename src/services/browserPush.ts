import { BROWSER_PUSH_TEXT } from '../i18n/browserPush';
import type { BrowserPushSubscription, Locale } from '../types/monitor';

export interface BrowserPushPlatform {
  secure: boolean;
  supported: boolean;
  notifications?: Pick<typeof Notification, 'permission' | 'requestPermission'>;
  serviceWorker?: Pick<ServiceWorkerContainer, 'register' | 'ready'>;
}

function platform(): BrowserPushPlatform {
  return {
    secure: typeof window !== 'undefined' && window.isSecureContext,
    supported: typeof window !== 'undefined' && 'Notification' in window &&
      'PushManager' in window && 'serviceWorker' in navigator,
    notifications: typeof Notification === 'undefined' ? undefined : Notification,
    serviceWorker: typeof navigator === 'undefined' ? undefined : navigator.serviceWorker,
  };
}

export function browserPushPermission(): NotificationPermission | 'unsupported' {
  const env = platform();
  return env.supported && env.secure ? env.notifications!.permission : 'unsupported';
}

// Call directly from the Save click, before any network await, to preserve user activation.
export async function requestBrowserPushPermission(locale: Locale, env = platform()): Promise<void> {
  const text = BROWSER_PUSH_TEXT[locale];
  if (!env.secure) throw new Error(text.insecure);
  if (!env.supported) throw new Error(text.unsupported);
  if (env.notifications!.permission === 'denied') throw new Error(text.denied);
  const permission = env.notifications!.permission === 'granted'
    ? 'granted' : await env.notifications!.requestPermission();
  if (permission !== 'granted') throw new Error(permission === 'denied' ? text.denied : text.dismissed);
}

export function decodeApplicationServerKey(value: string): Uint8Array<ArrayBuffer> {
  const raw = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index++) bytes[index] = raw.charCodeAt(index);
  if (bytes.length !== 65 || bytes[0] !== 4) throw new Error('Invalid application server key.');
  return bytes;
}

export async function subscribeBrowserPush(publicKey: string, locale: Locale, env = platform()): Promise<BrowserPushSubscription> {
  if (!env.supported || !env.secure || env.notifications!.permission !== 'granted') {
    throw new Error(BROWSER_PUSH_TEXT[locale].denied);
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const registration = await env.serviceWorker!.register('/sw.js', { scope: '/', updateViaCache: 'none' });
    if (!registration.active) {
      await Promise.race([
        env.serviceWorker!.ready,
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Worker activation timed out.')), 10_000); }),
      ]);
    }
    const key = decodeApplicationServerKey(publicKey);
    let subscription = await registration.pushManager.getSubscription();
    if (subscription) {
      const previousKey = subscription.options.applicationServerKey;
      if ((subscription.expirationTime !== null && subscription.expirationTime <= Date.now()) ||
        !previousKey || previousKey.byteLength !== key.byteLength ||
        !key.every((byte, index) => new Uint8Array(previousKey)[index] === byte)) {
        await subscription.unsubscribe();
        subscription = null;
      }
    }
    subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const json = subscription.toJSON();
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) throw new Error('Invalid push subscription.');
    return { endpoint: json.endpoint, expirationTime: json.expirationTime ?? null, keys: { p256dh: json.keys.p256dh, auth: json.keys.auth } };
  } catch {
    throw new Error(BROWSER_PUSH_TEXT[locale].failed);
  } finally {
    clearTimeout(timer);
  }
}

export function updateBrowserPushWorker(): void {
  const env = platform();
  if (env.supported && env.secure) {
    void env.serviceWorker!.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
  }
}
