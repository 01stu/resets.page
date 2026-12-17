import { useEffect } from 'react';
import type { Locale } from '../types/monitor';
import { headTags } from '../seo/pageInfo';
import type { PageId } from '../seo/routes';

export function SeoHead({ locale, page }: { locale: Locale; page: PageId }) {
  useEffect(() => {
    const { lang, tags } = headTags(page, locale);
    document.documentElement.lang = lang.htmlLang;
    const fragment = document.createDocumentFragment();
    for (const { tag, attrs, text } of tags) {
      const element = document.createElement(tag);
      element.setAttribute('data-page-head', '');
      for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
      if (text) element.textContent = text;
      fragment.appendChild(element);
    }
    document.head.querySelectorAll('[data-page-head]').forEach(el => el.remove());
    document.head.appendChild(fragment);
  }, [locale, page]);
  return null;
}
