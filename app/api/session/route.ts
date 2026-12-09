import { getSessionUser } from "@/lib/session";
import { withUser } from "@/lib/db";

// Session for client components (sidebar avatar, onboarding): identity plus
// whether this looks like a first run (no memory saved, no tools connected).
// Never trusts client input — everything derives from the verified session.
export async function GET() {
  const session = await getSessionUser();
  if (!session) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let isNew = false;
  try {
    const counts = await withUser(session.id, async (db) => {
      const { rows } = await db.query(
        `SELECT (SELECT count(*)::int FROM memory_facts) AS facts,
                (SELECT count(*)::int FROM provider_connections) AS conns`,
        [],
      );
      return rows[0] as { facts: number; conns: number };
    });
    isNew = counts.facts === 0 && counts.conns === 0;
  } catch (err) {
    // DB down: still report identity, never block the shell on onboarding state.
    console.warn("[session] counts failed:", (err as Error).message);
  }

  return Response.json({
    ok: true,
    user: { id: session.id, email: session.email, name: session.name, image: session.image },
    isNew,
  });
}
