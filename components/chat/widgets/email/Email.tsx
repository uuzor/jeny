"use client";
import { useRef, useState } from "react";
import "./email.css";
import { EmailFiles, EmailFooter, EmailFrom, EmailRow, EmailWin } from "./Email.sub";

type EmailData = {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
};

export function EmailWidget({
  initial = {
    to: "studio@company.com",
    subject: "Launch moves to next Thursday",
    body: `<p>Hey <span class="sa-at" contenteditable="false">@Studio team</span></p><p>I just wanted to quickly let you know that we are going to move the launch to next Thursday. Honestly the onboarding flow is not really ready yet and I think we need a few more days to fix it properly.</p><p><span class="sa-typo" data-fix="It's">Its</span> not a big change for most of you. If your work is done, you <span class="sa-typo" data-fix="don't">dont</span> have to do anything. If you are waiting on design, we will <span class="sa-typo" data-fix="receive">recieve</span> the final screens by <span class="sa-at date" contenteditable="false">@Monday</span>.</p><p>Thanks for being so patient with this, it really means a lot.</p>`,
  },
  onSend,
  onClose,
  compact = true,
}: {
  initial?: EmailData;
  onSend?: (data: EmailData & { bodyHtml: string }) => void;
  onClose?: () => void;
  compact?: boolean;
}) {
  const [to, setTo] = useState(initial.to);
  const [cc, setCc] = useState(initial.cc || "");
  const [bcc, setBcc] = useState(initial.bcc || "");
  const [showCc, setShowCc] = useState(!!initial.cc);
  const [showBcc, setShowBcc] = useState(!!initial.bcc);
  const [subject, setSubject] = useState(initial.subject);
  const [files, setFiles] = useState<{ name: string; size: string }[]>([{ name: "onboarding-flow-v3.pdf", size: "2.4 MB" }]);
  const [isWide, setIsWide] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const count = subject.length;
  const countClass = count > 70 ? "low" : "";

  const handleSend = () => {
    const bodyHtml = editorRef.current?.innerHTML || initial.body;
    onSend?.({ to, cc, bcc, subject, body: bodyHtml, bodyHtml });
    setShowToast("Email sent");
    setTimeout(() => setShowToast(null), 2000);
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list).map((f) => ({ name: f.name, size: `${(f.size / 1024 / 1024).toFixed(1)} MB` }));
    setFiles((p) => [...p, ...arr]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleTypoFix = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("sa-typo")) {
      const fix = target.getAttribute("data-fix");
      if (fix) target.textContent = fix;
      target.classList.remove("sa-typo");
    }
  };

  return (
    <div
      className={`sai ${compact ? "sai-chat" : "sai-bd"}`}
      style={
        {
          "--sa-page": compact ? "transparent" : "#f7f6f3",
          "--sa-card": "#ffffff",
          "--sa-line": "#ecebe7",
          "--sa-line2": "#f0efeb",
          "--sa-ink": "#161616",
          "--sa-ink2": "#3a3a38",
          "--sa-sub": "#85847f",
          "--sa-faint": "#b4b3ad",
          "--sa-hover": "#f3f2ef",
          "--sa-press": "#ebeae6",
          "--sa-sel": "#dfe3ff",
          "--sa-ai": "#4a5cff",
          "--sa-add": "#e7eaff",
          "--sa-addInk": "#2a3bd8",
          "--sa-foot": "#fbfbfa",
          "--sa-mention": "#fde8d4",
          "--sa-mentionInk": "#7a3d0a",
          "--sa-chip": "#f1f0ec",
          "--sa-red": "#e5484d",
          "--sa-link": "#2a3bd8",
          "--sa-btn": "#0c0c0c",
          "--sa-btnInk": "#ffffff",
          "--sa-font": "Inter, system-ui, sans-serif",
          "--sa-max": compact ? "100%" : "820px",
        } as React.CSSProperties
      }
    >
      <div className={`sa-card ${isWide ? "wide" : ""}`} style={{ maxWidth: "100%", margin: 0, borderRadius: compact ? "16px" : undefined }}>
        <EmailWin onExpand={() => setIsWide((v) => !v)} onClose={onClose} isWide={isWide} />
        <div className="sa-inner">
          <EmailRow label="From:">
            <EmailFrom name="Maya Rao" initials="MR" />
            <div className="sa-cc">
              <button type="button" className={`sa-tb ${showCc ? "on" : ""}`} onClick={() => setShowCc((v) => !v)}>
                Cc
              </button>
              <button type="button" className={`sa-tb ${showBcc ? "on" : ""}`} onClick={() => setShowBcc((v) => !v)}>
                Bcc
              </button>
            </div>
          </EmailRow>

          <EmailRow label="To:">
            <input aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Add recipients" />
          </EmailRow>

          {showCc && (
            <EmailRow label="Cc:">
              <input aria-label="Cc" value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Cc" />
            </EmailRow>
          )}
          {showBcc && (
            <EmailRow label="Bcc:">
              <input aria-label="Bcc" value={bcc} onChange={(e) => setBcc(e.target.value)} placeholder="Bcc" />
            </EmailRow>
          )}

          <div className="sa-row sa-subj">
            <input maxLength={80} aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
            <span className={`sa-count ${countClass}`}>{subject.length}</span>
          </div>

          <div
            ref={editorRef}
            className="sa-ed"
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            role="textbox"
            aria-multiline="true"
            onClick={handleTypoFix}
            dangerouslySetInnerHTML={{ __html: initial.body }}
          />

          <EmailFiles files={files} onRemove={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))} />
        </div>

        <EmailFooter onSend={handleSend} onAttach={() => fileRef.current?.click()} filesCount={files.length} onDiscard={onClose} />
        <input ref={fileRef} type="file" hidden multiple onChange={handleFiles} />

        <div className={`sa-toast ${showToast ? "on" : ""}`} role="status">
          <span>{showToast}</span>
          {showToast && <button onClick={() => setShowToast(null)}>Undo</button>}
        </div>
      </div>
    </div>
  );
}
