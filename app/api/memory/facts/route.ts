import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { sieEncode, toVectorLiteral } from "@/lib/sie";

const SECRET_LIKE = /api[_-]?key|secret|token|password|bearer/i;

// Save one fact from the Board editor (embed server-side, never from client).
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const { text, source, subject } = (body ?? {}) as { text?: unknown; source?: unknown; subject?: unknown };
  if (typeof text !== "string" || !text.trim() || text.length > 2000) {
    return Response.json({ ok: false, error: "text_required" }, { status: 400 });
  }
  if (SECRET_LIKE.test(text) || (typeof source === "string" && SECRET_LIKE.test(source))) {
    return Response.json({ ok: false, error: "no_secrets_in_memory" }, { status: 400 });
  }

  try {
    const [vec] = await sieEncode([text.trim()]);
    const subj = typeof subject === "string" && subject ? subject.toLowerCase().slice(0, 120) : "general";
    const fact = await withUser(userId, async (db) => {
      const page = await db.query(
        `INSERT INTO memory_pages (user_id, subject, title) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, subject) DO UPDATE SET updated_at = now() RETURNING id`,
        [userId, subj, subj],
      );
      const { rows } = await db.query(
        `INSERT INTO memory_facts (user_id, page_id, fact, source, embedding)
         VALUES ($1, $2, $3, $4, $5::vector) RETURNING id, fact, source`,
        [userId, page.rows[0].id, text.trim(), typeof source === "string" ? source.slice(0, 500) : "", toVectorLiteral(vec)],
      );
      return rows[0];
    });
    return Response.json({ ok: true, fact });
  } catch (err) {
    console.warn("[memory] save failed:", (err as Error).message);
    const unavailable = /SIE_API_KEY|db_unavailable|fetch failed|ECONN/i.test((err as Error).message);
    return Response.json({ ok: false, error: unavailable ? "service_unavailable" : "save_failed" }, { status: 503 });
  }
}
