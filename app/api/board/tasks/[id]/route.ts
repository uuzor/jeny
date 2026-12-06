import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// PATCH /api/board/tasks/[id] — { status: "open" | "done" } (Board checkbox).
export async function PATCH(request: Request, ctx: RouteContext<"/api/board/tasks/[id]">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const { status } = (body ?? {}) as { status?: unknown };
  if (status !== "open" && status !== "done") {
    return Response.json({ ok: false, error: "status_required" }, { status: 400 });
  }

  try {
    const task = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `UPDATE tasks SET status = $1, updated_at = now()
         WHERE id = $2 RETURNING id, title, detail, status, due_at, priority, created_at`,
        [status, id],
      );
      return rows[0] ?? null;
    });
    if (!task) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
    return Response.json({ ok: true, task });
  } catch (err) {
    console.warn("[board] task update failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
