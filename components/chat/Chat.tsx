"use client";
import { ChatBody } from "./body/ChatBody";
import { ApprovalStrip } from "./ApprovalStrip";
import { ChatFooter } from "./footer/ChatFooter";
import { ChatHeader } from "./header/ChatHeader";
import type { Msg } from "@/lib/types";

export function Chat({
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
    <div className="chat-wrap">
      <div className="ac" style={{ display: "contents" }}>
        <section className={`chat ${big ? "big" : ""} ${closed ? "gone" : ""}`} aria-label="AI chat" style={{ flex: 1 }}>
          <ChatHeader
            title={title}
            memory={memory}
            big={big}
            showHist={showHist}
            showMore={showMore}
            onToggleHist={onToggleHist}
            onToggleMemory={onToggleMemory}
            onToggleBig={onToggleBig}
            onToggleMore={onToggleMore}
            onSelectHist={onSelectHist}
            onNewChat={onNewChat}
            onClear={onClear}
            onToast={onToast}
            onShowBoard={onShowBoard}
            onClose={onClose}
          />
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
          <ApprovalStrip />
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
        <button className={`launch ${closed ? "on" : ""}`} aria-label="Open chat" onClick={() => onOpen()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
            <path d="M12 8.5v3.5l2.2 1.4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
