import { RESOURCES_TEXT } from '../i18n/resources';
import { TRANSLATIONS } from '../i18n/translations';
import { pagePath, RESOURCES, type SitePage } from '../seo/routes';
import type { Locale } from '../types/monitor';

export function Footer({ locale, page }: { locale: Locale; page: SitePage }) {
  const link = 'py-2 transition-colors hover:text-zinc-950 hover:underline underline-offset-4 dark:hover:text-zinc-100 aria-[current=page]:text-zinc-950 dark:aria-[current=page]:text-zinc-100';
  return (
    <footer className="mt-12 border-t border-zinc-200/80 dark:border-[#1E232E]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-zinc-600 sm:px-6 md:flex-row md:text-left lg:px-8 dark:text-zinc-400">
        <div className="space-y-1">
          <a className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100" href={pagePath(null, locale)}>Resets.Page</a>
          <p>{TRANSLATIONS[locale].footer.tagline}</p>
        </div>
        <nav aria-label={TRANSLATIONS[locale].footer.tagline} className="flex flex-wrap items-center justify-center gap-x-4 font-medium sm:gap-x-6">
          {RESOURCES.map(id => (
            <a key={id} href={pagePath(id, locale)} aria-current={page === id ? 'page' : undefined} className={link}>
              {RESOURCES_TEXT[locale][id]}
            </a>
          ))}
          <a href="/llms.txt" target="_blank" rel="noreferrer" className={`${link} font-mono-tabular`}>llms.txt</a>
        </nav>
      </div>
    </footer>
  );
}
