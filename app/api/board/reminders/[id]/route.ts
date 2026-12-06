import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

const STATUSES = new Set(["pending", "fired", "done", "snoozed"]);

// PATCH /api/board/reminders/[id] — { status } (done / snooze from the Board).
export async function PATCH(request: Request, ctx: RouteContext<"/api/board/reminders/[id]">) {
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
  if (typeof status !== "string" || !STATUSES.has(status)) {
    return Response.json({ ok: false, error: "status_required" }, { status: 400 });
  }

  try {
    const reminder = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `UPDATE reminders SET status = $1, updated_at = now()
         WHERE id = $2 RETURNING id, title, detail, remind_at, status`,
        [status, id],
      );
      return rows[0] ?? null;
    });
    if (!reminder) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
    return Response.json({ ok: true, reminder });
  } catch (err) {
    console.warn("[board] reminder update failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
