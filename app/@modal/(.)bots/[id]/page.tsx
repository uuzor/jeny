// @ts-nocheck
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppState } from "@/lib/app-context";
import { BotDetail } from "@/components/bots/BotDetail";
import { Chat } from "@/components/chat/Chat";
import { SUGGESTIONS } from "@/lib/constants";

export default function InterceptedBotModal() {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && last !== "bots") setId(last);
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
    setIsThinking,
  } = useAppState() as any;

  const b = (id ? bots.find((x) => x.id === id) : null) || bots[0];
  if (!b) return null;
  if (!id) return null;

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
      onToggleHist={() => setShowHist((v) => !v)}
      onToggleMemory={() => setMemory((v) => !v)}
      onToggleBig={() => {}}
      onToggleMore={() => setShowMore((v) => !v)}
      onSelectHist={(m) => {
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
        showToast("Done");
        setShowTools(false);
      }}
      onToggleMic={() => setMic((v) => !v)}
      onSend={handleSend}
      onStop={() => setIsThinking(false)}
      onWidgetClose={handleWidgetClose}
      onWidgetSend={handleWidgetSend}
    />
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        display: "grid",
        placeItems: "center",
        background: "rgba(22,22,22,.18)",
        backdropFilter: "blur(2px)",
        padding: 16,
      }}
      onClick={() => router.back()}
    >
      <div
        style={{ width: "min(1100px, 96vw)", height: "min(86vh, 800px)", overflow: "hidden", borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,.18)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <BotDetail bot={b} onBack={() => router.back()} onOpenChat={() => router.push(`/chat?bot=${b.id}`)} chat={botChat} />
      </div>
    </div>
  );
}
