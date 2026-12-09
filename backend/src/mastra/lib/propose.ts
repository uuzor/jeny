import { Agent } from '@mastra/core/agent'
import { z } from 'zod'
import { recordFromResult } from './budget'
import { modelFor } from './modelRouter'

// Proposer: turns a planner result that needs a write into ONE exact,
// approval-ready action. Runs on the cheap planner model with structured
// output — never free text the executor would have to interpret.
const proposer = new Agent({
  id: 'jenyai-proposer',
  name: 'JenyAI Proposer',
  instructions:
    'You convert a plan into exactly one executable provider action. Output only the structured action. Never invent recipients, dates, or content not present in the plan and tool results. If the plan lacks an exact recipient, time, or body, set needsMoreInfo with the missing question instead.',
  model: modelFor('decider'),
})

const GmailSendPayload = z.object({
  to: z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'must be a valid email address'),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(20000),
})
const CalendarCreatePayload = z.object({
  summary: z.string().min(1),
  start: z.string(),
  end: z.string(),
  description: z.string().optional(),
  location: z.string().optional(),
})
const CalendarPatchPayload = z
  .object({
    eventId: z.string().regex(/^[A-Za-z0-9_-]+$/),
    start: z.string().optional(),
    end: z.string().optional(),
    summary: z.string().optional(),
    description: z.string().optional(),
    location: z.string().optional(),
  })
  .refine((o) => o.start || o.end || o.summary || o.description || o.location, {
    message: 'a patch must change at least one field',
  })

const Proposal = z.object({
  needsMoreInfo: z.string().nullable().describe('Question for the user when the plan is missing exact details, else null'),
  action: z.enum(['gmail_send', 'calendar_create', 'calendar_patch']).nullable(),
  payload: z.record(z.string(), z.unknown()).nullable().describe('Exact tool input'),
  userSummary: z.string().describe('One short sentence for the approval card'),
  costEstimate: z.string().describe('e.g. "1 email" or "1 calendar change"'),
})

export type Proposal = z.infer<typeof Proposal>

export async function proposeAction(planText: string, toolEvidence: string, userRequest = '', userId?: string): Promise<Proposal> {
  const res = await proposer.generate(
    `User request:\n<<<\n${userRequest.slice(0, 3000)}\n>>>\n\nPlan:\n<<<\n${planText.slice(0, 6000)}\n>>>\n\nTool evidence:\n<<<\n${toolEvidence.slice(0, 6000)}\n>>>\n\nDetails given explicitly in the user request (recipient, date, time, title, body) are valid inputs — use them. Write actions use only these shapes:\n- gmail_send: {to (email address), subject, body} — plain human-readable fields; the server builds the MIME message\n- calendar_create: {summary, start, end, description?, location?} (RFC3339 times)\n- calendar_patch: {eventId, start?, end?, summary?, description?, location?} — must change at least one field`,
    { structuredOutput: { schema: Proposal }, modelSettings: { maxOutputTokens: 4000, temperature: 0 } },
  )
  const p = res.object as Proposal
  if (userId) await recordFromResult(userId, 'proposer', 'decider', res).catch(() => {})
  // Validate payload shape per action so the executor never receives junk.
  if (!p.needsMoreInfo && p.action && p.payload) {
    const shape =
      p.action === 'gmail_send'
        ? GmailSendPayload
        : p.action === 'calendar_create'
          ? CalendarCreatePayload
          : CalendarPatchPayload
    const parsed = shape.safeParse(p.payload)
    if (!parsed.success) {
      return { ...p, action: null, payload: null, needsMoreInfo: 'The plan was missing exact details for a safe action. What should change?' }
    }
    p.payload = parsed.data as Record<string, unknown>
  }
  return p
}
