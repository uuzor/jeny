// SIE (Superlinked Inference Engine) REST client — native encode + score.
// OpenAI-compat chat completions go through Mastra's model layer, not here.
// Verified live 2026-12-05: encode 1024-dim float32 (1 credit), score ranked
// correctly (relevant 0.995 vs unrelated 0.00006, 1 credit).
// Docs: https://superlinked.com/docs/reference/api

import { createOpenAI } from '@ai-sdk/openai';

const BASE = process.env.SIE_API_URL || 'https://api.superlinked.com';
const MODEL = process.env.SIE_EMBED_MODEL || 'Snowflake/snowflake-arctic-embed-l-v2.0';
const RERANK_MODEL = process.env.SIE_RERANK_MODEL || 'Qwen/Qwen3-Reranker-0.6B';

function key(): string {
  const k = process.env.SIE_API_KEY;
  if (!k) throw new Error('[sie] SIE_API_KEY is not configured');
  return k;
}

async function post(path: string, body: unknown, attempt = 1, deadline = Date.now() + 4 * 60_000): Promise<any> {
  // Official retry contract (superlinked.com/docs/cloud/retries):
  // retry 429/503 ONLY with a Retry-After header; honor X-SIE-Fallback-Error
  // (a relayed generation may already have run — encode/score are idempotent
  // and safe to resend, generations are not); 150s per-attempt timeout.
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 150_000);
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 429 || res.status === 503) {
    const retryAfter = res.headers.get('retry-after');
    const fallbackError = res.headers.get('x-sie-fallback-error');
    const safeToResend = !fallbackError || !/generate|chat|complet/i.test(path);
    if (retryAfter !== null && safeToResend) {
      const wait = Math.min(30, Number.isNaN(Number(retryAfter)) ? 5 : Number(retryAfter));
      if (Date.now() + wait * 1000 < deadline) {
        await new Promise((r) => setTimeout(r, wait * 1000));
        return post(path, body, attempt + 1, deadline);
      }
    }
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`[sie] ${path} failed: ${res.status} ${text.slice(0, 300)}`);
  }
  return res.json();
}

/** Embed texts. isQuery=true for search queries (asymmetric retrieval). */
export async function sieEncode(texts: string[], opts?: { isQuery?: boolean; model?: string }): Promise<number[][]> {
  if (texts.length === 0) return [];
  const data = await post(`/v1/encode/${encodeURIComponent(opts?.model || MODEL)}`, {
    items: texts.map((text) => ({ text })),
    params: {
      output_types: ['dense'],
      ...(opts?.isQuery ? { options: { is_query: true } } : {}),
    },
  });
  return (data.items as any[]).map((it) => it.dense.values as number[]);
}

/** Rerank candidate texts against a query. Returns [{index, score}] sorted desc. */
export async function sieRerank(
  query: string,
  docs: string[],
  opts?: { model?: string; topK?: number },
): Promise<{ index: number; score: number }[]> {
  if (docs.length === 0) return [];
  const data = await post(`/v1/score/${encodeURIComponent(opts?.model || RERANK_MODEL)}`, {
    query: { text: query },
    items: docs.map((text) => ({ text })),
  });
  const scores = (data.scores as any[]).map((s) => ({
    index: parseInt(String(s.item_id).split('-').pop() || '0', 10),
    score: s.score as number,
  }));
  scores.sort((a, b) => b.score - a.score);
  return opts?.topK ? scores.slice(0, opts.topK) : scores;
}

export const SIE_EMBED_MODEL = MODEL;
export const SIE_RERANK_MODEL = RERANK_MODEL;
export const SIE_FLASH_MODEL = process.env.SIE_CHAT_MODEL || 'zai-org/GLM-5.3-Flash:relay';
export const SIE_FAST_MODEL = process.env.SIE_FAST_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash-1017';
export const SIE_FRONTIER_MODEL = process.env.SIE_FRONTIER_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash-1017';

let _sieProvider: any = null;
function sieProvider() {
  if (!_sieProvider) {
    _sieProvider = createOpenAI({
      baseURL: `${BASE}/v1`,
      apiKey: key(),
      name: 'sie',
    });
  }
  return _sieProvider;
}

/** A Mastra-compatible chat model backed by SIE Serverless. */
export function sieModel(modelId: string = SIE_FLASH_MODEL): any {
  // SIE implements /v1/chat/completions only. AI SDK v5+ defaults the
  // provider call to the Responses API, so select the chat model explicitly.
  return sieProvider().chat(modelId);
}
