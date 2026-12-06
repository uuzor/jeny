import { Pool } from 'pg'

// Per-chat tool gating (chat-only scope; bot_id scope comes later).
// chat_tool_config(user_id, chat_id, tool_id, enabled) — chat_id = user_id
// for the one conversation. A tool's read operations are available only
// when enabled=true AND provider_connections.status='connected' (P2).
//
// P0: userId is REQUIRED and must come from the verified session
// (lib/requestUser.ts). Never default, never trust a client-supplied id.

export const TOOL_REGISTRY = [
  { id: 'gmail', integration: 'gmail', name: 'Gmail', tools: ['gmail_search', 'gmail_read'] },
  { id: 'calendar', integration: 'google-calendar', name: 'Calendar', tools: ['calendar_list'] },
  { id: 'notion', integration: 'notion', name: 'Notion', tools: ['notion_search'] },
] as const

export type ToolId = (typeof TOOL_REGISTRY)[number]['id']

let pool: Pool | null = null
function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 })
  return pool
}

export async function getActiveTools(userId: string, chatId?: string): Promise<string[]> {
  if (!userId || typeof userId !== 'string') {
    throw new Error('[toolLoader] getActiveTools requires a verified userId from the session')
  }
  const db = getPool()
  if (!db) {
    // Local Mastra Studio dev without Postgres: registry read tools so the
    // agent can be exercised. Production (DATABASE_URL set) never hits this.
    console.warn('[toolLoader] DATABASE_URL unset — dev fallback: all read tools (not for production)')
    return TOOL_REGISTRY.flatMap((t) => [...t.tools])
  }
  const chat = chatId || userId
  try {
    return await queryConfig(db, userId, chat)
  } catch (err) {
    console.warn('[toolLoader] DB query failed, no tools granted:', (err as Error).message)
    return []
  }
}

async function queryConfig(db: Pool, userId: string, chatId: string): Promise<string[]> {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT set_config('app.user_id', $1::text, true)", [userId])
    const { rows } = await client.query(
      `SELECT c.tool_id
         FROM chat_tool_config c
         JOIN provider_connections p
           ON p.user_id = c.user_id
          AND p.integration = CASE c.tool_id
                WHEN 'gmail' THEN 'gmail'
                WHEN 'calendar' THEN 'google-calendar'
                WHEN 'notion' THEN 'notion'
              END
          AND p.status = 'connected'
        WHERE c.chat_id = $1 AND c.enabled = true`,
      [chatId],
    )
    await client.query('COMMIT')
    const enabled = new Set(rows.map((r: any) => r.tool_id as string))
    return TOOL_REGISTRY.filter((t) => enabled.has(t.id)).flatMap((t) => [...t.tools])
  } finally {
    client.release()
  }
}
