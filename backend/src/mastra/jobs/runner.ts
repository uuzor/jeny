import { jenyai } from '../agents/jenyai'
import { createUserRequestContext } from '../lib/requestUser'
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

function toolEvidence(result: any): string {
  try {
    const steps: any[] = result?.steps ?? []
    const parts: string[] = []
    for (const step of steps) {
      const calls = step?.toolCalls ?? step?.tool_calls ?? []
      for (const c of calls) {
        parts.push(`- ${c?.toolName ?? c?.name ?? 'tool'}(${JSON.stringify(c?.args ?? {}).slice(0, 500)}) => ${JSON.stringify(c?.result ?? c?.output ?? '').slice(0, 800)}`)
      }
    }
    return parts.join('\n').slice(0, 6000)
  } catch {
    return ''
  }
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
    const activeTools = [...(await getActiveTools(userId, userId)), 'memory_search', 'memory_save']
    const plan = await jenyai.generate(job.input_message, {
      requestContext: requestContext as any,
      memory: { thread: { id: `job-${jobId}` }, resource: userId },
      maxSteps: 20,
      activeTools: activeTools as any,
      // GLM-5.3-Flash spends part of the budget on reasoning tokens; the
      // default cap truncates before any text/tool call is produced.
      modelSettings: { maxOutputTokens: 8192 },
    })
    await recordFromResult(userId, MODEL, 'planner', plan).catch(() => {})
    const planText: string = (plan as any).text ?? ''
    const evidence = toolEvidence(plan)

    // 4a. Does this need a write the user must approve? Classify the USER
    // REQUEST, not the planner's wording: the planner often stops at "shall I
    // send?" which must still route to the approval path. Private-memory
    // saves are not external writes.
    const kind = await pick(
      'Classify the USER REQUEST, not the planner wording. Answer "write" if the user asks to send, book, cancel, delete, pay, share, or change anything outside JenyAI — even when the planner only produced a draft or asked for confirmation. Answer "answer" only when the user asked a question or asked JenyAI to recall/save its own private memory.',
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
        sources: JSON.stringify([{ kind: 'planner', verified: verdict.ok, issues: verdict.issues }]),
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
          JSON.stringify([{ kind: 'planner' }, { verified: verdict.ok }]),
        ],
      )
    })
    await updateJob(userId, jobId, {
      status: 'needs_approval',
      plan: planText.slice(0, 8000),
      draft: proposal.userSummary,
      sources: JSON.stringify([{ kind: 'planner' }, { verified: verdict.ok }]),
    })
    return { ok: true, jobId, status: 'needs_approval' }
  } catch (err) {
    return fail((err as Error).message.slice(0, 1000))
  }
}
