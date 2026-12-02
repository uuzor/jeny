// @ts-nocheck
"use client";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppState } from "@/lib/app-context";
import { Chat } from "@/components/chat/Chat";
import { BotChat } from "@/components/bots/BotChat";
import { INITIAL, SUGGESTIONS } from "@/lib/constants";

function ChatSlotInner() {
  const search = useSearchParams();
  const router = useRouter();
  const [pathBotId, setPathBotId] = useState<string | null>(null);
  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    if (parts[0] === "bots" && parts[1]) setPathBotId(parts[1]);
    const onPop = () => {
      const p = window.location.pathname.split("/").filter(Boolean);
      setPathBotId(p[0] === "bots" && p[1] ? p[1] : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const botId = search.get("bot") || pathBotId;
  const {
    messages,
    isThinking,
    input,
    files,
    quote,
    memory,
    big,
    closed,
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
    title,
    bodyRef,
    taRef,
    fileRef,
    bots,
    setMessages,
    setInput,
    setFiles,
    setQuote,
    setMemory,
    setBig,
    setClosed,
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

  const bot = botId ? (bots as any).find((b: any) => b.id === botId) : null;
  if (bot) {
    // use BotChat design for bot — separate file, tailored
    return (
      <BotChat
        bot={bot}
        title={`Chat with ${bot.name}`}
        messages={messages}
        isThinking={isThinking}
        input={input}
        files={files}
        quote={quote}
        memory={memory}
        big={big}
        closed={closed}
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
        bodyRef={bodyRef}
        taRef={taRef}
        fileRef={fileRef}
        onPreviewFile={setPreviewFile}
        onToggleHist={() => setShowHist((v) => !v)}
        onToggleMemory={() => setMemory((v) => !v)}
        onToggleBig={() => setBig((v) => !v)}
        onToggleMore={() => setShowMore((v) => !v)}
        onSelectHist={(m) => {
          showToast(`Switched to ${m}`);
          setShowHist(false);
        }}
        onNewChat={() => {
          setMessages(INITIAL.slice(0, 2) as any);
          showToast("New chat started");
        }}
        onClear={() => {
          setMessages([]);
          setShowMore(false);
          showToast("Chat cleared");
        }}
        onToast={showToast}
        onShowBoard={() => {
          // back to profile on mobile, board on desktop
          if (window.innerWidth <= 690) router.push(`/app/bots/${bot.id}`);
          else router.push("/app");
        }}
        onClose={() => setClosed(true)}
        onOpen={() => setClosed(false)}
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
          setTimeout(() => taRef.current?.focus(), 0);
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
  }
  const chatTitle = title;

  return (
    <Chat
      title={chatTitle}
      messages={messages}
      isThinking={isThinking}
      input={input}
      files={files}
      quote={quote}
      memory={memory}
      big={big}
      closed={closed}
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
      bodyRef={bodyRef}
      taRef={taRef}
      fileRef={fileRef}
      onPreviewFile={setPreviewFile}
      onToggleHist={() => setShowHist((v) => !v)}
      onToggleMemory={() => setMemory((v) => !v)}
      onToggleBig={() => setBig((v) => !v)}
      onToggleMore={() => setShowMore((v) => !v)}
      onSelectHist={(m) => {
        showToast(`Switched to ${m}`);
        setShowHist(false);
      }}
      onNewChat={() => {
        // INITIAL is inside handle? For now clear
        setMessages((prev) => prev.slice(0, 2));
        showToast("New chat started");
      }}
      onClear={() => {
        setMessages([]);
        setShowMore(false);
        showToast("Chat cleared");
      }}
      onToast={showToast}
      onShowBoard={() => {
        // on mobile, board toggle is handled in ShellChrome
        const el = document.querySelector<HTMLElement>(".chat-wrap");
        el?.scrollIntoView({ behavior: "smooth" });
      }}
      onClose={() => setClosed(true)}
      onOpen={() => setClosed(false)}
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
        setTimeout(() => taRef.current?.focus(), 0);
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
}

export default function ChatSlot() {
  return (
    <Suspense fallback={<div style={{ padding: 24, color: "var(--muted)" }}>Loading chat…</div>}>
      <ChatSlotInner />
    </Suspense>
  );
}
