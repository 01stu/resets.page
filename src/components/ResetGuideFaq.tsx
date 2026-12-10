import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/monitor';

interface ResetGuideFaqProps {
  locale: Locale;
}

export function ResetGuideFaq({ locale }: ResetGuideFaqProps) {
  const t = TRANSLATIONS[locale].faq;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="faq"
      aria-label={t.sectionLabel}
      className="scroll-mt-20 space-y-4"
    >
      <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        {t.heading}
      </h2>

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
