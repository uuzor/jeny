"use client";
import * as React from "react";
import type { Msg } from "@/lib/types";
import { EmailWidget } from "@/components/chat/widgets/email/Email";
import { ImageWidget } from "@/components/chat/widgets/image/ImageWidget";
import { ThinkingTrail, ThinkingTrailThinking } from "./thinking/ThinkingTrail";

export function EmptyState() {
  return (
    <div className="empty">
      <b>One conversation. Pick up where you left off.</b>
      JenyAI remembers the plans, people and priorities you&apos;ve shared.
    </div>
  );
}

export function UserMessage({ msg, onQuote }: { msg: Extract<Msg, { role: "user" }>; onQuote: (t: string) => void }) {
  return (
    <div className="msg user">
      {msg.attachments && msg.attachments.length > 0 && (
        <div className="atts">
          {msg.attachments.map((a, i) => (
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
      <div
        className="bubble"
        onMouseUp={() => {
          const sel = window.getSelection()?.toString().trim();
          if (sel && sel.length > 3) onQuote(sel.slice(0, 80));
        }}
      >
        {msg.quote && <q>{msg.quote}</q>}
        {msg.text}
      </div>
    </div>
  );
}

export function AiMessage({ msg, open, onToggle, searchOpen, onSearchToggle, onQuote, onPreview }: { msg: { id: string; role: "ai"; title: string; time: string; bodies: string[]; files?: import("@/lib/types").AiFile[] }; open: boolean; onToggle: () => void; searchOpen: boolean; onSearchToggle: () => void; onQuote: (t: string) => void; onPreview?: (f: import("@/lib/types").AiFile) => void }) {
  return (
    <div className="msg ai" style={{ marginBottom: 16 }}>
      <ThinkingTrail title={msg.title} time={msg.time} bodies={msg.bodies} open={open} onToggle={onToggle} searchOpen={searchOpen} onSearchToggle={onSearchToggle} onQuote={onQuote} />
      {msg.files && msg.files.length > 0 && onPreview && (
        <div style={{ marginTop: 12 }}>
          <div className="ai-files" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {msg.files.map((f) => (
              <button
                key={f.id}
                onClick={() => onPreview(f)}
                title={f.name}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 10px 0 8px",
                  height: 36,
                  borderRadius: 10,
                  background: "#f4f4f5",
                  border: "1px solid #ececea",
                  fontSize: 13,
                  maxWidth: 200,
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    background: f.color,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    flex: "none",
                  }}
                >
                  {f.kind === "gdoc" || f.kind === "docx" ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6">
                      <path d="M6 3h8l4 4v14H6z" fill="none" stroke="#fff" />
                      <path d="M9 12h6M9 15h6M9 18h4" stroke="#fff" strokeWidth="1.5" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6">
                      <rect x="3" y="3" width="14" height="15" rx="2" stroke="#fff" fill="none" />
                      <path d="M7 8h7M7 11.5h7M7 15h4" stroke="#fff" />
                    </svg>
                  )}
                </span>
                <span style={{ minWidth: 0, textAlign: "left" }}>
                  <span style={{ display: "block", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 120 }}>{f.name}</span>
                  <span style={{ display: "block", fontSize: 11, color: "#8d8d86", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.meta}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function EmailWidgetMessage({ msg, onClose, onSend }: { msg: Extract<Msg, { role: "ai"; widget: "email" }>; onClose: () => void; onSend: (data: any) => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  return (
    <div ref={ref} className="msg ai" style={{ marginBottom: 16 }}>
      <div className="tt tt-chat" style={{ marginBottom: 8 }}>
        <div className="head" role="button" tabIndex={0} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="orbw" aria-hidden>
            <span className="orb" style={{ left: 0, top: 0, width: 18, height: 18, background: "radial-gradient(circle at 30% 30%, #cbd8ff 0%, #8aa4ff 45%, #3b5bdb 100%)", borderRadius: "50%" }} />
          </span>
          <span className="done">Worked for 1.4s</span>
          <span className={`chev ${open ? "up" : ""}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <div className={`fold ${open ? "" : "shut"}`} aria-hidden={!open ? true : undefined}>
          <div>
            <div className="trail">
              <div className="st">
                <span className="ic">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="8" cy="8" r="5.8" />
                    <path d="M2.4 8h11.2M8 2.2c1.6 1.7 2.4 3.6 2.4 5.8S9.6 12.1 8 13.8" />
                  </svg>
                </span>
                <span className="lb">Reading the request</span>
                <div className="body">Drafting an email to {msg.data.to} — subject “{msg.data.subject}”.</div>
              </div>
              <div className="st">
                <span className="ic">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 2.4a4 4 0 0 0-2.4 7.2c.5.4.8.9.8 1.5v.4h3.2v-.4c0-.6.3-1.1.8-1.5A4 4 0 0 0 8 2.4Z" />
                    <path d="M6.6 13.4h2.8" />
                  </svg>
                </span>
                <span className="lb">Composing draft</span>
                <div className="body">Applied your tone and the launch delay context.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ width: "100%", maxWidth: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: 520 }}>
          <EmailWidget initial={msg.data} onClose={onClose} onSend={onSend} />
        </div>
      </div>
    </div>
  );
}

export function ImageWidgetMessage({ msg, onClose }: { msg: Extract<Msg, { role: "ai"; widget: "image" }>; onClose: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  return (
    <div ref={ref} className="msg ai" style={{ marginBottom: 16 }}>
      <div className="tt tt-chat" style={{ marginBottom: 8 }}>
        <div className="head" role="button" tabIndex={0} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="orbw" aria-hidden>
            <span className="orb" style={{ left: 0, top: 0, width: 18, height: 18, background: "radial-gradient(circle at 30% 30%, #ffc8a8 0%, #e07a5f 45%, #b84a2a 100%)", borderRadius: "50%" }} />
          </span>
          <span className="done">Worked for 2.1s</span>
          <span className={`chev ${open ? "up" : ""}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <div className={`fold ${open ? "" : "shut"}`} aria-hidden={!open ? true : undefined}>
          <div>
            <div className="trail">
              <div className="st">
                <span className="ic">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
                    <circle cx="8" cy="8" r="5.8" />
                    <path d="M2.4 8h11.2M8 2.2c1.6 1.7 2.4 3.6 2.4 5.8S9.6 12.1 8 13.8" />
                  </svg>
                </span>
                <span className="lb">Interpreting prompt</span>
                <div className="body">Creating an image for “{msg.data.prompt.slice(0, 60)}”.</div>
              </div>
              <div className="st">
                <span className="ic">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
                    <path d="M8 2.4a4 4 0 0 0-2.4 7.2c.5.4.8.9.8 1.5v.4h3.2v-.4c0-.6.3-1.1.8-1.5A4 4 0 0 0 8 2.4Z" />
                  </svg>
                </span>
                <span className="lb">Generating image</span>
                <div className="body">Using Cue Image 1 — this may take a few seconds.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ width: "100%", maxWidth: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: 460 }}>
          <ImageWidget initial={msg.data} onClose={onClose} />
        </div>
      </div>
    </div>
  );
}

export function ThinkingMessage() {
  return (
    <div className="msg ai">
      <ThinkingTrailThinking />
    </div>
  );
}
