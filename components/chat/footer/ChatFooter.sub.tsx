"use client";

export function SuggestionBar({ open, active, onSelect, onHover }: { open: boolean; active: number; onSelect: (i: number) => void; onHover: (i: number) => void }) {
  const items = ["How do we test the new welcome screen?", "Which onboarding steps can we cut?", "What does a good first task look like?"];
  return (
    <div className={`sug ${open ? "" : "shut"}`}>
      <div className="keys">
        <kbd>▲</kbd>
        <kbd>▼</kbd>
        <span className="hint">to navigate</span>
        <span className="gap" />
        <kbd>↵</kbd>
        <span className="hint">to select</span>
        <span className="r">
          <kbd>esc</kbd> <span className="hint">to close</span>
        </span>
      </div>
      <ul role="listbox" aria-label="Follow-up questions">
        {items.map((s, i) => (
          <li key={s}>
            <button role="option" className={i === active ? "act" : ""} aria-selected={i === active} onMouseEnter={() => onHover(i)} onClick={() => onSelect(i)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuoteBar({ quote, onClear }: { quote: string; onClear: () => void }) {
  return (
    <div className="quote">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 14l-4-4 4-4" />
        <path d="M5 10h9a5 5 0 0 1 5 5v3" />
      </svg>
      <span>{quote}</span>
      <button aria-label="Remove the quote" onClick={onClear}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}

export function FileChips({ files, onRemove }: { files: { name: string }[]; onRemove: (i: number) => void }) {
  return (
    <div className="files">
      {files.map((f, i) => (
        <span key={i} className="file">
          {f.name}
          <button onClick={() => onRemove(i)}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </span>
      ))}
    </div>
  );
}

export function ToolBar({
  onAttach,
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
  onAttach: () => void;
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
    <div className="tools">
      <button className="tb" aria-label="Attach a file" onClick={onAttach}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 11.5l-7.6 7.6a5 5 0 0 1-7.1-7.1l8-8a3.4 3.4 0 0 1 4.8 4.8l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3" />
        </svg>
      </button>
      <button className="model" aria-haspopup="menu" aria-expanded={showModel} onClick={onToggleModel}>
        <svg width="16" height="16" viewBox="0 0 24 24">
          <defs>
            <linearGradient id="spk2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#22c55e" />
              <stop offset=".55" stopColor="#3b8ff6" />
              <stop offset="1" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path d="M12 2c.6 4.8 4.2 9.4 10 10-5.8.6-9.4 5.2-10 10-.6-4.8-4.2-9.4-10-10 5.8-.6 9.4-5.2 10-10z" fill="url(#spk2)" />
        </svg>
        <span>{model}</span>
      </button>
      <div className={`pop ${showModel ? "open" : ""}`} role="menu" style={{ left: 40, bottom: 42 }}>
        {["Nova 2 Pro", "Nova 2 Flash", "Nova Mini"].map((m) => (
          <button key={m} role="menuitemradio" aria-checked={model === m} onClick={() => onSelectModel(m)}>
            {m} <small>{m === "Nova 2 Pro" ? "Best answers" : m === "Nova 2 Flash" ? "Fast" : "Light"}</small>
          </button>
        ))}
      </div>
      <button className="tb" aria-label="Search the web" aria-pressed={web} onClick={onToggleWeb}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5S14.4 18.1 12 20.5C9.6 18.1 8.5 15.3 8.5 12S9.6 5.9 12 3.5z" />
        </svg>
      </button>
      <button className="tb" aria-label="More tools" aria-haspopup="menu" aria-expanded={showTools} onClick={onToggleTools}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      </button>
      <div className={`pop ${showTools ? "open" : ""}`} role="menu" style={{ left: 150, bottom: 42 }}>
        <button role="menuitem" onClick={() => onTool("Summarise the chat")}>Summarise the chat</button>
        <button role="menuitem" onClick={() => onTool("Translate the last answer")}>Translate the last answer</button>
        <button role="menuitem" onClick={() => onTool("Make it shorter")}>Make it shorter</button>
      </div>
      <span className="sp" />
      <button className={`tb mic ${mic ? "rec" : ""}`} aria-label="Dictate" aria-pressed={mic} onClick={onToggleMic}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <rect x="4" y="9" width="2" height="6" rx="1" />
          <rect x="8.5" y="6" width="2" height="12" rx="1" />
          <rect x="13" y="8" width="2" height="8" rx="1" />
          <rect x="17.5" y="10" width="2" height="4" rx="1" />
        </svg>
      </button>
      <button className={`send ${isThinking ? "stop" : ""}`} aria-label={isThinking ? "Stop" : "Send"} onClick={isThinking ? onStop : onSend}>
        {isThinking ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="7" y="7" width="10" height="10" rx="1.5" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        )}
      </button>
    </div>
  );
}
