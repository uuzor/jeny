import { withUserTx } from './db'
import { sieEncode, sieRerank } from './sie'

export type MemoryFact = { id: string; fact: string; source: string; subject: string | null }
export type MemoryPage = { id: string; subject: string; title: string; updated_at: string; facts: MemoryFact[] }

function toVectorLiteral(vec: number[]): string {
  return `[${vec.join(',')}]`;
}

/** Save durable facts to the user's private memory (own-memory writes are
 * auto-allowed; the Board shows/edits/deletes them — RESEARCH.md §7.11). */
export async function saveFacts(
  userId: string,
  facts: { text: string; source?: string; subject?: string }[],
): Promise<{ saved: number }> {
  const clean = facts.map((f) => ({ text: f.text.trim().slice(0, 2000), source: (f.source || '').slice(0, 500), subject: (f.subject || 'general').toLowerCase().slice(0, 120) })).filter((f) => f.text.length > 0);
  if (clean.length === 0) return { saved: 0 };
  const vectors = await sieEncode(clean.map((f) => f.text));
  await withUserTx(userId, async (db) => {
    for (let i = 0; i < clean.length; i++) {
      const f = clean[i];
      const page = await db.query(
        `INSERT INTO memory_pages (user_id, subject, title) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, subject) DO UPDATE SET updated_at = now()
         RETURNING id`,
        [userId, f.subject, f.subject],
      );
      await db.query(
        `INSERT INTO memory_facts (user_id, page_id, fact, source, embedding)
         VALUES ($1, $2, $3, $4, $5::vector)`,
        [userId, page.rows[0].id, f.text, f.source, toVectorLiteral(vectors[i])],
      );
    }
  });
  return { saved: clean.length };
}

/** Semantic search over the user's private facts: vector recall → SIE rerank. */
export async function searchMemory(
  userId: string,
  query: string,
  topK = 5,
): Promise<(MemoryFact & { score: number })[]> {
  const [qvec] = await sieEncode([query.slice(0, 2000)], { isQuery: true });
  const candidates = await withUserTx(userId, async (db) => {
    const { rows } = await db.query(
      `SELECT f.id, f.fact, f.source, p.subject,
              1 - (f.embedding <=> $1::vector) AS sim
         FROM memory_facts f LEFT JOIN memory_pages p ON p.id = f.page_id
        WHERE f.embedding IS NOT NULL
        ORDER BY f.embedding <=> $1::vector
        LIMIT $2`,
      [toVectorLiteral(qvec), Math.max(topK * 4, 12)],
    );
    return rows as (MemoryFact & { sim: number })[];
  });
  if (candidates.length === 0) return [];
  const ranked = await sieRerank(query, candidates.map((c) => c.fact), { topK }).catch(() => null);
  if (!ranked) return candidates.slice(0, topK).map((c) => ({ ...c, score: c.sim }));
  return ranked.map((r) => ({ ...candidates[r.index], score: r.score }));
}

export async function listPages(userId: string): Promise<MemoryPage[]> {
  return withUserTx(userId, async (db) => {
    const { rows: pages } = await db.query(
      `SELECT id, subject, title, updated_at FROM memory_pages ORDER BY updated_at DESC`,
      [],
    );
    const { rows: facts } = await db.query(
      `SELECT f.id, f.fact, f.source, p.subject, f.page_id FROM memory_facts f
       LEFT JOIN memory_pages p ON p.id = f.page_id ORDER BY f.created_at DESC LIMIT 500`,
      [],
    );
    return pages.map((p: any) => ({
      id: p.id,
      subject: p.subject,
      title: p.title,
      updated_at: p.updated_at,
      facts: facts.filter((f: any) => f.page_id === p.id).map((f: any) => ({ id: f.id, fact: f.fact, source: f.source, subject: f.subject })),
    }));
  });
}

export async function deleteFact(userId: string, factId: string): Promise<boolean> {
  return withUserTx(userId, async (db) => {
    const { rows } = await db.query(`DELETE FROM memory_facts WHERE id = $1 RETURNING id`, [factId]);
    return rows.length > 0;
  });
}

export async function deleteAllMemory(userId: string): Promise<void> {
  await withUserTx(userId, async (db) => {
    await db.query(`DELETE FROM memory_facts`, []);
    await db.query(`DELETE FROM memory_pages`, []);
  });
}

export async function exportMemory(userId: string): Promise<MemoryPage[]> {
  return listPages(userId);
}
