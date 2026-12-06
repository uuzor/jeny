import { after } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { triggerWorker } from "@/lib/worker";

// P4 (RESEARCH.md §8): chat creates a Job and returns immediately.
// The Board shows Running → Needs you → Done; slow is fine, wrong is not.
// userId comes ONLY from the verified session — a client-supplied userId is
// rejected, never trusted.
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (body && typeof body === "object" && "userId" in (body as Record<string, unknown>)) {
    return Response.json({ ok: false, error: "userId_must_come_from_session" }, { status: 400 });
  }

  const message =
    body && typeof body === "object" ? (body as { message?: unknown }).message : undefined;
  if (typeof message !== "string" || !message.trim() || message.length > 8000) {
    return Response.json({ ok: false, error: "message_required" }, { status: 400 });
  }

  try {
    const job = await withUser(userId, async (db) => {
      const { rows } = await db.query(
        `INSERT INTO jobs (user_id, kind, input_message, idempotency_key)
         VALUES ($1, 'chat', $2, gen_random_uuid()) RETURNING id, status, created_at`,
        [userId, message.trim()],
      );
      return rows[0] as { id: string; status: string; created_at: string };
    });
    after(triggerWorker);
    return Response.json({ ok: true, jobId: job.id, status: job.status });
  } catch (err) {
    console.warn("[chat] create job failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
