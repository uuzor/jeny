"use client";

export function PreviewBar({ name, meta, onClose, onOpen }: { name: string; meta: string; onClose: () => void; onOpen?: () => void }) {
  return (
    <div className="aip-bar">
      <span className="aip-logo">
        <svg width="22" height="18.6" viewBox="0 0 52 44" aria-hidden="true">
          <path d="M2 20a17 17 0 0 1 34 0z" fill="#161616" />
          <path d="M50 24a17 17 0 0 1-34 0z" fill="#161616" />
        </svg>
      </span>
      <span className="aip-crumb" style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
        <b style={{ fontSize: 14 }}>{name}</b>
        <small style={{ color: "#9b9b9b", fontSize: 12 }}>{meta}</small>
      </span>
      <span className="aip-sp" />
      <button type="button" className="aip-tg" aria-label="Open in new tab" title="Open" onClick={onOpen}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      </button>
      <button type="button" className="aip-tg" aria-label="Close preview" title="Back to board" onClick={onClose} style={{ marginLeft: 6 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}

export function PreviewBody({ file }: { file: { name: string; meta: string; kind: string; url?: string } }) {
  const isDoc = file.kind === "gdoc" || file.kind === "docx";
  const isSheet = file.kind === "gsheet" || file.kind === "xlsx";
  const isSlide = file.kind === "gslide";

  if (file.url && (isDoc || file.kind === "pdf")) {
    return (
      <div style={{ flex: 1, minHeight: 0, background: "#fff" }}>
        <iframe src={file.url} title={file.name} style={{ width: "100%", height: "100%", border: 0 }} />
      </div>
    );
  }

  if (isSheet) {
    return (
      <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 16, background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f4f4f2" }}>
              <th style={{ textAlign: "left", padding: "8px 10px", border: "1px solid #ececea" }}>Task</th>
              <th style={{ textAlign: "left", padding: "8px 10px", border: "1px solid #ececea" }}>Owner</th>
              <th style={{ textAlign: "left", padding: "8px 10px", border: "1px solid #ececea" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>Onboarding checklist</td>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>Design</td>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>In progress</td>
            </tr>
            <tr>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>Search prototype</td>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>Eng</td>
              <td style={{ padding: "8px 10px", border: "1px solid #ececea" }}>Planned</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (isSlide) {
    return (
      <div style={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center", background: "#f4f4f2", color: "#8d8d86" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>▦</div>
          <div style={{ fontSize: 13 }}>Slide preview — {file.name}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 24, background: "#fff" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{file.name}</h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: "#3a3a3a" }}>
          This is a preview of <b>{file.name}</b> ({file.meta}). The real file would be rendered here — for Docs we show formatted text, for Sheets a grid, for PDF a canvas.
        </p>
        <div style={{ marginTop: 16, padding: 12, background: "#f4f4f2", borderRadius: 8, fontSize: 13, color: "#6b6b72" }}>Preview URL: {file.url || "—"}</div>
      </div>
    </div>
  );
}
