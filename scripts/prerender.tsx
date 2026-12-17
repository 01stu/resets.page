import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadEnv } from 'vite';
import { PageHeading, ResetGuideFaq } from '../src/components/ResetGuideFaq';
import { BrandLogo } from '../src/components/BrandLogo';
import { ProviderIcon } from '../src/components/ProviderIcons';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../src/i18n/translations';
import { GUIDES, REFERENCES } from '../src/seo/guides';
import { headTags, pageInfo } from '../src/seo/pageInfo';
import { assetPath, pagePath, PROVIDERS, PROVIDER_IDS, SITE_ORIGIN, type PageId } from '../src/seo/routes';
import type { Locale } from '../src/types/monitor';
import { escapeHtml } from '../src/seo/html';

const template = readFileSync('dist/index.html', 'utf8');
const headSlot = '<meta name="page-template" />';
const rootSlot = '<div id="root"></div>';
if (!template.includes(headSlot) || !template.includes(rootSlot)) throw new Error('Missing prerender slots in the Vite template');

// Use the same public origin as the browser. A same-origin dev proxy has no edge feed.
const base = loadEnv('production', process.cwd()).VITE_API_BASE_URL?.trim();
const feed = base && base.startsWith('https://') ? new URL(base).origin : '';

function renderPage(page: PageId, locale: Locale) {
  const { lang, tags } = headTags(page, locale);
  const head = tags.map(({ tag, text, attrs }) => {
    const props = Object.entries(attrs).map(([key, value]) => ` ${key}="${escapeHtml(value)}"`).join('');
    const open = `<${tag} data-page-head${props}>`;
    return text == null ? open : `${open}${tag === 'script' ? text : escapeHtml(text)}</${tag}>`;
  }).join('\n    ');
  const t = TRANSLATIONS[locale];
  const content = renderToStaticMarkup(
    <main id="main-content" className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <a href={pagePath(null, locale)} className="flex items-center gap-2 text-lg font-bold"><BrandLogo />Resets.Page</a>
      <section id="overview">
        <PageHeading page={page} locale={locale} />
        <nav aria-label={t.overview.sectionLabel} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PROVIDER_IDS.map(id => <a key={id} href={pagePath(id, locale)} aria-current={page === id ? 'page' : undefined}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm font-semibold">
            <ProviderIcon providerId={id} className="size-5 shrink-0" />{GUIDES[locale][id].title}
          </a>)}
        </nav>
      </section>
      <section id="history" data-feed={feed} className="space-y-3">
        <h2 className="font-semibold">{page ? `${PROVIDERS[page].name} · ${t.history.heading}` : t.history.heading}</h2>
        <div id="recent-posts"></div>
      </section>
      <ResetGuideFaq locale={locale} page={page} />
      <nav className="flex flex-wrap gap-4 text-sm underline">
        {LOCALE_OPTIONS.map(opt => <a hrefLang={opt.htmlLang} lang={opt.htmlLang} key={opt.id} href={pagePath(page, opt.id)}>{opt.nativeLabel}</a>)}
      </nav>
    </main>
  );
  return template.replace('<html lang="en">', `<html lang="${lang.htmlLang}">`)
    .replace(headSlot, () => head).replace(rootSlot, () => `<div id="root">${content}</div>`);
}

const entries: string[] = [];
for (const page of [null, ...PROVIDER_IDS]) {
  for (const { id: locale } of LOCALE_OPTIONS) {
    const path = assetPath(page, locale);
    const file = 'dist' + (path.endsWith('/') ? path + 'index' : path) + '.html';
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, renderPage(page, locale));
    const { canonical, alternates } = pageInfo(page, locale);
    const links = alternates.map(({ hrefLang, href }) => `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeHtml(href)}" />`);
    entries.push(`  <url>\n    <loc>${escapeHtml(canonical)}</loc>\n${links.join('\n')}\n  </url>`);
  }
}
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>\n`);

const intro = `# Resets.Page

> Independent tracker of public AI usage limit reset announcements. Resets.Page cannot read your account or reset your quota.

- [All platforms](${SITE_ORIGIN}/) — recent announcements, 26-week heatmaps and reset alerts.
${PROVIDER_IDS.map(id => `- [${GUIDES.en[id].title}](${SITE_ORIGIN}${pagePath(id, 'en')})`).join('\n')}

## Reading the history

${TRANSLATIONS.en.faq.items[0].answer} A Banked Reset is counted at issuance. It requires manual use. Do not infer a future reset time from past intervals or cite local demo records.

## Languages

${LOCALE_OPTIONS.map(opt => `[${opt.nativeLabel}](${SITE_ORIGIN}${pagePath(null, opt.id)})`).join(' · ')}
`;
writeFileSync('dist/llms.txt', intro + `\n[Provider guides and sources](${SITE_ORIGIN}/llms-full.txt)\n`);
writeFileSync('dist/llms-full.txt', intro + PROVIDER_IDS.map(id => {
  const { title, summary, question, answer } = GUIDES.en[id];
  const { handle } = PROVIDERS[id];
  return `\n## [${title}](${SITE_ORIGIN}${pagePath(id, 'en')})\n\n${summary}\n\n${question}\n\n${answer}\n\n- [@${handle}](https://x.com/${handle})\n${REFERENCES[id].map(([label, url]) => `- [${label}](${url})`).join('\n')}\n`;
}).join(''));
console.log(`Rendered ${entries.length} pages, sitemap and LLM references.`);
