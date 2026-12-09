"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme/ThemeProvider";
import { TOOL_REGISTRY } from "@/lib/tools-registry";
import { signOutAction } from "@/app/actions";

type SessionData = { ok: true; user: { id: string; email: string | null; name: string | null; image: string | null }; isNew: boolean };
type ToolRow = { id: string; name: string; integration: string; connected: boolean; enabled: boolean };
type MemoryPage = { id: string; subject: string; title: string; updated_at: string; facts: { id: string; fact: string; source: string; subject: string | null }[] };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return (await res.json()) as T;
}

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "appearance", label: "Appearance" },
  { id: "memory", label: "Memory" },
  { id: "connections", label: "Connections & tools" },
  { id: "mcp", label: "MCP servers" },
  { id: "models", label: "Models & keys" },
  { id: "danger", label: "Danger zone" },
] as const;

function Ico({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const [filter, setFilter] = useState("");
  const [name, setName] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("profile");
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
  const factCount = (memory.data?.pages ?? []).reduce((n, p) => n + p.facts.length, 0);
  const connectedCount = (tools.data?.tools ?? []).filter((t) => t.connected).length;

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
      if (prev) {
        queryClient.setQueryData(["tools"], { ...prev, tools: prev.tools.map((t) => (t.id === id ? { ...t, enabled } : t)) });
      }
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
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["memory"] });
      void queryClient.invalidateQueries({ queryKey: ["session"] });
    },
    onSuccess: () => showToast("Fact deleted"),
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

  const scrollTo = (id: string) => {
    setActiveSection(id);
    document.getElementById(`st-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const visibleSections = SECTIONS.filter((s) => s.label.toLowerCase().includes(filter.trim().toLowerCase()));
  const pages = memory.data?.pages ?? [];
  const initial = (user?.name || user?.email || "J").trim().charAt(0).toUpperCase();

  return (
    <div className="st">
      {/* icon rail */}
      <nav className="st-rail" aria-label="JenyAI">
        <span className="st-logo" aria-hidden>
          J<i>.</i>
        </span>
        <Link className="st-rb" href="/app/chat" aria-label="Chat">
          <Ico d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
          <span className="tip">Chat</span>
        </Link>
        <Link className="st-rb" href="/app" aria-label="Board">
          <Ico d="M3 5h18M3 12h18M3 19h18" />
          <span className="tip">Board</span>
        </Link>
        <span className="st-rb on" aria-label="Settings" aria-current="page">
          <Ico d="M12 15.5V16M12 8v.5M15.5 12H16M8 12h.5M14.8 14.8l.4.4M9.2 9.2l-.4-.4M14.8 9.2l-.4-.4M9.2 14.8l-.4.4" />
          <span className="tip">Settings</span>
        </span>
        <div style={{ flex: 1 }} />
        <span className="st-rb" aria-label={user?.email ?? "Account"} title={user?.email ?? undefined}>
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" width={28} height={28} style={{ borderRadius: 9999 }} referrerPolicy="no-referrer" />
          ) : (
            <span style={{ fontWeight: 600 }}>{initial}</span>
          )}
          <span className="tip">{user?.email ?? "Account"}</span>
        </span>
      </nav>

      {/* section panel */}
      <aside className="st-panel">
        <div className="st-ph">
          Settings
          <span className="grow" />
          <Link className="st-ib" href="/app" aria-label="Back to app">
            <Ico d="M6 6l12 12M18 6L6 18" size={14} />
          </Link>
        </div>
        <div className="st-search">
          <Ico d="M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5 20 20" size={17} />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter settings" aria-label="Filter settings" />
        </div>
        <nav className="st-tree" aria-label="Settings sections">
          <div className="st-sec-label">General</div>
          {visibleSections.slice(0, 2).map((s) => (
            <button key={s.id} type="button" className={`st-row${activeSection === s.id ? " on" : ""}`} onClick={() => scrollTo(s.id)}>
              <span className="nm">{s.label}</span>
            </button>
          ))}
          <div className="st-sec-label">Your data &amp; agent</div>
          {visibleSections.slice(2).map((s) => (
            <button key={s.id} type="button" className={`st-row${activeSection === s.id ? " on" : ""}`} onClick={() => scrollTo(s.id)}>
              <span className="nm">{s.label}</span>
              {s.id === "memory" && <span className="ct">{factCount}</span>}
              {s.id === "connections" && <span className="ct">{connectedCount}/{(tools.data?.tools ?? []).length || 3}</span>}
            </button>
          ))}
        </nav>
      </aside>

      {/* main */}
      <div className="st-main">
        <div className="st-top">
          <div className="st-crumb">
            <span style={{ color: "#8a8a8a" }}>Settings</span>
            <span className="sep">/</span>
            <span className="cur">{SECTIONS.find((s) => s.id === activeSection)?.label ?? "Profile"}</span>
          </div>
          <span className="grow" />
          <button type="button" className="st-btn sec" onClick={exportMemory}>
            Export memory
          </button>
          <button type="button" className="st-btn pri" onClick={() => signOutAction()}>
            Sign out
          </button>
        </div>

        <div className="st-body">
          <h1 className="st-h" style={{ display: "none" }}>
            Settings
          </h1>

          <section id="st-profile" aria-label="Profile">
            <h2 className="st-h">
              Profile <small>how Jeny addresses you</small>
            </h2>
            <div className="st-card">
              <h3>Display name</h3>
              <p className="sub">Used in greetings and memory. Your sign-in email never changes.</p>
              <div className="st-field">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={80} aria-label="Display name" />
                <input value={user?.email ?? ""} readOnly aria-label="Email" tabIndex={-1} />
                <button
                  type="button"
                  className="st-btn pri"
                  disabled={saveName.isPending || !name.trim() || name.trim() === (user?.name ?? "").trim()}
                  onClick={() => saveName.mutate()}
                >
                  {saveName.isPending ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          </section>

          <section id="st-appearance" aria-label="Appearance">
            <h2 className="st-h">
              Appearance <small>light, dark, or follow your system</small>
            </h2>
            <div className="st-card">
              <h3>Theme</h3>
              <p className="sub">Applies everywhere in JenyAI.</p>
              <div className="st-seg" role="group" aria-label="Theme">
                {(["light", "dark", "system"] as const).map((t) => (
                  <button key={t} type="button" className={theme === t ? "on" : ""} aria-pressed={theme === t} onClick={() => setTheme(t)}>
                    {t[0].toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section id="st-memory" aria-label="Memory">
            <h2 className="st-h">
              Memory <small>{factCount} facts · only yours, always sourced</small>
            </h2>
            <div className="st-card">
              <h3>What Jeny remembers</h3>
              <p className="sub">Delete anything here and it leaves every future answer. Export lives in the top bar.</p>
              {memory.isPending ? (
                <p className="st-empty">Loading memory…</p>
              ) : pages.length === 0 ? (
                <p className="st-empty">Nothing saved yet. Tell Jeny “remember that…” in chat and it lands here.</p>
              ) : (
                pages.map((p) =>
                  p.facts.length === 0 ? null : (
                    <div key={p.id} style={{ marginBottom: 12 }}>
                      <div className="st-sec-label">{p.subject}</div>
                      {p.facts.map((f) => (
                        <div key={f.id} className="st-fact">
                          <span className="tx">{f.fact}</span>
                          {f.source ? <span className="src">{f.source}</span> : null}
                          <button
                            type="button"
                            aria-label={`Delete fact: ${f.fact.slice(0, 40)}`}
                            disabled={deleteFact.isPending && deleteFact.variables === f.id}
                            onClick={() => deleteFact.mutate(f.id)}
                          >
                            <Ico d="M6 6l12 12M18 6L6 18" size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ),
                )
              )}
            </div>
          </section>

          <section id="st-connections" aria-label="Connections and tools">
            <h2 className="st-h">
              Connections &amp; tools <small>{connectedCount} connected</small>
            </h2>
            <div className="st-card">
              <h3>Per-chat tools</h3>
              <p className="sub">
                Read tools run only when enabled <em>and</em> connected. Writes always wait for an approval card.
              </p>
              {tools.isPending ? (
                <p className="st-empty">Loading tools…</p>
              ) : (
                <div className="st-list">
                  {(tools.data?.tools ?? []).map((t) => (
                    <div key={t.id} className="st-item">
                      <span className="logo" aria-hidden>
                        {toolName(t.id).charAt(0)}
                      </span>
                      <span className="t">
                        <b>{toolName(t.id)}</b>
                        <span>
                          {t.integration} · {toolList(t.id).join(", ")}
                        </span>
                      </span>
                      <span className={`st-dot${t.connected ? "" : " off"}`}>
                        <i aria-hidden />
                        {t.connected ? "Connected" : "Not connected"}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={t.enabled}
                        aria-label={`Enable ${toolName(t.id)}`}
                        className={`st-sw${t.enabled ? " on" : ""}`}
                        disabled={toggleTool.isPending && toggleTool.variables?.id === t.id}
                        onClick={() => toggleTool.mutate({ id: t.id, enabled: !t.enabled })}
                      />
                    </div>
                  ))}
                </div>
              )}
              <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>
                Connect accounts from Chat → Tools. The connect flow UI plugs in here next.
              </p>
            </div>
          </section>

          <section id="st-mcp" aria-label="MCP servers">
            <h2 className="st-h">
              MCP servers <small>collective memory &amp; built-ins</small>
            </h2>
            <div className="st-card">
              <h3>Servers</h3>
              <p className="sub">External tool servers Jeny can call. Built-in memory is always on and never leaves your account.</p>
              <div className="st-list">
                <div className="st-item">
                  <span className="logo" aria-hidden>
                    <Ico d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" size={18} />
                  </span>
                  <span className="t">
                    <b>Private memory</b>
                    <span>Local · memory_search, memory_save · pgvector + Superlinked rerank</span>
                  </span>
                  <span className="st-dot">
                    <i aria-hidden />
                    Always on
                  </span>
                  <span className="st-badge">Built-in</span>
                </div>
                <div className="st-item">
                  <span className="logo" aria-hidden>
                    <Ico d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 21h8" size={18} />
                  </span>
                  <span className="t">
                    <b>Meko collective memory</b>
                    <span>Remote MCP · shared knowledge across households</span>
                  </span>
                  <span className="st-dot err">
                    <i aria-hidden />
                    Token invalid
                  </span>
                  <span className="st-badge">Remote</span>
                </div>
              </div>
              <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>
                Custom MCP servers arrive with the connections UI — paste a URL/secret there, never in chat.
              </p>
            </div>
          </section>

          <section id="st-models" aria-label="Models and keys">
            <h2 className="st-h">
              Models &amp; keys <small>via Superlinked · caps stay in provider consoles</small>
            </h2>
            <div className="st-card">
              <h3>Routing</h3>
              <p className="sub">Cheap by default, verified by a second pass. Frontier only escalates when a job is flagged complex.</p>
              <div className="st-list">
                {[
                  ["Planner", "zai-org/GLM-5.3-Flash", "reasoning + tool calls"],
                  ["Classifier · verifier · proposer", "deepseek-ai/DeepSeek-V4.1-Flash", "fast structured passes"],
                  ["Embeddings", "Snowflake/arctic-embed-l-v2 · 1024-dim", "private memory"],
                  ["Reranker", "Qwen/Qwen3-Reranker-0.6B", "memory recall"],
                ].map(([role, model, note]) => (
                  <div key={role} className="st-item">
                    <span className="logo" aria-hidden>
                      <Ico d="M12 3l1.8 4.8L18.5 9l-4.7 1.2L12 15l-1.8-4.8L5.5 9l4.7-1.2z" size={18} />
                    </span>
                    <span className="t">
                      <b>{role}</b>
                      <span>
                        {model} · {note}
                      </span>
                    </span>
                    <span className="st-badge">Superlinked</span>
                  </div>
                ))}
              </div>
              <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>
                Bring-your-own-key lands with the connections UI. Keys are never stored in the browser.
              </p>
            </div>
          </section>

          <section id="st-danger" aria-label="Danger zone">
            <h2 className="st-h">
              Danger zone <small>irreversible, deliberately boring</small>
            </h2>
            <div className="st-card">
              <h3>Delete all memory</h3>
              <p className="sub">Removes every fact and page Jeny remembers about you. Jobs and approvals stay for your records.</p>
              {confirmWipe ? (
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13.5 }}>Really wipe {factCount} facts?</span>
                  <button type="button" className="st-btn danger" disabled={wipeMemory.isPending} onClick={() => wipeMemory.mutate()}>
                    {wipeMemory.isPending ? "Wiping…" : "Yes, wipe it"}
                  </button>
                  <button type="button" className="st-btn sec" onClick={() => setConfirmWipe(false)}>
                    Keep memory
                  </button>
                </div>
              ) : (
                <button type="button" className="st-btn danger" onClick={() => setConfirmWipe(true)}>
                  Delete all memory
                </button>
              )}
              <div style={{ height: 18 }} />
              <h3>Sign out</h3>
              <p className="sub">Ends this browser session. Your data stays put.</p>
              <button type="button" className="st-btn sec" onClick={() => signOutAction()}>
                Sign out
              </button>
            </div>
          </section>
        </div>
      </div>

      {toast && <div className="st-toast" role="status">{toast}</div>}
    </div>
  );
}
