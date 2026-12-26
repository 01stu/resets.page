import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadEnv } from 'vite';
import { PageHeading, ResetGuideFaq } from '../src/components/ResetGuideFaq';
import { BrandLogo } from '../src/components/BrandLogo';
import { ProviderIcon } from '../src/components/ProviderIcons';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../src/i18n/translations';
import { GUIDES, REFERENCES } from '../src/seo/guides';
import { assetPath, isResource, pagePath, PROVIDERS, PROVIDER_IDS, RESOURCES, SITE_ORIGIN, type PageId, type SitePage } from '../src/seo/routes';
import type { Locale } from '../src/types/monitor';
import { Footer } from '../src/components/Footer';
import { documentHtml, LanguageLinks, resourceHtml, sitemapEntries } from '../src/seo/document';
import { RESOURCES_TEXT } from '../src/i18n/resources';
import { pageContent } from '../src/seo/pageInfo';

const template = readFileSync('dist/index.html', 'utf8');
const headSlot = '<meta name="page-template" />';
const rootSlot = '<div id="root"></div>';
if (!template.includes(headSlot) || !template.includes(rootSlot)) throw new Error('Missing prerender slots in the Vite template');

// Only versioned files may use the immutable /assets/* response policy.
for (const file of readdirSync('dist/assets')) {
  if (!/-[\w-]{8,}\.[^.]+$/.test(file)) throw new Error(`Unversioned asset: ${file}`);
}
for (const font of ['plus-jakarta-sans', 'jetbrains-mono']) {
  copyFileSync(`node_modules/@fontsource-variable/${font}/LICENSE`, `dist/${font}-license.txt`);
}

// Use the same public origin as the browser. A same-origin dev proxy has no edge feed.
const base = loadEnv('production', process.cwd()).VITE_API_BASE_URL?.trim();
const feed = base && base.startsWith('https://') ? new URL(base).origin : '';

function renderPage(page: SitePage, locale: Locale) {
  if (isResource(page)) return resourceHtml(template, page, locale, null);
  const t = TRANSLATIONS[locale];
  const content = renderToStaticMarkup(<>
    <main id="main-content" className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <a href={pagePath(null, locale)} className="flex items-center gap-2 text-lg font-bold"><BrandLogo />Resets.Page</a>
      <section id="overview">
        <PageHeading page={page} locale={locale} />
        <nav aria-label={t.overview.sectionLabel} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {PROVIDER_IDS.map(id => <a key={id} href={pagePath(id, locale)} aria-current={page === id ? 'page' : undefined}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-sm font-semibold [overflow-wrap:anywhere] sm:p-4">
            <ProviderIcon providerId={id} className="size-5 shrink-0" />{GUIDES[locale][id].title}
          </a>)}
        </nav>
      </section>
      <section id="history" data-feed={feed} className="space-y-3">
        <h2 className="font-semibold">{page ? `${PROVIDERS[page].name} · ${t.history.heading}` : t.history.heading}</h2>
        <div id="recent-posts"></div>
      </section>
      <ResetGuideFaq locale={locale} page={page} />
      <LanguageLinks page={page} />
    </main>
    <Footer locale={locale} page={page} />
  </>);
  return documentHtml(template, page, locale, content);
}

const pages = [null, ...PROVIDER_IDS, ...RESOURCES];
for (const page of pages) {
  for (const { id: locale } of LOCALE_OPTIONS) {
    const path = assetPath(page, locale);
    const file = 'dist' + (path.endsWith('/') ? path + 'index' : path) + '.html';
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, renderPage(page, locale));
  }
}
// Keep builds offline. The Worker fills this Vite template using current public data.
writeFileSync('dist/_lang/resources.json', JSON.stringify({ template, feed }));
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(sitemapEntries).join('\n')}
</urlset>\n`);

const intro = `# Resets.Page

> Independent tracker of public AI usage limit reset announcements. Resets.Page cannot read your account or reset your quota.

- [All platforms](${SITE_ORIGIN}/) — recent announcements, 26-week heatmaps and reset alerts.
${PROVIDER_IDS.map(id => `- [${GUIDES.en[id].title}](${SITE_ORIGIN}${pagePath(id, 'en')})`).join('\n')}
${RESOURCES.map(id => {
  const summary = id === 'sources' ? 'Monitored accounts, reference links, last successful checks, counting rules and corrections.'
    : RESOURCES_TEXT.en[`${id}Intro`];
  return `- [${RESOURCES_TEXT.en[id]}](${SITE_ORIGIN}${pagePath(id, 'en')}) — ${summary}`;
}).join('\n')}

## Reading the history

${TRANSLATIONS.en.faq.items[0].answer} A Banked Reset is counted at issuance. It requires manual use. Do not infer a future reset time from past intervals or cite local demo records.

## Languages

${LOCALE_OPTIONS.map(opt => `[${opt.nativeLabel}](${SITE_ORIGIN}${pagePath(null, opt.id)})`).join(' · ')}
`;
writeFileSync('dist/llms.txt', intro + `\n[Provider guides and sources](${SITE_ORIGIN}/llms-full.txt)\n`);
function faqMarkdown(page: PageId) {
  return pageContent(page, 'en').faq.map(({ question, answer, source }) =>
    `### ${question}\n\n${answer}` + (source ? `\n\n[${source[0]}](${source[1]})` : '')
  ).join('\n\n');
}

writeFileSync('dist/llms-full.txt', intro + `
## [${TRANSLATIONS.en.faq.sectionLabel}](${SITE_ORIGIN}/#faq)

${faqMarkdown(null)}

## [${RESOURCES_TEXT.en.methodology}](${SITE_ORIGIN}/sources#method)

${RESOURCES_TEXT.en.selection}

${RESOURCES_TEXT.en.calculation}
` + PROVIDER_IDS.map(id => {
  const { title, summary } = GUIDES.en[id];
  const accounts = PROVIDERS[id].handles.map(handle => `- [@${handle}](https://x.com/${handle})`).join('\n');
  return `\n## [${title}](${SITE_ORIGIN}${pagePath(id, 'en')})\n\n${summary}\n\n${faqMarkdown(id)}\n\n${accounts}\n${REFERENCES[id].map(([label, url]) => `- [${label}](${url})`).join('\n')}\n`;
}).join(''));
console.log(`Rendered ${pages.length * LOCALE_OPTIONS.length} pages, sitemap and LLM references. Monthly pages render on demand.`);
