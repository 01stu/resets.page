import { Check, ChevronDown, Github, Globe, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/monitor';
import { BrandLogo } from './BrandLogo';
import { pagePath } from '../seo/routes';

export type ThemeMode = 'light' | 'dark' | 'system';

const controlClass = 'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 shadow-xs transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 aria-expanded:border-zinc-400 dark:border-[#242936] dark:bg-[#11141A] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-zinc-50 dark:aria-expanded:border-zinc-600';

interface DropdownProps<T extends string> {
  name: 'theme' | 'language';
  label: string;
  value: T;
  options: { id: T; label: string; triggerLabel?: string; icon?: LucideIcon }[];
  onChange: (value: T) => void;
}

function HeaderDropdown<T extends string>({ name, label, value, options, onChange }: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const active = options.find(option => option.id === value) ?? options[0];
  const triggerLabel = active.triggerLabel ?? active.label;
  const Icon = active.icon ?? Globe;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div ref={container} className="relative flex" onKeyDown={event => {
      if (event.key === 'Escape' && open) closeMenu();
    }}>
      <button
        ref={trigger}
        type="button"
        data-testid={`${name}-dropdown-trigger`}
        aria-label={`${label} · ${triggerLabel}`}
        title={triggerLabel}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        onClick={() => setOpen(prev => !prev)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className={`${controlClass} px-2 min-[32rem]:px-2.5 max-[22rem]:w-8`}
      >
        <Icon className="size-4" aria-hidden="true" />
        <span className="hidden min-[32rem]:inline">{triggerLabel}</span>
        <ChevronDown className={`size-3.5 text-zinc-400 transition-transform max-[22rem]:hidden ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute right-0 top-full z-40 mt-2 max-h-[calc(100dvh-4rem)] w-max min-w-36 space-y-0.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-[#242936] dark:bg-[#141820]"
          onKeyDown={event => {
            const items = event.currentTarget.querySelectorAll('button');
            const index = Array.from(items).indexOf(event.target as HTMLButtonElement);
            const next: Record<string, number> = {
              ArrowDown: (index + 1) % items.length,
              ArrowUp: (index + items.length - 1) % items.length,
              Home: 0,
              End: items.length - 1,
            };
            if (event.key in next) {
              event.preventDefault();
              items[next[event.key]].focus();
            }
          }}
        >
          {options.map(({ id, label, icon: OptionIcon }) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={id === value}
              autoFocus={id === value}
              tabIndex={-1}
              data-testid={`${name}-option-${id}`}
              onClick={() => {
                onChange(id);
                closeMenu();
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 [@media(max-height:400px)]:py-1 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-offset-[-2px] aria-selected:bg-zinc-100 aria-selected:font-semibold aria-selected:text-zinc-950 dark:text-zinc-300 dark:hover:bg-[#191E29] dark:aria-selected:bg-[#1D2330] dark:aria-selected:text-zinc-50"
            >
              {OptionIcon && <OptionIcon className="size-4" aria-hidden="true" />}
              <span className="flex-1">{label}</span>
              {id === value && <Check className="size-3.5" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface HeaderProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onOpenSubscriptions: () => void;
  dashboardHref?: string;
}

export function Header({
  locale,
  onChangeLocale,
  theme,
  onSetTheme,
  onOpenSubscriptions,
  dashboardHref = '',
}: HeaderProps) {
  const t = TRANSLATIONS[locale].nav;
  const languageLabel = TRANSLATIONS[locale].hero.languageLabel;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#F7F8FA]/85 backdrop-blur-md transition-colors duration-200 dark:border-[#1E232E] dark:bg-[#090B0F]/85">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-3 focus:py-1.5 focus:text-xs focus:text-white"
      >
        {t.ariaSkipToContent}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-4 md:gap-x-8 px-4 py-3 sm:px-6 lg:px-8">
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
              <span className="mt-0.5 hidden max-w-44 truncate text-[11px] leading-tight font-medium text-zinc-500 sm:block md:max-w-60 dark:text-zinc-400">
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

        {/* Zone 3: GitHub, theme and language */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="https://github.com/01stu/resets.page"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Resets.Page · GitHub"
            title="GitHub"
            className={`${controlClass} w-8`}
          >
            <Github className="size-4" aria-hidden="true" />
          </a>
          <HeaderDropdown<ThemeMode>
            name="theme"
            label={t.themeGroupLabel}
            value={theme}
            onChange={onSetTheme}
            options={[
              { id: 'light', label: t.themeLight, icon: Sun },
              { id: 'dark', label: t.themeDark, icon: Moon },
              { id: 'system', label: t.themeSystem, triggerLabel: t.themeAuto, icon: Monitor },
            ]}
          />
          <HeaderDropdown<Locale>
            name="language"
            label={languageLabel}
            value={locale}
            onChange={onChangeLocale}
            options={LOCALE_OPTIONS.map(({ id, nativeLabel }) => ({ id, label: nativeLabel }))}
          />
        </div>
      </div>
    </header>
  );
}
