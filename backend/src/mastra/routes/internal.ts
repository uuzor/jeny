import { registerApiRoute } from '@mastra/core/server'
import { runOneJob } from '../jobs/runner'

function authorized(c: any): boolean {
  const expected = process.env.INTERNAL_API_KEY
  if (!expected) return false // closed unless configured
  return c.req.header('x-internal-key') === expected
}

// Called by the Next.js app (fire-and-forget via after()) after creating a
// job or recording an approval. Processes ONE job per call with an overall
// timeout; the caller never waits on model work. No user identity is accepted
// here — the worker derives userId from the claimed job row.
async function handleRun(c: any) {
  if (!authorized(c)) return c.json({ ok: false, error: 'unauthorized' }, 401)
  const mastra = c.get('mastra')
  if (!mastra) return c.json({ ok: false, error: 'no_mastra' }, 500)

  const timeoutMs = 4 * 60 * 1000
  try {
    const outcome = await Promise.race([
      runOneJob(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('run_timeout')), timeoutMs)),
    ])
    return c.json(outcome)
  } catch (err) {
    return c.json({ ok: false, error: (err as Error).message }, 500)
  }
}

export const internalJobsRunRoute = registerApiRoute('/internal/jobs/run', {
  method: 'POST',
  handler: handleRun,
})
