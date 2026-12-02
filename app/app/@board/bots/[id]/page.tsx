// @ts-nocheck
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppState } from "@/lib/app-context";
import { BotDetail } from "@/components/bots/BotDetail";
import { BotChat } from "@/components/bots/BotChat";
import { INITIAL, SUGGESTIONS } from "@/lib/constants";

export default function BotDetailSlot() {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    const botIdx = parts.indexOf("bots");
    const maybeId = botIdx !== -1 ? parts[botIdx + 1] : null;
    if (maybeId && maybeId !== "profile") setId(maybeId);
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
    setIsThinking,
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
  } = useAppState();

  const b = (id ? bots.find((x) => x.id === id) : null) || bots[0];
  if (!b) return <div style={{ padding: 24 }}>Bot not found</div>;
  if (!id) return <div style={{ padding: 24, color: "var(--muted)" }}>Loading…</div>;

  const botChat = (
    <BotChat
      bot={b}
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
      onToggleHist={() => setShowHist((v) => !v)}
      onToggleMemory={() => setMemory((v) => !v)}
      onToggleBig={() => {}}
      onToggleMore={() => setShowMore((v) => !v)}
      onSelectHist={(m) => {
        showToast(`Switched to ${m}`);
        setShowHist(false);
      }}
      onNewChat={() => {
        setMessages(INITIAL.slice(0, 2));
        showToast("New chat started");
      }}
      onClear={() => {
        setMessages([]);
        setShowMore(false);
        showToast("Chat cleared");
      }}
      onToast={showToast}
      onShowBoard={() => router.push("/app")}
      onClose={() => {}}
      onOpen={() => {}}
      onToggleTrail={toggleTrail}
      onToggleSearch={(id) => setSearchOpen((p) => ({ ...p, [id]: !(p[id] ?? true) }))}
      onQuote={setQuote as any}
      onBodyClick={() => {
        setShowHist(false);
        setShowMore(false);
        setShowModel(false);
        setShowTools(false);
      }}
      onSelectSug={(i) => {
        setInput(SUGGESTIONS[i]);
        setTimeout(() => botTaRef.current?.focus(), 0);
      }}
      onHoverSug={setActiveSug}
      onToggleGrip={() => setSugOpen((v) => !v)}
      onClearQuote={() => setQuote(null)}
      onRemoveFile={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))}
      onInput={onInput}
      onKeyDown={handleKeyDown}
      onAttach={() => fileRef.current?.click()}
      onFilesPicked={onFilesPicked}
      onToggleModel={() => setShowModel((v) => !v)}
      onSelectModel={(m) => {
        setModel(m);
        setShowModel(false);
        showToast(`Switched to ${m}`);
      }}
      onToggleWeb={() => {
        setWeb((v) => !v);
        showToast(web ? "Web search off" : "Web search on");
      }}
      onToggleTools={() => setShowTools((v) => !v)}
      onTool={(t) => {
        showToast(t === "Summarise the chat" ? "Summarised the chat" : t === "Translate the last answer" ? "Translation ready" : "Made it shorter");
        setShowTools(false);
      }}
      onToggleMic={() => setMic((v) => !v)}
      onSend={handleSend}
      onStop={() => setIsThinking(false)}
      onWidgetClose={handleWidgetClose}
      onWidgetSend={handleWidgetSend}
    />
  );

  return <BotDetail bot={b} onBack={() => router.push("/app/bots")} onOpenChat={() => router.push(`/app/bots/${b.id}/profile`)} chat={botChat} initialTab="chat" />;
}
