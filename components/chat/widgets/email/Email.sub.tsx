"use client";

export function EmailWin({ onMinimise, onExpand, onClose, isWide }: { onMinimise?: () => void; onExpand?: () => void; onClose?: () => void; isWide?: boolean }) {
  return (
    <div className="sa-win">
      <button type="button" className="sa-ib" aria-label="Minimise" onClick={onMinimise}>
        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 12.5h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      </button>
      <button type="button" className={`sa-ib sa-wideb ${isWide ? "on" : ""}`} aria-label="Expand" onClick={onExpand}>
        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="sa-ib on" aria-label="Close" onClick={onClose}>
        <svg width="14" height="14" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}

export function EmailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="sa-row">
      <span className="sa-lab">{label}</span>
      {children}
    </div>
  );
}

export function EmailFrom({ name, initials, onClick }: { name: string; initials: string; onClick?: () => void }) {
  return (
    <button type="button" className="sa-from" onClick={onClick}>
      <span className="sa-av" style={{ background: "rgb(233, 228, 255)", color: "rgb(75, 63, 179)" }}>{initials}</span>
      <span>{name}</span>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}

export function EmailFiles({ files, onRemove }: { files: { name: string; size: string }[]; onRemove: (i: number) => void }) {
  if (files.length === 0) return null;
  return (
    <div className="sa-files">
      {files.map((f, i) => (
        <div key={i} className="sa-file">
          <span className="sa-fic">
            <svg width="18" height="18" viewBox="0 0 18 18"><path d="M5 2.5h5l3.5 3.5v8.5a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round" /><path d="M10 2.5V6h3.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round" /></svg>
          </span>
          <span className="sa-nm">{f.name}</span>
          <span className="sa-sz">{f.size}</span>
          <button type="button" className="sa-x" aria-label="Remove file" onClick={() => onRemove(i)}>
            <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export function EmailFooter({ onDiscard, onSend, onAttach, onSchedule, filesCount }: { onDiscard?: () => void; onSend: () => void; onAttach?: () => void; onSchedule?: () => void; filesCount?: number }) {
  return (
    <div className="sa-foot">
      <button type="button" className="sa-ib" data-tip="Discard draft" aria-label="Discard draft" onClick={onDiscard}>
        <svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 5.5h12M8 5.5V4h4v1.5M6 5.5l.7 10a1.3 1.3 0 0 0 1.3 1.2h4a1.3 1.3 0 0 0 1.3-1.2l.7-10M8.5 8.5v5M11.5 8.5v5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="sa-ib" data-tip="More" aria-label="More">
        <svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="4" r="1.5" fill="currentColor" /><circle cx="9" cy="9" r="1.5" fill="currentColor" /><circle cx="9" cy="14" r="1.5" fill="currentColor" /></svg>
      </button>
      <span className="sa-sp" />
      <button type="button" className="sa-ib" data-tip="Attach a file" aria-label="Attach a file" onClick={onAttach}>
        <svg width="20" height="20" viewBox="0 0 20 20"><path d="M15.5 9.5l-5.6 5.6a3.5 3.5 0 0 1-5-5l6-6a2.3 2.3 0 0 1 3.3 3.3l-6 6a1.2 1.2 0 0 1-1.7-1.7l5.4-5.4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="sa-send">
        <button type="button" className="sa-go" onClick={onSend}>Send now {filesCount ? `· ${filesCount}` : ""}</button>
        <button type="button" className="sa-cal" aria-label="Schedule" onClick={onSchedule}>
          <svg width="20" height="20" viewBox="0 0 20 20"><rect x="3.5" y="4.5" width="13" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" /><path d="M3.5 8.5h13M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="7.5" cy="11.5" r=".9" fill="currentColor" /><circle cx="10" cy="11.5" r=".9" fill="currentColor" /><circle cx="12.5" cy="11.5" r=".9" fill="currentColor" /><circle cx="7.5" cy="14" r=".9" fill="currentColor" /><circle cx="10" cy="14" r=".9" fill="currentColor" /></svg>
        </button>
      </div>
    </div>
  );
}
