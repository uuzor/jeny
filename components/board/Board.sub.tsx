export function BoardBar({ onClose }: { onClose: () => void }) {
  return (
    <div className="aip-bar">
      <span className="aip-logo">
        <svg width="22" height="18.6" viewBox="0 0 52 44" aria-hidden="true">
          <path d="M2 20a17 17 0 0 1 34 0z" fill="#161616" />
          <path d="M50 24a17 17 0 0 1-34 0z" fill="#161616" />
        </svg>
      </span>
      <span className="aip-crumb">
        Board / <b>Scoreboard</b>
      </span>
      <span className="aip-sp" />
      <span className="aip-saved">
        <i />
        Saved
      </span>
      <button type="button" className="aip-tg board-close-btn" aria-label="Close board" title="Close board" onClick={onClose} style={{ marginLeft: 6 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}

export function BoardDoc() {
  return (
    <div className="aip-main">
      <div className="aip-doc">
        <div className="aip-date">Monday, November 10</div>
        <h1>Weekly review</h1>
        <p>This week we moved the sign-up flow to a single page. Early numbers look good: more people finish it, and fewer write in asking where to go next.</p>
        <p>Two things slipped. The export feature needs another week, and the new billing page is waiting on copy. Neither blocks the release.</p>
        <p>Next week the focus is search. We&apos;ll start with the questions people ask most, and keep the first version small.</p>
      </div>
    </div>
  );
}
