import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// Delete one fact ("What Jeny remembers" → per-fact delete).
export async function DELETE(_request: Request, ctx: RouteContext<"/api/memory/facts/[id]">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const deleted = await withUser(userId, async (db) => {
      const { rows } = await db.query(`DELETE FROM memory_facts WHERE id = $1 RETURNING id`, [id]);
      return rows.length > 0;
    });
    if (!deleted) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (err) {
    console.warn("[memory] delete failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
