import { after } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { triggerWorker } from "@/lib/worker";

// Requeue a failed/rejected/cancelled job back to queued.
export async function POST(_request: Request, ctx: RouteContext<"/api/jobs/[id]/retry">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const updated = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `UPDATE jobs SET status = 'queued', error = NULL, finished_at = NULL, updated_at = now(), attempts = 0
          WHERE id = $1 AND status IN ('failed', 'rejected', 'cancelled')
         RETURNING id, status`,
        [id],
      );
      return rows[0] ?? null;
    });
    if (!updated) {
      return Response.json({ ok: false, error: "not_retryable" }, { status: 404 });
    }
    after(triggerWorker);
    return Response.json({ ok: true, jobId: updated.id, status: updated.status });
  } catch (err) {
    console.warn("[jobs] retry failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
