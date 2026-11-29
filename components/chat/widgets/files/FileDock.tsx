"use client";
import type { PreviewFile } from "@/components/preview/Preview";

export function FileDock({ files, onPreview }: { files: PreviewFile[]; onPreview: (f: PreviewFile) => void }) {
  if (files.length === 0) return null;
  return (
    <div className="msg ai" style={{ marginTop: 8 }}>
      <div style={{ fontSize: 12.5, color: "#8d8d86", marginBottom: 8, fontWeight: 500 }}>Generated files • {files.length}</div>
      <div className="atts" style={{ width: files.length === 1 ? 168 : 178, justifyContent: "flex-start" }}>
        {files.slice(0, 3).map((f, i) => (
          <button key={f.id} className="att" title={f.name} onClick={() => onPreview(f)} style={{ zIndex: files.length - i }}>
            <i>
              {f.kind === "gdoc" || f.kind === "docx" ? (
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path d="M6 3h8l4 4v14H6z" fill={f.color} />
                  <path d="M14 3v4h4" fill={f.color} opacity="0.7" />
                  <path d="M9 12h6M9 15h6M9 18h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              ) : f.kind === "gsheet" || f.kind === "xlsx" ? (
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="14" height="15" rx="2" fill={f.color} />
                  <path d="M7 8h7M7 11.5h7M7 15h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="14" height="15" rx="2" fill={f.color} />
                  <path d="M8 7h4M8 11h5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              )}
            </i>
            <span>
              <b>{f.name}</b>
              <small>{f.meta}</small>
            </span>
          </button>
        ))}
        {files.length > 3 && <span style={{ fontSize: 12, color: "#8d8d86", marginLeft: 8, alignSelf: "center" }}>+{files.length - 3}</span>}
      </div>
    </div>
  );
}
