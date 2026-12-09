"use client";
import { useEffect, useState } from "react";

// Left panel of the auth design: periwinkle field, slowly orbiting white icon
// tiles, avatar dots, and the center pill with a rotating word.
function lineIcon(d: string) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const TILE_PATHS = [
  "M12.6 3.6l3.8 3.8-8.9 8.9H3.7v-3.8zM10.7 5.5l3.8 3.8", // pencil
  "M3.5 16.5h13M6 13.5V9M10 13.5V5.5M14 13.5v-6", // chart
  "M11.5 3.5c2.7 0 5 2.3 5 5L11 14l-5-5zM8.5 11.5l-3 3M6 9l-2.5.5L5 7M11 14l-.5 2.5L13 15", // cursor
  "M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z", // grid
  "M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM10 6v4.2l2.8 1.8", // clock
  "M10 2.2l6.5 2.6v5c0 4-2.8 6.8-6.5 7.9-3.7-1.1-6.5-3.9-6.5-7.9v-5z", // shield
  "M3 5.5h14v9H3zM3 7l7 4.5L17 7", // envelope
  "M4 4.5h12v11H4zM4 8h12M7.5 3v3M12.5 3v3", // calendar
];

type Node = { kind: "tile" | "av" | "dots"; at: number; r: number; label?: string; color?: string; path?: number; scale?: number };

const RINGS: { dur: string; rev?: boolean; nodes: Node[] }[] = [
  {
    dur: "52s",
    nodes: [
      { kind: "tile", at: 12, r: 128, path: 0 },
      { kind: "av", at: 105, r: 132, label: "S", color: "#1a6fe8" },
      { kind: "tile", at: 195, r: 126, path: 1 },
      { kind: "dots", at: 285, r: 130 },
    ],
  },
  {
    dur: "38s",
    rev: true,
    nodes: [
      { kind: "tile", at: 60, r: 196, path: 2 },
      { kind: "tile", at: 150, r: 198, path: 6 },
      { kind: "av", at: 240, r: 194, label: "D", color: "#7a5cff" },
      { kind: "tile", at: 330, r: 196, path: 3 },
    ],
  },
  {
    dur: "64s",
    nodes: [
      { kind: "tile", at: 30, r: 262, path: 7 },
      { kind: "tile", at: 140, r: 264, path: 4 },
      { kind: "tile", at: 225, r: 260, path: 5 },
      { kind: "av", at: 315, r: 262, label: "R", color: "#22a861" },
    ],
  },
];

function JenyaiMark() {
  return (
    <svg width="22" height="18" viewBox="0 0 52 44" aria-hidden>
      <path d="M2 20a17 17 0 0 1 34 0z" fill="currentColor" />
      <path d="M50 24a17 17 0 0 1-34 0z" fill="currentColor" />
    </svg>
  );
}

const AV_COLORS = ["#1a6fe8", "#7a5cff", "#22a861"];

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12c0-6.627 5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24c0 11.045 8.955 20 20 20c11.045 0 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#34A853" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#FBBC05" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#EA4335" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

export function AuthArt({ prefix = "One chat for", words = ["everything", "dentist visits", "birthdays", "invoices"] }: { prefix?: string; words?: string[] }) {
  const [wi, setWi] = useState(0);
  const [dir, setDir] = useState<"in" | "up">("in");
  useEffect(() => {
    if (words.length < 2) return;
    const t = setInterval(() => {
      setDir("up");
      setTimeout(() => {
        setWi((v) => (v + 1) % words.length);
        setDir("in");
      }, 380);
    }, 2600);
    return () => clearInterval(t);
  }, [words.length]);

  return (
    <div className="ad-art" aria-hidden="true">
      <div className="ad-stage">
        {RINGS.map((ring, ri) => (
          <div key={ri} className={`ad-orbit${ring.rev ? " rev" : ""}`} style={{ ["--dur" as string]: ring.dur }}>
            {ring.nodes.map((n, ni) => {
              const rad = (n.at * Math.PI) / 180;
              const left = Math.cos(rad) * n.r;
              const top = Math.sin(rad) * n.r;
              const pos = { left: `calc(50% + ${left.toFixed(1)}px - 20px)`, top: `calc(50% + ${top.toFixed(1)}px - 20px)`, ["--dur" as string]: ring.dur };
              if (n.kind === "tile") {
                return (
                  <div key={ni} className="ad-ico" style={pos}>
                    {lineIcon(TILE_PATHS[n.path ?? 0])}
                  </div>
                );
              }
              if (n.kind === "av") {
                return (
                  <div key={ni} className="ad-ico av" style={{ ...pos, background: n.color }}>
                    {n.label}
                  </div>
                );
              }
              return (
                <div key={ni} className="ad-ico" style={{ ...pos, background: "transparent", boxShadow: "none" }}>
                  <span className="ad-dots" style={{ position: "static" }}>
                    <b style={{ background: "#1a6fe8" }} />
                    <b style={{ background: "#7a5cff" }} />
                    <b style={{ background: "#22a861" }} />
                  </span>
                </div>
              );
            })}
          </div>
        ))}
        <div className="ad-pill">
          <span style={{ display: "grid", placeItems: "center", color: "var(--ink)" }}>
            <JenyaiMark />
          </span>
          <span className="lbl">
            {prefix}&nbsp;
            <span className="ad-who" style={{ width: `${Math.max(...words.map((w) => w.length)) * 8.4 + 4}px` }}>
              {words.map((w, i) => (
                <span key={w} className={i === wi ? (dir === "in" ? "in" : "") : i < wi || (wi === 0 && i > 0) ? "up" : "down"}>
                  {w}
                </span>
              ))}
            </span>
          </span>
          <span className="ad-avs" aria-hidden="true">
            {AV_COLORS.map((c, i) => (
              <b key={i} style={{ background: c }}>
                {["J", "S", "D"][i]}
              </b>
            ))}
          </span>
          <span className="ad-plus">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
