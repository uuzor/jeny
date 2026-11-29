export function SbLogo() {
  return (
    <div className="sb-logo" title="Lumi">
      <svg width="18" height="15" viewBox="0 0 52 44" aria-hidden="true">
        <path d="M2 20a17 17 0 0 1 34 0z" fill="white" />
        <path d="M50 24a17 17 0 0 1-34 0z" fill="white" />
      </svg>
    </div>
  );
}

export function SbBtn({ active, label, title, onClick, children }: { active?: boolean; label: string; title: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button className={`sb-btn ${active ? "active" : ""}`} aria-label={label} title={title} onClick={onClick}>
      {children}
    </button>
  );
}

export function SbSep() {
  return <div className="sb-sep" />;
}

export function SbAvatar() {
  return (
    <div className="sb-bottom">
      <div className="sb-avatar" title="You">
        A
      </div>
    </div>
  );
}
