"use client";
import { useEffect, useRef, useState } from "react";
import { GrokBotIcon } from "@/components/sidebar/Sidebar.sub";
import type { Bot } from "./types";

export function BotDetail({
  bot,
  onBack,
  onOpenChat,
  chat,
  initialTab,
}: {
  bot: Bot;
  onBack: () => void;
  onOpenChat: () => void;
  chat?: React.ReactNode;
  initialTab?: "profile" | "chat";
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [pathname, setPathname] = useState("");
  useEffect(() => {
    const m = window.matchMedia("(max-width: 690px)");
    const sync = () => setIsMobile(m.matches);
    sync();
    m.addEventListener("change", sync);
    setPathname(window.location.pathname);
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPop);
    const origPush = window.history.pushState;
    const origReplace = window.history.replaceState;
    // @ts-ignore
    window.history.pushState = function (...args) {
      // @ts-ignore
      origPush.apply(this, args);
      setPathname(window.location.pathname);
    };
    // @ts-ignore
    window.history.replaceState = function (...args) {
      // @ts-ignore
      origReplace.apply(this, args);
      setPathname(window.location.pathname);
    };
    return () => {
      m.removeEventListener("change", sync);
      window.removeEventListener("popstate", onPop);
      window.history.pushState = origPush;
      window.history.replaceState = origReplace;
    };
  }, []);
  // URL-driven tab: /app/bots/[id]/profile → profile, /app/bots/[id] → chat
  const urlIsProfile = pathname?.endsWith("/profile");
  const mobileTab = isMobile ? (urlIsProfile ? "profile" : "chat") : initialTab || "profile";
  const handleOpenChat = () => {
    // pointer focus → URL
    onOpenChat();
  };
  const handleBack = () => {
    onBack();
  };
  const handleTabProfile = () => {
    if (!urlIsProfile) {
      window.history.pushState(null, "", `/app/bots/${bot.id}/profile`);
      setPathname(`/app/bots/${bot.id}/profile`);
    }
  };
  const handleTabChat = () => {
    if (urlIsProfile) {
      window.history.pushState(null, "", `/app/bots/${bot.id}`);
      setPathname(`/app/bots/${bot.id}`);
    }
  };
  // touch gesture for mobile: swipe horizontal to switch tabs, swipe down to dismiss
  const startRef = { current: { x: 0, y: 0 } } as any;
  const onTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile) return;
    const sx = startRef.current.x;
    const sy = startRef.current.y;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && mobileTab === "profile") handleTabChat();
      else if (dx > 0 && mobileTab === "chat") handleTabProfile();
    } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
      handleBack();
    }
  };
  return (
    <section
      className={`aip-card aip-app bot-detail ${isMobile ? `mobile-tab-${mobileTab}` : ""}`}
      aria-label={`Bot ${bot.name}`}
      style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, overflow: "hidden" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="aip-main bot-detail-main" style={{ display: "flex", gap: 0, minHeight: 0, flex: 1, overflow: "hidden" }}>
        {/* drag handle for mobile dismiss */}
        {isMobile && (
          <div
            style={{
              position: "absolute",
              top: 6,
              left: "50%",
              transform: "translateX(-50%)",
              width: 36,
              height: 4,
              borderRadius: 2,
              background: "var(--line)",
              opacity: 0.6,
              zIndex: 2,
            }}
          />
        )}
        {/* left: identity + tools — header limited to 320px, not full width */}
        <div
          style={{
            flex: "0 0 320px",
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            overflow: "hidden",
            background: "var(--card)",
            boxShadow: "4px 0 24px rgba(0,0,0,.04)",
          }}
        >
          <div
            className="aip-bar"
            style={{
              flex: "none",
              height: "auto",
              minHeight: 168,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px 16px 16px",
              gap: 8,
              borderBottom: "none",
              boxShadow: "0 1px 0 rgba(0,0,0,.06), 0 8px 24px -12px rgba(0,0,0,.12)",
              background: "var(--card)",
              zIndex: 1,
              position: "relative",
            }}
          >
            <button
              className="aip-tg"
              onClick={handleBack}
              aria-label="Back to bots"
              style={{ position: "absolute", left: 12, top: 12, border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1), 0 0 0 1px rgba(0,0,0,.06)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <span
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: "var(--soft)",
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(0,0,0,.1), 0 1px 3px rgba(0,0,0,.08)",
              }}
            >
              <GrokBotIcon size={72} />
            </span>
            <b style={{ fontSize: 16, marginTop: 4 }}>{bot.name}</b>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              @{bot.handle} · {bot.runs} runs
            </div>
            <div style={{ display: "inline-flex", gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 999, background: "#e6f4ea", color: "#137333", boxShadow: "0 0 0 1px #c8e6c9" }}>Active</span>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 999, background: "var(--card)", boxShadow: "0 1px 3px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.06)" }}>Playful</span>
            </div>
            {/* mobile back/forth pills — visible only on ≤690, URL-driven */}
            <div className="bot-mobile-tabs" style={{ marginTop: 12, gap: 6, padding: 3, borderRadius: 999, background: "var(--soft)", boxShadow: "0 1px 3px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.04)" }}>
              <button
                onClick={handleTabProfile}
                style={{
                  flex: 1,
                  height: 28,
                  borderRadius: 999,
                  background: mobileTab === "profile" ? "var(--card)" : "transparent",
                  color: mobileTab === "profile" ? "var(--ink)" : "var(--muted)",
                  fontSize: 13,
                  fontWeight: 500,
                  boxShadow: mobileTab === "profile" ? "0 1px 3px rgba(0,0,0,.08)" : "none",
                  transition: "background .2s, color .2s, box-shadow .2s",
                }}
              >
                Profile
              </button>
              <button
                onClick={handleTabChat}
                style={{
                  flex: 1,
                  height: 28,
                  borderRadius: 999,
                  background: mobileTab === "chat" ? "var(--card)" : "transparent",
                  color: mobileTab === "chat" ? "var(--ink)" : "var(--muted)",
                  fontSize: 13,
                  fontWeight: 500,
                  boxShadow: mobileTab === "chat" ? "0 1px 3px rgba(0,0,0,.08)" : "none",
                  transition: "background .2s, color .2s, box-shadow .2s",
                }}
              >
                Chat
              </button>
            </div>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16, minHeight: 0 }}>
            <p style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.6 }}>{bot.description}</p>
            <div>
              <h4 style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.4, color: "var(--muted)", marginBottom: 8 }}>TOOLS · {bot.tools.length}</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {bot.tools.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "var(--card)",
                      boxShadow: "0 1px 3px rgba(0,0,0,.06), 0 4px 12px -4px rgba(0,0,0,.08)",
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: t.connected ? "var(--soft)" : "var(--card)",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12,
                        boxShadow: "0 1px 3px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.06)",
                      }}
                    >
                      {t.icon}
                    </span>
                    <b style={{ fontSize: 13, flex: 1 }}>{t.name}</b>
                    <span style={{ width: 8, height: 8, borderRadius: 4, background: t.connected ? "#18a957" : "#d6d6d6", boxShadow: t.connected ? "0 0 0 1px rgba(24,169,87,.2)" : "none" }} />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.4, color: "var(--muted)", marginBottom: 8 }}>AUTOMATIONS · {bot.automations.length}</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {bot.automations.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "var(--card)",
                      boxShadow: "0 1px 3px rgba(0,0,0,.06), 0 4px 12px -4px rgba(0,0,0,.08)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <b style={{ fontSize: 13 }}>{a.name}</b>
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      {a.trigger} · {a.runs} runs {a.active ? "• Active" : "• Paused"}
                    </small>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={handleOpenChat}
              style={{ marginTop: "auto", height: 36, borderRadius: 10, background: "var(--ink)", color: "var(--card)", fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,.12)" }}
            >
              {isMobile ? (mobileTab === "chat" ? "Back to profile" : "Open chat") : `Open chat with ${bot.name}`}
            </button>
          </div>
        </div>
        {/* right: same BotChat — tailored copy of Chat */}
        <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--soft)" }}>
          {chat ? (
            <div style={{ flex: 1, minHeight: 0, display: "flex" }} className="bot-chat-embed">
              {chat}
            </div>
          ) : (
            <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 16, color: "var(--muted)", fontSize: 13 }}>No chat — pass Chat via prop</div>
          )}
        </div>
      </div>
    </section>
  );
}
