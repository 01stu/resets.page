import type { Locale, ResetEvent } from '../types/monitor';
import { pickLocalized } from './translations';

export function quotePost(text: string) {
  const body = text.trim();
  if (!body || (body.startsWith('“') && body.endsWith('”'))) return body;
  if (body.length >= 2 && body.startsWith('"') && body.endsWith('"')) {
    return `“${body.slice(1, -1)}”`;
  }
  return `“${body}”`;
}

export function localizedEventNote(event: ResetEvent, locale: Locale) {
  const note = pickLocalized(event.note, event.noteI18n, locale);
  return event.sourceType === 'x_post' ? quotePost(note) : note;
}
