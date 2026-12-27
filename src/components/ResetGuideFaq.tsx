import { ChevronDown, ArrowUpRight } from 'lucide-react';
import { pickLocalized, TRANSLATIONS } from '../i18n/translations';
import { DATA_LABELS } from '../i18n/dataLabels';
import { pageContent } from '../seo/pageInfo';
import { REFERENCES, referenceLabel } from '../seo/guides';
import { isPublicPost, postStatus } from '../seo/posts';
import { pagePath, PROVIDERS, type PageId } from '../seo/routes';
import type { Locale, ResetEvent } from '../types/monitor';

interface GuideProps {
  locale: Locale;
  page: PageId;
}

export function PageHeading({ page, locale, latest, nowMs }: GuideProps & { latest?: ResetEvent | null; nowMs?: number }) {
  const { heading, description } = pageContent(page, locale);
  return (
    <div className="mb-4 space-y-2">
      <h1 className="text-balance text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{heading}</h1>
      <p className={`text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 ${page ? 'max-w-4xl' : ''}`}>{description}</p>
      {page && <>
        {latest && nowMs !== undefined && isPublicPost(latest) && (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">{postStatus(latest.timestamp, locale, nowMs)}</span>
            <time className="font-mono-tabular text-xs" dateTime={latest.timestamp}>
              {new Date(latest.timestamp).toISOString().slice(0, 16).replace('T', ' ')} UTC
            </time>
            <a className="inline-flex items-center gap-1 font-medium hover:underline underline-offset-4" href={latest.sourceUrl}
              target="_blank" rel="noreferrer" title={DATA_LABELS[locale].sourcePost}>
              {pickLocalized(latest.title, latest.titleI18n, locale)}<ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <a className="underline underline-offset-4 hover:text-orange-600" href={pagePath(null, locale)}>
            {TRANSLATIONS[locale].overview.heading}
          </a>
          {REFERENCES[page].map(([label, href]) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-orange-600">
              {referenceLabel(label, locale)}<ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ))}
          {PROVIDERS[page].handles.map(handle => (
            <a key={handle} href={`https://x.com/${handle}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-orange-600">
              @{handle}<ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ))}
        </div>
      </>}
    </div>
  );
}

export function ResetGuideFaq({ locale, page }: GuideProps) {
  const t = TRANSLATIONS[locale].faq;
  const { faq } = pageContent(page, locale);
  return (
    <section id="faq" aria-label={t.sectionLabel} className="scroll-mt-20 space-y-4">
      <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{t.heading}</h2>
      <div className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:divide-[#1E232E] dark:border-[#222733] dark:bg-[#11141A]">
        {faq.map(item => (
          <details name="reset-faq" key={item.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-medium text-zinc-900 hover:bg-zinc-50/80 dark:text-zinc-100 dark:hover:bg-[#161B24]/70 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 text-balance">{item.question}</span>
              <ChevronDown className="size-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="space-y-2 px-5 pb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              <p>{item.answer}</p>
              {item.source && (
                <a href={item.source[1]} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4 hover:text-orange-700 dark:hover:text-orange-400">
                  {referenceLabel(item.source[0], locale)}<ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
