"use client";
import { GrokBotIcon } from "@/components/sidebar/Sidebar.sub";
import type { Bot } from "./types";

export function BotDetail({
  bot,
  onBack,
  onOpenChat,
  chat,
}: {
  bot: Bot;
  onBack: () => void;
  onOpenChat: () => void;
  chat?: React.ReactNode;
}) {
  return (
    <section className="aip-card aip-app bot-detail" aria-label={`Bot ${bot.name}`} style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, overflow: "hidden" }}>
      <div className="aip-main" style={{ display: "flex", gap: 0, minHeight: 0, flex: 1, overflow: "hidden" }}>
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
              borderBottom: "none",
              boxShadow: "0 1px 0 rgba(0,0,0,.06), 0 4px 12px -8px rgba(0,0,0,.08)",
              background: "var(--card)",
              zIndex: 1,
            }}
          >
            <button className="aip-tg" onClick={onBack} aria-label="Back to bots" style={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1), 0 0 0 1px rgba(0,0,0,.06)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <span className="aip-crumb">
              <b>{bot.name}</b> <small style={{ color: "var(--muted)" }}>· @{bot.handle}</small>
            </span>
            <span className="aip-sp" />
            <button className="aip-tg" onClick={onOpenChat} title="Open chat" style={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1), 0 0 0 1px rgba(0,0,0,.06)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
                <path d="M12 8.5v3.5l2.2 1.4" />
              </svg>
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16, minHeight: 0 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "var(--soft)",
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden",
                  boxShadow: "0 1px 3px rgba(0,0,0,.08)",
                }}
              >
                <GrokBotIcon size={56} />
              </span>
              <div>
                <b style={{ fontSize: 16 }}>{bot.name}</b>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  @{bot.handle} · {bot.runs} runs
                </div>
                <div style={{ marginTop: 4, display: "inline-flex", gap: 6 }}>
                  <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 999, background: "#e6f4ea", color: "#137333", boxShadow: "0 0 0 1px #c8e6c9" }}>Active</span>
                  <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 999, background: "var(--card)", boxShadow: "0 1px 3px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.06)" }}>Playful</span>
                </div>
              </div>
            </div>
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
              onClick={onOpenChat}
              style={{ marginTop: "auto", height: 36, borderRadius: 10, background: "var(--ink)", color: "var(--card)", fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,.12)" }}
            >
              Open chat with {bot.name}
            </button>
          </div>
        </div>
        {/* right: same Chat as main — exported here, its own header visible */}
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
