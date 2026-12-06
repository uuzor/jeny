import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { TOOL_REGISTRY } from "@/lib/tools-registry";

// List tools for the signed-in user's one conversation (chat_id = userId).
// Identity from session only; rows restricted by Postgres RLS (withUser).
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  try {
    const tools = await withUser(userId, async (db) => {
      const cfg = await db.query(
        "SELECT tool_id, enabled FROM chat_tool_config WHERE chat_id = $1",
        [userId],
      );
      const conns = await db.query(
        "SELECT integration, status, connection_id FROM provider_connections",
        [],
      );
      const cfgMap = new Map(cfg.rows.map((r: any) => [r.tool_id, Boolean(r.enabled)]));
      const connMap = new Map(conns.rows.map((r: any) => [r.integration, r]));
      return TOOL_REGISTRY.map((t) => {
        const conn = connMap.get(t.integration);
        return {
          id: t.id,
          name: t.name,
          integration: t.integration,
          connected: conn?.status === "connected",
          connectionId: conn?.connection_id ?? null,
          enabled: cfgMap.get(t.id) ?? false,
        };
      });
    });
    return Response.json({ ok: true, tools });
  } catch (err) {
    console.warn("[tools] list failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
