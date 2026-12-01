"use client";
import { BoardScrim, SidebarTrigger, Toast } from "./Shell.sub";

export function Shell({
  boardOpen,
  onBoardClose,
  toast,
  sidebar,
  board,
  preview,
  previewActive,
  chat,
}: {
  boardOpen: boolean;
  onBoardClose: () => void;
  toast: string | null;
  sidebar: React.ReactNode;
  board: React.ReactNode;
  preview?: React.ReactNode;
  previewActive?: boolean;
  chat: React.ReactNode;
}) {
  return (
    <div
      className="aip aip-bd lumi-shell"
      style={
        {
          "--aip-ink": "var(--ink)",
          "--aip-text": "var(--text)",
          "--aip-muted": "var(--muted)",
          "--aip-faint": "var(--faint)",
          "--aip-line": "var(--line)",
          "--aip-soft": "var(--soft)",
          "--aip-card": "var(--card)",
          "--aip-pill": "var(--pill)",
          "--aip-w": "400px",
          "--aip-h": "100vh",
          "--aip-bg": "var(--aip-bg)",
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        } as React.CSSProperties
      }
    >
      <div className={`aip-row ${previewActive ? "preview-active" : ""} ${boardOpen ? "board-open" : ""}`}>
        <SidebarTrigger />
        {sidebar}
        <div className={`left-panel ${previewActive ? "preview-active" : ""} ${boardOpen ? "board-open" : ""}`}>
          <div className="board">{board}</div>
          {preview && <div className="preview">{preview}</div>}
        </div>
        <BoardScrim open={boardOpen} onClose={onBoardClose} />
        {chat}
      </div>
      <Toast message={toast} />
    </div>
  );
}
