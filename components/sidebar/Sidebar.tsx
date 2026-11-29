"use client";
import { SbAvatar, SbBots, SbBtn, SbLogo, SbSep } from "./Sidebar.sub";

export function Sidebar({
  onShowBoard,
  onToast,
  bots,
  onBotClick,
  onAddBot,
}: {
  onShowBoard: () => void;
  onToast: (m: string) => void;
  bots?: { id: string; name: string }[];
  onBotClick?: (id: string) => void;
  onAddBot?: () => void;
}) {
  const list = bots ?? [{ id: "grok", name: "Grok" }];
  return (
    <nav className="lumi-sidebar" aria-label="Primary">
      <SbLogo />
      <SbBtn active label="Board" title="Board" onClick={onShowBoard}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M9 3v18M3 9h18" />
        </svg>
      </SbBtn>
      <SbBtn label="Chat" title="Chat" onClick={() => document.querySelector<HTMLElement>(".chat-wrap")?.scrollIntoView({ behavior: "smooth", block: "nearest" })}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
          <path d="M12 8.5v3.5l2.2 1.4" />
        </svg>
      </SbBtn>
      <SbBtn label="Tasks" title="Tasks" onClick={() => onToast("Tasks — coming soon")}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5h10M9 12h10M9 19h10M5 5l.5.5L7 7M5 12l.5.5L7 13M5 19l.5.5L7 20" />
        </svg>
      </SbBtn>
      <SbBtn label="Calendar" title="Calendar" onClick={() => onToast("Calendar — coming soon")}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M8 2v4M16 2v4M3 10h18" />
        </svg>
      </SbBtn>
      <SbSep />
      {/* Bots — where Settings is, many as users create (grok-bot squircle) */}
      <SbBots bots={list} onBotClick={(id) => (onBotClick ? onBotClick(id) : onToast(`${id} — coming soon`))} onAdd={() => (onAddBot ? onAddBot() : onToast("Create bot — coming soon"))} />
      <SbBtn label="Settings" title="Settings" onClick={() => onToast("Settings — coming soon")}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 15.5V16M12 8v.5M15.5 12H16M8 12h.5M14.8 14.8l.4.4M9.2 9.2l-.4-.4M14.8 9.2l.4-.4M9.2 14.8l-.4.4" />
        </svg>
      </SbBtn>
      <SbAvatar />
    </nav>
  );
}
