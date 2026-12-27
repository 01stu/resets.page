import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { DATA_LABELS } from '../i18n/dataLabels';
import { RESOURCES_TEXT } from '../i18n/resources';
import { RESET_TYPE_LABELS } from '../i18n/resetTypes';
import { INTL_LOCALES, TRANSLATIONS } from '../i18n/translations';
import { monthLabel, monthOf, monthsOf, type Archive, type ArchiveEvent } from '../seo/archive';
import { QQ_GROUP } from '../seo/community';
import { GUIDES, REFERENCES, referenceLabel } from '../seo/guides';
import { pageContent } from '../seo/pageInfo';
import { pagePath, PROVIDERS, PROVIDER_IDS, type ResourceId } from '../seo/routes';
import type { AIProviderId, Locale } from '../types/monitor';
import { computeProviderStats } from '../utils/resetAnalytics';
import { ProviderIcon } from './ProviderIcons';
import { ResetTypeBadge } from './ResetTypeBadge';

const panel = 'rounded-2xl border border-zinc-200/90 bg-white dark:border-[#222733] dark:bg-[#11141A]';
const muted = 'text-zinc-600 dark:text-zinc-400';
const link = 'inline-flex items-center gap-1 font-medium underline-offset-4 hover:text-orange-700 hover:underline dark:hover:text-orange-400';
const heading = 'text-base font-semibold tracking-tight';
const divided = 'divide-y divide-zinc-200/80 dark:divide-[#222733]';

function Provider({ id, locale }: { id: AIProviderId; locale: Locale }) {
  return <a className={`${link} gap-2`} href={pagePath(id, locale)}>
    <ProviderIcon providerId={id} className="size-4" />{PROVIDERS[id].name}
  </a>;
}

function Timestamp({ value }: { value: string }) {
  return <time className="font-mono-tabular text-xs" dateTime={value}>
    {value.slice(0, 10)} <span className="whitespace-nowrap">{value.slice(11, 16)} UTC</span>
  </time>;
}

function Guides({ locale }: { locale: Locale }) {
  const t = RESOURCES_TEXT[locale];
  const types = RESET_TYPE_LABELS[locale];
  const alerts = TRANSLATIONS[locale].faq.items[1];
  return <>
    <section className="space-y-4">
      <h2 className={heading}>{t.compare}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {PROVIDER_IDS.map(id => {
          const guide = GUIDES[locale][id];
          return <article key={id} className={`${panel} flex flex-col items-start gap-3 p-5`}>
            <h3 className="flex items-center gap-2.5 text-base font-semibold">
              <ProviderIcon providerId={id} className="size-5 shrink-0" />{PROVIDERS[id].name}
            </h3>
            <p className={`${muted} grow`}>{guide.summary}</p>
            <a className={link} href={pagePath(id, locale)}>{guide.title}<ArrowRight className="size-4 shrink-0" /></a>
          </article>;
        })}
      </div>
    </section>
    <section className={`${panel} ${divided} px-5`}>
      <div className="space-y-3 py-5">
        <h2 className={heading}>{t.banked}</h2>
        {(['banked', 'regular'] as const).map(type =>
          <div key={type} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ResetTypeBadge type={type} locale={locale} />
            <p className={muted}>{type === 'banked' ? types.bankedHint : types.regularHint}</p>
          </div>)}
        <a className={link} href={pagePath('sources', locale) + '#method'}>{t.methodology}<ArrowRight className="size-4" /></a>
      </div>
      <div className="space-y-2 py-5">
        <h2 className={heading}>{alerts.question}</h2>
        <p className={muted}>{alerts.answer}</p>
        <a className={link} href={pagePath(null, locale) + '#subscription-channels-label'}>
          {TRANSLATIONS[locale].hero.resetAlerts}<ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  </>;
}

function Sources({ locale, archive }: { locale: Locale; archive: Archive | null }) {
  const t = RESOURCES_TEXT[locale];
  return <>
    <ul className={`${panel} ${divided} px-5`}>
      {PROVIDER_IDS.map(id => {
        const { handles } = PROVIDERS[id];
        const checked = archive?.checked[id];
        return <li key={id} className="grid items-center gap-2 py-5 sm:grid-cols-[7rem_9rem_1fr] lg:grid-cols-[8rem_10rem_1fr_auto]">
          <Provider id={id} locale={locale} />
          <div className="flex flex-col gap-1">
            {handles.map(handle => (
              <a key={handle} className={`${link} w-fit`} href={`https://x.com/${handle}`} target="_blank" rel="noreferrer">
                @{handle}<ArrowUpRight className="size-3.5" />
              </a>
            ))}
          </div>
          <div className={`flex flex-wrap gap-x-4 text-xs ${muted}`}>
            {REFERENCES[id].map(([title, href]) =>
              <a className={link} key={href} href={href} target="_blank" rel="noreferrer">{referenceLabel(title, locale)}<ArrowUpRight className="size-3" /></a>)}
          </div>
          <div className={`flex flex-wrap gap-x-2 text-xs sm:col-span-3 lg:col-span-1 lg:flex-col lg:items-end ${muted}`}>
            {t.checked}{checked ? <Timestamp value={checked} /> : ' —'}
          </div>
        </li>;
      })}
    </ul>
    <section id="method" className="max-w-3xl scroll-mt-24 space-y-3">
      <h2 className={heading}>{t.methodology}</h2>
      <p className={muted}>{t.selection}</p>
      <p className={muted}>{t.calculation}</p>
      <a className={link} href={pagePath('history', locale)}>{t.history}<ArrowRight className="size-4" /></a>
    </section>
    <section className={`${panel} flex flex-wrap items-center justify-between gap-3 px-5 py-4`}>
      <p className="max-w-2xl">{t.corrections}</p>
      <span className="font-medium">QQ <strong className="select-all font-mono-tabular">{QQ_GROUP}</strong></span>
    </section>
  </>;
}

function MonthList({ months, locale }: { months: Map<string, ArchiveEvent[]>; locale: Locale }) {
  const max = Math.max(...Array.from(months.values(), rows => rows.length));
  const row = 'grid grid-cols-[minmax(0,1fr)_repeat(4,1.75rem)_2.5rem_1rem] items-center gap-x-0.5 sm:grid-cols-[minmax(0,1fr)_repeat(4,5.5rem)_4rem_1rem] sm:gap-x-2 lg:grid-cols-[minmax(0,1fr)_repeat(4,7rem)_6rem_1rem]';
  return <div className={`${panel} ${divided} overflow-hidden text-center`}>
    <div className={`${row} ${muted} bg-zinc-50/70 px-3 py-3 text-xs sm:px-5 dark:bg-zinc-950/30`}>
      <span className="text-left">{RESOURCES_TEXT[locale].history}</span>
      {PROVIDER_IDS.map(id => <span key={id} className="flex items-center justify-center gap-1.5" title={PROVIDERS[id].name}>
        <ProviderIcon providerId={id} className="size-4" />
        <span className="sr-only sm:not-sr-only">{PROVIDERS[id].name}</span>
      </span>)}
      <span>{RESOURCES_TEXT[locale].records}</span>
    </div>
    {Array.from(months, ([key, events]) =>
      <a key={key} href={pagePath(`history/${key}`, locale)}
        className={`${row} group px-3 py-4 hover:bg-zinc-50 sm:px-5 dark:hover:bg-[#181D26]`}>
        <div className="flex items-center gap-4 text-left">
          <time dateTime={key} className="font-semibold group-hover:underline underline-offset-4 lg:w-36">{monthLabel(key, locale)}</time>
          <span className="hidden h-1.5 max-w-48 flex-1 rounded-full bg-zinc-100 lg:block dark:bg-zinc-800">
            <span className="block h-full rounded-full bg-orange-500" style={{ width: `${events.length / max * 100}%` }} />
          </span>
        </div>
        {PROVIDER_IDS.map(id => <span key={id} className={`font-mono-tabular text-xs ${muted}`}>
          <span className="sr-only">{PROVIDERS[id].name} </span>{events.filter(event => event.providerId === id).length}
        </span>)}
        <strong className="font-mono-tabular">{events.length}</strong>
        <ChevronRight className="size-4 text-zinc-400 group-hover:text-orange-600" />
      </a>)}
  </div>;
}

function MonthDetails({ events, locale }: { events: ArchiveEvent[]; locale: Locale }) {
  const t = RESOURCES_TEXT[locale];
  const types = RESET_TYPE_LABELS[locale];
  const labels = DATA_LABELS[locale];
  const { history, hero } = TRANSLATIONS[locale];
  const days = new Intl.NumberFormat(INTL_LOCALES[locale], { maximumFractionDigits: 1, style: 'unit', unit: 'day', unitDisplay: 'short' });
  return <>
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {PROVIDER_IDS.map(id => {
        const stats = computeProviderStats(events.filter(event => event.providerId === id));
        return <section key={id} className={`${panel} p-3 sm:p-4`}>
          <h2 className="flex items-center justify-between gap-2 font-semibold">
            <Provider id={id} locale={locale} />
            <span className="font-mono-tabular text-xl">{stats.totalResets}</span>
          </h2>
          <dl className={`mt-3 space-y-1.5 text-xs ${muted} [overflow-wrap:anywhere]`}>
            <div className="flex justify-between gap-2"><dt>{types.regular}</dt><dd>{stats.regularCount}</dd></div>
            <div className="flex justify-between gap-2"><dt>{types.banked}</dt><dd>{stats.bankedCount}</dd></div>
            <div className="flex justify-between gap-2"><dt>{hero.kpiAvgInterval}</dt><dd className="whitespace-nowrap">{stats.avgIntervalDays === null ? '—' : days.format(stats.avgIntervalDays)}</dd></div>
            <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <dt>{t.latest}</dt><dd className="mt-1">{stats.latestEvent ? <Timestamp value={stats.latestEvent.timestamp} /> : '—'}</dd>
            </div>
          </dl>
        </section>;
      })}
    </div>
    <section className="space-y-4">
      <h2 className={heading}>{history.heading} <span className={`${muted} font-mono-tabular text-sm`}>({events.length})</span></h2>
      <ol className={`${panel} ${divided} px-5`}>
        {events.map(({ providerId, timestamp, type, titles, sourceUrl, observed }, i) =>
          <li key={`${providerId}-${sourceUrl ?? i}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
            <span className={muted}><Timestamp value={timestamp} /></span>
            <span className="flex items-center gap-2 [overflow-wrap:anywhere]"><ProviderIcon providerId={providerId} className="size-4 shrink-0" />{titles[locale]}</span>
            <ResetTypeBadge type={type} locale={locale} />
            {observed && <span className={`text-xs ${muted}`}>{labels.observed}</span>}
            {sourceUrl && <a className={`${link} ml-auto text-xs`} href={sourceUrl} target="_blank" rel="noreferrer">
              {labels.sourcePost}<ArrowUpRight className="size-3.5" />
            </a>}
          </li>)}
      </ol>
    </section>
  </>;
}

interface ResourceProps {
  locale: Locale;
  page: ResourceId;
  archive: Archive | null;
  loading?: boolean;
}

export function ResourceContent({ locale, page, archive, loading }: ResourceProps) {
  const t = RESOURCES_TEXT[locale];
  const month = monthOf(page);
  const months = monthsOf(archive?.events ?? []);
  const events = month ? months.get(month) : undefined;
  const { heading: title, description } = pageContent(page, locale, events);
  const back = month ? 'history' : null;
  return <div className="space-y-8 text-sm leading-relaxed">
    <div className="space-y-3">
      <a className={`${link} ${muted} text-xs`} href={pagePath(back, locale)}>
        <ArrowRight className="size-3.5 rotate-180" />{month ? t.history : TRANSLATIONS[locale].overview.heading}
      </a>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <p className={`max-w-3xl ${muted}`}>{description}</p>
    </div>
    {page === 'guides' ? <Guides locale={locale} />
      : page === 'sources' ? <Sources locale={locale} archive={archive} />
      : <>
        {events ? <MonthDetails events={events} locale={locale} />
          : !month && months.size ? <MonthList months={months} locale={locale} />
          : <p role="status" className={`${panel} p-5`}>{archive ? TRANSLATIONS[locale].history.emptyTitle
            : loading ? TRANSLATIONS[locale].notices.loadingLabel : t.unavailable}</p>}
        <div className={`max-w-3xl space-y-2 ${muted}`}>
          <p>{t.calculation}</p>
          <a className={link} href={pagePath('sources', locale) + '#method'}>{t.sources} · {t.methodology}<ArrowRight className="size-4" /></a>
        </div>
      </>}
  </div>;
}
