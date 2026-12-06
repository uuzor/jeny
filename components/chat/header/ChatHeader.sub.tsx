export function TitleButton({ title, expanded, onClick }: { title: string; expanded: boolean; onClick: () => void }) {
  // bot-inspired avatar pill like shop.html — squircle mimic with JenyAI double-leaf
  return (
    <button className="ttl" aria-haspopup="menu" aria-expanded={expanded} onClick={onClick}>
      <span style={{ width: 24, height: 24, borderRadius: 8, background: "var(--ink)", color: "var(--card)", display: "grid", placeItems: "center", boxShadow: "0 1px 3px rgba(0,0,0,.12)" }}>
        <svg width="14" height="12" viewBox="0 0 52 44" aria-hidden="true">
          <path d="M2 20a17 17 0 0 1 34 0z" fill="currentColor" />
          <path d="M50 24a17 17 0 0 1-34 0z" fill="currentColor" />
        </svg>
      </span>
      <span id="ttlTx">{title}</span>
      <svg className="ch" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

export function HistPop({ open, onSelect }: { open: boolean; onSelect: (msg: string) => void }) {
  return (
    <div className={`pop ${open ? "open" : ""}`} role="menu" style={{ left: 16, top: 52 }}>
      <button role="menuitem" onClick={() => onSelect("Untitled chat")}>
        Untitled chat <small>now</small>
      </button>
      <button role="menuitem" onClick={() => onSelect("Pricing page copy")}>
        Pricing page copy <small>2 h</small>
      </button>
      <button role="menuitem" onClick={() => onSelect("Q3 research plan")}>
        Q3 research plan <small>Mon</small>
      </button>
    </div>
  );
}

export function MemoryToggle({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <div className="pers" role="switch" aria-checked={checked} tabIndex={0} onClick={onToggle} onKeyDown={(e) => e.key === "Enter" && onToggle()}>
      Memory <span className="sw" />
    </div>
  );
}

export function HeaderButtons({ onNewChat, onToast, big, onToggleBig, showMore, onToggleMore, onClear }: { onNewChat: () => void; onToast: (m: string) => void; big: boolean; onToggleBig: () => void; showMore: boolean; onToggleMore: () => void; onClear: () => void }) {
  return (
    <>
      <button className="hb" aria-label="New chat" title="New chat" onClick={onNewChat} style={{ boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
          <path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" />
        </svg>
      </button>
      <button className="hb opt" aria-label="Capture the screen" title="Capture the screen" onClick={() => onToast("Screen captured")} style={{ boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M12 9v6M9 12h6" />
        </svg>
      </button>
      <button className="hb" aria-label="More" aria-haspopup="menu" aria-expanded={showMore} onClick={onToggleMore} style={{ boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </svg>
      </button>
      <div className={`pop ${showMore ? "open" : ""}`} role="menu" style={{ right: 16, top: 52 }}>
        <button role="menuitem" onClick={() => onToast("Copied last answer")}>Copy the last answer</button>
        <button role="menuitem" onClick={() => onToast("Exported as Markdown")}>Export as Markdown</button>
        <button role="menuitem" className="danger" onClick={onClear}>Clear this chat</button>
      </div>
    </>
  );
}
