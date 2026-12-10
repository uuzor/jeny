import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

export async function GET(_request: Request, ctx: RouteContext<"/api/jobs/[id]">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const job = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `SELECT j.id, j.kind, j.status, j.input_message, j.plan, j.draft, j.result, j.error, j.sources,
                j.attempts, j.created_at, j.updated_at, j.finished_at,
                a.id AS approval_id, a.action, a.user_summary, a.cost_estimate, a.sources AS approval_sources,
                a.status AS approval_status, a.expires_at
           FROM jobs j
           LEFT JOIN LATERAL (
             SELECT * FROM approvals WHERE job_id = j.id ORDER BY created_at DESC LIMIT 1
           ) a ON true
          WHERE j.id = $1`,
        [id],
      );
      return rows[0] ?? null;
    });
    if (!job) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
    return Response.json({ ok: true, job });
  } catch (err) {
    console.warn("[jobs] get failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
