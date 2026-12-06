// Fire-and-forget trigger for the Mastra backend worker
// (POST /internal/jobs/run). Called via after() so the user response is
// never held on model work. Auth: shared INTERNAL_API_KEY header.
export function triggerWorker(): void {
  const base = process.env.MASTRA_API_URL;
  const key = process.env.INTERNAL_API_KEY;
  if (!base || !key) {
    console.warn("[worker] MASTRA_API_URL or INTERNAL_API_KEY unset — job stays queued");
    return;
  }
  void fetch(`${base.replace(/\/$/, "")}/internal/jobs/run`, {
    method: "POST",
    headers: { "x-internal-key": key },
  }).catch((err) => console.warn("[worker] trigger failed:", (err as Error).message));
}
