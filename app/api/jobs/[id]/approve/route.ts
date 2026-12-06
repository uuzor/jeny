import { after } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { triggerWorker } from "@/lib/worker";

// Approve the pending approval for a job: approval → approved, job → queued
// (the worker executes the exact approved payload, then marks done).
export async function POST(_request: Request, ctx: RouteContext<"/api/jobs/[id]/approve">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const updated = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `WITH a AS (
           UPDATE approvals SET status = 'approved', decided_at = now()
            WHERE job_id = $1 AND status = 'pending' AND expires_at > now()
            RETURNING id
         )
         UPDATE jobs SET status = 'queued', updated_at = now()
          WHERE id = $1 AND status = 'needs_approval'
            AND EXISTS (SELECT 1 FROM a)
         RETURNING id, status`,
        [id],
      );
      return rows[0] ?? null;
    });
    if (!updated) {
      return Response.json({ ok: false, error: "nothing_to_approve" }, { status: 404 });
    }
    after(triggerWorker);
    return Response.json({ ok: true, jobId: updated.id, status: updated.status });
  } catch (err) {
    console.warn("[jobs] approve failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
