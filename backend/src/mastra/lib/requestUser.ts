import { RequestContext } from '@mastra/core/request-context'

// P0 (RESEARCH.md §7.4): userId enters RequestContext ONLY here, called by
// server code that derived it from a verified session (Next.js /api/chat).
// Never accept userId from a request body, tool argument, or the model.
export type ToolTrailEntry = { name: string; args: unknown; result: unknown }

export type JenyAIRequestContext = {
  userId: string
  chatId?: string
  jobId?: string
  toolTrail?: ToolTrailEntry[]
  /** P4: set ONLY by the approval executor (never the model) after a user
   * approved this exact action+payload. Write tools verify it. */
  approvedAction?: string
  approvedPayloadHash?: string
  /** P3: server-side escalation flags — modelTier='frontier' or complexity='high'. */
  modelTier?: string
  complexity?: string
  byoModel?: string
}

export function createUserRequestContext(userId: string, chatId?: string): RequestContext<JenyAIRequestContext> {
  if (!userId || typeof userId !== 'string' || userId.length > 128) {
    throw new Error('[auth] createUserRequestContext requires a verified userId from the session')
  }
  const ctx = new RequestContext<JenyAIRequestContext>()
  ctx.set('userId', userId)
  if (chatId) ctx.set('chatId', chatId)
  return ctx
}

export function requireUserId(context: any, where = 'tool'): string {
  const userId = context?.requestContext?.get('userId') as string | undefined
  if (!userId) throw new Error(`[auth] Missing userId in RequestContext (${where}) — set it server-side from the session`)
  return userId
}

// Deterministic tool-call trail: tools record themselves here (Mastra step
// shapes vary by version; this cannot miss). The runner persists it onto
// the job row so the chat UI renders the REAL calls. Mastra may clone the
// RequestContext per tool execution, so instance mutation is unreliable —
// the store is keyed by jobId (falling back to userId) in-process instead.
const toolTrails = new Map<string, ToolTrailEntry[]>()

function trailKeyOf(rc: any): string | null {
  try {
    return rc?.get?.('jobId') || rc?.get?.('userId') || null
  } catch {
    return null
  }
}

export function recordToolCall(context: any, entry: ToolTrailEntry): void {
  try {
    const rc = context?.requestContext ?? context
    const trail = (rc?.get?.('toolTrail') as ToolTrailEntry[] | undefined) ?? []
    trail.push(entry)
    rc?.set?.('toolTrail', trail)
    const key = trailKeyOf(rc)
    if (key) {
      const arr = toolTrails.get(key) ?? []
      arr.push(entry)
      toolTrails.set(key, arr)
    }
  } catch {
    /* trail is observability, never break the tool */
  }
}

export function getToolTrail(context: any): ToolTrailEntry[] {
  try {
    const rc = context?.requestContext ?? context
    const key = trailKeyOf(rc)
    if (key && toolTrails.has(key)) return toolTrails.get(key)!
    return (rc?.get?.('toolTrail') as ToolTrailEntry[] | undefined) ?? []
  } catch {
    return []
  }
}

export function clearToolTrail(context: any): void {
  try {
    const rc = context?.requestContext ?? context
    const key = trailKeyOf(rc)
    if (key) toolTrails.delete(key)
    rc?.set?.('toolTrail', [])
  } catch {
    /* ignore */
  }
}
