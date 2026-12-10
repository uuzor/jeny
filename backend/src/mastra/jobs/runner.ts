import { jenyai } from '../agents/jenyai'
import { createUserRequestContext, getToolTrail, clearToolTrail } from '../lib/requestUser'
import { getActiveTools } from '../lib/toolLoader'
import { decide, pick } from '../lib/decide'
import { verifyDraft } from '../lib/verify'
import { proposeAction } from '../lib/propose'
import { checkBudget, recordFromResult } from '../lib/budget'
import { claimNextJob, updateJob, withUserTx, type JobRow } from '../lib/db'
import { executeApproved } from './executor'
import { payloadHash } from '../tools/nango'

const MODEL = 'planner'

// Rough pre-run token estimate so budgets gate BEFORE spending.
function estimateTokens(message: string): number {
  return Math.ceil(message.length / 4) * 3 + 6000
}

// Mastra v1 / AI SDK v5 step shapes differ by version: toolCalls may carry
// {toolName, input|args|payload} or be nested under payload, results live in
// step.toolResults or content parts as {toolCallId, output}. Normalize all.
type ExtractedCall = { name: string; args: unknown; result: unknown }

function extractToolCalls(result: any): ExtractedCall[] {
  const out: ExtractedCall[] = []
  try {
    // Unwrap possible containers: final result {steps}, a bare step, or a
    // step-finish event {stepResult|step|result: step}.
    const rawSteps: any[] = Array.isArray(result?.steps)
      ? result.steps
      : [result?.stepResult, result?.step, result?.resultStep, result].filter(Boolean)
    const steps: any[] = rawSteps.flatMap((s: any) => (Array.isArray(s?.steps) ? s.steps : [s]))
    const isWrap = (o: any) =>
      o && typeof o === 'object' && ('toolName' in o || 'toolCallId' in o || 'input' in o || 'args' in o)
    for (const step of steps) {
      const calls = new Map<string, ExtractedCall>()
      const order: string[] = []
      const results = new Map<string, unknown>()
      const ingestCall = (c: any) => {
        if (!c || typeof c !== 'object') return
        const p = isWrap(c.payload) ? c.payload : c
        const id = String(p.toolCallId ?? c.toolCallId ?? `call-${order.length}`)
        const name = String(
          p.toolName ?? c.toolName ?? p.name ?? c.name ?? c.toolCall?.toolName ?? c.function?.name ?? 'tool',
        )
        const args = p.input ?? p.args ?? c.input ?? c.args ?? c.payload ?? p.parameters ?? {}
        if (!calls.has(id)) order.push(id)
        calls.set(id, { name, args, result: undefined })
      }
      const ingestResult = (r: any) => {
        if (!r || typeof r !== 'object') return
        const p = isWrap(r.payload) ? r.payload : r
        const id = String(p.toolCallId ?? r.toolCallId ?? '')
        const val = p.output ?? p.result ?? r.output ?? r.result
        if (id) results.set(id, val)
        else if (order.length) results.set(order[order.length - 1], val)
      }
      for (const c of step?.toolCalls ?? step?.tool_calls ?? []) ingestCall(c)
      for (const part of step?.content ?? []) {
        if (part?.type === 'tool-call') ingestCall(part)
        if (part?.type === 'tool-result') ingestResult(part)
      }
      for (const r of step?.toolResults ?? step?.tool_results ?? []) ingestResult(r)
      for (const id of order) {
        const c = calls.get(id)!
        out.push({ name: c.name, args: c.args, result: results.get(id) })
      }
    }
  } catch {
    return out
  }
  return out.slice(0, 12)
}

function toolEvidence(result: any): string {
  try {
    return extractToolCalls(result)
      .map((c) => `- ${c.name}(${JSON.stringify(c.args ?? {}).slice(0, 500)}) => ${JSON.stringify(c.result ?? '').slice(0, 800)}`)
      .join('\n')
      .slice(0, 6000)
  } catch {
    return ''
  }
}

// Structured tool-call trail persisted on the job row so the chat UI can
// render the REAL calls the planner made (no demo steps).
function jobSources(extra: Record<string, unknown>[], calls: ExtractedCall[]): string {
  const toolSources = calls.map((c) => ({
    kind: 'tool',
    name: c.name,
    args: JSON.stringify(c.args ?? {}).slice(0, 300),
    result: JSON.stringify(c.result ?? '').slice(0, 300),
  }))
  return JSON.stringify([...extra, ...toolSources])
}

export type RunOutcome =
  | { ok: true; idle: true }
  | { ok: true; jobId: string; status: string }
  | { ok: false; jobId?: string; error: string }

/** Process ONE job: queued → running → done | needs_approval | failed. */
export async function runOneJob(): Promise<RunOutcome> {
  let job: JobRow | null
  try {
    job = await claimNextJob()
  } catch (err) {
    return { ok: false, error: `claim failed: ${(err as Error).message}` }
  }
  if (!job) return { ok: true, idle: true }

  const { id: jobId, user_id: userId } = job
  const fail = async (error: string) => {
    await updateJob(userId, jobId, { status: 'failed', error, finished_at: new Date().toISOString() })
    return { ok: false as const, jobId, error }
  }

  // User already approved this job's action: execute, don't re-plan.
  const hasApproved = await withUserTx(userId, async (db) => {
    const { rows } = await db.query(
      `SELECT 1 FROM approvals WHERE job_id = $1 AND status = 'approved' LIMIT 1`,
      [jobId],
    )
    return rows.length > 0
  }).catch(() => false)
  if (hasApproved) {
    const exec = await executeApproved(job)
    return exec.ok ? { ok: true as const, jobId, status: exec.status } : { ok: false as const, jobId, error: exec.error ?? 'execute failed' }
  }

  try {
    // 0. Budget gate (RESEARCH.md §5.4) — before spending anything.
    const budget = await checkBudget(userId, estimateTokens(job.input_message))
    if (!budget.ok) {
      return fail(`Daily token budget reached (${budget.usedToday}/${budget.limit}). Try again tomorrow or bring your own model key.`)
    }

    // 1-3. Recall + gather + plan: one planner run with read-only tools.
    const requestContext = createUserRequestContext(userId, userId)
    // Private memory is always available to the planner (it is user-owned and
    // RLS-scoped); only integration tools are gated by chat_tool_config.
    ;(requestContext as any).set?.('jobId', jobId)
    clearToolTrail(requestContext)
    const activeTools = [
      ...(await getActiveTools(userId, userId)),
      'memory_search',
      'memory_save',
      'task_create',
      'task_list',
      'task_complete',
      'note_create',
      'note_list',
    ]
    // Planner via stream(): fullStream tool-call/tool-result chunks carry
    // the REAL calls as they happen (generate()'s step shapes proved
    // unreliable for this). Persist each event onto the job row so the
    // chat trail fills in live; getFullOutput() gives text + usage.
    const liveCalls: ExtractedCall[] = []
    const persistLive = async () => {
      const merged = [...getToolTrail(requestContext), ...liveCalls]
      await updateJob(userId, jobId, {
        sources: jobSources([{ kind: 'planner', phase: 'working' }], merged),
      }).catch(() => {})
    }
    const stream: any = await jenyai.stream(job.input_message, {
      requestContext: requestContext as any,
      memory: { thread: { id: `job-${jobId}` }, resource: userId },
      maxSteps: 20,
      activeTools: activeTools as any,
      // GLM-5.3-Flash spends part of the budget on reasoning tokens; the
      // default cap truncates before any text/tool call is produced.
      // 16384: streams occasionally burn >8192 on reasoning before acting.
      modelSettings: { maxOutputTokens: 16384 },
    })
    const byId = new Map<string, ExtractedCall>()
    for await (const chunk of stream.fullStream) {
      const c: any = chunk
      const p: any = c?.payload ?? c
      if (c?.type === 'tool-call') {
        const id = String(p?.toolCallId ?? c?.toolCallId ?? `call-${byId.size}`)
        const entry: ExtractedCall = {
          name: String(p?.toolName ?? c?.toolName ?? 'tool'),
          args: p?.args ?? p?.input ?? {},
          result: undefined,
        }
        byId.set(id, entry)
        liveCalls.push(entry)
        await persistLive()
      } else if (c?.type === 'tool-result') {
        const id = String(p?.toolCallId ?? c?.toolCallId ?? '')
        const entry = byId.get(id) ?? liveCalls.find((l) => l.name === String(p?.toolName ?? c?.toolName ?? ''))
        if (entry) entry.result = p?.result ?? p?.output ?? c?.result ?? c?.output
        await persistLive()
      }
    }
    const full: any = await stream.getFullOutput().catch(() => null)
    const plan: any = full ?? stream
    await recordFromResult(userId, MODEL, 'planner', plan).catch(() => {})
    const planText: string = plan?.text ?? ''
    const trailCalls = getToolTrail(requestContext)
    const extractedCalls =
      trailCalls.length > 0 ? trailCalls : liveCalls.length > 0 ? liveCalls : extractToolCalls(plan)
    const evidence = extractedCalls
      .map((c) => `- ${c.name}(${JSON.stringify(c.args ?? {}).slice(0, 500)}) => ${JSON.stringify(c.result ?? '').slice(0, 800)}`)
      .join('\n')
      .slice(0, 6000)
    // Persist the real tool-call trail immediately so the chat UI can show
    // actual calls while classification/verification finish.
    await updateJob(userId, jobId, {
      sources: jobSources([{ kind: 'planner', phase: 'planned' }], extractedCalls),
    }).catch(() => {})

    // 4a. Does this need a write the user must approve? Classify the USER
    // REQUEST, not the planner's wording: the planner often stops at "shall I
    // send?" which must still route to the approval path. Private-memory
    // saves are not external writes.
    const kind = await pick(
      'Classify the USER REQUEST, not the planner wording. Answer "write" if the user asks to send, book, cancel, delete, pay, share, or change anything outside JenyAI — even when the planner only produced a draft or asked for confirmation. Answer "answer" only when the user asked a question, asked JenyAI to recall/save its own private memory, or asked to create a task/note on their own Board inside JenyAI (those are internal, not external writes).',
      ['write', 'answer'],
      `User request:\n${job.input_message}\n\nPlanner result:\n${planText}`,
      userId,
    )

    if (kind.choice !== 'write') {
      // Read-only: verify the answer, then done.
      const verdict = await verifyDraft(planText, [planText, evidence].filter(Boolean), { userId })
      const result = verdict.ok ? planText : (verdict.correctedDraft ?? planText)
      await updateJob(userId, jobId, {
        status: 'done',
        plan: planText.slice(0, 8000),
        draft: result.slice(0, 8000),
        sources: jobSources([{ kind: 'planner', verified: verdict.ok, issues: verdict.issues }], extractedCalls),
        result: result.slice(0, 8000),
        finished_at: new Date().toISOString(),
      })
      return { ok: true, jobId, status: 'done' }
    }

    // 4b. Write path: propose ONE exact action, verify, ask approval.
    const proposal = await proposeAction(planText, evidence, job.input_message, userId)
    if (proposal.needsMoreInfo || !proposal.action || !proposal.payload) {
      await updateJob(userId, jobId, {
        status: 'done',
        plan: planText.slice(0, 8000),
        result: proposal.needsMoreInfo ?? 'I need a bit more detail before I can act safely.',
        finished_at: new Date().toISOString(),
      })
      return { ok: true, jobId, status: 'done' }
    }

    const payloadText = JSON.stringify(proposal.payload)
    const verdict = await verifyDraft(
      `User request:\n${job.input_message}\n\n${proposal.userSummary}\nAction: ${proposal.action}\nPayload: ${payloadText}`,
      [job.input_message, planText, evidence],
      { proposal: true, userId },
    )
    if (!verdict.ok && !verdict.correctedDraft) {
      return fail(`I could not verify the planned action against its sources: ${verdict.issues.join('; ').slice(0, 500)}`)
    }

    await withUserTx(userId, async (db) => {
      await db.query(
        `INSERT INTO approvals (job_id, user_id, action, payload, payload_text, payload_hash, user_summary, cost_estimate, sources)
         VALUES ($1, $2, $3, $4::jsonb, $4, $5, $6, $7, $8::jsonb)`,
        [
          jobId,
          userId,
          proposal.action,
          payloadText,
          payloadHash(proposal.payload),
          proposal.userSummary,
          proposal.costEstimate,
          jobSources([{ kind: 'planner' }, { verified: verdict.ok }], extractedCalls),
        ],
      )
    })
    await updateJob(userId, jobId, {
      status: 'needs_approval',
      plan: planText.slice(0, 8000),
      draft: proposal.userSummary,
      sources: jobSources([{ kind: 'planner' }, { verified: verdict.ok }], extractedCalls),
    })
    return { ok: true, jobId, status: 'needs_approval' }
  } catch (err) {
    return fail((err as Error).message.slice(0, 1000))
  }
}
