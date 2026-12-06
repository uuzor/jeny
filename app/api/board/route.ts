import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// One call for the whole Board: tasks, reminders, updates, notes, and the
// pending approvals (with their jobs). Everything the Board shows lives in
// its own table (RESEARCH.md P5) — no mocks.
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  try {
    const data = await withUser(userId, async (db) => {
      const [tasks, reminders, updates, notes, approvals, jobs] = await Promise.all([
        db.query(
          `SELECT id, title, detail, status, due_at, priority, created_at FROM tasks
           WHERE status = 'open' ORDER BY created_at DESC LIMIT 50`,
          [],
        ),
        db.query(
          `SELECT id, title, detail, remind_at, status FROM reminders
           WHERE status IN ('pending','fired') ORDER BY remind_at ASC LIMIT 20`,
          [],
        ),
        db.query(
          `SELECT id, kind, title, body, ref, occurred_at, read FROM updates
           ORDER BY occurred_at DESC LIMIT 20`,
          [],
        ),
        db.query(
          `SELECT id, title, body, created_at FROM notes ORDER BY created_at DESC LIMIT 20`,
          [],
        ),
        db.query(
          `SELECT a.id, a.job_id, a.action, a.user_summary, a.cost_estimate, a.sources,
                  a.status, a.expires_at, j.input_message, j.status AS job_status
           FROM approvals a JOIN jobs j ON j.id = a.job_id
           WHERE a.status = 'pending' ORDER BY a.created_at DESC LIMIT 10`,
          [],
        ),
        db.query(
          `SELECT id, kind, status, input_message, result, error, created_at, updated_at
           FROM jobs WHERE status IN ('queued','running','needs_approval')
           ORDER BY created_at DESC LIMIT 10`,
          [],
        ),
      ]);
      return {
        tasks: tasks.rows,
        reminders: reminders.rows,
        updates: updates.rows,
        notes: notes.rows,
        approvals: approvals.rows,
        jobs: jobs.rows,
      };
    });
    return Response.json({ ok: true, ...data });
  } catch (err) {
    console.warn("[board] summary failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
