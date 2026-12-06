"use client";
import { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import type { AiFile, Msg } from "./types";
import type { Bot } from "@/components/bots/types";
import { INITIAL } from "./constants";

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
  const [messages, setMessages] = useState<Msg[]>(INITIAL);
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
  const handleWidgetSend = useCallback((id: string, data: any) => {
    setMessages((p) => p.filter((m) => m.id !== id));
    setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Email sent", time: "0:12", bodies: [`Email to ${data.to} sent — "${data.subject}".`] } as Msg]);
    showToast(`Email sent to ${data.to}`);
  }, [showToast]);

  // P4 (RESEARCH.md §8): chat creates a real Job via /api/chat and follows it.
  // Slow is fine — the Board shows Running → Needs you → Done.
  const pollJob = useCallback((jobId: string, tries = 0) => {
    if (tries > 100) {
      setIsThinking(false);
      setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Still working", time: "0:00", bodies: ["This is taking longer than usual. Check the Jobs panel on your Board — I'll post the answer there."] }]);
      return;
    }
    setTimeout(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (!res.ok) throw new Error("job fetch failed");
        const data = await res.json();
        const job = data.job;
        if (!job) throw new Error("no job");
        if (job.status === "done") {
          setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Done", time: "0:00", bodies: [job.result || "Done — see your Board."] }]);
          setIsThinking(false);
          setSugOpen(true);
          return;
        }
        if (job.status === "needs_approval") {
          setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Needs your approval", time: "0:00", bodies: [`${job.draft || "I have a plan ready."} Open your Board to approve or reject it.`] }]);
          setIsThinking(false);
          setSugOpen(true);
          return;
        }
        if (job.status === "failed" || job.status === "rejected" || job.status === "cancelled") {
          setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Could not finish", time: "0:00", bodies: [job.error || job.result || "Something went wrong. You can retry it from the Jobs panel on your Board."] }]);
          setIsThinking(false);
          setSugOpen(true);
          return;
        }
        pollJob(jobId, tries + 1);
      } catch {
        pollJob(jobId, tries + 1);
      }
    }, 3000);
  }, []);

  const handleSend = useCallback(() => {
    const txt = input.trim();
    if (!txt && files.length === 0 && !quote) return;
    if (!txt && files.length === 0) return;
    const text = quote ? `> ${quote}\n${txt || files.map((f) => f.name).join(", ")}` : txt || files.map((f) => f.name).join(", ");
    const userMsg: Msg = { id: `u${Date.now()}`, role: "user", text };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setFiles([]);
    setQuote(null);
    setSugOpen(false);
    setIsThinking(true);
    void (async () => {
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          const why = data?.error === "unauthorized"
            ? "Please sign in first, then ask me again."
            : "I couldn't start that job. Check your connection and try again.";
          setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Could not start", time: "0:00", bodies: [why] }]);
          setIsThinking(false);
          return;
        }
        setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "On it", time: "0:00", bodies: ["Working on it — I'll put the answer here and track it on your Board."] }]);
        pollJob(data.jobId);
      } catch {
        setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Could not start", time: "0:00", bodies: ["I couldn't start that job. Check your connection and try again."] }]);
        setIsThinking(false);
      }
    })();
  }, [input, files, quote, pollJob]);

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
        messages, setMessages, input, setInput, files, setFiles, quote, setQuote, memory, setMemory, big, setBig, closed, setClosed, sugOpen, setSugOpen, activeSug, setActiveSug, trailOpen, setTrailOpen, searchOpen, setSearchOpen, model, setModel, showHist, setShowHist, showMore, setShowMore, showModel, setShowModel, showTools, setShowTools, web, setWeb, mic, setMic, toast, setToast, isThinking, setIsThinking, title, previewFile, setPreviewFile, bots, setBots, leftCols, setLeftCols, layoutMode, setLayoutMode, showBoard, setShowBoard, showToast, handleSend, handleKeyDown, onFilesPicked, onInput, toggleTrail, handleWidgetClose, handleWidgetSend, bodyRef, taRef, fileRef, botBodyRef, botTaRef,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
