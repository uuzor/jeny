import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// Reject the pending approval: approval → rejected, job → rejected.
export async function POST(_request: Request, ctx: RouteContext<"/api/jobs/[id]/reject">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const updated = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `WITH a AS (
           UPDATE approvals SET status = 'rejected', decided_at = now()
            WHERE job_id = $1 AND status = 'pending'
            RETURNING id
         )
         UPDATE jobs SET status = 'rejected', finished_at = now(), updated_at = now()
          WHERE id = $1 AND status = 'needs_approval'
            AND EXISTS (SELECT 1 FROM a)
         RETURNING id, status`,
        [id],
      );
      return rows[0] ?? null;
    });
    if (!updated) {
      return Response.json({ ok: false, error: "nothing_to_reject" }, { status: 404 });
    }
    return Response.json({ ok: true, jobId: updated.id, status: updated.status });
  } catch (err) {
    console.warn("[jobs] reject failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
