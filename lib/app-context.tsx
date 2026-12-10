"use client";
import { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import type { AiFile, Msg } from "./types";
import type { Bot } from "@/components/bots/types";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, useJobs, useSendChat, TERMINAL_STATUSES } from "./jobs";

type AppState = {
  messages: Msg[];
  setMessages: React.Dispatch<React.SetStateAction<Msg[]>>;
  input: string;
  setInput: (v: string) => void;
  files: { name: string }[];
  setFiles: React.Dispatch<React.SetStateAction<{ name: string }[]>>;
  quote: string | null;
  setQuote: (v: string | null) => void;
  memory: boolean;
  setMemory: React.Dispatch<React.SetStateAction<boolean>>;
  big: boolean;
  setBig: React.Dispatch<React.SetStateAction<boolean>>;
  closed: boolean;
  setClosed: React.Dispatch<React.SetStateAction<boolean>>;
  sugOpen: boolean;
  setSugOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeSug: number;
  setActiveSug: React.Dispatch<React.SetStateAction<number>>;
  trailOpen: Record<string, boolean>;
  setTrailOpen: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  searchOpen: Record<string, boolean>;
  setSearchOpen: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  model: string;
  setModel: (v: string) => void;
  showHist: boolean;
  setShowHist: React.Dispatch<React.SetStateAction<boolean>>;
  showMore: boolean;
  setShowMore: React.Dispatch<React.SetStateAction<boolean>>;
  showModel: boolean;
  setShowModel: React.Dispatch<React.SetStateAction<boolean>>;
  showTools: boolean;
  setShowTools: React.Dispatch<React.SetStateAction<boolean>>;
  web: boolean;
  setWeb: React.Dispatch<React.SetStateAction<boolean>>;
  mic: boolean;
  setMic: React.Dispatch<React.SetStateAction<boolean>>;
  toast: string | null;
  setToast: (v: string | null) => void;
  isThinking: boolean;
  setIsThinking: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  previewFile: AiFile | null;
  setPreviewFile: (v: AiFile | null) => void;
  bots: Bot[];
  setBots: React.Dispatch<React.SetStateAction<Bot[]>>;
  leftCols: number;
  setLeftCols: (n: number) => void;
  layoutMode: "both" | "chatOnly" | "boardOnly";
  setLayoutMode: (m: "both" | "chatOnly" | "boardOnly") => void;
  showBoard: boolean;
  setShowBoard: React.Dispatch<React.SetStateAction<boolean>>;
  showToast: (m: string) => void;
  followJob: (jobId: string) => void;
  handleSend: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onFilesPicked: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onInput: (v: string, el: HTMLTextAreaElement) => void;
  toggleTrail: (id: string) => void;
  handleWidgetClose: (id: string) => void;
  handleWidgetSend: (id: string, data: any) => void;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  taRef: React.RefObject<HTMLTextAreaElement | null>;
  fileRef: React.RefObject<HTMLInputElement | null>;
  botBodyRef: React.RefObject<HTMLDivElement | null>;
  botTaRef: React.RefObject<HTMLTextAreaElement | null>;
};

const Ctx = createContext<AppState | null>(null);

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState outside provider");
  return v;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<{ name: string }[]>([]);
  const [quote, setQuote] = useState<string | null>(null);
  const [memory, setMemory] = useState(true);
  const [big, setBig] = useState(false);
  const [closed, setClosed] = useState(false);
  const [sugOpen, setSugOpen] = useState(true);
  const [activeSug, setActiveSug] = useState(1);
  const [trailOpen, setTrailOpen] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState<Record<string, boolean>>({});
  const [model, setModel] = useState("Nova 2 Pro");
  const [showHist, setShowHist] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [web, setWeb] = useState(false);
  const [mic, setMic] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [title] = useState("Untitled chat");
  const [previewFile, setPreviewFile] = useState<AiFile | null>(null);
  const [bots, setBots] = useState<Bot[]>([
    {
      id: "grok",
      name: "Grok",
      handle: "grok",
      description: "Playful assistant that handles research, drafts emails and generates images. Loves to be concise and witty.",
      avatar: "grok",
      tools: [
        { id: "t1", name: "Gmail", icon: "✉️", connected: true },
        { id: "t2", name: "Slack", icon: "#", connected: true },
        { id: "t3", name: "Google Drive", icon: "▸", connected: false },
        { id: "t4", name: "Calendar", icon: "📅", connected: true },
      ],
      automations: [
        { id: "a1", name: "Daily summary", trigger: "Every 8am", runs: 42, active: true },
        { id: "a2", name: "Email triage", trigger: "On new email", runs: 128, active: true },
        { id: "a3", name: "Research watcher", trigger: "Every Mon", runs: 12, active: false },
      ],
      runs: 182,
    },
    {
      id: "research",
      name: "Researcher",
      handle: "research",
      description: "Deep research bot — finds deadlines, papers, and arranges tasks with priority and fit.",
      avatar: "research",
      tools: [
        { id: "t1", name: "Web Search", icon: "🔍", connected: true },
        { id: "t2", name: "Notion", icon: "N", connected: true },
        { id: "t3", name: "Calendar", icon: "📅", connected: false },
      ],
      automations: [
        { id: "a1", name: "Hackathon watcher", trigger: "On list added", runs: 8, active: true },
        { id: "a2", name: "Deadline reminders", trigger: "Daily 9am", runs: 24, active: true },
      ],
      runs: 32,
    },
  ]);
  const [leftCols, setLeftCols] = useState(7);
  const [layoutMode, setLayoutMode] = useState<"both" | "chatOnly" | "boardOnly">("both");
  const [showBoard, setShowBoard] = useState(true);

  const bodyRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const botBodyRef = useRef<HTMLDivElement>(null);
  const botTaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const c = localStorage.getItem("jenyaileftcols") || localStorage.getItem("lumileftcols");
    const lm = (localStorage.getItem("jenyailayout") || localStorage.getItem("lumilayout")) as any;
    if (c) setLeftCols(Math.max(3, Math.min(9, parseInt(c, 10) || 7)));
    if (lm) setLayoutMode(lm);
  }, []);
  useEffect(() => localStorage.setItem("jenyaileftcols", String(leftCols)), [leftCols]);
  useEffect(() => localStorage.setItem("jenyailayout", layoutMode), [layoutMode]);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 690px)");
    const sync = () => setShowBoard(!m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    if (botBodyRef.current) botBodyRef.current.scrollTop = botBodyRef.current.scrollHeight;
  }, [messages, isThinking]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((m: string) => setToast(m), []);
  const toggleTrail = useCallback((id: string) => requestAnimationFrame(() => setTrailOpen((p) => ({ ...p, [id]: !p[id] }))), []);

  const handleWidgetClose = useCallback((id: string) => setMessages((p) => p.filter((m) => m.id !== id)), []);

  // P4 (RESEARCH.md §8): chat creates a real Job via /api/chat (Superlinked
  // planner/memory behind it) and follows it through the shared TanStack
  // "jobs" query — the same cache the approval strip and Board panel read.
  // Slow is fine — Running → Needs you → Done, right here in the stream.
  const sendChat = useSendChat();
  const jobsQuery = useJobs();
  const queryClient = useQueryClient();
  const [trackedJobIds, setTrackedJobIds] = useState<string[]>([]);
  const announcedRef = useRef(new Map<string, string>());

  const followJob = useCallback((jobId: string) => {
    setTrackedJobIds((p) => (p.includes(jobId) ? p : [...p, jobId]));
    setIsThinking(true);
    setSugOpen(false);
  }, []);

  // Real tool-call trail from the job row (persisted by the runner) —
  // replaces the old demo steps in the thinking trail.
  const trailFromJob = (job: { sources?: unknown }): { trail: { label: string; body?: string }[]; tools: string[] } => {
    const raw: any[] = Array.isArray(job.sources) ? (job.sources as any[]) : [];
    const toolEntries = raw.filter((s) => s?.kind === "tool");
    const trail = toolEntries.map((s) => ({ label: String(s.name || "tool"), body: s.result ? String(s.result).slice(0, 180) : undefined }));
    const planner = raw.find((s) => s?.kind === "planner" && "verified" in s);
    if (planner) {
      trail.push({
        label: planner.verified ? "Verified against sources" : "Verification flagged issues",
        body: Array.isArray(planner.issues) && planner.issues.length ? planner.issues.join("; ").slice(0, 200) : undefined,
      });
    }
    return { trail, tools: toolEntries.map((s) => String(s.name || "tool")) };
  };

  useEffect(() => {
    const jobs = jobsQuery.data?.jobs;
    if (!jobs || trackedJobIds.length === 0) return;
    const stillTracked: string[] = [];
    let anyActive = false;
    for (const id of trackedJobIds) {
      const job = jobs.find((j) => j.id === id);
      if (!job) {
        stillTracked.push(id);
        anyActive = true;
        continue;
      }
      if (TERMINAL_STATUSES.has(job.status)) {
        if (announcedRef.current.get(id) !== job.status) {
          announcedRef.current.set(id, job.status);
          void queryClient.invalidateQueries({ queryKey: ["board"] });
          const { trail, tools } = trailFromJob(job);
          setMessages((p) => [
            ...p,
            job.status === "done"
              ? { id: `a${job.id}-done`, role: "ai", title: "Done", time: "0:00", bodies: [job.result || "Done — see your Board."], trail, tools }
              : {
                  id: `a${job.id}-${job.status}`,
                  role: "ai",
                  title: job.status === "rejected" ? "Rejected" : "Could not finish",
                  time: "0:00",
                  bodies: [job.error || job.result || "Something went wrong. You can retry it from the Jobs panel on your Board."],
                  trail,
                  tools,
                },
          ]);
        }
      } else {
        stillTracked.push(id);
        anyActive = true;
        if (job.status === "needs_approval" && announcedRef.current.get(id) !== "approval") {
          announcedRef.current.set(id, "approval");
          const { trail, tools } = trailFromJob(job);
          setMessages((p) => [
            ...p,
            {
              id: `a${job.id}-approval`,
              role: "ai",
              title: "Needs your approval",
              time: "0:00",
              bodies: [`${job.user_summary || job.draft || "I have a plan ready."} Approve or reject it on the card below — nothing runs until you do.`],
              trail,
              tools,
            },
          ]);
        }
      }
    }
    if (!anyActive) {
      setIsThinking(false);
      setSugOpen(true);
    }
    setTrackedJobIds((p) => (p.length === stillTracked.length && p.every((v, i) => v === stillTracked[i]) ? p : stillTracked));
  }, [jobsQuery.data, trackedJobIds]);

  const sendText = useCallback(
    (text: string) => {
      if (sendChat.isPending) return;
      setMessages((p) => [...p, { id: `u${Date.now()}`, role: "user", text }]);
      setSugOpen(false);
      setIsThinking(true);
      sendChat.mutate(text, {
        onSuccess: (data) => followJob(data.jobId),
        onError: (err) => {
          const why =
            err instanceof ApiError && err.status === 401
              ? "Please sign in first, then ask me again."
              : err instanceof ApiError && err.status === 503
                ? "I couldn't reach the backend just now. Try again in a moment."
                : "I couldn't start that job. Check your connection and try again.";
          setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Could not start", time: "0:00", bodies: [why] }]);
          setIsThinking(false);
          setSugOpen(true);
        },
      });
    },
    [sendChat, followJob],
  );

  const handleWidgetSend = useCallback(
    (id: string, data: { to: string; subject: string; body: string }) => {
      setMessages((p) => p.filter((m) => m.id !== id));
      sendText(`Send an email to ${data.to} with subject "${data.subject}" and body "${data.body}"`);
    },
    [sendText],
  );

  const handleSend = useCallback(() => {
    const txt = input.trim();
    if (!txt && files.length === 0) return;
    const text = quote ? `> ${quote}\n${txt || files.map((f) => f.name).join(", ")}` : txt || files.map((f) => f.name).join(", ");
    setInput("");
    setFiles([]);
    setQuote(null);
    sendText(text);
  }, [input, files, quote, sendText]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && sugOpen) {
      e.preventDefault();
      // SUGGESTIONS length 3
      setActiveSug((prev) => (e.key === "ArrowUp" ? (prev === 0 ? 2 : prev - 1) : prev === 2 ? 0 : prev + 1));
    }
  }, [handleSend, sugOpen]);

  const onFilesPicked = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list).map((f) => ({ name: f.name }));
    setFiles((prev) => [...prev, ...arr]);
    if (fileRef.current) fileRef.current.value = "";
  }, []);

  const onInput = useCallback((v: string, el: HTMLTextAreaElement) => {
    setInput(v);
    el.style.height = "44px";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, []);

  return (
    <Ctx.Provider
      value={{
        messages, setMessages, input, setInput, files, setFiles, quote, setQuote, memory, setMemory, big, setBig, closed, setClosed, sugOpen, setSugOpen, activeSug, setActiveSug, trailOpen, setTrailOpen, searchOpen, setSearchOpen, model, setModel, showHist, setShowHist, showMore, setShowMore, showModel, setShowModel, showTools, setShowTools, web, setWeb, mic, setMic, toast, setToast, isThinking, setIsThinking, title, previewFile, setPreviewFile, bots, setBots, leftCols, setLeftCols, layoutMode, setLayoutMode, showBoard, setShowBoard, showToast, followJob, handleSend, handleKeyDown, onFilesPicked, onInput, toggleTrail, handleWidgetClose, handleWidgetSend, bodyRef, taRef, fileRef, botBodyRef, botTaRef,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
