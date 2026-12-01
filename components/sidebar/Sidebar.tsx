"use client";
import { useTheme } from "@/components/theme/ThemeProvider";

// Lumi icons — line style, own brand (not shop)
function IconBoard() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 3v18M3 9h18" />
    </svg>
  );
}
function IconChat() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
      <path d="M12 8.5v3.5l2.2 1.4" />
    </svg>
  );
}
function IconTasks() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5h10M9 12h10M9 19h10M5 5l.5.5L7 7M5 12l.5.5L7 13M5 19l.5.5L7 20" />
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M8 2v4M16 2v4M3 10h18" />
    </svg>
  );
}
function IconBot() {
  // small bot head — aligned with Grok squircle but minimal line version
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="8" width="16" height="10" rx="3" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconHeart() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20l-5.2-5.1A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 5.2 7.9L12 20z" />
    </svg>
  );
}
function LumiLogo() {
  return (
    <svg width="24" height="20" viewBox="0 0 52 44" aria-hidden="true">
      <path d="M2 20a17 17 0 0 1 34 0z" fill="currentColor" />
      <path d="M50 24a17 17 0 0 1-34 0z" fill="currentColor" />
    </svg>
  );
}

export function Sidebar({
  onShowBoard,
  onShowChat,
  onToast,
  bots,
  onBotClick,
  onAddBot,
  activeView,
}: {
  onShowBoard: () => void;
  onShowChat?: () => void;
  onToast: (m: string) => void;
  bots?: { id: string; name: string }[];
  onBotClick?: (id: string) => void;
  onAddBot?: () => void;
  activeView?: "board" | "bots" | "chat";
}) {
  const { resolved, toggle } = useTheme();
  const handleChat = () => {
    if (onShowChat) return onShowChat();
    const el = document.querySelector<HTMLElement>(".chat-wrap");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    else onToast("Chat — focus");
  };
  return (
    <div className="shop-nav" aria-label="Lumi navigation">
      {/* Logo — Lumi double-leaf, not shop droplet */}
      <div className="shop-logo">
        <a
          aria-label="Home"
          className="shop-logo-link"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onShowBoard();
          }}
          style={{ background: "var(--ink)", color: "var(--card)" }}
        >
          <LumiLogo />
        </a>
      </div>

      {/* Primary pill — Lumi own icons */}
      <nav className="shop-pill shop-pill-primary" aria-label="Main">
        <button
          className={`shop-pill-btn ${activeView === "board" || !activeView ? "active" : ""}`}
          aria-label="Board"
          title="Board"
          aria-current={activeView === "board" || !activeView ? "page" : undefined}
          onClick={onShowBoard}
        >
          <IconBoard />
        </button>
        <button className={`shop-pill-btn ${activeView === "chat" ? "active" : ""}`} aria-label="Chat" title="Chat" onClick={handleChat}>
          <IconChat />
        </button>
        <button className="shop-pill-btn" aria-label="Tasks" title="Tasks" onClick={() => onToast("Tasks — coming soon")}>
          <IconTasks />
        </button>
        <button className="shop-pill-btn" aria-label="Calendar" title="Calendar" onClick={() => onToast("Calendar — coming soon")}>
          <IconCalendar />
        </button>
        <button
          className={`shop-pill-btn ${activeView === "bots" ? "active" : ""}`}
          aria-label="Bots"
          title="Bots"
          onClick={() => (onAddBot ? onAddBot() : onToast("Bots — coming soon"))}
        >
          <IconBot />
        </button>
        {/* Mobile-only Sign in */}
        <button className="shop-pill-btn shop-pill-signin-mobile" aria-label="Sign in" onClick={() => onToast("Sign in — coming soon")}>
          <span className="shop-signin-text">Sign in</span>
        </button>
      </nav>

      {/* Account pill — Heart + Theme + Sign in */}
      <nav className="shop-pill shop-pill-account" aria-label="Account">
        <button className="shop-pill-btn" aria-label="Favorites" title="Favorites" onClick={() => onToast("Saved — coming soon")}>
          <IconHeart />
        </button>
        <button className="shop-pill-btn" aria-label={resolved === "dark" ? "Light" : "Dark"} title={resolved === "dark" ? "Light" : "Dark"} onClick={toggle}>
          {resolved === "dark" ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
        <button className="shop-pill-btn shop-signin-btn" aria-label="Sign in" title="Sign in" onClick={() => onToast("Sign in — coming soon")}>
          <span className="shop-avatar">A</span>
        </button>
      </nav>
    </div>
  );
}
