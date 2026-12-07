import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TRANSLATIONS, pickLocalized } from '../i18n/translations';
import type { AIProvider, Locale } from '../types/monitor';
import { ProviderIcon } from './ProviderIcons';

interface ResetGuideFaqProps {
  locale: Locale;
  providers: AIProvider[];
}

export function ResetGuideFaq({ locale, providers }: ResetGuideFaqProps) {
  const t = TRANSLATIONS[locale].faq;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label={t.sectionLabel}
      className="scroll-mt-20 space-y-6"
    >
      <div>
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {t.heading}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {t.subtitle}
        </p>
      </div>

      {/* GEO-friendly structured specification table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        <div className="border-b border-zinc-100 px-5 py-3 dark:border-[#1E232E]">
          <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {t.cadenceTableTitle}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-zinc-500 dark:border-[#1E232E] dark:bg-[#0D1016]/70 dark:text-zinc-400">
                <th className="py-2.5 pr-4 pl-5 font-medium whitespace-nowrap">{t.colProvider}</th>
                <th className="px-4 py-2.5 font-medium whitespace-nowrap">{t.colSource}</th>
                <th className="px-4 py-2.5 font-medium">{t.colWindow}</th>
                <th className="py-2.5 pr-5 pl-4 text-right font-medium whitespace-nowrap">
                  {t.colTimeZone}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-[#1B202A]">
              {providers.map((provider) => (
                <tr key={provider.id} className="hover:bg-zinc-50/60 dark:hover:bg-[#161B24]/70">
                  <td className="py-3 pr-4 pl-5 font-medium text-zinc-900 whitespace-nowrap dark:text-zinc-100">
                    <div className="flex items-center gap-2">
                      <ProviderIcon providerId={provider.id} className="h-4 w-4 text-zinc-900 dark:text-zinc-100" />
                      <span>{provider.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-zinc-600 whitespace-nowrap dark:text-zinc-400">
                    {provider.sourceHandle}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {pickLocalized(
                      provider.resetCadenceHint,
                      provider.resetCadenceHintI18n,
                      locale
                    )}
                  </td>
                  <td className="py-3 pr-5 pl-4 text-right font-mono-tabular text-zinc-500 whitespace-nowrap dark:text-zinc-400">
                    {provider.sourceTimeZone} ({provider.sourceTimeZoneLabel})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collapsible Q&A matching Schema.org FAQPage 1:1 */}
      <div className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:divide-[#1E232E] dark:border-[#222733] dark:bg-[#11141A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        {t.items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50/80 dark:text-zinc-100 dark:hover:bg-[#161B24]/70 cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
