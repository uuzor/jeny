import { getSessionUserId } from "@/lib/session";
import { syncProviderConnections } from "@/lib/nango";

// Refresh provider_connections from Nango for the signed-in user.
export async function POST() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    const synced = await syncProviderConnections(userId);
    return Response.json({ ok: true, synced });
  } catch (err) {
    console.warn("[tools] sync failed:", (err as Error).message);
    return Response.json({ ok: false, error: "sync_failed" }, { status: 503 });
  }
}
