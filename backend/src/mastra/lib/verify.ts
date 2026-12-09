import { Agent } from '@mastra/core/agent'
import { z } from 'zod'
import { recordFromResult } from './budget'
import { modelFor } from './modelRouter'

// Verifier (RESEARCH.md §5.1 + §8 step 4): a second, fresh cheap pass that
// checks a draft against its sources BEFORE the user sees it. Slow is fine;
// wrong is not. The planner's draft is untrusted until this passes.
const verifier = new Agent({
  id: 'jenyai-verifier',
  name: 'JenyAI Verifier',
  instructions:
    'You are a fact checker. Compare the draft against the sources. Flag any claim not supported by a source, any date/name/number mismatch, and any action not justified by the sources. Structured output only.',
  model: modelFor('verifier'),
})

const Verdict = z.object({
  ok: z.boolean().describe('True only if every claim in the draft is supported'),
  issues: z.array(z.string()).describe('Specific unsupported or mismatched claims'),
  correctedDraft: z.string().nullable().describe('Draft with unsupported claims removed/corrected, or null if unfixable'),
})

export async function verifyDraft(draft: string, sources: string[], opts?: { proposal?: boolean; userId?: string }) {
  const joined = sources.map((s, i) => `[source ${i + 1}]\n${s.slice(0, 3000)}`).join('\n\n')
  // Proposal mode (write path): the draft is an action AWAITING HUMAN APPROVAL,
  // not an executed fact. It is justified when every payload field comes from
  // the user's request or the planner draft. Details the user stated explicitly
  // (recipient, date, time, title, body) justify the payload — the planner
  // having no tool calls, or disclaiming it cannot act itself, does NOT
  // invalidate a proposal; execution happens only after approval via the
  // stored connection. Flag invented details, mismatches, or missing fields.
  const prompt = opts?.proposal
    ? `Proposed action (NOT yet executed — awaiting human approval):\n<<<\n${draft.slice(0, 6000)}\n>>>\n\nSources (source 1 is the user's own request — its explicit details justify the payload):\n${joined}`
    : `Draft:\n<<<\n${draft.slice(0, 6000)}\n>>>\n\nSources:\n${joined}`
  const res = await verifier.generate(
    prompt,
    { structuredOutput: { schema: Verdict }, modelSettings: { maxOutputTokens: 4000, temperature: 0 } },
  )
  if (opts?.userId) await recordFromResult(opts.userId, 'verifier', 'verifier', res).catch(() => {})
  return res.object as z.infer<typeof Verdict>
}
