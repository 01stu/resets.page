import { renderToStaticMarkup } from 'react-dom/server.edge';
import { BrandLogo } from '../components/BrandLogo';
import { Footer } from '../components/Footer';
import { ResourceContent } from '../components/ResourceContent';
import { LOCALE_OPTIONS } from '../i18n/translations';
import type { Locale } from '../types/monitor';
import { monthOf, type Archive } from './archive';
import { escapeHtml } from './html';
import { headTags } from './pageInfo';
import { pagePath, SITE_ORIGIN, type ResourceId, type SitePage } from './routes';

export function documentHtml(template: string, page: SitePage, locale: Locale, content: string, archive?: Archive | null) {
  const { lang, tags } = headTags(page, locale, archive);
  const head = tags.map(({ tag, text, attrs }) => {
    const props = Object.entries(attrs).map(([key, value]) => ` ${key}="${escapeHtml(value)}"`).join('');
    const open = `<${tag} data-page-head${props}>`;
    return text == null ? open : `${open}${tag === 'script' ? text : escapeHtml(text)}</${tag}>`;
  }).join('\n    ');
  return template.replace('<html lang="en">', `<html lang="${lang.htmlLang}">`)
    .replace('<meta name="page-template" />', () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
}

export function LanguageLinks({ page }: { page: SitePage }) {
  return <nav className="flex flex-wrap gap-4 text-sm underline">
    {LOCALE_OPTIONS.map(opt => <a hrefLang={opt.htmlLang} lang={opt.htmlLang} key={opt.id} href={pagePath(page, opt.id)}>{opt.nativeLabel}</a>)}
  </nav>;
}

// Use the same components for the static resource pages and the live monthly archive.
export function resourceHtml(template: string, page: ResourceId, locale: Locale, data: Archive | null) {
  const month = monthOf(page);
  const archive = data && {
    checked: data.checked,
    events: page === 'sources' ? [] : month ? data.events.filter(e => e.timestamp.startsWith(month)) : data.events,
  };
  const markup = renderToStaticMarkup(<>
    <main id="main-content" className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <a href={pagePath(null, locale)} className="flex items-center gap-2 text-lg font-bold"><BrandLogo />Resets.Page</a>
      <ResourceContent page={page} locale={locale} archive={archive} />
      <LanguageLinks page={page} />
    </main>
    <Footer locale={locale} page={page} />
  </>);
  const initial = archive ? `<script id="public-archive" type="application/json">${JSON.stringify(archive).replaceAll('<', '\\u003c')}</script>` : '';
  return documentHtml(template, page, locale, markup + initial, archive);
}

export function sitemapEntries(page: SitePage) {
  const links = [...LOCALE_OPTIONS.map(({ id, htmlLang }) => [htmlLang, pagePath(page, id)]),
    ['x-default', pagePath(page, 'en')]]
    .map(([lang, path]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeHtml(SITE_ORIGIN + path)}" />`)
    .join('\n');
  return LOCALE_OPTIONS.map(({ id }) =>
    `  <url>\n    <loc>${escapeHtml(SITE_ORIGIN + pagePath(page, id))}</loc>\n${links}\n  </url>`).join('\n');
}
