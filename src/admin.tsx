import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, Inbox,
  Layers, LockKeyhole, LogOut, Mail, Newspaper, RefreshCw, SlidersHorizontal,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { AdminEmail } from './components/AdminEmail';
import { ProviderIcon } from './components/ProviderIcons';
import { filters, firstPage, isQueued, login, logout, readArchive, retryAnalysis, type ArchivePage, type Post } from './services/adminApi';
import './index.css';

const button = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium shadow-xs hover:bg-zinc-50 disabled:cursor-default disabled:opacity-50';
const columns = 'lg:grid lg:grid-cols-[180px_minmax(0,1.35fr)_116px_minmax(0,1fr)_20px] lg:gap-6';
const date = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
});
const time = (value: string) => date.format(new Date(value));

function Brand() {
  return <a href="/" className="inline-flex items-center gap-1.5 text-lg font-bold tracking-tight">
    <BrandLogo className="size-8" />Resets.Page
  </a>;
}

function Login({ busy, error, onLogin }: { busy: boolean; error: string; onLogin: (password: string) => void }) {
  const [visible, setVisible] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLogin(String(new FormData(event.currentTarget).get('password')));
  }
  return <main className="grid min-h-dvh place-items-center px-5 py-12">
    <div className="w-full max-w-[400px]">
      <div className="mb-6 text-center"><Brand /></div>
      <form onSubmit={submit} className="rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-5 grid size-11 place-items-center rounded-xl bg-orange-50 text-orange-700"><LockKeyhole size={22} /></div>
        <h1 className="text-2xl font-bold">管理后台</h1>
        <p className="mt-2 mb-7 text-sm text-zinc-500">登录后查看推文分析、邮件订阅和发信报告。</p>
        <label className="text-sm font-medium" htmlFor="password">管理密码</label>
        <div className="relative mt-2">
          <input id="password" type={visible ? 'text' : 'password'} name="password" autoComplete="current-password"
            required autoFocus placeholder="请输入密码" className="h-11 w-full rounded-lg border border-zinc-300 pr-11 pl-3 text-base outline-orange-500 placeholder:text-zinc-400" />
          <button type="button" aria-label={visible ? '隐藏密码' : '显示密码'} onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-zinc-500 hover:text-zinc-900">
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50">
          {busy ? '登录中…' : '登录'} <ArrowRight size={16} />
        </button>
      </form>
    </div>
  </main>;
}

function Verdict({ post }: { post: Post }) {
  const { result, state } = post;
  let label = state === 'done' ? '缺少结果' : filters[state];
  let style = state === 'failed' ? 'bg-red-50 text-red-700' : 'bg-zinc-100 text-zinc-600';
  if (result?.is_reset) {
    label = filters.reset;
    style = 'bg-emerald-50 text-emerald-800';
  } else if (result?.status === 'uncertain') {
    label = filters.uncertain;
    style = 'bg-amber-50 text-amber-800';
  } else if (result) {
    label = filters.unrelated;
    style = 'bg-slate-100 text-slate-700';
  }
  const banked = result?.reset_type === 'banked';
  const progress = {
    completed: banked ? '已发放' : '已完成', scheduled: banked ? '计划发放' : '计划重置',
    in_progress: banked ? '发放中' : '进行中', uncertain: '', not_applicable: '',
  };
  return <span className="flex flex-wrap items-center gap-2 lg:items-start lg:flex-col">
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${style}`}>
      <span className="size-1.5 rounded-full bg-current" />{label}
    </span>
    {result?.is_reset && <span className="text-xs text-zinc-600">
      {banked ? '手动机会' : result.reset_type === 'regular' ? '额度重置' : '重置'} · {progress[result.status]}
    </span>}
  </span>;
}

function Tweet({ post, company, busy, onRetry }: {
  post: Post; company: string; busy: boolean; onRetry: (id: string) => Promise<void>;
}) {
  const { result } = post;
  const [sending, setSending] = useState(false);
  const queued = isQueued(post);
  const processing = post.state === 'processing';
  const link = 'inline-flex items-center gap-1 font-medium text-orange-800 hover:underline';
  return <details className="group border-b border-zinc-100 text-sm [overflow-wrap:anywhere] open:bg-orange-50/30">
    <summary className={`relative flex cursor-pointer list-none flex-col gap-3 px-5 py-5 hover:bg-zinc-50/70 [&::-webkit-details-marker]:hidden ${columns}`}>
      <span className="flex items-start gap-2.5">
        <ProviderIcon providerId={post.providerId} className="mt-0.5 size-5 shrink-0" />
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 lg:flex-col">
          <strong className="font-semibold">{company}</strong>
          <span className="text-xs text-zinc-500">@{post.username}</span>
          <time dateTime={post.createdAt} className="text-xs text-zinc-500 tabular-nums">{time(post.createdAt)}</time>
        </span>
      </span>
      <span className="line-clamp-3 whitespace-pre-line text-zinc-800 leading-6 group-open:line-clamp-none" dir="auto">
        {post.text || '（无文字内容）'}
      </span>
      <span className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-start">
        <Verdict post={post} />
        {!result && <button type="button" disabled={busy || sending || queued || processing}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-orange-200 bg-white px-2 py-1 text-xs font-medium text-orange-800 hover:bg-orange-50 disabled:cursor-default disabled:border-zinc-200 disabled:text-zinc-500"
          onClick={async event => {
            event.preventDefault();
            setSending(true);
            try { await onRetry(post.id); } finally { setSending(false); }
          }}>
          <RefreshCw size={13} className={sending || processing ? 'animate-spin' : ''} />
          {sending ? '提交中…' : processing ? '分析中…' : queued ? '已排队' : '重试'}
        </button>}
      </span>
      <span className="line-clamp-3 text-zinc-600 leading-6 group-open:line-clamp-none">
        {result?.summary || result?.reason || post.lastError || <span className="hidden text-zinc-400 lg:inline">—</span>}
      </span>
      <ChevronDown className="absolute top-5 right-4 size-4 text-zinc-500 group-open:rotate-180 lg:static lg:mt-1" />
    </summary>
    <div className="mx-5 space-y-3 border-t border-orange-100 py-4 leading-6 text-zinc-700 lg:ml-[224px]">
      {result?.translations?.zh && <p className="whitespace-pre-line"><b>中文译文　</b>{result.translations.zh}</p>}
      {result?.reason && <p><b>判断理由　</b>{result.reason}</p>}
      {result?.evidence && <p><b>{result.evidence_source === 'quote' ? '引用帖证据' : '原文证据'}　</b>“{result.evidence}”</p>}
      {result && <p><b>涉及产品　</b>{result.product || '未明确'}　<b>适用套餐　</b>{result.affected_plans.join('、') || '未明确'}</p>}
      {post.nextRetryAt && !queued && <p>下次重试时间　{time(post.nextRetryAt)}</p>}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500">
        <a className={link} href={post.url} target="_blank" rel="noreferrer">查看原帖 <ArrowUpRight size={14} /></a>
        {post.quotedTweetId && <a className={link} href={`https://x.com/i/status/${post.quotedTweetId}`} target="_blank" rel="noreferrer">查看引用帖 <ArrowUpRight size={14} /></a>}
        {post.analyzedAt && <span>分析于 {time(post.analyzedAt)}</span>}
        {post.model && <span>{post.model} · {post.promptVersion}</span>}
        <span>已尝试 {post.attempts ?? 0} 次</span>
      </div>
    </div>
  </details>;
}

function Admin() {
  const [email, setEmail] = useState(false);
  const [page, setPage] = useState<ArchivePage | null>();
  const [query, setQuery] = useState(firstPage);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNotice('');
    try { await action(); }
    catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError || cause instanceof DOMException)
        ? cause.message : '无法连接后台，请检查网络后重试。');
    } finally { setBusy(false); }
  }

  async function load(next: typeof firstPage, password?: string) {
    if (password) await login(password);
    const data = await readArchive(next);
    setPage(data);
    if (!data) {
      if (password) setError('登录状态未保存，请检查浏览器 Cookie 设置。');
      else if (page) setError('登录已过期，请重新输入密码。');
      return;
    }
    setQuery(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  useEffect(() => { void run(() => load(firstPage)); }, []);
  useEffect(() => {
    if (busy || email || !page?.data.some(post => isQueued(post) || post.state === 'processing')) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const updated = await readArchive(query);
        if (cancelled) return;
        setPage(updated);
        if (!updated) setError('登录已过期，请重新输入密码。');
        setNotice('');
      } catch {
        if (!cancelled) setError('自动更新失败，请刷新查看分析状态。');
      }
    }, 10000);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [page, query, busy, email]);
  if (page === undefined && busy) return <p className="mt-32 text-center text-sm text-zinc-500">正在检查登录状态…</p>;
  if (!page) return <Login busy={busy} error={error} onLogin={password => run(() => load(firstPage, password))} />;

  const { providers, data, nextBeforeId } = page;
  const { provider, filter, cursors } = query;
  const tabs = [{ id: '' as const, company: '全部厂商', total: providers.reduce((n, p) => n + p.total, 0) }, ...providers];
  const navigate = (next: typeof query) => run(() => load(next));
  const retry = (id: string) => run(async () => {
    const state = await retryAnalysis(id);
    const updated = state && await readArchive(query);
    setPage(updated);
    if (!updated) setError('登录已过期，请重新输入密码。');
    else setNotice(state === 'queued' ? '已优先排队，等待下一轮分析。'
      : state === 'processing' ? '这条推文正在分析中。' : '这条推文已有分析结果。');
  });
  return <>
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-8">
        <Brand /><span className="border-l border-zinc-200 pl-3 text-sm text-zinc-500">管理后台</span>
        <button className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-zinc-600 hover:text-black" disabled={busy}
          onClick={() => run(async () => { await logout(); setPage(null); setQuery(firstPage); setEmail(false); })}><LogOut size={16} />退出</button>
      </div>
      <nav aria-label="后台菜单" className="mx-auto flex max-w-7xl gap-6 px-4 sm:px-8">
        {[{ label: '推文分析', Icon: Newspaper, value: false }, { label: '邮件管理', Icon: Mail, value: true }].map(({ label, Icon, value }) =>
          <button key={label} disabled={busy} aria-pressed={email === value} onClick={() => { setEmail(value); setError(''); }}
            className="flex cursor-pointer items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-medium text-zinc-500 hover:text-black aria-pressed:border-orange-600 aria-pressed:text-zinc-950">
            <Icon size={16} />{label}
          </button>)}
      </nav>
    </header>
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
      {email ? <>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        <AdminEmail onExpired={() => { setPage(null); setError('登录已过期，请重新输入密码。'); }} />
      </> : <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">推文分析</h1>
          <p className="mt-1.5 text-xs text-zinc-500">按发布时间倒序 · 本地时间 · 点击推文查看详情</p>
        </div>
        <button className={button} disabled={busy} onClick={() => navigate({ ...query, cursors: [] })}>
          <RefreshCw className={busy ? 'animate-spin' : ''} size={15} />刷新
        </button>
      </div>
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs" aria-busy={busy}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <nav aria-label="按厂商筛选" className="flex flex-wrap gap-1">
            {tabs.map(({ id, company, total }) => <button key={id} disabled={busy} aria-pressed={provider === id}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 aria-pressed:bg-zinc-950 aria-pressed:text-white"
              onClick={() => navigate({ provider: id, filter, cursors: [] })}>
              {id ? <ProviderIcon providerId={id} /> : <Layers size={16} />}
              {company}<span className="text-xs tabular-nums opacity-70">{total}</span>
            </button>)}
          </nav>
          <label className="relative flex items-center text-zinc-600">
            <SlidersHorizontal className="pointer-events-none absolute left-3 size-4" />
            <select aria-label="按分析结果筛选" className="cursor-pointer appearance-none rounded-lg border border-zinc-200 py-2 pr-8 pl-9 text-sm" value={filter} disabled={busy}
              onChange={event => navigate({ provider, filter: event.target.value, cursors: [] })}>
              <option value="">全部分析结果</option>
              {Object.entries(filters).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 size-4" />
          </label>
        </div>
        {error && <p role="alert" className="px-5 pb-4 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="px-5 pb-4 text-sm text-emerald-800">{notice}</p>}
        <div className={`hidden border-y border-zinc-200 bg-zinc-50 px-5 py-3 text-xs font-medium text-zinc-500 ${columns}`}>
          <span>厂商 / 发布时间</span><span>推文原文</span><span>Reset 判定</span><span>分析摘要</span>
        </div>
        {data.map(post => <Tweet key={post.id} post={post} busy={busy} onRetry={retry}
          company={providers.find(p => p.id === post.providerId)?.company ?? post.providerId} />)}
        {!data.length && <div className="grid justify-items-center gap-3 py-20 text-sm text-zinc-500">
          <Inbox size={28} />{filter ? '没有符合筛选条件的推文' : '暂无归档推文'}
          {filter && <button className={button} onClick={() => navigate({ ...firstPage, provider })} disabled={busy}>清除分析筛选</button>}
        </div>}
        <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="text-xs text-zinc-500">第 {cursors.length + 1} 页 · 本页 {data.length} 条</span>
          <div className="flex gap-2">
            <button className={button} disabled={busy || !cursors.length} onClick={() => navigate({ ...query, cursors: cursors.slice(0, -1) })}>
              <ChevronLeft size={15} />上一页
            </button>
            <button className={button} disabled={busy || !nextBeforeId} onClick={() => navigate({ ...query, cursors: [...cursors, nextBeforeId!] })}>
              下一页<ChevronRight size={15} />
            </button>
          </div>
        </footer>
      </section>
      </>}
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<Admin />);
