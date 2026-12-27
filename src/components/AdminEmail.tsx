import { useEffect, useState } from 'react';
import { AlertTriangle, ChartColumn, ChevronLeft, ChevronRight, RefreshCw, Search, Users } from 'lucide-react';
import { readEmailReport, readEmailSubscribers, type EmailReport, type EmailSubscribers } from '../services/adminApi';
import { ProviderIcon } from './ProviderIcons';

const card = 'rounded-2xl border border-zinc-200 bg-white shadow-xs';
const button = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50 disabled:cursor-default disabled:opacity-50';
const muted = 'text-xs leading-5 text-zinc-500';
const empty = 'border-y border-zinc-100 px-5 py-14 text-center text-sm text-zinc-500';
const companies = { chatgpt: 'OpenAI', claude: 'Anthropic', gemini: 'Google', grok: 'xAI' };
const kinds = { regular: '额度重置', banked: '手动机会', scheduled: '重置预告' };
const languages = { zh: '简体中文', 'zh-TW': '繁体中文', en: '英语', ja: '日语', ko: '韩语', es: '西班牙语', fr: '法语', pt: '葡萄牙语', ru: '俄语' };
const localTime = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short', hour12: false });
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const number = (n: number) => n.toLocaleString('zh-CN');

export function Quota({ quota: q, subscribers }: Pick<EmailReport, 'quota' | 'subscribers'>) {
  const percent = q.used * 100 / q.budget;
  const warning = q.level !== 'normal';
  const severe = q.level === 'critical' || q.level === 'exceeded';
  const label = { normal: '预算内', warning: '额度预警', critical: '额度紧张', exceeded: '已达预算' }[q.level];
  return <section aria-label="发信额度" className="space-y-3">
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
      <div className={`${card} flex flex-col justify-between gap-3 p-5`}>
        <h2 className="flex items-center gap-2 text-sm font-medium"><Users size={16} />已确认订阅</h2>
        <strong className="text-3xl tabular-nums">{number(subscribers.total)}</strong>
        <div className="flex gap-4 text-sm"><span className="text-emerald-700">启用 {number(subscribers.active)}</span>
          <span className="text-zinc-500">暂停 {number(subscribers.total - subscribers.active)}</span></div>
      </div>
      <div className={`${card} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">本期发信额度 · 本站估算</h2>
          <span className={muted}>{utcDay(q.start)} 至 {utcDay(q.end - 1)} UTC</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 tabular-nums">
          <div><strong className="text-2xl">{number(q.used)}</strong><span className="text-sm text-zinc-500"> / {number(q.budget)} 封</span></div>
          <span className={`rounded-md px-2 py-1 text-xs font-medium ${severe ? 'bg-red-50 text-red-700' : warning ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
            {label} · {Math.floor(percent * 10) / 10}%
          </span>
        </div>
        <div className="my-3 h-2 overflow-hidden rounded-full bg-zinc-100">
          <div className={`h-full rounded-full ${severe ? 'bg-red-600' : warning ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${Math.min(100, percent)}%` }} />
        </div>
        <div className={`flex flex-wrap justify-between gap-1 ${muted}`}>
          <span>重置通知 {number(q.notifications)} · 确认邮件 {number(q.verification)} · 管理链接 {number(q.management)}</span>
          <span>{q.used > q.budget ? '已超出' : '剩余'} {number(Math.abs(q.budget - q.used))} 封</span>
        </div>
      </div>
    </div>
    {(warning || q.dailyLimitAt || q.unknown > 0) && <div role="alert" className={`flex gap-3 rounded-xl border p-4 text-sm leading-6 ${severe || q.dailyLimitAt ? 'border-red-200 bg-red-50 text-red-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <div>
        {warning && <p>{q.level === 'exceeded' ? '本期发信已达预算，继续发送可能产生额外费用。' : '本期发信接近预算，请核对 Cloudflare 账户用量。'}</p>}
        {!!q.dailyLimitAt && <p>过去 24 小时内触发过 Cloudflare 日限额，最近一次在 {localTime.format(q.dailyLimitAt)}。</p>}
        {q.unknown > 0 && <p>本期有 {q.unknown} 封邮件尚未确认受理结果，未计入用量。请核对 Cloudflare 发送日志。</p>}
      </div>
    </div>}
    <p className={muted}>仅统计本站获 Cloudflare 受理的邮件，含免费目标地址。账户实际用量以 Cloudflare 账单为准。
      {q.startedAt > q.start && ` ${utcDay(q.startedAt)} UTC 起完整记录，此前仅含可追溯的重置通知。`}</p>
  </section>;
}

const metrics = [
  ['total', '发信数'], ['attempts', '尝试次数'], ['accepted', '成功受理'],
  ['failed', '失败'], ['retrying', '待重试'], ['unknown', '结果未知'],
] as const;
const columns = 'lg:grid lg:grid-cols-[minmax(230px,2.4fr)_repeat(6,minmax(0,1fr))] lg:items-center lg:gap-3';

export function Batches({ batches }: Pick<EmailReport, 'batches'>) {
  return <>
    <p className={`${muted} px-5 pb-4`}>按重置事件和通知类型分批。发信数按邮件去重，尝试次数包含重试。成功表示 Cloudflare 已受理，实际送达以服务商记录为准。</p>
    <div className={`${columns} hidden border-y border-zinc-200 bg-zinc-50 px-5 py-3 ${muted}`}>
      <span>事件 / 发布时间</span>{metrics.map(([key, label]) => <span key={key} className="text-right">{label}</span>)}
    </div>
    {!batches.length && <p className={empty}>暂无重置通知发信记录</p>}
    {batches.map(b => <article key={`${b.eventId}:${b.kind}`} className="border-b border-zinc-100 px-5 py-4 text-sm">
      <div className={columns}>
        <div>
          <h3 className="flex items-center gap-2 font-semibold">
            {b.providerId && <ProviderIcon providerId={b.providerId} />}
            {b.providerId ? companies[b.providerId] : '历史事件'} · {kinds[b.kind]}
          </h3>
          <p className={`${muted} mt-1 wrap-anywhere`}>{localTime.format(b.eventAt)} · {b.eventId}</p>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-3 lg:contents">
          {metrics.map(([key, label]) => <div key={key} className="lg:text-right">
            <dt className={`${muted} lg:sr-only`}>{label}</dt>
            <dd className={`font-medium tabular-nums ${!b[key] ? 'text-zinc-400' : key === 'accepted' ? 'text-emerald-700' : key === 'failed' ? 'text-red-700' : key === 'retrying' || key === 'unknown' ? 'text-amber-700' : ''}`}>{number(b[key])}</dd>
          </div>)}
        </dl>
      </div>
      {b.errors && <p className="mt-2 wrap-anywhere text-xs text-amber-800">最近错误 · {b.errors.split(',').join('、')}</p>}
    </article>)}
  </>;
}

const listColumns = 'lg:grid lg:grid-cols-[1.25fr_1.2fr_1fr_80px_145px] lg:items-center lg:gap-4';
export function Subscribers({ data }: Pick<EmailSubscribers, 'data'>) {
  if (!data.length) return <p className={empty}>没有符合条件的订阅邮箱</p>;
  return <>
    <div className={`${listColumns} hidden border-y border-zinc-200 bg-zinc-50 px-5 py-3 ${muted}`}>
      <span>订阅邮箱</span><span>厂商 / 通知类型</span><span>语言 / 时区</span><span>状态</span><span>订阅时间</span>
    </div>
    {data.map(row => <article key={row.email} className={`${listColumns} flex flex-col items-start gap-2 border-b border-zinc-100 px-5 py-4 text-sm wrap-anywhere`}>
      <strong className="font-medium">{row.email}</strong>
      <div>{row.providerIds.map(id => companies[id]).join('、')}<p className={muted}>{row.notificationTypes.map(kind => kinds[kind]).join('、')}</p></div>
      <div>{languages[row.locale]}<p className={muted}>{row.timezone}</p></div>
      <span className={`w-fit rounded-md px-2 py-1 text-xs font-medium ${row.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-600'}`}>{row.enabled ? '已启用' : '已暂停'}</span>
      <time className={muted} dateTime={row.createdAt}><span className="lg:hidden">订阅于 </span>{localTime.format(new Date(row.createdAt))}</time>
    </article>)}
  </>;
}

export function AdminEmail({ onExpired }: { onExpired: () => void }) {
  const [report, setReport] = useState<EmailReport>();
  const [list, setList] = useState<EmailSubscribers>();
  const [showList, setShowList] = useState(false);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState({ search: '', status: '' });
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function load() {
      setBusy(true);
      try {
        const [next, emails] = await Promise.all([
          readEmailReport(showList ? 1 : page),
          showList ? readEmailSubscribers(page, filter.search, filter.status) : undefined,
        ]);
        if (!active) return;
        if (!next || emails === null) return onExpired();
        setReport(next);
        setList(emails);
        setError('');
      } catch {
        if (active) setError('无法更新邮件数据，请刷新重试。');
      } finally {
        if (active) setBusy(false);
      }
    }
    void load();
    const timer = window.setInterval(() => { if (!document.hidden) void load(); }, 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [showList, page, refresh, filter]);
  const hasMore = showList ? list?.hasMore : report?.hasMore;
  return <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div><h1 className="text-2xl font-bold tracking-tight">邮件管理</h1>
        <p className={`${muted} mt-1`}>每分钟自动刷新 · 事件和订阅时间按本地显示</p>
      </div>
      <button className={`${button} shrink-0`} disabled={busy} onClick={() => setRefresh(n => n + 1)}>
        <RefreshCw size={15} className={busy ? 'animate-spin' : ''} />刷新
      </button>
    </div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {!report && busy && <p className={muted}>正在读取发信报告…</p>}
    {report && <>
      <Quota {...report} />
      <section className={`${card} overflow-hidden`} aria-busy={busy}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <nav aria-label="邮件数据" className="flex gap-1">
            {[{ label: '批次报告', Icon: ChartColumn, value: false }, { label: '订阅邮箱', Icon: Users, value: true }].map(({ label, Icon, value }) =>
              <button key={label} aria-pressed={showList === value} disabled={busy} onClick={() => { setPage(1); setShowList(value); }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 aria-pressed:bg-zinc-950 aria-pressed:text-white">
                <Icon size={16} />{label}
              </button>)}
          </nav>
          {showList && <form className="flex w-full flex-wrap gap-2 sm:w-auto" onSubmit={e => {
            e.preventDefault(); setPage(1); setFilter({ ...filter, search: draft.trim() });
          }}>
            <input type="search" aria-label="搜索邮箱" placeholder="搜索邮箱或域名" maxLength={254} autoComplete="off" value={draft}
              className="min-w-0 basis-full rounded-lg border border-zinc-200 px-3 py-2 text-sm sm:w-56 sm:basis-auto" onChange={e => setDraft(e.target.value)} />
            <select className={button} aria-label="订阅状态" disabled={busy} value={filter.status}
              onChange={e => { setPage(1); setFilter({ search: draft.trim(), status: e.target.value }); }}>
              <option value="">全部状态</option><option value="active">已启用</option><option value="paused">已暂停</option>
            </select>
            <button className={button} disabled={busy}><Search size={15} />搜索</button>
          </form>}
        </div>
        {!error && (showList ? list ? <Subscribers {...list} /> : <p className={empty}>正在加载订阅邮箱…</p> : <Batches {...report} />)}
        <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className={muted}>第 {page} 页 {showList && list && `· 共 ${number(list.total)} 个邮箱`}</span>
          <div className="flex gap-2">
            <button className={button} disabled={busy || page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} />上一页</button>
            <button className={button} disabled={busy || !hasMore} onClick={() => setPage(page + 1)}>下一页<ChevronRight size={15} /></button>
          </div>
        </footer>
      </section>
    </>}
  </div>;
}
