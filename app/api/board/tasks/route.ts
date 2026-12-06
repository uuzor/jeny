import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

const PRIORITIES = new Set(["p0", "p1", "p2"]);

// POST /api/board/tasks — create a task (from the Board or a job's follow-up).
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const { title, detail, due_at, priority } = (body ?? {}) as {
    title?: unknown;
    detail?: unknown;
    due_at?: unknown;
    priority?: unknown;
  };
  if (typeof title !== "string" || !title.trim() || title.length > 300) {
    return Response.json({ ok: false, error: "title_required" }, { status: 400 });
  }

  try {
    const task = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `INSERT INTO tasks (user_id, title, detail, due_at, priority)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, title, detail, status, due_at, priority, created_at`,
        [
          userId,
          title.trim(),
          typeof detail === "string" ? detail.slice(0, 2000) : "",
          typeof due_at === "string" && due_at ? due_at : null,
          typeof priority === "string" && PRIORITIES.has(priority) ? priority : "p2",
        ],
      );
      return rows[0];
    });
    return Response.json({ ok: true, task });
  } catch (err) {
    console.warn("[board] task create failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
