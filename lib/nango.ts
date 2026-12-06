import { Nango } from "@nangohq/node";
import { withUser } from "@/lib/db";
import { TOOL_REGISTRY } from "@/lib/tools-registry";

// Server-only Nango client (self-hosted, infra/). NANGO_KEY is the secret
// key from YOUR Nango dashboard — never exposed to the browser.
// Lazy: the SDK throws at construction with an empty key, which must not
// break imports/builds on machines without secrets configured.
let nangoInstance: Nango | null = null;
export function getNango(): Nango {
  if (!process.env.NANGO_KEY) throw new Error("[nango] NANGO_KEY is not configured");
  if (!nangoInstance) {
    nangoInstance = new Nango({
      apiKey: process.env.NANGO_KEY,
      ...(process.env.NANGO_HOST ? { host: process.env.NANGO_HOST } : {}),
    });
  }
  return nangoInstance;
}

/**
 * Mirror Nango connections into provider_connections for one user.
 * Tokens stay in Nango; we store only connection_id + status.
 */
export async function syncProviderConnections(userId: string): Promise<number> {
  let synced = 0;
  for (const tool of TOOL_REGISTRY) {
    const res = await getNango().listConnections({
      integrationId: tool.integration,
      tags: { end_user_id: userId },
      limit: 1,
    } as any);
    const conn = ((res as any)?.connections ?? [])[0];
    await withUser(userId, async (db) => {
      if (conn?.connection_id) {
        await db.query(
          `INSERT INTO provider_connections (user_id, integration, connection_id, status)
           VALUES ($1, $2, $3, 'connected')
           ON CONFLICT (user_id, integration)
           DO UPDATE SET connection_id = EXCLUDED.connection_id, status = 'connected', updated_at = now()`,
          [userId, tool.integration, conn.connection_id],
        );
        synced++;
      } else {
        await db.query(
          `UPDATE provider_connections SET status = 'disconnected', updated_at = now()
           WHERE integration = $1`,
          [tool.integration],
        );
      }
    });
  }
  return synced;
}
