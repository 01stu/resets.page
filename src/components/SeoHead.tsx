import { useEffect } from 'react';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/monitor';

interface SeoHeadProps {
  locale: Locale;
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) {
      el.setAttribute('hreflang', hreflang);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SITE_ORIGIN = 'https://resets.page';

export function SeoHead({ locale }: SeoHeadProps) {
  useEffect(() => {
    const t = TRANSLATIONS[locale];
    const metaLocale = LOCALE_OPTIONS.find((item) => item.id === locale) ?? LOCALE_OPTIONS[0];
    const baseUrl = `${SITE_ORIGIN}/`;
    const canonicalUrl = locale === 'en' ? baseUrl : `${baseUrl}?lang=${locale}`;

    document.documentElement.lang = metaLocale.htmlLang;
    document.title = t.seo.title;

    upsertMeta('name', 'description', t.seo.description);
    upsertMeta('name', 'keywords', t.seo.keywords);
    upsertMeta('property', 'og:title', t.seo.title);
    upsertMeta('property', 'og:description', t.seo.description);
    upsertMeta('property', 'og:locale', metaLocale.ogLocale);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', `${SITE_ORIGIN}/og-cover.svg`);
    upsertMeta('name', 'twitter:title', t.seo.title);
    upsertMeta('name', 'twitter:description', t.seo.description);
    upsertMeta('name', 'twitter:image', `${SITE_ORIGIN}/og-cover.svg`);

    upsertLink('canonical', canonicalUrl);
    for (const option of LOCALE_OPTIONS) {
      upsertLink('alternate', option.id === 'en' ? baseUrl : `${baseUrl}?lang=${option.id}`, option.htmlLang);
    }
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((element) => element.remove());
    for (const option of LOCALE_OPTIONS.filter((item) => item.id !== locale)) {
      const alternate = document.createElement('meta');
      alternate.setAttribute('property', 'og:locale:alternate');
      alternate.content = option.ogLocale;
      document.head.appendChild(alternate);
    }
    upsertLink('alternate', baseUrl, 'x-default');

    // Synchronize structured data language dynamically for crawlers executing JS
    const jsonLdEl = document.getElementById('ai-resets-jsonld');
    if (jsonLdEl) {
      const schemaGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Resets.Page',
            url: canonicalUrl,
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'All',
            inLanguage: metaLocale.htmlLang,
            description: t.seo.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'Dataset',
            name: 'Multi-Platform AI Usage Limit Reset History',
            url: canonicalUrl,
            description: t.seo.description,
            inLanguage: metaLocale.htmlLang,
            license: 'https://creativecommons.org/licenses/by/4.0/',
            variableMeasured: [
              'Total Resets',
              'Average Reset Interval (days)',
              'Longest Wait (days)',
            ],
          },
          {
            '@type': 'FAQPage',
            inLanguage: metaLocale.htmlLang,
            mainEntity: t.faq.items.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
        ],
      };
      jsonLdEl.textContent = JSON.stringify(schemaGraph);
    }
  }, [locale]);

  return null;
}
