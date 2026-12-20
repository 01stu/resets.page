import { Bell, Hash, Mail, MessageSquare, Send, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale, SubscriptionDialogChannel, SubscriptionOption } from '../types/monitor';

const CHANNEL_BUTTONS: { channel: SubscriptionOption; Icon: typeof Bell }[] = [
  { channel: 'browser', Icon: Bell },
  { channel: 'email', Icon: Mail },
  { channel: 'telegram', Icon: Send },
  { channel: 'qq', Icon: Users },
  { channel: 'feishu', Icon: Send },
  { channel: 'dingtalk', Icon: MessageSquare },
  { channel: 'slack', Icon: Hash },
];

interface SubscriptionChannelsProps {
  locale: Locale;
  onOpen: (channel: SubscriptionDialogChannel) => void;
  variant: 'toolbar' | 'dialog';
  activeBrowserCount?: number;
  activeEmailCount?: number;
  selected?: SubscriptionDialogChannel;
}

export function SubscriptionChannels({
  locale, onOpen, variant, activeBrowserCount = 0, activeEmailCount = 0, selected = 'browser',
}: SubscriptionChannelsProps) {
  const labels = TRANSLATIONS[locale].hero.channels;
  const inDialog = variant === 'dialog';

  return CHANNEL_BUTTONS.map(({ channel, Icon }) => {
    const current = channel === selected;
    const count = channel === 'browser' ? activeBrowserCount : channel === 'email' ? activeEmailCount : 0;
    const className = inDialog
      ? `inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
          current
            ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#1A202B] dark:text-zinc-50'
            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
        }`
      : `inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
          count > 0
            ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'
            : 'border-zinc-200/90 bg-white text-zinc-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-zinc-400 hover:text-zinc-950 dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50'
        }`;
    const label = (
      <>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{labels[channel]}</span>
        {count > 0 && <span className="font-mono-tabular opacity-80">({count})</span>}
      </>
    );

    if (channel === 'telegram') {
      return (
        <a
          key={channel}
          href="https://t.me/+OLc0kUFNOe4wNWQ1"
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      );
    }
    return (
      <button
        key={channel}
        type="button"
        aria-haspopup={inDialog ? undefined : 'dialog'}
        aria-current={inDialog && current ? 'true' : undefined}
        onClick={() => onOpen(channel)}
        className={className}
      >
        {label}
      </button>
    );
  });
}
