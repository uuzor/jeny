"use client";
import { BulbIcon, Chip, GlobeIcon, Orb, TrailStep } from "./ThinkingTrail.sub";

export function ThinkingTrail({
  time,
  title,
  bodies,
  open,
  onToggle,
  searchOpen,
  onSearchToggle,
  onQuote,
}: {
  time: string;
  title: string;
  bodies: string[];
  open: boolean;
  onToggle: () => void;
  searchOpen: boolean;
  onSearchToggle: () => void;
  onQuote: (t: string) => void;
}) {
  return (
    <div className="tt tt-chat">
      <div className="head" role="button" tabIndex={0} aria-expanded={open} onClick={onToggle} onKeyDown={(e) => e.key === "Enter" && onToggle()}>
        <span className="orbw" aria-hidden>
          <Orb />
        </span>
        <span className="done">Worked for {time}</span>
        <span className={`chev ${open ? "up" : ""}`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className={`fold ${open ? "" : "shut"}`} aria-hidden={!open ? true : undefined}>
        <div>
          <div className="trail">
            <div className="st">
              <span className="ic">
                <GlobeIcon />
              </span>
              <button className="lb" aria-expanded={searchOpen} onClick={onSearchToggle}>
                Searched 2 sources
                <span className={`chev ${searchOpen ? "up" : ""}`}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              <div className="chips" style={{ display: searchOpen ? "flex" : "none" }}>
                <Chip img="https://www.google.com/s2/favicons?domain=example.com&sz=64">Research notes</Chip>
                <Chip img="https://www.google.com/s2/favicons?domain=notion.so&sz=64">Design review</Chip>
              </div>
            </div>
            <TrailStep icon={<BulbIcon />} label="Reading the question" body={`They are asking about “${title}” — not general advice, but what the review says about this exact moment.`} />
            <TrailStep icon={<BulbIcon />} label="Weighing the causes" body="Two signals stand out: the third setup screen and an empty first workspace — both are candidates to move after the first task." />
            <TrailStep icon={<BulbIcon />} label="Shaping the answer" body="Lead with the cheapest fix, give one change per cause, and end with what to measure next." />
          </div>
        </div>
      </div>
      <div className="ans">
        {bodies.map((p, i) => (
          <p
            key={i}
            onMouseUp={() => {
              const sel = window.getSelection()?.toString().trim();
              if (sel && sel.length > 4) onQuote(sel.slice(0, 80));
            }}
          >
            <span>{p}</span>
            {i === 0 && (
              <span className="cite">
                <img src="https://www.google.com/s2/favicons?domain=baymard.com&sz=64" alt="" />
                Baymard
              </span>
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

export function ThinkingTrailThinking() {
  return (
    <div className="tt tt-chat">
      <div className="head">
        <span className="orbw">
          <Orb spinning />
        </span>
        <span className="sheen">Thinking — reading your note…</span>
      </div>
      <div className="fold">
        <div>
          <div className="trail">
            <div className="st">
              <span className="ic">
                <GlobeIcon />
              </span>
              <span className="lb sheen">Searched 2 sources</span>
              <div className="chips">
                <Chip img="https://www.google.com/s2/favicons?domain=example.com&sz=64">Research notes</Chip>
                <Chip img="https://www.google.com/s2/favicons?domain=notion.so&sz=64">Design review</Chip>
              </div>
            </div>
            <div className="st">
              <span className="ic">
                <BulbIcon />
              </span>
              <span className="lb sheen">Reading the question</span>
            </div>
            <div className="st">
              <span className="ic">
                <BulbIcon />
              </span>
              <span className="lb sheen">Weighing the causes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
