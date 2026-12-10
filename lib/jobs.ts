"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Shared job types + TanStack Query hooks for /api/jobs and /api/chat.
// One cache ("jobs" list + per-job detail) feeds the chat stream, the
// in-chat approval strip, and the Board Jobs panel — no per-component
// polling loops, optimistic approve/reject, automatic refetch deduping.

export type Job = {
  id: string;
  kind: string;
  status: string;
  input_message: string;
  plan?: string | null;
  draft: string | null;
  result: string | null;
  error: string | null;
  created_at: string;
  updated_at?: string;
  finished_at?: string | null;
  approval_id: string | null;
  action: string | null;
  user_summary: string | null;
  cost_estimate: string | null;
  approval_sources?: unknown;
  approval_status: string | null;
  expires_at: string | null;
  sources?: unknown;
};

export type JobDecision = "approve" | "reject" | "retry";

export const ACTIVE_STATUSES = new Set(["queued", "running", "needs_approval"]);
export const TERMINAL_STATUSES = new Set(["done", "failed", "rejected", "cancelled"]);

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiJson<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new ApiError(res.status, data.error || "request_failed", `Request failed (${res.status})`);
  }
  return data as T;
}

export const jobKeys = {
  list: ["jobs"] as const,
  detail: (id: string) => ["job", id] as const,
};

// Jobs list: polls fast only while something is active, otherwise lazily.
export function useJobs() {
  return useQuery({
    queryKey: jobKeys.list,
    queryFn: () => apiJson<{ ok: true; jobs: Job[] }>("/api/jobs"),
    staleTime: 5_000,
    refetchInterval: (query) => {
      const jobs = query.state.data?.jobs ?? [];
      return jobs.some((j) => ACTIVE_STATUSES.has(j.status)) ? 3_000 : 20_000;
    },
  });
}

// Single job: enabled only with an id, stops polling at a terminal status.
export function useJob(id: string | null | undefined) {
  const jobId = id && id !== "undefined" ? id : null;
  return useQuery({
    queryKey: jobKeys.detail(jobId ?? ""),
    enabled: Boolean(jobId),
    queryFn: () => apiJson<{ ok: true; job: Job }>(`/api/jobs/${jobId}`),
    staleTime: 2_000,
    refetchInterval: (query) => {
      const status = query.state.data?.job.status;
      return status && TERMINAL_STATUSES.has(status) ? false : 2_500;
    },
  });
}

// Chat send: creates a job server-side (worker fires via after()).
export function useSendChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (message: string) =>
      apiJson<{ ok: true; jobId: string; status: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.list });
    },
  });
}

function optimisticStatus(decision: JobDecision): string {
  return decision === "approve" ? "queued" : decision === "reject" ? "rejected" : "queued";
}

function patchJob(job: Job, decision: JobDecision): Job {
  return {
    ...job,
    status: optimisticStatus(decision),
    approval_status:
      decision === "approve" ? "approved" : decision === "reject" ? "rejected" : job.approval_status,
  };
}

// Approve / reject / retry with optimistic cache patches + rollback.
export function useJobAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: JobDecision }) =>
      apiJson<{ ok: true; jobId: string; status: string }>(`/api/jobs/${id}/${decision}`, {
        method: "POST",
      }),
    onMutate: async ({ id, decision }) => {
      await queryClient.cancelQueries({ queryKey: jobKeys.list });
      await queryClient.cancelQueries({ queryKey: jobKeys.detail(id) });
      const prevList = queryClient.getQueryData<{ ok: true; jobs: Job[] }>(jobKeys.list);
      const prevOne = queryClient.getQueryData<{ ok: true; job: Job }>(jobKeys.detail(id));
      if (prevList) {
        queryClient.setQueryData<{ ok: true; jobs: Job[] }>(jobKeys.list, {
          ...prevList,
          jobs: prevList.jobs.map((j) => (j.id === id ? patchJob(j, decision) : j)),
        });
      }
      if (prevOne) {
        queryClient.setQueryData<{ ok: true; job: Job }>(jobKeys.detail(id), {
          ...prevOne,
          job: patchJob(prevOne.job, decision),
        });
      }
      return { prevList, prevOne, id };
    },
    onError: (_err, _vars, ctx) => {
      if (!ctx) return;
      if (ctx.prevList) queryClient.setQueryData(jobKeys.list, ctx.prevList);
      if (ctx.prevOne) queryClient.setQueryData(jobKeys.detail(ctx.id), ctx.prevOne);
    },
    onSettled: (_data, _err, vars) => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.list });
      void queryClient.invalidateQueries({ queryKey: jobKeys.detail(vars.id) });
    },
  });
}
