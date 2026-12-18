import { Check, ChevronDown, Globe, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/monitor';
import { BrandLogo } from './BrandLogo';
import { pagePath } from '../seo/routes';

interface HeaderProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
  onOpenSubscriptions: () => void;
  dashboardHref?: string;
}

export function Header({
  locale,
  onChangeLocale,
  isDark,
  onSetTheme,
  onOpenSubscriptions,
  dashboardHref = '',
}: HeaderProps) {
  const t = TRANSLATIONS[locale].nav;
  const languageLabel = TRANSLATIONS[locale].hero.languageLabel;

  const [menuOpen, setMenuOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    LOCALE_OPTIONS.find((opt) => opt.id === locale) ?? LOCALE_OPTIONS[0];

  const filteredOptions = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return LOCALE_OPTIONS;
    return LOCALE_OPTIONS.filter(
      (opt) =>
        opt.nativeLabel.toLowerCase().includes(q) ||
        opt.label.toLowerCase().includes(q) ||
        opt.shortCode.toLowerCase().includes(q) ||
        opt.id.toLowerCase().includes(q)
    );
  }, [filterQuery]);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setFilterQuery('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setFilterQuery('');
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelectLocale = (nextLocale: Locale) => {
    onChangeLocale(nextLocale);
    setMenuOpen(false);
    setFilterQuery('');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#F7F8FA]/85 backdrop-blur-md transition-colors duration-200 dark:border-[#1E232E] dark:bg-[#090B0F]/85">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-3 focus:py-1.5 focus:text-xs focus:text-white"
      >
        {t.ariaSkipToContent}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:gap-x-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark + wordmark + subtitle */}
        <a
          href={pagePath(null, locale)}
          className="flex items-center gap-2.5 shrink-0"
        >
          <BrandLogo className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-zinc-950 dark:text-zinc-50" />
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-bold leading-tight tracking-tight text-zinc-950 whitespace-nowrap dark:text-zinc-50">
              Resets.Page
            </span>
            {TRANSLATIONS[locale].overview.subtitle && (
              <span className="mt-0.5 hidden max-w-60 truncate text-[11px] leading-tight font-medium text-zinc-500 sm:block dark:text-zinc-400">
                {TRANSLATIONS[locale].overview.subtitle}
              </span>
            )}
          </div>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={t.ariaMainNav}
          className="hidden lg:flex items-center gap-4 text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          <a
            href={`${dashboardHref}#overview`}
            className="transition-colors duration-150 hover:text-zinc-950 dark:hover:text-zinc-50 whitespace-nowrap shrink-0"
          >
            {t.overview}
          </a>
          <a
            href={`${dashboardHref}#heatmap`}
            className="transition-colors duration-150 hover:text-zinc-950 dark:hover:text-zinc-50 whitespace-nowrap shrink-0"
          >
            {t.heatmap}
          </a>
          <a
            href={`${dashboardHref}#history`}
            className="transition-colors duration-150 hover:text-zinc-950 dark:hover:text-zinc-50 whitespace-nowrap shrink-0"
          >
            {t.history}
          </a>
          <a
            href={`${dashboardHref}#faq`}
            className="transition-colors duration-150 hover:text-zinc-950 dark:hover:text-zinc-50 whitespace-nowrap shrink-0"
          >
            {t.faq}
          </a>
          <button
            type="button"
            onClick={onOpenSubscriptions}
            className="transition-colors duration-150 hover:text-zinc-950 dark:hover:text-zinc-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.alerts}
          </button>
        </nav>

        {/* Zone 3: Theme Switcher + Scalable Language Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.themeGroupLabel}
            className="inline-flex h-8 items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-[#242936] dark:bg-[#0D1016]"
          >
            <button
              type="button"
              data-testid="theme-light-button"
              onClick={() => onSetTheme(false)}
              aria-label={t.themeLight}
              aria-pressed={!isDark}
              title={t.themeLight}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-all duration-150 cursor-pointer ${
                !isDark
                  ? 'bg-white text-amber-600 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="theme-dark-button"
              onClick={() => onSetTheme(true)}
              aria-label={t.themeDark}
              aria-pressed={isDark}
              title={t.themeDark}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-all duration-150 cursor-pointer ${
                isDark
                  ? 'bg-[#1A202B] text-amber-300 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div ref={dropdownRef} className="relative shrink-0">
            <button
              type="button"
              data-testid="language-dropdown-trigger"
              aria-label={languageLabel}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white px-2.5 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors duration-150 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-zinc-50 dark:focus-visible:outline-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              <span>{activeOption.nativeLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label={languageLabel}
                className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-[#242936] dark:bg-[#141820] dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]"
              >
                {LOCALE_OPTIONS.length > 6 && (
                  <div className="mb-1 px-1 pt-0.5">
                    <input
                      type="text"
                      value={filterQuery}
                      onChange={(e) => setFilterQuery(e.target.value)}
                      placeholder={t.languageSearchPlaceholder}
                      aria-label={languageLabel}
                      className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-[#2A303E] dark:bg-[#0D1016] dark:text-zinc-100"
                    />
                  </div>
                )}

                <div className="max-h-72 space-y-0.5 overflow-y-auto">
                  {filteredOptions.map((opt) => {
                    const selected = opt.id === locale;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        data-testid={`language-option-${opt.id}`}
                        onClick={() => handleSelectLocale(opt.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-150 cursor-pointer ${
                          selected
                            ? 'bg-zinc-100 font-semibold text-zinc-950 dark:bg-[#1D2330] dark:text-zinc-50'
                            : 'font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-[#191E29] dark:hover:text-zinc-50'
                        }`}
                      >
                        <span className="truncate">{opt.nativeLabel}</span>
                        <span className="ml-2 flex items-center gap-1.5 shrink-0">
                          <span className="font-mono-tabular text-[11px] text-zinc-400 dark:text-zinc-500">
                            {opt.shortCode}
                          </span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

