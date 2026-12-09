import { createUserRequestContext } from '../lib/requestUser'
import { updateJob, withUserTx } from '../lib/db'
import { gmailSendTool, calendarCreateTool, calendarPatchTool } from '../tools/nango'
import type { JobRow } from '../lib/db'

// Executes an APPROVED write. The tool's own checkApproval gate re-verifies:
// approvedAction + sha256(exact payload) must match what the user approved.
// We pass the stored canonical payload_text back verbatim so key order (and
// therefore the hash) is identical to approval time.
// NOTE on retries: Gmail send / Calendar create have no provider-side
// idempotency key, so a provider timeout after commit would double-send on
// retry. Retries happen only via explicit user retry from the Board (after
// the user can check Sent), never automatically — see runOneJob's attempt cap.
const WRITE_TOOLS: Record<string, any> = {
  gmail_send: gmailSendTool,
  calendar_create: calendarCreateTool,
  calendar_patch: calendarPatchTool,
}

export async function executeApproved(job: JobRow): Promise<{ ok: boolean; status: string; error?: string }> {
  const { id: jobId, user_id: userId } = job

  const approval = await withUserTx(userId, async (db) => {
    const { rows } = await db.query(
      `SELECT * FROM approvals WHERE job_id = $1 AND status = 'approved' ORDER BY created_at DESC LIMIT 1`,
      [jobId],
    )
    return rows[0] as any | undefined
  })
  if (!approval) {
    await updateJob(userId, jobId, { status: 'failed', error: 'no approved approval found for job', finished_at: new Date().toISOString() })
    return { ok: false, status: 'failed', error: 'no approved approval found for job' }
  }

  const tool = WRITE_TOOLS[approval.action]
  if (!tool) {
    await updateJob(userId, jobId, { status: 'failed', error: `unknown action ${approval.action}`, finished_at: new Date().toISOString() })
    return { ok: false, status: 'failed', error: `unknown action ${approval.action}` }
  }

  const fail = async (error: string) => {
    await updateJob(userId, jobId, { status: 'failed', error, finished_at: new Date().toISOString() })
    return { ok: false as const, status: 'failed', error }
  }

  try {
    const input = JSON.parse(approval.payload_text as string)
    const requestContext = createUserRequestContext(userId, userId)
    requestContext.set('approvedAction', approval.action)
    requestContext.set('approvedPayloadHash', approval.payload_hash)
    const res = await tool.execute(input, { requestContext })
    if (!res?.ok) {
      if (res?.error === 'approval_required') return fail('Approval did not match the executed payload — refusing to run.')
      if (res?.error === 'not_connected') return fail('The provider is no longer connected. Reconnect it in Chat → Tools and retry.')
      return fail(`Provider call failed: ${JSON.stringify(res).slice(0, 500)}`)
    }
    // Receipt: re-read where the provider supports it.
    let receipt = JSON.stringify(res.data ?? res).slice(0, 1000)
    await updateJob(userId, jobId, {
      status: 'done',
      result: `${approval.user_summary} — done. Receipt: ${receipt}`,
      finished_at: new Date().toISOString(),
    })
    return { ok: true, status: 'done' }
  } catch (err) {
    return fail((err as Error).message.slice(0, 1000))
  }
}
