import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SubscriptionChannels } from './SubscriptionChannels';
import { SubscriptionModal } from './SubscriptionModal';
import { defaultEmailPreferences } from './EmailSubscriptionForm';
import type { SubscriptionDialogChannel } from '../types/monitor';

function renderDialog(channel: SubscriptionDialogChannel, xUsername?: string) {
  return renderToStaticMarkup(createElement(SubscriptionModal, {
    locale: 'zh', channel, providers: [], subscriptions: [], xUsername,
    onClose() {}, onChangeChannel() {},
    async onCreateSubscription() {}, async onDeleteSubscription() {}, async onTestBrowserPush() {},
  }));
}

test('only a configured X handle adds an external link to both channel lists', () => {
  const toolbar = renderToStaticMarkup(createElement(SubscriptionChannels, {
    locale: 'en', variant: 'toolbar', xUsername: 'reset_alerts', onOpen() {},
  }));
  for (const html of [toolbar, renderDialog('browser', 'reset_alerts')]) {
    assert.match(html, /href="https:\/\/x.com\/reset_alerts" target="_blank" rel="noopener noreferrer"[^>]*aria-label="X · @reset_alerts"/);
  }
  for (const invalid of [undefined, '', 'user/other', 'https://example.com']) {
    assert.doesNotMatch(renderDialog('browser', invalid), /href="https:\/\/x\.com\//);
  }
});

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
    if (channel === 'qq') assert.doesNotMatch(html, /催促一下/);
    else assert.match(html, /即将支持.*<button[^>]*disabled=""[^>]*>.*催促一下.*aria-live="polite"/s);
    assert.doesNotMatch(html, /<form|<input/);
  }
});

test('email subscriptions default to all notification types without a type selector', () => {
  assert.deepEqual(defaultEmailPreferences('zh', []).notificationTypes, ['regular', 'banked', 'scheduled']);
  const html = renderDialog('email');
  assert.match(html, /aria-current="true"[^>]*>.*?邮件/);
  assert.match(html, /type="email"/);
  assert.match(html, /邮件语言/);
  assert.match(html, /时区/);
  assert.match(html, /selected="">简体中文/);
  assert.doesNotMatch(html, /通知类型|额度重置|手动重置机会发放|重置预告/);
  assert.doesNotMatch(html, /Web Push|即将支持/);
  const toolbar = renderToStaticMarkup(createElement(SubscriptionChannels, {
    locale: 'en', variant: 'toolbar', activeEmailCount: 1, onOpen() {},
  }));
  assert.match(toolbar, /Email<\/span><span[^>]*>\(1\)/);
});
