import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// Recent jobs for the signed-in user, newest first, with any pending
// approval attached. Powers the Board Jobs panel.
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  try {
    const jobs = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `SELECT j.id, j.kind, j.status, j.input_message, j.plan, j.draft, j.result, j.error, j.sources,
                j.attempts, j.created_at, j.updated_at, j.finished_at,
                a.id AS approval_id, a.action, a.user_summary, a.cost_estimate, a.sources AS approval_sources,
                a.status AS approval_status, a.expires_at
           FROM jobs j
           LEFT JOIN LATERAL (
             SELECT * FROM approvals WHERE job_id = j.id ORDER BY created_at DESC LIMIT 1
           ) a ON true
          ORDER BY j.created_at DESC
          LIMIT 20`,
        [],
      );
      return rows;
    });
    return Response.json({ ok: true, jobs });
  } catch (err) {
    console.warn("[jobs] list failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
