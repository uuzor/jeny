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
          "--aip-ink": "#161616",
          "--aip-text": "#2a2a2a",
          "--aip-muted": "#8d8d86",
          "--aip-faint": "#a3a39c",
          "--aip-line": "#ececea",
          "--aip-soft": "#f4f4f2",
          "--aip-card": "#ffffff",
          "--aip-pill": "#2b2b2b",
          "--aip-w": "400px",
          "--aip-h": "100vh",
          "--aip-bg": "radial-gradient(120% 90% at 85% 100%, #cfe0c2 0%, transparent 60%), radial-gradient(90% 70% at 10% 0%, #f4f6f1 0%, transparent 70%), #e6ebe2",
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
