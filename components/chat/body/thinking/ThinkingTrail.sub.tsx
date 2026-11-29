"use client";
import { useEffect, useRef } from "react";

export function Orb({ spinning }: { spinning?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let angle = 0;
    const draw = () => {
      ctx.clearRect(0, 0, 57, 57);
      const dots = 36;
      for (let i = 0; i < dots; i++) {
        const phi = Math.acos(-1 + (2 * i) / dots);
        const theta = angle + Math.sqrt(dots * Math.PI) * phi;
        const r = 15;
        const x = 28.5 + r * Math.cos(theta) * Math.sin(phi);
        const y = 28.5 + r * Math.sin(theta) * Math.sin(phi);
        const z = Math.cos(phi);
        const a = 0.3 + 0.7 * (z + 1) / 2;
        const s = 1.1 + 1 * (z + 1) / 2;
        ctx.globalAlpha = a;
        ctx.fillStyle = spinning ? "#7aa2ff" : "#c8c8c8";
        ctx.beginPath();
        ctx.arc(x, y, s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const tick = () => {
      angle += spinning ? 0.05 : 0.008;
      draw();
      raf = requestAnimationFrame(tick);
    };
    draw();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);
  return <canvas ref={ref} className="orb" width={57} height={57} aria-hidden />;
}

export function TrailStep({ icon, label, body, chevUp, onToggle, expanded }: { icon: React.ReactNode; label: string; body?: string; chevUp?: boolean; onToggle?: () => void; expanded?: boolean }) {
  return (
    <div className="st">
      <span className="ic">{icon}</span>
      {onToggle ? (
        <button className="lb" aria-expanded={expanded} onClick={onToggle}>
          {label}
          <span className={`chev ${expanded ? "up" : ""}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      ) : (
        <span className="lb">{label}</span>
      )}
      {body && <div className="body">{body}</div>}
    </div>
  );
}

export function Chip({ children, img }: { children: string; img: string }) {
  return (
    <span className="chip">
      <img src={img} alt="" />
      {children}
    </span>
  );
}

export function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="5.8" />
      <path d="M2.4 8h11.2M8 2.2c1.6 1.7 2.4 3.6 2.4 5.8S9.6 12.1 8 13.8M8 2.2C6.4 3.9 5.6 5.8 5.6 8s.8 4.1 2.4 5.8" />
    </svg>
  );
}

export function BulbIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.4a4 4 0 0 0-2.4 7.2c.5.4.8.9.8 1.5v.4h3.2v-.4c0-.6.3-1.1.8-1.5A4 4 0 0 0 8 2.4Z" />
      <path d="M6.6 13.4h2.8" />
      <path d="M8 .9v.6M13.5 3l-.4.4M2.5 3l.4.4M15 8h-.6M1.6 8H1" />
    </svg>
  );
}
