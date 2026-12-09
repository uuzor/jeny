"use client";
import { useJobs, useJobAction, type Job } from "@/lib/jobs";
import { useAppState } from "@/lib/app-context";

const ACTION_LABEL: Record<string, string> = {
  gmail_send: "Send email",
  calendar_create: "Create calendar event",
  calendar_patch: "Update calendar event",
};

function ApprovalCard({ job }: { job: Job }) {
  const { showToast, followJob } = useAppState();
  const action = useJobAction();
  const busy = (d: string) => action.isPending && action.variables?.id === job.id && action.variables.decision === d;
  const decide = (decision: "approve" | "reject") =>
    action.mutate(
      { id: job.id, decision },
      {
        onSuccess: () => {
          showToast(decision === "approve" ? "Approved — running it now" : "Rejected");
          if (decision === "approve") followJob(job.id);
        },
        onError: () => showToast("Could not update that job — try again"),
      },
    );

  return (
    <div
      role="group"
      aria-label="Approval needed"
      style={{
        margin: "0 16px 12px",
        padding: "14px 16px",
        borderRadius: 16,
        background: "var(--card)",
        border: "1px solid var(--line)",
        boxShadow: "var(--shadow-card, 0 8px 24px rgba(15,15,20,.08))",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: ".06em",
            textTransform: "uppercase",
            color: "#b45309",
            background: "#fef3c7",
            padding: "3px 8px",
            borderRadius: 999,
          }}
        >
          Needs you
        </span>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{ACTION_LABEL[job.action ?? ""] ?? job.action ?? "Action"}</span>
        {job.cost_estimate ? (
          <span style={{ fontSize: 11.5, color: "var(--muted)", border: "1px solid var(--line)", borderRadius: 999, padding: "2px 8px" }}>
            {job.cost_estimate}
          </span>
        ) : null}
        {job.expires_at ? (
          <span style={{ fontSize: 11.5, color: "var(--muted)", marginLeft: "auto" }}>
            Expires {new Date(job.expires_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
          </span>
        ) : null}
      </div>
      <p style={{ margin: "10px 0 2px", fontSize: 14.5, fontWeight: 600, lineHeight: 1.45, color: "var(--ink)" }}>
        {job.user_summary || job.draft || job.input_message}
      </p>
      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: "var(--muted)" }}>{job.input_message}</p>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          type="button"
          disabled={busy("approve") || busy("reject")}
          onClick={() => decide("approve")}
          style={{
            height: 36,
            padding: "0 16px",
            borderRadius: 10,
            border: 0,
            background: "var(--pill)",
            color: "#fff",
            fontSize: 13.5,
            fontWeight: 600,
            cursor: busy("approve") ? "wait" : "pointer",
            opacity: busy("approve") ? 0.7 : 1,
          }}
        >
          {busy("approve") ? "Approving…" : "Approve & run"}
        </button>
        <button
          type="button"
          disabled={busy("approve") || busy("reject")}
          onClick={() => decide("reject")}
          style={{
            height: 36,
            padding: "0 16px",
            borderRadius: 10,
            border: "1px solid var(--line)",
            background: "var(--soft)",
            color: "var(--ink)",
            fontSize: 13.5,
            fontWeight: 600,
            cursor: busy("reject") ? "wait" : "pointer",
            opacity: busy("reject") ? 0.7 : 1,
          }}
        >
          {busy("reject") ? "Rejecting…" : "Reject"}
        </button>
      </div>
    </div>
  );
}

// Pending approvals inline in the chat (also on the Board Jobs panel).
export function ApprovalStrip() {
  const { data } = useJobs();
  const pending = (data?.jobs ?? []).filter(
    (j) => j.status === "needs_approval" && (!j.approval_status || j.approval_status === "pending"),
  );
  if (pending.length === 0) return null;
  return (
    <div aria-live="polite">
      {pending.map((job) => (
        <ApprovalCard key={job.id} job={job} />
      ))}
    </div>
  );
}
