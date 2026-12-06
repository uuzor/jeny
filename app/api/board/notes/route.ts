import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// POST /api/board/notes — quick note (user-written; memory pages stay agent-curated).
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const { title, body: text } = (body ?? {}) as { title?: unknown; body?: unknown };
  if ((typeof title !== "string" || !title.trim()) && (typeof text !== "string" || !text.trim())) {
    return Response.json({ ok: false, error: "title_or_body_required" }, { status: 400 });
  }

  try {
    const note = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `INSERT INTO notes (user_id, title, body) VALUES ($1, $2, $3)
         RETURNING id, title, body, created_at`,
        [
          userId,
          typeof title === "string" ? title.slice(0, 200) : "",
          typeof text === "string" ? text.slice(0, 5000) : "",
        ],
      );
      return rows[0];
    });
    return Response.json({ ok: true, note });
  } catch (err) {
    console.warn("[board] note create failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
