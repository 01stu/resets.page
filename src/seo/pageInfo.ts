import { LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import { RESOURCES_TEXT } from '../i18n/resources';
import type { Locale } from '../types/monitor';
import { monthLabel, monthOf, type Archive, type ArchiveEvent } from './archive';
import { GUIDES, REFERENCES } from './guides';
import { isResource, pagePath, PROVIDERS, SITE_ORIGIN, type SitePage } from './routes';

export function pageContent(id: SitePage, locale: Locale, monthEvents: ArchiveEvent[] = []) {
  const t = TRANSLATIONS[locale];
  if (isResource(id)) {
    const copy = RESOURCES_TEXT[locale];
    const section = id === 'guides' || id === 'sources' ? id : 'history';
    const month = monthOf(id);
    const date = month ? monthLabel(month, locale) : '';
    const heading = date ? `${copy.history} · ${date}` : copy[section];
    const title = `${heading} | ${t.overview.heading} | Resets.Page`;
    const banked = monthEvents.filter(event => event.type === 'banked').length;
    const description = month && monthEvents.length
      ? copy.monthSummary(monthEvents.length - banked, banked)
      : copy[`${section}Intro`];
    return { heading, title, description, faq: [] };
  }
  const guide = id && GUIDES[locale][id];
  const title = guide ? `${guide.title} | Resets.Page` : t.seo.title;
  const description = guide ? guide.summary : t.seo.description;
  const heading = guide ? guide.title : t.overview.heading;
  const faq = guide ? [{ question: guide.question, answer: guide.answer }, ...t.faq.items] : t.faq.items;
  return { title, description, heading, faq };
}

export function pageInfo(id: SitePage, locale: Locale, archive?: Archive | null) {
  const month = isResource(id) && monthOf(id);
  const records = month ? archive?.events.filter(event => event.timestamp.startsWith(month)) : undefined;
  const { title, description, heading, faq } = pageContent(id, locale, records);
  const citations = id === 'sources'
    ? Object.values(REFERENCES).flat().map(([, url]) => url)
    : records?.flatMap(event => event.sourceUrl ? [event.sourceUrl] : []);
  const canonical = SITE_ORIGIN + pagePath(id, locale);
  const lang = LOCALE_OPTIONS.find(option => option.id === locale)!;
  const alternates = [
    ...LOCALE_OPTIONS.map(option => ({ hrefLang: option.htmlLang, href: SITE_ORIGIN + pagePath(id, option.id) })),
    { hrefLang: 'x-default', href: SITE_ORIGIN + pagePath(id, 'en') },
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': SITE_ORIGIN + '/#site', name: 'Resets.Page', url: SITE_ORIGIN + '/' },
      ...(isResource(id) ? [{
        '@type': id === 'sources' ? 'AboutPage' : 'CollectionPage',
        '@id': canonical + '#page', name: heading, url: canonical,
        isPartOf: { '@id': SITE_ORIGIN + '/#site' }, inLanguage: lang.htmlLang, description,
        ...(citations?.length ? { citation: citations } : {}),
      }] : [{
        '@type': 'WebPage', '@id': canonical + '#page', name: heading, url: canonical,
        isPartOf: { '@id': SITE_ORIGIN + '/#site' }, inLanguage: lang.htmlLang, description,
        ...(id ? {
          about: { '@type': 'Thing', name: PROVIDERS[id].name },
          citation: REFERENCES[id].map(([, url]) => url),
        } : {
          mainEntity: {
            '@type': 'WebApplication', name: 'Resets.Page', url: canonical,
            applicationCategory: 'DeveloperApplication', operatingSystem: 'All', description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        }),
        hasPart: { '@id': canonical + '#faq' },
      },
      {
        '@type': 'FAQPage', '@id': canonical + '#faq', inLanguage: lang.htmlLang,
        mainEntity: (id ? faq.slice(0, 1) : faq).map(({ question, answer }) => ({
          '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }]),
    ],
  };
  return { title, description, heading, faq, canonical, lang, alternates, schema };
}

// Shared by the HTML build and client-side navigation, including back/forward.
export function headTags(id: SitePage, locale: Locale, archive?: Archive | null) {
  const { title, heading, description: summary, lang, alternates, canonical, schema } = pageInfo(id, locale, archive);
  const description = isResource(id) && monthOf(id) ? `${heading} · ${summary}` : summary;
  const tags: { tag: 'title' | 'link' | 'meta' | 'script'; attrs: Record<string, string>; text?: string }[] = [
    { tag: 'title', attrs: {}, text: title },
    { tag: 'meta', attrs: { name: 'description', content: description } },
    { tag: 'link', attrs: { rel: 'canonical', href: canonical } },
    ...alternates.map(({ hrefLang, href }) => ({ tag: 'link' as const, attrs: { rel: 'alternate', hreflang: hrefLang, href } })),
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:url', content: canonical } },
    { tag: 'meta', attrs: { property: 'og:locale', content: lang.ogLocale } },
    ...LOCALE_OPTIONS.filter(opt => opt.id !== locale).map(opt => ({ tag: 'meta' as const, attrs: { property: 'og:locale:alternate', content: opt.ogLocale } })),
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
    { tag: 'script', attrs: { id: 'ai-resets-jsonld', type: 'application/ld+json' }, text: JSON.stringify(schema).replaceAll('<', '\\u003c') },
  ];
  return { lang, tags };
}
