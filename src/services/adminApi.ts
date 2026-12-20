import type { AIProviderId } from '../types/monitor';

export const filters = {
  reset: '是 Reset', unrelated: '非 Reset', uncertain: '判断不确定',
  pending: '待分析', processing: '分析中', retry: '等待重试', failed: '分析失败',
};

export interface Post {
  id: string;
  providerId: AIProviderId;
  username: string;
  createdAt: string;
  text: string;
  url: string;
  quotedTweetId: string | null;
  state: 'pending' | 'processing' | 'retry' | 'failed' | 'done';
  attempts: number | null;
  lastError: string | null;
  nextRetryAt: string | null;
  analyzedAt: string | null;
  model: string | null;
  promptVersion: string | null;
  result: {
    is_reset: boolean;
    status: 'completed' | 'scheduled' | 'in_progress' | 'uncertain' | 'not_applicable';
    reset_type?: 'regular' | 'banked';
    product: string | null;
    affected_plans: string[];
    summary: string;
    evidence: string;
    evidence_source: 'post' | 'quote' | 'none';
    reason: string;
    translations?: { zh?: string } | null;
  } | null;
}

export interface ArchivePage {
  providers: { id: AIProviderId; company: string; total: number }[];
  data: Post[];
  nextBeforeId: string | null;
}

export const firstPage = { provider: '', filter: '', cursors: [] as string[] };
const base = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

async function call(path: string, init: RequestInit = {}) {
  const response = await fetch(`${base}/api/${path}`, {
    credentials: 'include', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000), ...init,
  });
  if (response.status === 429) throw new Error('尝试次数过多，请一分钟后再试。');
  if (response.status === 503) throw new Error('后台尚未配置管理密码，请检查后端 ADMIN_PASSWORD。');
  if (!response.ok && response.status !== 401) throw new Error('服务暂时不可用，请稍后重试。');
  return response;
}

export async function login(password: string) {
  const response = await call('admin/session', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
  });
  if (response.status === 401) throw new Error('密码不正确，请重新输入。');
}

export const logout = () => call('admin/session', { method: 'DELETE' });

export async function readArchive({ provider, filter, cursors }: typeof firstPage): Promise<ArchivePage | null> {
  const query = new URLSearchParams({ limit: '20' });
  if (provider) query.set('provider', provider);
  if (filter) query.set('filter', filter);
  if (cursors.length) query.set('before_id', cursors.at(-1)!);
  const response = await call(`x/analysis?${query}`);
  return response.status === 401 ? null : response.json();
}
