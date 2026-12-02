"use client";
import { useEffect, useState } from "react";

export function BoardBar({ onClose }: { onClose: () => void }) {
  const [greet, setGreet] = useState("Hello");
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <div className="aip-bar">
      <span className="aip-logo">
        <svg width="22" height="18.6" viewBox="0 0 52 44" aria-hidden="true">
          <path d="M2 20a17 17 0 0 1 34 0z" fill="#161616" />
          <path d="M50 24a17 17 0 0 1-34 0z" fill="#161616" />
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
        onClick={onClose}
        style={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.06)" }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2" />
          <path d="M12 8.5v3.5l2.2 1.4" />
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
