"use client";
import { useState } from "react";
import { AuthArt } from "@/components/auth/AuthArt";

const HELPS = [
  { id: "schedule", title: "Stay on schedule", sub: "Dentists, meetings, birthdays" },
  { id: "inbox", title: "Tame my inbox", sub: "Summaries and drafts" },
  { id: "remember", title: "Remember things", sub: "People, preferences, plans" },
  { id: "research", title: "Plan & research", sub: "Trips, decisions, deep dives" },
];

const AV_COLORS = ["#1a6fe8", "#7a5cff", "#22a861", "#e0a526"];

function CheckTick({ on }: { on?: boolean }) {
  return (
    <span className="ad-tick" style={on ? { background: "#1a6fe8", borderColor: "#1a6fe8" } : undefined} aria-hidden>
      {on && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      )}
    </span>
  );
}

function lineLogo(d: string) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function Onboarding({ open, userName, onDone }: { open: boolean; userName?: string | null; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [back, setBack] = useState(false);
  const [name, setName] = useState(userName || "");
  const [helps, setHelps] = useState<string[]>([]);
  const [seeds, setSeeds] = useState<string[]>([]);
  const [seedInput, setSeedInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [done, setDone] = useState(false);
  if (!open) return null;

  const TOTAL = 4;
  const addSeed = () => {
    const v = seedInput.trim().slice(0, 200);
    if (!v || seeds.length >= 12) return;
    setSeeds((p) => [...p, v]);
    setSeedInput("");
  };
  const toggleHelp = (id: string) => setHelps((p) => (p.includes(id) ? p.filter((h) => h !== id) : [...p, id]));

  const finish = async () => {
    setSaving(true);
    setSaveError(false);
    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name: name.trim(), helps, seeds }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) setSaveError(true);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
      setDone(true);
    }
  };

  if (done) {
    const first = (name.trim() || userName || "").split(" ")[0];
    return (
      <div className="ad" style={{ position: "fixed", inset: 0, zIndex: 70, display: "grid", placeItems: "center", background: "rgba(15,15,20,.45)", padding: 20 }}>
        <div className="ad-done">
          <div className="mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <b>{first ? `You're set, ${first}` : "You're set"}</b>
          <ul>
            <li><span>Memory</span><span>{seeds.length > 0 ? `${seeds.length} thing${seeds.length > 1 ? "s" : ""} saved` : "Private by default"}</span></li>
            <li><span>Focus</span><span>{helps.length > 0 ? `${helps.length} picked` : "Everything"}</span></li>
            <li><span>Writes</span><span>Approval card first</span></li>
          </ul>
          {saveError && <p className="ad-note" style={{ marginTop: 0, marginBottom: 12 }}>Couldn&apos;t save everything — you can add it later from chat.</p>}
          <button className="ad-reopen" style={{ width: "100%" }} onClick={onDone} autoFocus>
            Start chatting
          </button>
        </div>
      </div>
    );
  }

  const go = () => {
    if (step >= TOTAL - 1) void finish();
    else { setBack(false); setStep((v) => v + 1); }
  };

  return (
    <div className="ad ad-takeover" onClick={onDone}>
      <div className="ad-modal" role="dialog" aria-modal="true" aria-label="Welcome to JenyAI" onClick={(e) => e.stopPropagation()}>
        <AuthArt />
        <div className="ad-side">
          <div className="ad-top">
            <span className="ad-count">{step + 1} / {TOTAL}</span>
            <span className="ad-ticks" aria-hidden>
              {Array.from({ length: TOTAL }).map((_, i) => (
                <i key={i} className={i <= step ? "on" : ""} />
              ))}
            </span>
            <button className="ad-x" aria-label="Skip tour" onClick={onDone}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className={`ad-step${back ? " back" : ""}`} key={step}>
            {step === 0 && (
              <>
                <h2 className="ad-h">What should Jeny call you?</h2>
                <p className="ad-p">First names keep it personal. You can change it any time from chat.</p>
                <div className="ad-field">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    maxLength={80}
                    aria-label="Your first name"
                    autoFocus
                    onKeyDown={(e) => { if (e.key === "Enter") go(); }}
                  />
                </div>
                <div className="ad-foot">
                  <button className="ad-back" aria-label="Back" disabled onClick={() => {}}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </button>
                  <button className="ad-go solid" onClick={go}>Continue</button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="ad-h">What should Jeny help with first?</h2>
                <p className="ad-p">Pick any. Jeny will lean into these when it plans your day.</p>
                <div className="ad-list" role="group" aria-label="Help areas">
                  {HELPS.map((h) => {
                    const sel = helps.includes(h.id);
                    return (
                      <button key={h.id} type="button" role="checkbox" aria-checked={sel} className={`ad-row${sel ? " sel" : ""}`} onClick={() => toggleHelp(h.id)}>
                        <span className="ad-logo">{lineLogo("M4 6.5h12M4 10h12M4 13.5h7")}</span>
                        <span className="t"><b>{h.title}</b><span>{h.sub}</span></span>
                        <CheckTick on={sel} />
                      </button>
                    );
                  })}
                </div>
                <div className="ad-foot">
                  <button className="ad-back" aria-label="Back" onClick={() => { setBack(true); setStep(0); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </button>
                  <button className="ad-go" onClick={go}>{helps.length > 0 ? `Continue (${helps.length})` : "Skip for now"}</button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="ad-h">Three things to remember</h2>
                <p className="ad-p">Your dentist, your hours, your people — Jeny recalls them when it matters.</p>
                <div className="ad-field">
                  <input
                    value={seedInput}
                    onChange={(e) => setSeedInput(e.target.value)}
                    placeholder="e.g. My dentist is Dr. Rahman"
                    maxLength={200}
                    aria-label="Something for Jeny to remember"
                    onKeyDown={(e) => { if (e.key === "Enter") addSeed(); }}
                  />
                  <button onClick={addSeed} disabled={!seedInput.trim() || seeds.length >= 12}>Add</button>
                </div>
                {seeds.length > 0 && (
                  <ul className="ad-invites">
                    {seeds.map((s, i) => (
                      <li key={`${i}-${s}`}>
                        <span className="av" style={{ background: AV_COLORS[i % AV_COLORS.length] }}>
                          {(s.trim().charAt(0) || "•").toUpperCase()}
                        </span>
                        <span>{s}</span>
                        <em><i aria-hidden />saved on finish</em>
                        <button className="rm" aria-label={`Remove ${s.slice(0, 30)}`} onClick={() => setSeeds((p) => p.filter((_, j) => j !== i))}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                            <path d="M6 6l12 12M18 6L6 18" />
                          </svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="ad-foot">
                  <button className="ad-back" aria-label="Back" onClick={() => { setBack(true); setStep(1); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </button>
                  <button className="ad-go" onClick={go}>{seeds.length > 0 ? `Continue (${seeds.length})` : "Skip for now"}</button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="ad-h">Nothing runs without your card</h2>
                <p className="ad-p">Jeny reads and drafts freely. Anything that changes the world waits for your tap.</p>
                <div className="ad-list">
                  <div className="ad-row">
                    <span className="ad-logo">{lineLogo("M10 2.5l5.5 5.5L10 13.5 4.5 8zM10 13.5V18")}</span>
                    <span className="t"><b>Approval cards</b><span>Exact action, cost and recipients</span></span>
                    <span className="ad-state on"><i aria-hidden />Every write</span>
                  </div>
                  <div className="ad-row">
                    <span className="ad-logo">{lineLogo("M10 2.2l6.5 2.6v5c0 4-2.8 6.8-6.5 7.9-3.7-1.1-6.5-3.9-6.5-7.9v-5z")}</span>
                    <span className="t"><b>Private memory</b><span>Sourced, editable, exportable</span></span>
                    <span className="ad-state on"><i aria-hidden />Only yours</span>
                  </div>
                  <div className="ad-row">
                    <span className="ad-logo">{lineLogo("M3 5.5h14v9H3zM3 7l7 4.5L17 7")}</span>
                    <span className="t"><b>Gmail &amp; Calendar</b><span>Connect them from Tools when ready</span></span>
                    <span className="ad-state">Any time</span>
                  </div>
                </div>
                <div className="ad-foot">
                  <button className="ad-back" aria-label="Back" onClick={() => { setBack(true); setStep(2); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </button>
                  <button className="ad-go solid" onClick={() => void finish()} disabled={saving}>
                    {saving ? "Saving…" : "Finish"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
