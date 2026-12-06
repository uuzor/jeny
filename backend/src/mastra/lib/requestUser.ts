import { RequestContext } from '@mastra/core/request-context'

// P0 (RESEARCH.md §7.4): userId enters RequestContext ONLY here, called by
// server code that derived it from a verified session (Next.js /api/chat).
// Never accept userId from a request body, tool argument, or the model.
export type JenyAIRequestContext = {
  userId: string
  chatId?: string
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
