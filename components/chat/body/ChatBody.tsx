"use client";
import type { Msg } from "@/lib/types";
import { AiMessage, EmailWidgetMessage, EmptyState, ImageWidgetMessage, ThinkingMessage, UserMessage } from "./ChatBody.sub";

export function ChatBody({
  messages,
  isThinking,
  trailOpen,
  searchOpen,
  onToggleTrail,
  onToggleSearch,
  onQuote,
  bodyRef,
  onBodyClick,
  onWidgetClose,
  onWidgetSend,
  onPreviewFile,
}: {
  messages: Msg[];
  isThinking: boolean;
  trailOpen: Record<string, boolean>;
  searchOpen: Record<string, boolean>;
  onToggleTrail: (id: string) => void;
  onToggleSearch: (id: string) => void;
  onQuote: (t: string) => void;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  onBodyClick: () => void;
  onWidgetClose?: (id: string) => void;
  onWidgetSend?: (id: string, data: any) => void;
  onPreviewFile?: (f: import("@/lib/types").AiFile) => void;
}) {
  return (
    <>
      <div className="body" ref={bodyRef} aria-live="polite" onClick={onBodyClick}>
        {messages.length === 0 && !isThinking ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((m) =>
              m.role === "user" ? (
                <UserMessage key={m.id} msg={m} onQuote={onQuote} />
              ) : "widget" in m && (m as any).widget === "email" ? (
                <EmailWidgetMessage key={m.id} msg={m as Extract<Msg, { widget: "email" }>} onClose={() => onWidgetClose?.(m.id)} onSend={(data) => onWidgetSend?.(m.id, data)} />
              ) : "widget" in m && (m as any).widget === "image" ? (
                <ImageWidgetMessage key={m.id} msg={m as Extract<Msg, { widget: "image" }>} onClose={() => onWidgetClose?.(m.id)} />
              ) : (
                <AiMessage key={m.id} msg={m as Extract<Msg, { role: "ai"; title: string }>} open={trailOpen[m.id] ?? false} onToggle={() => onToggleTrail(m.id)} searchOpen={searchOpen[m.id] ?? true} onSearchToggle={() => onToggleSearch(m.id)} onQuote={onQuote} onPreview={onPreviewFile} />
              ),
            )}
            {isThinking && <ThinkingMessage />}
          </>
        )}
      </div>
    </>
  );
}
