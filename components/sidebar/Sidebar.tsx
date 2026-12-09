"use client";
import { useState } from "react";
import { GrokBotIcon } from "./Sidebar.sub";

export type SessionUser = {
  name: string | null;
  email: string | null;
  image: string | null;
} | null;

// Shop icons — exact filled from shop.html, matched style — scaled to app (20px)
function IconHomeFilled() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 20, height: 20 }}>
      <path
        d="M12.4919 1.79131C12.1691 1.70937 11.8309 1.70937 11.508 1.79131C11.1337 1.88631 10.813 2.11797 10.5574 2.30261L10.4865 2.35369L1.91784 8.48811C1.46877 8.8096 1.36536 9.43427 1.68685 9.88333C2.00834 10.3324 2.633 10.4358 3.08207 10.1143L3.99997 9.45718L3.99997 15.2413C3.99995 16.0463 3.99994 16.7106 4.04416 17.2518C4.09009 17.8139 4.18865 18.3306 4.43594 18.816C4.81944 19.5686 5.43136 20.1805 6.18401 20.564C6.66934 20.8113 7.18604 20.9099 7.74814 20.9558C8.28933 21 8.95368 21 9.75864 21H14.2413C15.0463 21 15.7106 21 16.2518 20.9558C16.8139 20.9099 17.3306 20.8113 17.8159 20.564C18.5686 20.1805 19.1805 19.5686 19.564 18.816C19.8113 18.3306 19.9098 17.8139 19.9558 17.2518C20 16.7106 20 16.0463 20 15.2413V9.45718L20.9179 10.1143C21.3669 10.4358 21.9916 10.3324 22.3131 9.88333C22.6346 9.43427 22.5312 8.8096 22.0821 8.48811L13.5135 2.35369L13.4425 2.30261C13.187 2.11797 12.8663 1.88631 12.4919 1.79131Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconLocation() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 20, height: 20 }}>
      <path d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" fill="currentColor" />
    </svg>
  );
}
function IconSettings() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 15.5V16M12 8v.5M15.5 12H16M8 12h.5M14.8 14.8l.4.4M9.2 9.2l-.4-.4M14.8 9.2l.4-.4M9.2 14.8l-.4.4" />
    </svg>
  );
}
function JenyAILogo() {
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
  sessionUser,
  onSignIn,
  onSignOut,
  onSettings,
}: {
  onShowBoard: () => void;
  onShowChat?: () => void;
  onToast: (m: string) => void;
  bots?: { id: string; name: string }[];
  onBotClick?: (id: string) => void;
  onAddBot?: () => void;
  activeView?: "board" | "bots" | "chat";
  sessionUser?: SessionUser;
  onSignIn?: () => void;
  onSignOut?: () => void;
  onSettings?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const initial = (sessionUser?.name || sessionUser?.email || "J").trim().charAt(0).toUpperCase();
  const handleChat = () => {
    if (onShowChat) return onShowChat();
    const el = document.querySelector<HTMLElement>(".chat-wrap");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    else onToast("Chat — focus");
  };
  return (
    <div className="shop-nav" aria-label="JenyAI navigation">
      {/* Logo — JenyAI double-leaf, not shop droplet */}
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
          <JenyAILogo />
        </a>
      </div>

      {/* Primary pill — Home + Bots (shop bot icons) + Explore (location) — restyled to shop.html */}
      <nav className="shop-pill shop-pill-primary" aria-label="Main">
        <button
          className={`shop-pill-btn ${activeView === "board" || !activeView ? "active" : ""}`}
          aria-label="Home"
          title="Home"
          aria-current={activeView === "board" || !activeView ? "page" : undefined}
          onClick={onShowBoard}
        >
          <IconHomeFilled />
        </button>
        <button
          className={`shop-pill-btn ${activeView === "bots" ? "active" : ""}`}
          aria-label="Bots"
          title="Bots"
          onClick={() => (onAddBot ? onAddBot() : onToast("Bots — coming soon"))}
        >
          <span style={{ width: 20, height: 20, display: "grid", placeItems: "center" }}>
            <GrokBotIcon size={20} />
          </span>
        </button>
        <button className="shop-pill-btn" aria-label="Explore" title="Explore" onClick={() => onToast("Explore — coming soon")}>
          <IconLocation />
        </button>
        {/* Mobile-only Sign in */}
        <button
          className="shop-pill-btn shop-pill-signin-mobile"
          aria-label="Sign in"
          onClick={() => (sessionUser ? undefined : onSignIn ? onSignIn() : onToast("Sign in"))}
          style={sessionUser ? { display: "none" } : undefined}
        >
          <span className="shop-signin-text">Sign in</span>
        </button>
      </nav>

      {/* Below — Settings */}
      <nav className="shop-pill shop-pill-account" aria-label="Account">
        <button className="shop-pill-btn" aria-label="Settings" title="Settings" onClick={() => (onSettings ? onSettings() : onToast("Settings"))}>
          <IconSettings />
        </button>
        {sessionUser ? (
          <button
            className="shop-pill-btn shop-signin-btn"
            aria-label="Account"
            title={sessionUser.email || "Account"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {sessionUser.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sessionUser.image} alt="" width={28} height={28} style={{ borderRadius: 9999 }} referrerPolicy="no-referrer" />
            ) : (
              <span className="shop-avatar">{initial}</span>
            )}
          </button>
        ) : (
          <button className="shop-pill-btn shop-signin-btn" aria-label="Sign in" title="Sign in" onClick={() => (onSignIn ? onSignIn() : onToast("Sign in"))}>
            <span className="shop-avatar">?</span>
          </button>
        )}
      </nav>

      {sessionUser && menuOpen && (
        <>
          <button
            aria-label="Close account menu"
            onClick={() => setMenuOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 60, background: "transparent", border: 0, cursor: "default" }}
          />
          <div
            role="menu"
            aria-label="Account"
            style={{
              position: "fixed", left: 76, bottom: 24, zIndex: 61, minWidth: 220,
              background: "var(--card)", color: "var(--ink)", border: "1px solid var(--line)",
              borderRadius: 16, boxShadow: "var(--shadow)", padding: 12,
            }}
          >
            <div style={{ padding: "4px 8px 10px", borderBottom: "1px solid var(--line)", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {sessionUser.name || "JenyAI user"}
              </div>
              {sessionUser.email && (
                <div style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {sessionUser.email}
                </div>
              )}
            </div>
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onSignOut?.();
              }}
              style={{
                width: "100%", textAlign: "left", background: "transparent", border: 0, cursor: "pointer",
                padding: "8px", borderRadius: 10, fontSize: 13, fontWeight: 500, color: "var(--ink)",
              }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.background = "var(--soft)")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.background = "transparent")}
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
