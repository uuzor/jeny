"use client";
import { useEffect, useRef, useState } from "react";
import "./chat.css";
import "./board.css";
import "./shell.css";

type Msg =
  | { id: string; role: "user"; text: string; attachments?: { name: string; meta: string; color: string }[]; quote?: string }
  | { id: string; role: "ai"; title: string; time: string; bodies: string[] };

const INITIAL: Msg[] = [
  {
    id: "u1",
    role: "user",
    text: "Summarise the key decisions",
    attachments: [
      { name: "Research notes", meta: "Google Docs", color: "#34a853" },
      { name: "Design review sync", meta: "Mar 4, 2026", color: "#2d8cff" },
    ],
  },
  {
    id: "a1",
    role: "ai",
    title: "Rethinking the Onboarding Flow",
    time: "2:15",
    bodies: [
      "In the review, the team agreed the current onboarding asks for too much too early: five setup screens before anyone sees the product. The new direction is a guided first task that shows value within a minute, with preferences collected later and only when they matter. Ideas to reduce drop-off in the first session included a skippable tour, smart defaults, and a short checklist that celebrates progress.",
      "Engineering flagged that templates must load instantly, so the first release will ship three starter projects and measure completion before adding more. Design will prototype two versions of the welcome screen and test them with eight customers next week.",
    ],
  },
  { id: "u2", role: "user", text: "hii" },
  {
    id: "a2",
    role: "ai",
    title: "Quick take",
    time: "1:05",
    bodies: [
      "Here is what the review says about “hii”. The team wants the first minute to feel guided and useful, so anything that delays the first finished task is a candidate to cut or move later.",
      "The next review is planned once the welcome-screen test has results.",
    ],
  },
  { id: "u3", role: "user", text: "What causes early drop-off?" },
  {
    id: "a3",
    role: "ai",
    title: "Why people leave early",
    time: "4:02",
    bodies: [
      "Most people who leave do it on the third setup screen, where they are asked to invite teammates before they have seen anything worth sharing. The second spike is an empty workspace: with nothing on screen, the next step is unclear.",
      "Moving invites after the first finished task and opening on a starter project should remove both.",
    ],
  },
];

const SUGGESTIONS = [
  "How do we test the new welcome screen?",
  "Which onboarding steps can we cut?",
  "What does a good first task look like?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>(INITIAL);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<{ name: string; size: string }[]>([]);
  const [quote, setQuote] = useState<string | null>(null);
  const [memory, setMemory] = useState(true);
  const [big, setBig] = useState(false);
  const [closed, setClosed] = useState(false);
  const [sugOpen, setSugOpen] = useState(true);
  const [activeSug, setActiveSug] = useState(1);
  const [folded, setFolded] = useState<Record<string, boolean>>({});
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

  const bodyRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // responsive default: board hidden on small screens
  useEffect(() => {
    const m = window.matchMedia("(max-width: 960px)");
    const sync = () => setShowBoard(!m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, isThinking]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (m: string) => setToast(m);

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
      const replies: Record<string, { title: string; time: string; bodies: string[] }> = {
        "how do we test": {
          title: "Testing the welcome screen",
          time: "1:32",
          bodies: ["Design will test two variants with eight customers next week — one with a single guided task, one with the checklist. Completion rate and time-to-first-task are the signals.", "Engineering will instrument the starter project load so we know if it stays instant at under 300ms."],
        },
        cut: {
          title: "Steps we can cut now",
          time: "0:58",
          bodies: ["Three of the five screens can go. Workspace naming can default to the company domain, theme choice can move to settings, and the role survey can wait until the second session.", "Keep the sign-in and the first task; everything else becomes an optional checklist item."],
        },
        default: {
          title: "Why people leave early",
          time: "4:02",
          bodies: ["Most people who leave do it on the third setup screen, where they are asked to invite teammates before they have seen anything worth sharing. The second spike is an empty workspace: with nothing on screen, the next step is unclear.", "Moving invites after the first finished task and opening on a starter project should remove both."],
        },
      };
      const lower = txt.toLowerCase();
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
    const arr = Array.from(list).map((f) => ({ name: f.name, size: `${Math.round(f.size / 1024)} KB` }));
    setFiles((prev) => [...prev, ...arr]);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      <div
        className="aip aip-bd lumi-shell"
        style={
          {
            "--aip-ink": "#161616",
            "--aip-text": "#2a2a2a",
            "--aip-muted": "#8d8d86",
            "--aip-faint": "#a3a39c",
            "--aip-line": "#ececea",
            "--aip-soft": "#f4f4f2",
            "--aip-card": "#ffffff",
            "--aip-pill": "#2b2b2b",
            "--aip-w": "400px",
            "--aip-h": "100vh",
            "--aip-bg": "radial-gradient(120% 90% at 85% 100%, #cfe0c2 0%, transparent 60%), radial-gradient(90% 70% at 10% 0%, #f4f6f1 0%, transparent 70%), #e6ebe2",
            fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
          } as React.CSSProperties
        }
      >
        <div className="aip-row">
          {/* Board — left card from Board.html, chat panel omitted */}
          <section className={`aip-card aip-app ${showBoard ? "open" : ""}`} aria-label="Plan board">
            <div className="aip-bar">
              <span className="aip-logo">
                <svg width="22" height="18.6" viewBox="0 0 52 44" aria-hidden="true">
                  <path d="M2 20a17 17 0 0 1 34 0z" fill="#161616" />
                  <path d="M50 24a17 17 0 0 1-34 0z" fill="#161616" />
                </svg>
              </span>
              <span className="aip-crumb">
                Notes / <b>Weekly review</b>
              </span>
              <span className="aip-sp" />
              <span className="aip-saved">
                <i />Saved
              </span>
              {/* on mobile: close board */}
              <button type="button" className="aip-tg board-close-btn" aria-label="Close board" title="Close board" onClick={() => setShowBoard(false)} style={{ marginLeft: 6 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="aip-main">
              <div className="aip-doc">
                <div className="aip-date">Monday, November 10</div>
                <h1>Weekly review</h1>
                <p>This week we moved the sign-up flow to a single page. Early numbers look good: more people finish it, and fewer write in asking where to go next.</p>
                <p>Two things slipped. The export feature needs another week, and the new billing page is waiting on copy. Neither blocks the release.</p>
                <p>Next week the focus is search. We&apos;ll start with the questions people ask most, and keep the first version small.</p>
              </div>
            </div>
          </section>

          {/* scrim for mobile drawer */}
          <div className={`board-drawer-scrim ${showBoard ? "open" : ""}`} onClick={() => setShowBoard(false)} />

          {/* Chat — right */}
          <div className="chat-wrap">
            <div className="ac" style={{ display: "contents" }}>
              <section className={`chat ${big ? "big" : ""} ${closed ? "gone" : ""}`} aria-label="AI chat" style={{ flex: 1 }}>
                <header className="hd">
                  <button className="mobile-board-btn" onClick={() => setShowBoard((v) => !v)} aria-label="Open board">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <path d="M9 3v18" />
                    </svg>
                    Board
                  </button>

                  <button className="ttl" aria-haspopup="menu" aria-expanded={showHist} onClick={() => setShowHist((v) => !v)}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
                      <path d="M12 8.5v3.5l2.2 1.4" />
                    </svg>
                    <span id="ttlTx">{title}</span>
                    <svg className="ch" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  <div className={`pop ${showHist ? "open" : ""}`} role="menu" style={{ left: 16, top: 52 }}>
                    <button role="menuitem" onClick={() => setShowHist(false)}>
                      Untitled chat <small>now</small>
                    </button>
                    <button role="menuitem" onClick={() => showToast("Switched to Pricing page copy")}>
                      Pricing page copy <small>2 h</small>
                    </button>
                    <button role="menuitem" onClick={() => showToast("Switched to Q3 research plan")}>
                      Q3 research plan <small>Mon</small>
                    </button>
                  </div>

                  <span className="sp" />

                  <div className="pers" role="switch" aria-checked={memory} tabIndex={0} onClick={() => setMemory((v) => !v)} onKeyDown={(e) => e.key === "Enter" && setMemory((v) => !v)}>
                    Memory <span className="sw" />
                  </div>
                  <span className="vr" />
                  <button className="hb" aria-label="New chat" title="New chat" onClick={() => { setMessages(INITIAL.slice(0, 2)); showToast("New chat started"); }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
                      <path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" />
                    </svg>
                  </button>
                  <button className="hb opt" aria-label="Capture the screen" title="Capture the screen" onClick={() => showToast("Screen captured")}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M12 9v6M9 12h6" />
                    </svg>
                  </button>
                  <button className="hb opt" aria-label="Dock to the side" aria-pressed={big} title="Dock to the side" onClick={() => setBig((v) => !v)}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="4" y="4" width="16" height="16" rx="3.5" />
                      <path d="M13 4v16" />
                      <path d="M14 5h4.5v14H14z" fill="currentColor" stroke="none" opacity=".9" />
                    </svg>
                  </button>
                  <button className="hb" aria-label="Expand" aria-pressed={big} title="Expand" onClick={() => setBig((v) => !v)}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                    </svg>
                  </button>
                  <button className="hb" aria-label="More" aria-haspopup="menu" aria-expanded={showMore} onClick={() => setShowMore((v) => !v)}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="5" cy="12" r="1.7" />
                      <circle cx="12" cy="12" r="1.7" />
                      <circle cx="19" cy="12" r="1.7" />
                    </svg>
                  </button>
                  <div className={`pop ${showMore ? "open" : ""}`} role="menu" style={{ right: 16, top: 52 }}>
                    <button role="menuitem" onClick={() => { showToast("Copied last answer"); setShowMore(false); }}>
                      Copy the last answer
                    </button>
                    <button role="menuitem" onClick={() => { showToast("Exported as Markdown"); setShowMore(false); }}>
                      Export as Markdown
                    </button>
                    <button role="menuitem" className="danger" onClick={() => { setMessages([]); setShowMore(false); showToast("Chat cleared"); }}>
                      Clear this chat
                    </button>
                  </div>
                  <button className="hb x" aria-label="Close" onClick={() => setClosed(true)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </header>

                <div className="body" ref={bodyRef} aria-live="polite" onClick={() => { setShowHist(false); setShowMore(false); setShowModel(false); setShowTools(false); }}>
                  {messages.length === 0 && !isThinking ? (
                    <div className="empty">
                      <b>One conversation. Pick up where you left off.</b>
                      Lumi remembers the plans, people and priorities you&apos;ve shared.
                    </div>
                  ) : (
                    messages.map((m) => {
                      if (m.role === "user") {
                        return (
                          <div key={m.id} className="msg user">
                            {m.attachments && m.attachments.length > 0 && (
                              <div className="atts">
                                {m.attachments.map((a, i) => (
                                  <button key={i} className="att" title={a.name}>
                                    <i>
                                      {a.meta === "Google Docs" ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24">
                                          <path d="M6 3h8l4 4v14H6z" fill={a.color} />
                                          <path d="M14 3v4h4" fill="#1e8e3e" />
                                          <path d="M9 12h6M9 15h6M9 18h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                      ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24">
                                          <rect x="2.5" y="6" width="13" height="12" rx="3" fill={a.color} />
                                          <path d="M16 10.5l5-3v9l-5-3z" fill={a.color} />
                                          <path d="M6 10h6M6 13.5h4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
                                        </svg>
                                      )}
                                    </i>
                                    <span>
                                      <b>{a.name}</b>
                                      <small>{a.meta}</small>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                            <div className="bubble" onMouseUp={() => { const sel = window.getSelection()?.toString().trim(); if (sel && sel.length > 3) setQuote(sel.slice(0, 80)); }}>
                              {m.quote && <q>{m.quote}</q>}
                              {m.text}
                            </div>
                          </div>
                        );
                      }
                      const isFolded = folded[m.id];
                      return (
                        <div key={m.id} className="msg ai">
                          <div className="step">
                            <span className="ok">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                              </svg>
                            </span>
                            Read 2 sources
                          </div>
                          <div className="sec">
                            <div className="sh">
                              <span className="dot" />
                              <b>{m.title}</b>
                              <button className="ts" onClick={() => showToast(`Jump to ${m.time}`)}>
                                {m.time}
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M7 17L17 7M9 7h8v8" />
                                </svg>
                              </button>
                              <button className="fold" aria-label="Fold the answer" aria-expanded={!isFolded} onClick={() => setFolded((p) => ({ ...p, [m.id]: !p[m.id] }))}>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M6 15l6-6 6 6" />
                                </svg>
                              </button>
                            </div>
                            <div className={`sb ${isFolded ? "shut" : ""}`}>
                              <div>
                                {m.bodies.map((p, i) => (
                                  <p key={i} onMouseUp={() => { const sel = window.getSelection()?.toString().trim(); if (sel && sel.length > 4) setQuote(sel.slice(0, 80)); }}>
                                    {p}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {isThinking && (
                    <div className="msg ai">
                      <div className="step">
                        <span className="spin" />
                        <span className="shim">Reading sources…</span>
                      </div>
                    </div>
                  )}
                </div>

                <button className="grip" role="button" tabIndex={0} aria-label="Show or hide follow-ups" aria-expanded={sugOpen} onClick={() => setSugOpen((v) => !v)} />

                <div className={`sug ${sugOpen ? "" : "shut"}`}>
                  <div className="keys">
                    <kbd>▲</kbd>
                    <kbd>▼</kbd>
                    <span className="hint">to navigate</span>
                    <span className="gap" />
                    <kbd>↵</kbd>
                    <span className="hint">to select</span>
                    <span className="r">
                      <kbd>esc</kbd> <span className="hint">to close</span>
                    </span>
                  </div>
                  <ul role="listbox" aria-label="Follow-up questions">
                    {SUGGESTIONS.map((s, i) => (
                      <li key={s}>
                        <button role="option" className={i === activeSug ? "act" : ""} aria-selected={i === activeSug} onMouseEnter={() => setActiveSug(i)} onClick={() => { setInput(s); setTimeout(() => taRef.current?.focus(), 0); }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="comp">
                  {quote && (
                    <div className="quote">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 14l-4-4 4-4" />
                        <path d="M5 10h9a5 5 0 0 1 5 5v3" />
                      </svg>
                      <span>{quote}</span>
                      <button aria-label="Remove the quote" onClick={() => setQuote(null)}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  )}
                  {files.length > 0 && (
                    <div className="files">
                      {files.map((f, i) => (
                        <span key={i} className="file">
                          {f.name}
                          <button onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))}>
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                              <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <textarea ref={taRef} rows={1} placeholder="Ask anything" aria-label="Message" value={input} onChange={(e) => { setInput(e.target.value); e.target.style.height = "44px"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }} onKeyDown={handleKeyDown} style={{ height: "44px" }} />
                  <div className="tools">
                    <button className="tb" aria-label="Attach a file" onClick={() => fileRef.current?.click()}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 11.5l-7.6 7.6a5 5 0 0 1-7.1-7.1l8-8a3.4 3.4 0 0 1 4.8 4.8l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3" />
                      </svg>
                    </button>
                    <input ref={fileRef} type="file" hidden multiple onChange={onFilesPicked} />
                    <button className="model" aria-haspopup="menu" aria-expanded={showModel} onClick={() => setShowModel((v) => !v)}>
                      <svg width="16" height="16" viewBox="0 0 24 24">
                        <defs>
                          <linearGradient id="spk2" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#22c55e" />
                            <stop offset=".55" stopColor="#3b8ff6" />
                            <stop offset="1" stopColor="#a855f7" />
                          </linearGradient>
                        </defs>
                        <path d="M12 2c.6 4.8 4.2 9.4 10 10-5.8.6-9.4 5.2-10 10-.6-4.8-4.2-9.4-10-10 5.8-.6 9.4-5.2 10-10z" fill="url(#spk2)" />
                      </svg>
                      <span>{model}</span>
                    </button>
                    <div className={`pop ${showModel ? "open" : ""}`} role="menu" style={{ left: 40, bottom: 42 }}>
                      {["Nova 2 Pro", "Nova 2 Flash", "Nova Mini"].map((m) => (
                        <button key={m} role="menuitemradio" aria-checked={model === m} onClick={() => { setModel(m); setShowModel(false); showToast(`Switched to ${m}`); }}>
                          {m} <small>{m === "Nova 2 Pro" ? "Best answers" : m === "Nova 2 Flash" ? "Fast" : "Light"}</small>
                        </button>
                      ))}
                    </div>
                    <button className="tb" aria-label="Search the web" aria-pressed={web} onClick={() => { setWeb((v) => !v); showToast(web ? "Web search off" : "Web search on"); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="12" r="8.5" />
                        <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5S14.4 18.1 12 20.5C9.6 18.1 8.5 15.3 8.5 12S9.6 5.9 12 3.5z" />
                      </svg>
                    </button>
                    <button className="tb" aria-label="More tools" aria-haspopup="menu" aria-expanded={showTools} onClick={() => setShowTools((v) => !v)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="5" cy="12" r="1.6" />
                        <circle cx="12" cy="12" r="1.6" />
                        <circle cx="19" cy="12" r="1.6" />
                      </svg>
                    </button>
                    <div className={`pop ${showTools ? "open" : ""}`} role="menu" style={{ left: 150, bottom: 42 }}>
                      <button role="menuitem" onClick={() => { showToast("Summarised the chat"); setShowTools(false); }}>
                        Summarise the chat
                      </button>
                      <button role="menuitem" onClick={() => { showToast("Translation ready"); setShowTools(false); }}>
                        Translate the last answer
                      </button>
                      <button role="menuitem" onClick={() => { showToast("Made it shorter"); setShowTools(false); }}>
                        Make it shorter
                      </button>
                    </div>
                    <span className="sp" />
                    <button className={`tb mic ${mic ? "rec" : ""}`} aria-label="Dictate" aria-pressed={mic} onClick={() => setMic((v) => !v)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="4" y="9" width="2" height="6" rx="1" />
                        <rect x="8.5" y="6" width="2" height="12" rx="1" />
                        <rect x="13" y="8" width="2" height="8" rx="1" />
                        <rect x="17.5" y="10" width="2" height="4" rx="1" />
                      </svg>
                    </button>
                    <button className={`send ${isThinking ? "stop" : ""}`} aria-label={isThinking ? "Stop" : "Send"} onClick={() => (isThinking ? setIsThinking(false) : handleSend())}>
                      {isThinking ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="7" y="7" width="10" height="10" rx="1.5" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 19V5M6 11l6-6 6 6" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </section>
              <button className={`launch ${closed ? "on" : ""}`} aria-label="Open chat" onClick={() => setClosed(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
                  <path d="M12 8.5v3.5l2.2 1.4" />
                </svg>
              </button>
              <div className={`toast ${toast ? "on" : ""}`}>{toast}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
