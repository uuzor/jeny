export function SbLogo() {
  return (
    <div className="sb-logo" title="JenyAI">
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

export function GrokBotIcon({ size = 36, fg = "#111214", bg = "#ffffff" }: { size?: number; fg?: string; bg?: string }) {
  // Scaled from provided grok-bot squircle — 76px → 36px button, keeps --fg/--bg
  return (
    <span
      className="grok-bot"
      data-state="playful"
      style={{ display: "inline-block", position: "relative", width: size, height: size, lineHeight: 0, flexShrink: 0 } as React.CSSProperties}
    >
      <span
        aria-hidden="true"
        style={
          {
            position: "absolute",
            left: "50%",
            top: "50%",
            width: "153.333%",
            height: "153.333%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            display: "block",
          } as React.CSSProperties
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 116.53 116.53" style={{ display: "block" }}>
          <defs>
            <g id="grok-body">
              <path d="M20.55 72 20.55 68.63 20.58 65.24 20.64 61.8 20.78 58.3 21.05 54.73 21.47 51.1 22.12 47.44 23.04 43.78 24.31 40.18 25.97 36.74 28.05 33.52 30.56 30.63 33.45 28.12 36.66 26.04 40.11 24.38 43.7 23.12 47.36 22.19 51.03 21.55 54.65 21.12 58.22 20.86 61.72 20.71 65.16 20.65 68.56 20.63 71.92 20.62 72.08 20.62 75.44 20.63 78.84 20.65 82.28 20.71 85.78 20.86 89.35 21.12 92.97 21.55 96.64 22.19 100.3 23.12 103.89 24.38 107.34 26.04 110.55 28.12 113.44 30.63 115.95 33.52 118.03 36.74 119.69 40.18 120.96 43.78 121.88 47.44 122.53 51.1 122.96 54.73 123.22 58.3 123.37 61.8 123.43 65.24 123.45 68.63 123.45 72 123.45 75.37 123.43 78.76 123.37 82.2 123.22 85.7 122.96 89.27 122.53 92.9 121.88 96.56 120.96 100.22 119.69 103.82 118.03 107.26 115.95 110.48 113.44 113.37 110.55 115.88 107.34 117.96 103.89 119.62 100.3 120.88 96.64 121.81 92.97 122.45 89.35 122.88 85.78 123.14 82.28 123.29 78.84 123.35 75.44 123.37 72.08 123.38 71.92 123.38 68.56 123.37 65.16 123.35 61.72 123.29 58.22 123.14 54.65 122.88 51.03 122.45 47.36 121.81 43.7 120.88 40.11 119.62 36.66 117.95 33.45 115.88 30.56 113.37 28.05 110.48 25.97 107.26 24.31 103.82 23.04 100.22 22.12 96.56 21.47 92.9 21.05 89.27 20.78 85.7 20.64 82.2 20.58 78.76 20.55 75.37Z" />
            </g>
            <mask id="grok-inside" maskUnits="userSpaceOnUse" x="0" y="0" width="144" height="144">
              <use href="#grok-body" fill="#fff" />
            </mask>
          </defs>
          <g transform="matrix(0.680556 0 0 0.680556 9.265 9.265)">
            <use href="#grok-body" fill={fg} />
            <g mask="url(#grok-inside)">
              <path d="M51.25 85.48 51.25 84.75 51.25 84.02 51.25 83.28 51.25 82.55 51.25 81.82 51.25 81.09 51.25 80.35 51.25 79.62 51.25 78.89 51.25 78.15 51.25 77.42 51.25 76.69 51.25 75.95 51.25 75.22 51.25 74.49 51.25 73.76 51.25 73.02 51.25 72.29 51.25 71.56 51.25 70.82 51.55 68.92 52.43 67.21 53.79 65.85 55.5 64.98 57.4 64.68 59.3 64.98 61.01 65.85 62.37 67.21 63.25 68.92 63.55 70.82 63.55 71.56 63.55 72.29 63.55 73.02 63.55 73.76 63.55 74.49 63.55 75.22 63.55 75.95 63.55 76.69 63.55 77.42 63.55 78.15 63.55 78.89 63.55 79.62 63.55 80.35 63.55 81.09 63.55 81.82 63.55 82.55 63.55 83.28 63.55 84.02 63.55 84.75 63.55 85.48 63.25 87.38 62.37 89.1 61.01 90.46 59.3 91.33 57.4 91.63 55.5 91.33 53.79 90.46 52.43 89.1 51.55 87.38Z" fill={bg} />
              <path d="M80.2 85.48 80.2 84.75 80.2 84.02 80.2 83.28 80.2 82.55 80.2 81.82 80.2 81.09 80.2 80.35 80.2 79.62 80.2 78.89 80.2 78.15 80.2 77.42 80.2 76.69 80.2 75.95 80.2 75.22 80.2 74.49 80.2 73.76 80.2 73.02 80.2 72.29 80.2 71.56 80.2 70.82 80.5 68.92 81.38 67.21 82.74 65.85 84.45 64.98 86.35 64.68 88.25 64.98 89.96 65.85 91.32 67.21 92.19 68.92 92.5 70.82 92.5 71.56 92.5 72.29 92.5 73.02 92.5 73.76 92.5 74.49 92.5 75.22 92.5 75.95 92.5 76.69 92.5 77.42 92.5 78.15 92.5 78.89 92.5 79.62 92.5 80.35 92.5 81.09 92.5 81.82 92.5 82.55 92.5 83.28 92.5 84.02 92.5 84.75 92.5 85.48 92.19 87.38 91.32 89.1 89.96 90.46 88.25 91.33 86.35 91.63 84.45 91.33 82.74 90.46 81.38 89.1 80.5 87.38Z" fill={bg} />
            </g>
          </g>
        </svg>
      </span>
    </span>
  );
}

export function SbBot({ name, onClick, active }: { name: string; onClick?: () => void; active?: boolean }) {
  return (
    <button className={`sb-bot ${active ? "active" : ""}`} aria-label={name} title={name} onClick={onClick}>
      <GrokBotIcon />
    </button>
  );
}

export function SbBots({ bots, onBotClick, onAdd }: { bots: { id: string; name: string }[]; onBotClick: (id: string) => void; onAdd: () => void }) {
  return (
    <div className="sb-bots" aria-label="Bots">
      {bots.map((b) => (
        <SbBot key={b.id} name={b.name} onClick={() => onBotClick(b.id)} />
      ))}
      <button className="sb-bot sb-bot-add" aria-label="Add bot" title="Add bot" onClick={onAdd}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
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
