"use client";
import { useCallback } from "react";
import { useJobs, useJobAction, type Job, type JobDecision } from "@/lib/jobs";
import { useAppState } from "@/lib/app-context";

const STATUS_LABEL: Record<string, string> = {
  queued: "Queued",
  running: "Working…",
  needs_approval: "Needs you",
  done: "Done",
  failed: "Failed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function JobsPanel({ onToast }: { onToast?: (m: string) => void }) {
  const { data } = useJobs();
  const jobs: Job[] = data?.jobs ?? [];
  const actionMutation = useJobAction();
  const { followJob } = useAppState();
  const busy = actionMutation.isPending && actionMutation.variables ? `${actionMutation.variables.id}${actionMutation.variables.decision}` : null;

  const act = useCallback(
    (job: Job, decision: JobDecision) => {
      actionMutation.mutate(
        { id: job.id, decision },
        {
          onSuccess: () => {
            onToast?.(
              decision === "approve" ? "Approved — running it now" : decision === "reject" ? "Rejected" : "Requeued",
            );
            if (decision === "approve" || decision === "retry") followJob(job.id);
          },
          onError: () => onToast?.("Could not update that job"),
        },
      );
    },
    [actionMutation, followJob, onToast],
  );

  const active = jobs.filter((j) => ["queued", "running", "needs_approval"].includes(j.status));
  const recent = jobs.filter((j) => !["queued", "running", "needs_approval"].includes(j.status)).slice(0, 3);
  const visible = [...active, ...recent];
  if (visible.length === 0) return null;

  return (
    <div className="sb-bento-updates" style={{ padding: "0 14px" }}>
      <div className="sb-sec-head">
        <b>Jobs</b>
        <span>• Slow is fine — correct is what counts</span>
      </div>
      <div className="sb-updates">
        {visible.map((j) => (
          <div key={j.id} className="sb-up" style={{ height: "auto", minHeight: 62, alignItems: "flex-start", paddingTop: 12, paddingBottom: 12 }}>
            <span className="sb-up-ava" aria-hidden>
              {j.status === "needs_approval" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="1.8"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
              ) : j.status === "done" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#18a957" strokeWidth="2"><path d="M5 13l4 4L19 7" /></svg>
              ) : j.status === "failed" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc3b3b" strokeWidth="2"><path d="M12 8v5M12 16.5h.01" /><circle cx="12" cy="12" r="9" /></svg>
              ) : (
                <span className="ac spin" style={{ width: 18, height: 18 }} />
              )}
            </span>
            <span className="sb-up-tx">
              <small>
                {STATUS_LABEL[j.status] ?? j.status}
                {j.status === "needs_approval" && j.cost_estimate ? ` · ${j.cost_estimate}` : ""}
              </small>
              <b title={j.input_message}>{j.input_message}</b>
              {j.status === "needs_approval" && j.user_summary ? (
                <small style={{ whiteSpace: "normal" }}>{j.user_summary}</small>
              ) : j.status === "done" && j.result ? (
                <small style={{ whiteSpace: "normal" }}>{j.result.slice(0, 140)}</small>
              ) : j.status === "failed" && j.error ? (
                <small style={{ whiteSpace: "normal" }}>{j.error.slice(0, 140)}</small>
              ) : null}
              {j.status === "needs_approval" && (
                <span style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    className="nt-new"
                    style={{ height: 28, padding: "0 12px", borderRadius: 8, background: "var(--ink)", color: "var(--card)", fontSize: 12.5, fontWeight: 600 }}
                    disabled={busy === j.id + "approve"}
                    onClick={() => act(j, "approve")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    style={{ height: 28, padding: "0 12px", borderRadius: 8, background: "var(--soft)", color: "var(--ink)", fontSize: 12.5, fontWeight: 600 }}
                    disabled={busy === j.id + "reject"}
                    onClick={() => act(j, "reject")}
                  >
                    Reject
                  </button>
                </span>
              )}
              {(j.status === "failed" || j.status === "rejected") && (
                <span style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    style={{ height: 28, padding: "0 12px", borderRadius: 8, background: "var(--soft)", color: "var(--ink)", fontSize: 12.5, fontWeight: 600 }}
                    disabled={busy === j.id + "retry"}
                    onClick={() => act(j, "retry")}
                  >
                    Retry
                  </button>
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
