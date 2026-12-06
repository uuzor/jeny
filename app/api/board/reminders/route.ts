import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// POST /api/board/reminders — { title, remind_at (ISO), detail? }.
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const { title, detail, remind_at } = (body ?? {}) as {
    title?: unknown;
    detail?: unknown;
    remind_at?: unknown;
  };
  if (typeof title !== "string" || !title.trim() || title.length > 300) {
    return Response.json({ ok: false, error: "title_required" }, { status: 400 });
  }
  if (typeof remind_at !== "string" || Number.isNaN(Date.parse(remind_at))) {
    return Response.json({ ok: false, error: "remind_at_required" }, { status: 400 });
  }

  try {
    const reminder = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `INSERT INTO reminders (user_id, title, detail, remind_at)
         VALUES ($1, $2, $3, $4) RETURNING id, title, detail, remind_at, status`,
        [userId, title.trim(), typeof detail === "string" ? detail.slice(0, 2000) : "", remind_at],
      );
      return rows[0];
    });
    return Response.json({ ok: true, reminder });
  } catch (err) {
    console.warn("[board] reminder create failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
