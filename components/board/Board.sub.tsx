"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-context";

export function BoardBar({ onClose }: { onClose: () => void }) {
  const [greet, setGreet] = useState("Hello");
  const router = useRouter();
  const { setShowBoard } = useAppState();
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);
  const goChat = () => {
    // small screen: chat should be first, so hide board and go to chat
    if (typeof window !== "undefined" && window.innerWidth <= 690) {
      setShowBoard(false);
      // ensure URL reflects chat focus for resize
      if (!window.location.pathname.startsWith("/app/chat")) router.push("/app/chat");
    }
    onClose();
  };
  return (
    <div className="aip-bar">
      <span
        className="aip-logo"
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          background: "var(--ink)",
          color: "var(--card)",
          display: "grid",
          placeItems: "center",
          boxShadow: "0 1px 3px rgba(0,0,0,.12)",
          flex: "none",
        }}
        aria-hidden="true"
      >
        {/* chat icon like shop.html — filled pill */}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.2a6.5 6.5 0 0 1 6.5 6.5c0 2.4-1.4 4.4-3.6 5.4l1 2.2-3.2-1.3A6.5 6.5 0 0 1 12 16.7a6.5 6.5 0 0 1-6.5-6.5A6.5 6.5 0 0 1 12 3.2Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="aip-crumb">
        {greet}, <b>Jennifer</b> <span style={{ fontWeight: 400, color: "var(--muted)" }}>— here’s your day</span>
      </span>
      <span className="aip-sp" />
      <button
        type="button"
        className="aip-tg"
        aria-label="Back to chat"
        title="Back to chat"
        onClick={goChat}
        style={{
          border: "none",
          background: "var(--card)",
          boxShadow: "0 1px 3px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.06)",
          width: 36,
          height: 36,
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 12l2 2 4-4M12 3.2a6.5 6.5 0 0 1 6.5 6.5c0 2.4-1.4 4.4-3.6 5.4l1 2.2-3.2-1.3A6.5 6.5 0 0 1 12 16.7a6.5 6.5 0 0 1-6.5-6.5A6.5 6.5 0 0 1 12 3.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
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
