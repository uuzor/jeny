import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";

// Pages with facts for the Board memory editor ("What Jeny remembers").
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    const pages = await withUser(userId, async (db) => {
      const { rows: p } = await db.query(
        `SELECT id, subject, title, updated_at FROM memory_pages ORDER BY updated_at DESC`,
        [],
      );
      const { rows: f } = await db.query(
        `SELECT f.id, f.fact, f.source, p.subject, f.page_id FROM memory_facts f
         LEFT JOIN memory_pages p ON p.id = f.page_id ORDER BY f.created_at DESC LIMIT 500`,
        [],
      );
      return p.map((page: any) => ({
        ...page,
        facts: f
          .filter((fact: any) => fact.page_id === page.id)
          .map((fact: any) => ({ id: fact.id, fact: fact.fact, source: fact.source, subject: fact.subject })),
      }));
    });
    return Response.json({ ok: true, pages });
  } catch (err) {
    console.warn("[memory] list failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}

// Delete ALL of the user's memory (Board "delete everything").
export async function DELETE() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    await withUser(userId, async (db) => {
      await db.query(`DELETE FROM memory_facts`, []);
      await db.query(`DELETE FROM memory_pages`, []);
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.warn("[memory] delete-all failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
