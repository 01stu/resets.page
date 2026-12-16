import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SubscriptionChannels } from './SubscriptionChannels';
import { SubscriptionModal } from './SubscriptionModal';
import type { SubscriptionDialogChannel } from '../types/monitor';

function renderDialog(channel: SubscriptionDialogChannel) {
  return renderToStaticMarkup(createElement(SubscriptionModal, {
    locale: 'zh', channel, providers: [], subscriptions: [],
    onClose() {}, onChangeChannel() {},
    async onCreateSubscription() {}, async onDeleteSubscription() {}, async onTestBrowserPush() {},
  }));
}

test('toolbar and subscription dialog link to the same Telegram channel in a new tab', () => {
  const toolbar = renderToStaticMarkup(createElement(SubscriptionChannels, {
    locale: 'zh', variant: 'toolbar', onOpen() {},
  }));
  const dialog = renderDialog('browser');
  const telegram = (html: string) => html.match(/<a href="(https:\/\/t\.me\/[^"]+)" target="_blank"[^>]*>.*?Telegram<\/span><\/a>/)?.[1];
  assert.ok(telegram(toolbar));
  assert.equal(telegram(dialog), telegram(toolbar));
  assert.doesNotMatch(dialog, /Chat ID|subscription-target-input/);
});

test('QQ and upcoming channels show information without a subscription form', () => {
  for (const channel of ['qq', 'feishu', 'dingtalk', 'slack'] as const) {
    const html = renderDialog(channel);
    assert.match(html, channel === 'qq' ? /76342621/ : /即将支持/);
    assert.doesNotMatch(html, /<form|<input/);
  }
});
