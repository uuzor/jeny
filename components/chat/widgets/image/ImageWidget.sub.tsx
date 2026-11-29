"use client";

export function ImageThink({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  return (
    <button className={`ig-think ${expanded ? "open" : ""}`} aria-expanded={expanded} onClick={onToggle}>
      <span className={`ig-star ${expanded ? "run" : ""}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 95.6 5.6 18.4" /></svg>
      </span>
      Ready to picture
      <svg className="ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </button>
  );
}

export function ImageTool() {
  return (
    <div className="ig-tool">
      <span className="lg">C.</span>
      <b>Cue</b>
      <span>generate_image</span>
    </div>
  );
}

export function ImageMeta({ status }: { status: string }) {
  return (
    <div className="ig-meta">
      <span>Cue Image 1</span>
      <span aria-live="polite">{status}</span>
    </div>
  );
}

export function ImageActs() {
  return (
    <div className="ig-acts">
      <span className="ig-act" style={{ cursor: "default" }}>
        Cue Image 1
      </span>
      <button className="ig-act" aria-label="More">
        <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
      </button>
    </div>
  );
}
