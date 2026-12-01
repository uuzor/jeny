// @ts-nocheck
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppState } from "@/lib/app-context";
import { BotDetail } from "@/components/bots/BotDetail";
import { Chat } from "@/components/chat/Chat";
import { SUGGESTIONS } from "@/lib/constants";

export default function BotDirectPage() {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    setId(parts[parts.length - 1] || null);
  }, []);
  const {
    bots,
    messages,
    isThinking,
    input,
    files,
    quote,
    memory,
    sugOpen,
    activeSug,
    trailOpen,
    searchOpen,
    model,
    showHist,
    showMore,
    showModel,
    showTools,
    web,
    mic,
    botBodyRef,
    botTaRef,
    fileRef,
    setMessages,
    setInput,
    setFiles,
    setQuote,
    setMemory,
    setShowHist,
    setShowMore,
    setShowModel,
    setShowTools,
    setWeb,
    setMic,
    setSugOpen,
    setActiveSug,
    setTrailOpen,
    setSearchOpen,
    setModel,
    showToast,
    setPreviewFile,
    handleSend,
    handleKeyDown,
    onFilesPicked,
    onInput,
    toggleTrail,
    handleWidgetClose,
    handleWidgetSend,
  } = useAppState() as any;

  const b = (id ? bots.find((x: any) => x.id === id) : null) || bots[0];
  if (!b) return <div style={{ padding: 24 }}>Bot not found</div>;
  if (!id) return <div style={{ padding: 24, color: "var(--muted)" }}>Loading…</div>;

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
      onToggleHist={() => setShowHist((v: boolean) => !v)}
      onToggleMemory={() => setMemory((v: boolean) => !v)}
      onToggleBig={() => {}}
      onToggleMore={() => setShowMore((v: boolean) => !v)}
      onSelectHist={(m: string) => {
        showToast(`Switched to ${m}`);
        setShowHist(false);
      }}
      onNewChat={() => {
        setMessages([]);
        showToast("New chat started");
      }}
      onClear={() => {
        setMessages([]);
        setShowMore(false);
        showToast("Chat cleared");
      }}
      onToast={showToast}
      onShowBoard={() => router.push("/")}
      onClose={() => {}}
      onOpen={() => {}}
      onToggleTrail={toggleTrail}
      onToggleSearch={(i: string) => setSearchOpen((p: any) => ({ ...p, [i]: !(p[i] ?? true) }))}
      onQuote={setQuote as any}
      onBodyClick={() => {
        setShowHist(false);
        setShowMore(false);
        setShowModel(false);
        setShowTools(false);
      }}
      onSelectSug={(i: number) => {
        setInput(SUGGESTIONS[i]);
        setTimeout(() => botTaRef.current?.focus(), 0);
      }}
      onHoverSug={setActiveSug}
      onToggleGrip={() => setSugOpen((v: boolean) => !v)}
      onClearQuote={() => setQuote(null)}
      onRemoveFile={(i: number) => setFiles((p: any) => p.filter((_: any, idx: number) => idx !== i))}
      onInput={onInput}
      onKeyDown={handleKeyDown}
      onAttach={() => fileRef.current?.click()}
      onFilesPicked={onFilesPicked}
      onToggleModel={() => setShowModel((v: boolean) => !v)}
      onSelectModel={(m: string) => {
        setModel(m);
        setShowModel(false);
        showToast(`Switched to ${m}`);
      }}
      onToggleWeb={() => {
        setWeb((v: boolean) => !v);
        showToast(web ? "Web search off" : "Web search on");
      }}
      onToggleTools={() => setShowTools((v: boolean) => !v)}
      onTool={(t: string) => {
        showToast("Done");
        setShowTools(false);
      }}
      onToggleMic={() => setMic((v: boolean) => !v)}
      onSend={handleSend}
      onStop={() => setIsThinking(false)}
      onWidgetClose={handleWidgetClose}
      onWidgetSend={handleWidgetSend}
    />
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: 16, display: "grid", placeItems: "center" }}>
      <div style={{ width: "min(1100px, 96vw)", height: "min(86vh, 800px)", overflow: "hidden", borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,.18)" }}>
        <BotDetail bot={b} onBack={() => router.push("/bots")} onOpenChat={() => router.push(`/chat?bot=${b.id}`)} chat={botChat} />
      </div>
    </div>
  );
}
