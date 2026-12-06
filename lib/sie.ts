// SIE encode client for Next.js routes (Board-driven memory writes).
// Same verified wire format as backend/src/mastra/lib/sie.ts.

const BASE = process.env.SIE_API_URL || "https://api.superlinked.com";
const MODEL = process.env.SIE_EMBED_MODEL || "Snowflake/snowflake-arctic-embed-l-v2.0";

export async function sieEncode(texts: string[], opts?: { isQuery?: boolean }): Promise<number[][]> {
  const key = process.env.SIE_API_KEY;
  if (!key) throw new Error("[sie] SIE_API_KEY is not configured");
  if (texts.length === 0) return [];
  const res = await fetch(`${BASE}/v1/encode/${encodeURIComponent(MODEL)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: texts.map((text) => ({ text })),
      params: { output_types: ["dense"], ...(opts?.isQuery ? { options: { is_query: true } } : {}) },
    }),
  });
  if (!res.ok) throw new Error(`[sie] encode failed: ${res.status}`);
  const data = await res.json();
  return (data.items as any[]).map((it) => it.dense.values as number[]);
}

export function toVectorLiteral(vec: number[]): string {
  return `[${vec.join(",")}]`;
}
