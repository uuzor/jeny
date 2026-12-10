"use client";
import { BulbIcon, Orb, TrailStep } from "./ThinkingTrail.sub";

export type TrailItem = { label: string; body?: string };

export function ThinkingTrail({
  time,
  title,
  bodies,
  open,
  onToggle,
  trail,
  tools,
}: {
  time: string;
  title: string;
  bodies: string[];
  open: boolean;
  onToggle: () => void;
  trail?: TrailItem[];
  tools?: string[];
}) {
  const hasTrail = (trail && trail.length > 0) || (tools && tools.length > 0);
  return (
    <div className="tt tt-chat">
      <div className="head" role="button" tabIndex={0} aria-expanded={open} onClick={onToggle} onKeyDown={(e) => e.key === "Enter" && onToggle()}>
        <span className="orbw" aria-hidden>
          <Orb />
        </span>
        <span className="done">{time ? `Worked for ${time}` : title}</span>
        {hasTrail && (
          <span className={`chev ${open ? "up" : ""}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>
      {hasTrail && (
        <div className={`fold ${open ? "" : "shut"}`} aria-hidden={!open ? true : undefined}>
          <div>
            <div className="trail">
              {tools && tools.length > 0 && (
                <div className="st">
                  <span className="ic">
                    <BulbIcon />
                  </span>
                  <span className="lb">Tools used</span>
                  <div className="chips" style={{ display: "flex" }}>
                    {tools.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(trail ?? []).map((s, i) => (
                <TrailStep key={i} icon={<BulbIcon />} label={s.label} body={s.body} />
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="ans">
        {bodies.map((p, i) => (
          <p key={i}>
            <span>{p}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function ThinkingTrailThinking({ phase }: { phase?: string }) {
  return (
    <div className="tt tt-chat">
      <div className="head">
        <span className="orbw">
          <Orb spinning />
        </span>
        <span className="sheen">{phase || "Working on it — real steps appear as tools run…"}</span>
      </div>
    </div>
  );
}
