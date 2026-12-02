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
    const c = localStorage.getItem("lumileftcols");
    const lm = localStorage.getItem("lumilayout") as any;
    if (c) setLeftCols(Math.max(3, Math.min(9, parseInt(c, 10) || 7)));
    if (lm) setLayoutMode(lm);
  }, []);
  useEffect(() => localStorage.setItem("lumileftcols", String(leftCols)), [leftCols]);
  useEffect(() => localStorage.setItem("lumilayout", layoutMode), [layoutMode]);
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

  const handleSend = useCallback(() => {
    const txt = input.trim();
    if (!txt && files.length === 0 && !quote) return;
    if (!txt && files.length === 0) return;
    const userMsg: Msg = { id: `u${Date.now()}`, role: "user", text: txt || files.map((f) => f.name).join(", "), quote: quote || undefined };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setFiles([]);
    setQuote(null);
    setSugOpen(false);
    setIsThinking(true);
    setTimeout(() => {
      const lower = txt.toLowerCase();
      if (lower.includes("image") || lower.includes("picture") || lower.includes("generate") || lower.includes("draw") || lower.includes("photo") || lower.includes("picture")) {
        const prompt = txt.replace(/.*?(image|picture|generate|draw|photo)\s*(of)?\s*/i, "").trim() || txt;
        const data = { prompt: prompt.slice(0, 120) || "A serene landscape with mountains at sunset" };
        setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", widget: "image", data } as Msg]);
        setIsThinking(false);
        setSugOpen(true);
        return;
      }
      if (lower.includes("email") || lower.includes("draft") || lower.includes("send")) {
        const subject = lower.includes("launch") ? "Launch moves to next Thursday" : txt.slice(0, 50) || "Draft";
        const data = { to: "studio@company.com", subject, body: `<p>Hey <span class="sa-at" contenteditable="false">@Studio team</span></p><p>${txt}</p>` };
        setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", widget: "email", data } as Msg]);
        setIsThinking(false);
        setSugOpen(true);
        return;
      }
      const replies: Record<string, { title: string; time: string; bodies: string[] }> = {
        "how do we test": { title: "Testing the welcome screen", time: "1:32", bodies: ["Design will test two variants with eight customers next week — one with a single guided task, one with the checklist. Completion rate and time-to-first-task are the signals.", "Engineering will instrument the starter project load so we know if it stays instant at under 300ms."] },
        cut: { title: "Steps we can cut now", time: "0:58", bodies: ["Three of the five screens can go. Workspace naming can default to the company domain, theme choice can move to settings, and the role survey can wait until the second session.", "Keep the sign-in and the first task; everything else becomes an optional checklist item."] },
        default: { title: "Why people leave early", time: "4:02", bodies: ["Most people who leave do it on the third setup screen, where they are asked to invite teammates before they have seen anything worth sharing. The second spike is an empty workspace: with nothing on screen, the next step is unclear.", "Moving invites after the first finished task and opening on a starter project should remove both."] },
      };
      let key: keyof typeof replies = "default";
      if (lower.includes("test")) key = "how do we test";
      else if (lower.includes("cut") || lower.includes("which")) key = "cut";
      const r = replies[key];
      setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: r.title, time: r.time, bodies: r.bodies }]);
      setIsThinking(false);
      setSugOpen(true);
    }, 1100);
  }, [input, files, quote]);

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
