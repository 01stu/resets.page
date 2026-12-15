import { Bell, Hash, MessageSquare, Send, Users } from 'lucide-react';
import type { SubscriptionOption } from '../types/monitor';

export const CHANNEL_BUTTONS: { channel: SubscriptionOption; Icon: typeof Bell }[] = [
  { channel: 'browser', Icon: Bell },
  { channel: 'telegram', Icon: Send },
  { channel: 'qq', Icon: Users },
  { channel: 'feishu', Icon: Send },
  { channel: 'dingtalk', Icon: MessageSquare },
  { channel: 'slack', Icon: Hash },
];
