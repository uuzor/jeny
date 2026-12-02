"use client";
import { ChatBody } from "@/components/chat/body/ChatBody";
import { ChatFooter } from "@/components/chat/footer/ChatFooter";
import { GrokBotIcon } from "@/components/sidebar/Sidebar.sub";
import type { Msg } from "@/lib/types";
import type { Bot } from "./types";

export function BotChat({
  bot,
  title,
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
  bodyRef,
  taRef,
  fileRef,
  onPreviewFile,
  onToggleHist,
  onToggleMemory,
  onToggleBig,
  onToggleMore,
  onSelectHist,
  onNewChat,
  onClear,
  onToast,
  onShowBoard,
  onClose,
  onOpen,
  onToggleTrail,
  onToggleSearch,
  onQuote,
  onBodyClick,
  onSelectSug,
  onHoverSug,
  onToggleGrip,
  onClearQuote,
  onRemoveFile,
  onInput,
  onKeyDown,
  onAttach,
  onFilesPicked,
  onToggleModel,
  onSelectModel,
  onToggleWeb,
  onToggleTools,
  onTool,
  onToggleMic,
  onSend,
  onStop,
  onWidgetClose,
  onWidgetSend,
}: {
  bot: Bot;
  title: string;
  messages: Msg[];
  isThinking: boolean;
  input: string;
  files: { name: string }[];
  quote: string | null;
  memory: boolean;
  big: boolean;
  closed: boolean;
  sugOpen: boolean;
  activeSug: number;
  trailOpen: Record<string, boolean>;
  searchOpen: Record<string, boolean>;
  model: string;
  showHist: boolean;
  showMore: boolean;
  showModel: boolean;
  showTools: boolean;
  web: boolean;
  mic: boolean;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  taRef: React.RefObject<HTMLTextAreaElement | null>;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onPreviewFile: (f: import("@/lib/types").AiFile) => void;
  onToggleHist: () => void;
  onToggleMemory: () => void;
  onToggleBig: () => void;
  onToggleMore: () => void;
  onSelectHist: (m: string) => void;
  onNewChat: () => void;
  onClear: () => void;
  onToast: (m: string) => void;
  onShowBoard: () => void;
  onClose: () => void;
  onOpen: () => void;
  onToggleTrail: (id: string) => void;
  onToggleSearch: (id: string) => void;
  onQuote: (t: string) => void;
  onBodyClick: () => void;
  onSelectSug: (i: number) => void;
  onHoverSug: (i: number) => void;
  onToggleGrip: () => void;
  onClearQuote: () => void;
  onRemoveFile: (i: number) => void;
  onInput: (v: string, el: HTMLTextAreaElement) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onAttach: () => void;
  onFilesPicked: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleModel: () => void;
  onSelectModel: (m: string) => void;
  onToggleWeb: () => void;
  onToggleTools: () => void;
  onTool: (t: string) => void;
  onToggleMic: () => void;
  onSend: () => void;
  onStop: () => void;
  onWidgetClose?: (id: string) => void;
  onWidgetSend?: (id: string, data: any) => void;
}) {
  return (
    <div className="chat-wrap bot-chat-wrap">
      <div className="ac" style={{ display: "contents" }}>
        <section className={`chat ${big ? "big" : ""} ${closed ? "gone" : ""}`} aria-label={`Chat with ${bot.name}`} style={{ flex: 1 }}>
          {/* Bot-specific header — centered icon not generic, tailored from Chat */}
          <header className="hd bot-chat-hd" style={{ gap: 10, justifyContent: "center", position: "relative" }}>
            <button
              className="hb"
              aria-label="Back to profile"
              title="Back to profile"
              onClick={onShowBoard}
              style={{ position: "absolute", left: 12, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <span style={{ width: 28, height: 28, borderRadius: 8, background: "var(--soft)", display: "grid", placeItems: "center", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}>
              <GrokBotIcon size={28} />
            </span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{bot.name}</span>
            <small style={{ color: "var(--muted)", fontSize: 12 }}>@{bot.handle}</small>
            <span style={{ position: "absolute", right: 12, display: "flex", gap: 4 }}>
              <button className="hb" aria-label="More" onClick={onToggleMore} style={{ boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="1.7" />
                  <circle cx="12" cy="12" r="1.7" />
                  <circle cx="19" cy="12" r="1.7" />
                </svg>
              </button>
            </span>
          </header>
          <ChatBody
            messages={messages}
            isThinking={isThinking}
            trailOpen={trailOpen}
            searchOpen={searchOpen}
            onToggleTrail={onToggleTrail}
            onToggleSearch={onToggleSearch}
            onQuote={onQuote}
            bodyRef={bodyRef}
            onBodyClick={onBodyClick}
            onWidgetClose={onWidgetClose}
            onWidgetSend={onWidgetSend}
            onPreviewFile={onPreviewFile}
          />
          <ChatFooter
            sugOpen={sugOpen}
            activeSug={activeSug}
            onSelectSug={onSelectSug}
            onHoverSug={onHoverSug}
            onToggleGrip={onToggleGrip}
            quote={quote}
            onClearQuote={onClearQuote}
            files={files}
            onRemoveFile={onRemoveFile}
            input={input}
            onInput={onInput}
            onKeyDown={onKeyDown}
            taRef={taRef}
            fileRef={fileRef}
            onAttach={onAttach}
            onFilesPicked={onFilesPicked}
            model={model}
            showModel={showModel}
            onToggleModel={onToggleModel}
            onSelectModel={onSelectModel}
            web={web}
            onToggleWeb={onToggleWeb}
            showTools={showTools}
            onToggleTools={onToggleTools}
            onTool={onTool}
            mic={mic}
            onToggleMic={onToggleMic}
            isThinking={isThinking}
            onSend={onSend}
            onStop={onStop}
          />
        </section>
      </div>
    </div>
  );
}
