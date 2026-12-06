import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { isToolRegistryId } from "@/lib/tools-registry";

// Toggle a tool for the signed-in user's chat. chatId defaults to the
// user's one conversation (= userId); bots will pass their instance id
// later. userId in the body is rejected — identity is session-only.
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

  const { toolId, enabled, chatId } = (body ?? {}) as {
    toolId?: unknown;
    enabled?: unknown;
    chatId?: unknown;
  };
  if (!isToolRegistryId(toolId) || typeof enabled !== "boolean") {
    return Response.json({ ok: false, error: "toolId_and_enabled_required" }, { status: 400 });
  }
  const chat = typeof chatId === "string" && chatId ? chatId : userId;

  try {
    await withUser(userId, async (db) => {
      await db.query(
        `INSERT INTO chat_tool_config (user_id, chat_id, tool_id, enabled)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, chat_id, tool_id)
         DO UPDATE SET enabled = EXCLUDED.enabled, updated_at = now()`,
        [userId, chat, toolId, enabled],
      );
    });
    return Response.json({ ok: true, toolId, enabled, chatId: chat });
  } catch (err) {
    console.warn("[tools] toggle failed:", (err as Error).message);
    return Response.json({ ok: false, error: "db_unavailable" }, { status: 503 });
  }
}
