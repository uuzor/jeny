"use client";
import { useEffect, useRef, useState } from "react";
import "./chat.css";
import "./board.css";
import "./scoreboard.css";
import "./shell.css";
import "./thinking.css";
import { Board } from "@/components/board/Board";
import { BotsBoard } from "@/components/bots/BotsBoard";
import { BotDetail } from "@/components/bots/BotDetail";
import type { Bot } from "@/components/bots/types";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Shell } from "@/components/shell/Shell";
import { Chat } from "@/components/chat/Chat";
import { Preview } from "@/components/preview/Preview";
import { INITIAL, SUGGESTIONS } from "@/lib/constants";
import type { AiFile, Msg } from "@/lib/types";

export default function Page() {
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
  const [showBoard, setShowBoard] = useState(true);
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
  const [leftView, setLeftView] = useState<"board" | "bots" | "botDetail">("board");
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [leftCols, setLeftCols] = useState(7);
  const [layoutMode, setLayoutMode] = useState<"both" | "chatOnly" | "boardOnly">("both");

  const bodyRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const botBodyRef = useRef<HTMLDivElement>(null);
  const botTaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const m = window.matchMedia("(max-width: 690px)");
    const sync = () => setShowBoard(!m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const c = localStorage.getItem("lumileftcols");
    const lm = localStorage.getItem("lumilayout") as "both" | "chatOnly" | "boardOnly" | null;
    if (c) setLeftCols(Math.max(3, Math.min(9, parseInt(c, 10) || 7)));
    if (lm) setLayoutMode(lm);
  }, []);
  useEffect(() => localStorage.setItem("lumileftcols", String(leftCols)), [leftCols]);
  useEffect(() => localStorage.setItem("lumilayout", layoutMode), [layoutMode]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    if (botBodyRef.current) botBodyRef.current.scrollTop = botBodyRef.current.scrollHeight;
  }, [messages, isThinking]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (m: string) => setToast(m);
  const toggleTrail = (id: string) => requestAnimationFrame(() => setTrailOpen((p) => ({ ...p, [id]: !p[id] })));

  const handleWidgetClose = (id: string) => setMessages((p) => p.filter((m) => m.id !== id));
  const handleWidgetSend = (id: string, data: any) => {
    setMessages((p) => p.filter((m) => m.id !== id));
    setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", title: "Email sent", time: "0:12", bodies: [`Email to ${data.to} sent — "${data.subject}".`] } as Msg]);
    showToast(`Email sent to ${data.to}`);
  };

  const handleSend = () => {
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
      // widget: image
      if (lower.includes("image") || lower.includes("picture") || lower.includes("generate") || lower.includes("draw") || lower.includes("photo") || lower.includes("picture")) {
        const prompt = txt.replace(/.*?(image|picture|generate|draw|photo)\s*(of)?\s*/i, "").trim() || txt;
        const data = { prompt: prompt.slice(0, 120) || "A serene landscape with mountains at sunset" };
        setMessages((p) => [...p, { id: `a${Date.now()}`, role: "ai", widget: "image", data } as Msg]);
        setIsThinking(false);
        setSugOpen(true);
        return;
      }
      // widget: email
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
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && sugOpen) {
      e.preventDefault();
      setActiveSug((prev) => (e.key === "ArrowUp" ? (prev === 0 ? SUGGESTIONS.length - 1 : prev - 1) : prev === SUGGESTIONS.length - 1 ? 0 : prev + 1));
    }
  };

  const onFilesPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list).map((f) => ({ name: f.name }));
    setFiles((prev) => [...prev, ...arr]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onInput = (v: string, el: HTMLTextAreaElement) => {
    setInput(v);
    el.style.height = "44px";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      <Shell
        boardOpen={previewFile ? true : leftView !== "board" ? true : showBoard}
        onBoardClose={() => {
          if (previewFile) setPreviewFile(null);
          else if (leftView !== "board") setLeftView("board");
          else setShowBoard(false);
        }}
        toast={toast}
        leftCols={leftCols}
        layoutMode={layoutMode}
        onLeftColsChange={setLeftCols}
        onLayoutModeChange={setLayoutMode}
        sidebar={
          <Sidebar
            activeView={leftView === "bots" || leftView === "botDetail" ? "bots" : "board"}
            onShowBoard={() => {
              if (layoutMode === "chatOnly") setLayoutMode("both");
              setLeftView("board");
              setShowBoard(true);
            }}
            onToast={showToast}
            bots={bots.map((b) => ({ id: b.id, name: b.name }))}
            onBotClick={(id) => {
              setSelectedBotId(id);
              setLeftView("botDetail");
              if (layoutMode === "chatOnly") setLayoutMode("both");
              setShowBoard(true);
            }}
            onAddBot={() => {
              setLeftView("bots");
              if (layoutMode === "chatOnly") setLayoutMode("both");
              setShowBoard(true);
            }}
          />
        }
        board={
          leftView === "bots" ? (
            <BotsBoard
              bots={bots}
              onSelect={(id) => {
                setSelectedBotId(id);
                setLeftView("botDetail");
              }}
              onCreate={() => {
                const n = bots.length + 1;
                const nb: Bot = {
                  id: `bot${n}`,
                  name: `Bot ${n}`,
                  handle: `bot${n}`,
                  description: "New bot — configure tools and automations.",
                  avatar: `bot${n}`,
                  tools: [{ id: "t1", name: "Web Search", icon: "🔍", connected: true }],
                  automations: [],
                  runs: 0,
                };
                setBots((p) => [...p, nb]);
                setSelectedBotId(nb.id);
                setLeftView("botDetail");
              }}
            />
          ) : leftView === "botDetail" && selectedBotId ? (
            (() => {
              const b = bots.find((x) => x.id === selectedBotId) || bots[0];
              const botChat = (
                <Chat
                  title={`Chat with ${b.name}`}
                  messages={messages}
                  isThinking={isThinking}
                  input={input}
                  files={files}
                  quote={quote}
                  memory={memory}
                  big={false}
                  closed={false}
                  sugOpen={sugOpen}
                  activeSug={activeSug}
                  trailOpen={trailOpen}
                  searchOpen={searchOpen}
                  model={model}
                  showHist={showHist}
                  showMore={showMore}
                  showModel={showModel}
                  showTools={showTools}
                  web={web}
                  mic={mic}
                  bodyRef={botBodyRef}
                  taRef={botTaRef}
                  fileRef={fileRef}
                  onPreviewFile={setPreviewFile}
                  onToggleHist={() => setShowHist((v) => !v)}
                  onToggleMemory={() => setMemory((v) => !v)}
                  onToggleBig={() => setBig((v) => !v)}
                  onToggleMore={() => setShowMore((v) => !v)}
                  onSelectHist={(m) => { showToast(`Switched to ${m}`); setShowHist(false); }}
                  onNewChat={() => { setMessages(INITIAL.slice(0, 2)); showToast("New chat started"); }}
                  onClear={() => { setMessages([]); setShowMore(false); showToast("Chat cleared"); }}
                  onToast={showToast}
                  onShowBoard={() => setShowBoard((v) => !v)}
                  onClose={() => setClosed(true)}
                  onOpen={() => setClosed(false)}
                  onToggleTrail={toggleTrail}
                  onToggleSearch={(id) => setSearchOpen((p) => ({ ...p, [id]: !(p[id] ?? true) }))}
                  onQuote={setQuote}
                  onBodyClick={() => { setShowHist(false); setShowMore(false); setShowModel(false); setShowTools(false); }}
                  onSelectSug={(i) => { setInput(SUGGESTIONS[i]); setTimeout(() => botTaRef.current?.focus(), 0); }}
                  onHoverSug={setActiveSug}
                  onToggleGrip={() => setSugOpen((v) => !v)}
                  onClearQuote={() => setQuote(null)}
                  onRemoveFile={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))}
                  onInput={onInput}
                  onKeyDown={handleKeyDown}
                  onAttach={() => fileRef.current?.click()}
                  onFilesPicked={onFilesPicked}
                  onToggleModel={() => setShowModel((v) => !v)}
                  onSelectModel={(m) => { setModel(m); setShowModel(false); showToast(`Switched to ${m}`); }}
                  onToggleWeb={() => { setWeb((v) => !v); showToast(web ? "Web search off" : "Web search on"); }}
                  onToggleTools={() => setShowTools((v) => !v)}
                  onTool={(t) => { showToast(t === "Summarise the chat" ? "Summarised the chat" : t === "Translate the last answer" ? "Translation ready" : "Made it shorter"); setShowTools(false); }}
                  onToggleMic={() => setMic((v) => !v)}
                  onSend={handleSend}
                  onStop={() => setIsThinking(false)}
                  onWidgetClose={handleWidgetClose}
                  onWidgetSend={handleWidgetSend}
                />
              );
              return <BotDetail bot={b} onBack={() => setLeftView("bots")} onOpenChat={() => { setLeftView("board"); showToast(`Chat with ${b.name} — coming soon`); }} chat={botChat} />;
            })()
          ) : (
            <Board open={showBoard} onClose={() => setShowBoard(false)} onPreview={setPreviewFile} onToast={showToast} />
          )
        }
        preview={previewFile ? <Preview file={previewFile} onClose={() => setPreviewFile(null)} /> : null}
        previewActive={!!previewFile}
        chat={
          <Chat
            title={title}
            messages={messages}
            isThinking={isThinking}
            input={input}
            files={files}
            quote={quote}
            memory={memory}
            big={big}
            closed={closed}
            sugOpen={sugOpen}
            activeSug={activeSug}
            trailOpen={trailOpen}
            searchOpen={searchOpen}
            model={model}
            showHist={showHist}
            showMore={showMore}
            showModel={showModel}
            showTools={showTools}
            web={web}
            mic={mic}
            bodyRef={bodyRef}
            taRef={taRef}
            fileRef={fileRef}
            onPreviewFile={setPreviewFile}
            onToggleHist={() => setShowHist((v) => !v)}
            onToggleMemory={() => setMemory((v) => !v)}
            onToggleBig={() => setBig((v) => !v)}
            onToggleMore={() => setShowMore((v) => !v)}
            onSelectHist={(m) => {
              showToast(`Switched to ${m}`);
              setShowHist(false);
            }}
            onNewChat={() => {
              setMessages(INITIAL.slice(0, 2));
              showToast("New chat started");
            }}
            onClear={() => {
              setMessages([]);
              setShowMore(false);
              showToast("Chat cleared");
            }}
            onToast={showToast}
            onShowBoard={() => setShowBoard((v) => !v)}
            onClose={() => setClosed(true)}
            onOpen={() => setClosed(false)}
            onToggleTrail={toggleTrail}
            onToggleSearch={(id) => setSearchOpen((p) => ({ ...p, [id]: !(p[id] ?? true) }))}
            onQuote={setQuote}
            onBodyClick={() => {
              setShowHist(false);
              setShowMore(false);
              setShowModel(false);
              setShowTools(false);
            }}
            onSelectSug={(i) => {
              setInput(SUGGESTIONS[i]);
              setTimeout(() => taRef.current?.focus(), 0);
            }}
            onHoverSug={setActiveSug}
            onToggleGrip={() => setSugOpen((v) => !v)}
            onClearQuote={() => setQuote(null)}
            onRemoveFile={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))}
            onInput={onInput}
            onKeyDown={handleKeyDown}
            onAttach={() => fileRef.current?.click()}
            onFilesPicked={onFilesPicked}
            onToggleModel={() => setShowModel((v) => !v)}
            onSelectModel={(m) => {
              setModel(m);
              setShowModel(false);
              showToast(`Switched to ${m}`);
            }}
            onToggleWeb={() => {
              setWeb((v) => !v);
              showToast(web ? "Web search off" : "Web search on");
            }}
            onToggleTools={() => setShowTools((v) => !v)}
            onTool={(t) => {
              showToast(t === "Summarise the chat" ? "Summarised the chat" : t === "Translate the last answer" ? "Translation ready" : "Made it shorter");
              setShowTools(false);
            }}
            onToggleMic={() => setMic((v) => !v)}
            onSend={handleSend}
            onStop={() => setIsThinking(false)}
            onWidgetClose={handleWidgetClose}
            onWidgetSend={handleWidgetSend}
          />
        }
      />
    </>
  );
}
