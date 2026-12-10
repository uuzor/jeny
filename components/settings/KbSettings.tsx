"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme/ThemeProvider";
import { TOOL_REGISTRY } from "@/lib/tools-registry";
import { signOutAction } from "@/app/actions";

// Full-screen settings replicating settings.html (the kb kit): icon rail,
// section panel with search + segmented groups, main topbar + body.
// Every tab is one function bound to a live API; only the active tab renders.

type SessionData = { ok: true; user: { id: string; email: string | null; name: string | null; image: string | null }; isNew: boolean };
type ToolRow = { id: string; name: string; integration: string; connected: boolean; enabled: boolean };
type MemoryPage = { id: string; subject: string; title: string; facts: { id: string; fact: string; source: string }[] };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return (await res.json()) as T;
}

const TABS = [
  { id: "profile", label: "Profile", group: "general" },
  { id: "appearance", label: "Appearance", group: "general" },
  { id: "memory", label: "Memory", group: "agent" },
  { id: "connections", label: "Connections & tools", group: "agent" },
  { id: "mcp", label: "MCP servers", group: "agent" },
  { id: "models", label: "Models & keys", group: "agent" },
  { id: "danger", label: "Danger zone", group: "agent" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Ico({ d, size = 19 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function KbSettings() {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<TabId>("profile");
  const [group, setGroup] = useState<"general" | "agent">("general");
  const [filter, setFilter] = useState("");
  const [shut, setShut] = useState(false);
  const [name, setName] = useState("");
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const nameSeededRef = useRef(false);

  const showToast = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 2400);
  };

  const session = useQuery({ queryKey: ["session"], queryFn: () => getJson<SessionData>("/api/session"), staleTime: 60_000, retry: false });
  const tools = useQuery({ queryKey: ["tools"], queryFn: () => getJson<{ ok: true; tools: ToolRow[] }>("/api/tools"), staleTime: 10_000 });
  const memory = useQuery({ queryKey: ["memory"], queryFn: () => getJson<{ ok: true; pages: MemoryPage[] }>("/api/memory"), staleTime: 10_000 });

  const user = session.data?.user;
  useEffect(() => {
    if (user && !nameSeededRef.current) {
      nameSeededRef.current = true;
      setName(user.name ?? "");
    }
  }, [user]);

  const toolName = (id: string) => TOOL_REGISTRY.find((t) => t.id === id)?.name ?? id;
  const toolList = (id: string) => TOOL_REGISTRY.find((t) => t.id === id)?.tools ?? [];
  const pages = memory.data?.pages ?? [];
  const facts = pages.flatMap((p) => p.facts.map((f) => ({ ...f, subject: p.subject })));
  const toolRows = tools.data?.tools ?? [];
  const connectedCount = toolRows.filter((t) => t.connected).length;

  const saveName = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) throw new Error("save failed");
      return res.json();
    },
    onSuccess: () => {
      showToast("Name saved");
      void queryClient.invalidateQueries({ queryKey: ["session"] });
    },
    onError: () => showToast("Couldn't save — try again"),
  });

  const toggleTool = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const res = await fetch("/api/tools/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ toolId: id, enabled }),
      });
      if (!res.ok) throw new Error("toggle failed");
      return res.json();
    },
    onMutate: async ({ id, enabled }) => {
      await queryClient.cancelQueries({ queryKey: ["tools"] });
      const prev = queryClient.getQueryData<{ ok: true; tools: ToolRow[] }>(["tools"]);
      if (prev) queryClient.setQueryData(["tools"], { ...prev, tools: prev.tools.map((t) => (t.id === id ? { ...t, enabled } : t)) });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["tools"], ctx.prev);
      showToast("Couldn't update that tool");
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["tools"] }),
  });

  const deleteFact = useMutation({
    mutationFn: async (factId: string) => {
      const res = await fetch(`/api/memory/facts/${factId}`, { method: "DELETE", credentials: "same-origin" });
      if (!res.ok) throw new Error("delete failed");
      return res.json();
    },
    onMutate: async (factId) => {
      await queryClient.cancelQueries({ queryKey: ["memory"] });
      const prev = queryClient.getQueryData<{ ok: true; pages: MemoryPage[] }>(["memory"]);
      if (prev) {
        queryClient.setQueryData(["memory"], {
          ...prev,
          pages: prev.pages.map((p) => ({ ...p, facts: p.facts.filter((f) => f.id !== factId) })),
        });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["memory"], ctx.prev);
      showToast("Couldn't delete that fact");
    },
    onSuccess: () => showToast("Fact deleted"),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["memory"] });
      void queryClient.invalidateQueries({ queryKey: ["session"] });
    },
  });

  const wipeMemory = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/memory", { method: "DELETE", credentials: "same-origin" });
      if (!res.ok) throw new Error("wipe failed");
      return res.json();
    },
    onSuccess: () => {
      showToast("Memory wiped");
      setConfirmWipe(false);
      void queryClient.invalidateQueries({ queryKey: ["memory"] });
      void queryClient.invalidateQueries({ queryKey: ["session"] });
    },
    onError: () => showToast("Couldn't wipe memory — try again"),
  });

  const exportMemory = async () => {
    try {
      const data = await getJson<{ ok: true; pages: MemoryPage[] }>("/api/memory");
      const blob = new Blob([JSON.stringify(data.pages, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "jenyai-memory.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Export failed — try again");
    }
  };

  const pickTab = (id: TabId) => {
    setTab(id);
    const g = TABS.find((t) => t.id === id)?.group;
    if (g) setGroup(g);
  };

  const visibleTabs = TABS.filter(
    (t) => t.group === group && t.label.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const crumbFor: Record<TabId, string> = {
    profile: "Profile",
    appearance: "Appearance",
    memory: "Memory",
    connections: "Connections & tools",
    mcp: "MCP servers",
    models: "Models & keys",
    danger: "Danger zone",
  };

  return (
    <div className={`kb${shut ? " pshut" : ""}`}>
      {/* rail */}
      <nav className="kb-rail" aria-label="JenyAI">
        <span className="kb-logo" aria-hidden>
          J<i>.</i>
        </span>
        <Link className="kb-rb" href="/app" aria-label="Home">
          <Ico d="M3 10.5 12 3l9 7.5M5 9v11h14V9" />
          <span className="tip">Home</span>
        </Link>
        <Link className="kb-rb" href="/app/chat" aria-label="Chat">
          <Ico d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
          <span className="tip">Chat</span>
        </Link>
        <Link className="kb-rb" href="/app" aria-label="Board">
          <Ico d="M3 5h18M3 12h18M3 19h18" />
          <span className="tip">Board</span>
        </Link>
        <button type="button" className="kb-rb on" aria-label="Settings" aria-current="page" onClick={() => setShut((v) => !v)}>
          <Ico d="M12 15.5V16M12 8v.5M15.5 12H16M8 12h.5M14.8 14.8l.4.4M9.2 9.2l-.4-.4M14.8 9.2l-.4-.4M9.2 14.8l-.4.4" />
          <span className="tip">Settings</span>
        </button>
        <div style={{ flex: 1 }} />
        <span className="kb-rb" aria-label={user?.email ?? "Account"} title={user?.email ?? undefined}>
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" width={28} height={28} style={{ borderRadius: 9999 }} referrerPolicy="no-referrer" />
          ) : (
            <span style={{ fontWeight: 600 }}>{(user?.name || user?.email || "J").trim().charAt(0).toUpperCase()}</span>
          )}
          <span className="tip">{user?.email ?? "Account"}</span>
        </span>
      </nav>

      {/* panel */}
      <aside className="kb-panel" aria-label="Settings sections">
        <div className="kb-ph">
          Settings
          <span className="grow" />
          <Link className="kb-ib" href="/app" aria-label="Back to app">
            <Ico d="M6 6l12 12M18 6L6 18" size={14} />
          </Link>
        </div>
        <div className="kb-search">
          <Ico d="M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5 20 20" size={17} />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search settings" aria-label="Search settings" />
        </div>
        <div className="kb-seg" role="tablist" aria-label="Settings groups">
          <button type="button" role="tab" aria-selected={group === "general"} className={group === "general" ? "on" : ""} onClick={() => setGroup("general")}>
            General
          </button>
          <button type="button" role="tab" aria-selected={group === "agent"} className={group === "agent" ? "on" : ""} onClick={() => setGroup("agent")}>
            Agent &amp; data
          </button>
        </div>
        <nav className="kb-tree" aria-label="Settings">
          {visibleTabs.map((t) => (
            <div className="kb-node" key={t.id}>
              <button type="button" className={`kb-row${tab === t.id ? " on" : ""}`} aria-current={tab === t.id ? "page" : undefined} onClick={() => pickTab(t.id)}>
                <span className="nm">{t.label}</span>
                {t.id === "memory" && <span className="ct">{facts.length}</span>}
                {t.id === "connections" && <span className="ct">{connectedCount}/{toolRows.length || 3}</span>}
                {t.id === "mcp" && <span className="ct">1</span>}
              </button>
            </div>
          ))}
        </nav>
      </aside>

      {/* main */}
      <div className="kb-main">
        <div className="kb-top">
          <div className="kb-crumb">
            <span style={{ color: "var(--muted)" }}>Settings</span>
            <span className="sep">/</span>
            <span className="cur">{crumbFor[tab]}</span>
          </div>
          <span className="grow" />
          {tab === "memory" && (
            <button type="button" className="kb-btn sec" onClick={exportMemory}>
              Export
            </button>
          )}
          <button type="button" className="kb-btn sec" onClick={() => signOutAction()}>
            Sign out
          </button>
        </div>

        <div className="kb-body">
          {tab === "profile" && (
            <>
              <h1 className="kb-h">
                Profile <small>how Jeny addresses you</small>
              </h1>
              <div className="kb-card">
                <h3>Display name</h3>
                <p className="kb-sub">Used in greetings and memory. Your sign-in email never changes.</p>
                <div className="kb-field">
                  <input className="kb-inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={80} aria-label="Display name" />
                  <input className="kb-inp" value={user?.email ?? ""} readOnly aria-label="Email" tabIndex={-1} />
                  <button
                    type="button"
                    className="kb-btn pri"
                    disabled={saveName.isPending || !name.trim() || name.trim() === (user?.name ?? "").trim()}
                    onClick={() => saveName.mutate()}
                  >
                    {saveName.isPending ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "appearance" && (
            <>
              <h1 className="kb-h">
                Appearance <small>light, dark, or follow your system</small>
              </h1>
              <div className="kb-card">
                <h3>Theme</h3>
                <p className="kb-sub">Applies everywhere in JenyAI.</p>
                <div className="kb-seg" style={{ display: "inline-flex" }} role="group" aria-label="Theme">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button key={t} type="button" className={theme === t ? "on" : ""} aria-pressed={theme === t} onClick={() => setTheme(t)}>
                      {t[0].toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "memory" && (
            <>
              <h1 className="kb-h">
                Memory <small>{facts.length} facts · only yours, always sourced</small>
              </h1>
              {memory.isPending ? (
                <p className="kb-sub">Loading memory…</p>
              ) : facts.length === 0 ? (
                <div className="kb-card">
                  <p className="kb-sub" style={{ marginBottom: 0 }}>
                    Nothing saved yet. Tell Jeny “remember that…” in chat and it lands here.
                  </p>
                </div>
              ) : (
                <div className="kb-table">
                  <div className="kb-tr hd" style={{ gridTemplateColumns: "minmax(220px,2.2fr) 160px 130px 44px" }}>
                    <span>Fact</span>
                    <span>Source</span>
                    <span>Subject</span>
                    <span />
                  </div>
                  {facts.map((f) => (
                    <div key={f.id} className="kb-tr row" style={{ gridTemplateColumns: "minmax(220px,2.2fr) 160px 130px 44px" }}>
                      <span className="kb-fn">
                        <span title={f.fact}>{f.fact}</span>
                      </span>
                      <span style={{ color: "var(--muted)", fontSize: 13 }}>{f.source || "—"}</span>
                      <span style={{ color: "var(--muted)", fontSize: 13 }}>{f.subject}</span>
                      <button
                        type="button"
                        className="kb-xbtn"
                        aria-label={`Delete fact: ${f.fact.slice(0, 40)}`}
                        disabled={deleteFact.isPending && deleteFact.variables === f.id}
                        onClick={() => deleteFact.mutate(f.id)}
                      >
                        <Ico d="M6 6l12 12M18 6L6 18" size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "connections" && (
            <>
              <h1 className="kb-h">
                Connections &amp; tools <small>{connectedCount} connected</small>
              </h1>
              <div className="kb-card">
                <h3>Per-chat tools</h3>
                <p className="kb-sub">Read tools run only when enabled <em>and</em> connected. Writes always wait for an approval card.</p>
                {tools.isPending ? (
                  <p className="kb-sub">Loading tools…</p>
                ) : (
                  <div className="kb-table" style={{ border: 0 }}>
                    <div className="kb-tr hd" style={{ gridTemplateColumns: "minmax(200px,2fr) 180px 150px 70px" }}>
                      <span>Tool</span>
                      <span>Integration</span>
                      <span>Status</span>
                      <span>Enabled</span>
                    </div>
                    {toolRows.map((t) => (
                      <div key={t.id} className="kb-tr row" style={{ gridTemplateColumns: "minmax(200px,2fr) 180px 150px 70px" }}>
                        <span className="kb-fn">
                          <span>
                            <b style={{ fontWeight: 550 }}>{toolName(t.id)}</b>{" "}
                            <span style={{ color: "var(--muted)", fontSize: 12.5 }}>· {toolList(t.id).join(", ")}</span>
                          </span>
                        </span>
                        <span style={{ color: "var(--muted)", fontSize: 13 }}>{t.integration}</span>
                        <span className={`kb-dot${t.connected ? "" : " off"}`}>
                          <i aria-hidden />
                          {t.connected ? "Connected" : "Not connected"}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={t.enabled}
                          aria-label={`Enable ${toolName(t.id)}`}
                          className={`kb-sw${t.enabled ? " on" : ""}`}
                          disabled={toggleTool.isPending && toggleTool.variables?.id === t.id}
                          onClick={() => toggleTool.mutate({ id: t.id, enabled: !t.enabled })}
                        />
                      </div>
                    ))}
                  </div>
                )}
                <p className="kb-sub" style={{ marginTop: 12, marginBottom: 0 }}>
                  Connect accounts from Chat → Tools. The connect flow plugs in here next.
                </p>
              </div>
            </>
          )}

          {tab === "mcp" && (
            <>
              <h1 className="kb-h">
                MCP servers <small>collective memory &amp; built-ins</small>
              </h1>
              <div className="kb-table">
                <div className="kb-tr hd" style={{ gridTemplateColumns: "minmax(220px,2fr) 130px 170px 110px" }}>
                  <span>Server</span>
                  <span>Type</span>
                  <span>Status</span>
                  <span>Scope</span>
                </div>
                <div className="kb-tr row" style={{ gridTemplateColumns: "minmax(220px,2fr) 130px 170px 110px" }}>
                  <span className="kb-fn">
                    <span>
                      <b style={{ fontWeight: 550 }}>Private memory</b>{" "}
                      <span style={{ color: "var(--muted)", fontSize: 12.5 }}>· memory_search, memory_save · pgvector + Superlinked rerank</span>
                    </span>
                  </span>
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>Local</span>
                  <span className="kb-dot">
                    <i aria-hidden />
                    Always on
                  </span>
                  <span className="kb-badge" style={{ justifySelf: "start", width: "auto", height: 24, padding: "0 10px", borderRadius: 999, border: "1px solid var(--line)", color: "var(--muted)" }}>
                    Built-in
                  </span>
                </div>
                <div className="kb-tr row" style={{ gridTemplateColumns: "minmax(220px,2fr) 130px 170px 110px" }}>
                  <span className="kb-fn">
                    <span>
                      <b style={{ fontWeight: 550 }}>Meko collective memory</b>{" "}
                      <span style={{ color: "var(--muted)", fontSize: 12.5 }}>· shared knowledge across households</span>
                    </span>
                  </span>
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>Remote</span>
                  <span className="kb-dot err">
                    <i aria-hidden />
                    Token invalid
                  </span>
                  <span className="kb-badge" style={{ justifySelf: "start", width: "auto", height: 24, padding: "0 10px", borderRadius: 999, border: "1px solid var(--line)", color: "var(--muted)" }}>
                    Remote
                  </span>
                </div>
              </div>
              <p className="kb-sub" style={{ marginTop: 14 }}>
                Custom MCP servers arrive with the connections UI — secrets go there, never in chat.
              </p>
            </>
          )}

          {tab === "models" && (
            <>
              <h1 className="kb-h">
                Models &amp; keys <small>via Superlinked</small>
              </h1>
              <div className="kb-table">
                <div className="kb-tr hd" style={{ gridTemplateColumns: "minmax(200px,1.6fr) minmax(200px,2fr) 150px 120px" }}>
                  <span>Role</span>
                  <span>Model</span>
                  <span>Provider</span>
                  <span>Note</span>
                </div>
                {[
                  ["Planner", "zai-org/GLM-5.3-Flash", "reasoning + tool calls"],
                  ["Classifier · verifier · proposer", "deepseek-ai/DeepSeek-V4.1-Flash", "fast structured passes"],
                  ["Embeddings", "Snowflake/arctic-embed-l-v2 · 1024-dim", "private memory"],
                  ["Reranker", "Qwen/Qwen3-Reranker-0.6B", "memory recall"],
                ].map(([role, model, note]) => (
                  <div key={role} className="kb-tr row" style={{ gridTemplateColumns: "minmax(200px,1.6fr) minmax(200px,2fr) 150px 120px" }}>
                    <span className="kb-fn">
                      <span>{role}</span>
                    </span>
                    <span style={{ fontSize: 13 }}>{model}</span>
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>Superlinked</span>
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>{note}</span>
                  </div>
                ))}
              </div>
              <p className="kb-sub" style={{ marginTop: 14 }}>
                Cheap by default, verified by a second pass. Bring-your-own-key lands with the connections UI — keys are never stored in the browser.
              </p>
            </>
          )}

          {tab === "danger" && (
            <>
              <h1 className="kb-h">
                Danger zone <small>irreversible, deliberately boring</small>
              </h1>
              <div className="kb-card">
                <h3>Delete all memory</h3>
                <p className="kb-sub">Removes every fact and page Jeny remembers about you. Jobs and approvals stay for your records.</p>
                {confirmWipe ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 13.5 }}>Really wipe {facts.length} facts?</span>
                    <button type="button" className="kb-btn danger" disabled={wipeMemory.isPending} onClick={() => wipeMemory.mutate()}>
                      {wipeMemory.isPending ? "Wiping…" : "Yes, wipe it"}
                    </button>
                    <button type="button" className="kb-btn sec" onClick={() => setConfirmWipe(false)}>
                      Keep memory
                    </button>
                  </div>
                ) : (
                  <button type="button" className="kb-btn danger" onClick={() => setConfirmWipe(true)}>
                    Delete all memory
                  </button>
                )}
                <div style={{ height: 18 }} />
                <h3>Sign out</h3>
                <p className="kb-sub">Ends this browser session. Your data stays put.</p>
                <button type="button" className="kb-btn sec" onClick={() => signOutAction()}>
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {toast && (
        <div className="kb-toast" role="status" style={{ position: "fixed", left: "50%", bottom: 22, transform: "translateX(-50%)", zIndex: 90, background: "var(--pill)", color: "#fff", fontSize: 13, fontWeight: 500, padding: "10px 16px", borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,.2)" }}>
          {toast}
        </div>
      )}
    </div>
  );
}
