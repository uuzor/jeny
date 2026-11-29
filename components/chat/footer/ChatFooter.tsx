"use client";
import { FileChips, QuoteBar, SuggestionBar, ToolBar } from "./ChatFooter.sub";

export function ChatFooter({
  sugOpen,
  activeSug,
  onSelectSug,
  onHoverSug,
  onToggleGrip,
  quote,
  onClearQuote,
  files,
  onRemoveFile,
  input,
  onInput,
  onKeyDown,
  taRef,
  fileRef,
  onAttach,
  onFilesPicked,
  model,
  showModel,
  onToggleModel,
  onSelectModel,
  web,
  onToggleWeb,
  showTools,
  onToggleTools,
  onTool,
  mic,
  onToggleMic,
  isThinking,
  onSend,
  onStop,
}: {
  sugOpen: boolean;
  activeSug: number;
  onSelectSug: (i: number) => void;
  onHoverSug: (i: number) => void;
  onToggleGrip: () => void;
  quote: string | null;
  onClearQuote: () => void;
  files: { name: string }[];
  onRemoveFile: (i: number) => void;
  input: string;
  onInput: (v: string, el: HTMLTextAreaElement) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  taRef: React.RefObject<HTMLTextAreaElement | null>;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onAttach: () => void;
  onFilesPicked: (e: React.ChangeEvent<HTMLInputElement>) => void;
  model: string;
  showModel: boolean;
  onToggleModel: () => void;
  onSelectModel: (m: string) => void;
  web: boolean;
  onToggleWeb: () => void;
  showTools: boolean;
  onToggleTools: () => void;
  onTool: (t: string) => void;
  mic: boolean;
  onToggleMic: () => void;
  isThinking: boolean;
  onSend: () => void;
  onStop: () => void;
}) {
  return (
    <>
      <button className="grip" role="button" tabIndex={0} aria-label="Show or hide follow-ups" aria-expanded={sugOpen} onClick={onToggleGrip} />
      <SuggestionBar open={sugOpen} active={activeSug} onSelect={onSelectSug} onHover={onHoverSug} />
      <div className="comp">
        {quote && <QuoteBar quote={quote} onClear={onClearQuote} />}
        {files.length > 0 && <FileChips files={files} onRemove={onRemoveFile} />}
        <textarea
          ref={taRef}
          rows={1}
          placeholder="Ask anything"
          aria-label="Message"
          value={input}
          onChange={(e) => onInput(e.target.value, e.target as HTMLTextAreaElement)}
          onKeyDown={onKeyDown}
          style={{ height: "44px" }}
        />
        <input ref={fileRef} type="file" hidden multiple onChange={onFilesPicked} />
        <ToolBar
          onAttach={onAttach}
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
      </div>
    </>
  );
}
