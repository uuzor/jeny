"use client";
import { useCallback, useEffect, useRef, useState } from "react";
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
  leftCols = 7,
  layoutMode = "both",
  onLeftColsChange,
  onLayoutModeChange,
}: {
  boardOpen: boolean;
  onBoardClose: () => void;
  toast: string | null;
  sidebar: React.ReactNode;
  board: React.ReactNode;
  preview?: React.ReactNode;
  previewActive?: boolean;
  chat: React.ReactNode;
  leftCols?: number;
  layoutMode?: "both" | "chatOnly" | "boardOnly";
  onLeftColsChange?: (n: number) => void;
  onLayoutModeChange?: (m: "both" | "chatOnly" | "boardOnly") => void;
}) {
  const [dragging, setDragging] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const startCols = useRef(leftCols);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (layoutMode !== "both") return;
      setDragging(true);
      startX.current = e.clientX;
      startCols.current = leftCols;
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    [leftCols, layoutMode],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging || !rowRef.current || !onLeftColsChange) return;
      const rect = rowRef.current.getBoundingClientRect();
      const deltaX = e.clientX - startX.current;
      const deltaCols = (deltaX / rect.width) * 12;
      let next = Math.round(startCols.current + deltaCols);
      next = Math.max(3, Math.min(9, next));
      if (next !== leftCols) onLeftColsChange(next);
    },
    [dragging, leftCols, onLeftColsChange],
  );

  const onPointerUp = useCallback(() => setDragging(false), []);

  useEffect(() => {
    if (!dragging) return;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [dragging, onPointerMove, onPointerUp]);

  // grid columns: sidebar trigger 20px hidden + left + handle + chat
  // handle only in both mode on desktop
  const isBoth = layoutMode === "both";
  const gridCols = isBoth ? `${leftCols}fr 6px ${12 - leftCols}fr` : layoutMode === "chatOnly" ? `1fr` : `1fr`;
  const showLeft = layoutMode !== "chatOnly";
  const showChat = layoutMode !== "boardOnly";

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
      <div
        ref={rowRef}
        className={`aip-row ${previewActive ? "preview-active" : ""} ${boardOpen ? "board-open" : ""} ${dragging ? "dragging" : ""} layout-${layoutMode}`}
        style={
          {
            // @ts-ignore — custom prop for desktop grid
            "--left-cols": String(leftCols),
          } as React.CSSProperties
        }
      >
        <SidebarTrigger />
        {sidebar}
        {showLeft && (
          <div className={`left-panel ${previewActive ? "preview-active" : ""} ${boardOpen ? "board-open" : ""}`}>
            <div className="board">{board}</div>
            {preview && <div className="preview">{preview}</div>}
          </div>
        )}
        {isBoth && showLeft && showChat && (
          <div
            className="drag-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize board and chat"
            onPointerDown={onPointerDown}
            onDoubleClick={() => onLeftColsChange?.(7)}
            title="Drag to resize — double click to reset"
          >
            <span />
          </div>
        )}
        <BoardScrim open={boardOpen} onClose={onBoardClose} />
        {showChat && <div className="chat-wrap" style={isBoth ? undefined : { gridColumn: "1 / -1" }}>{chat}</div>}
        {/* layout toggles — desktop only, floating top-right of row */}
        <div className="layout-toggles" aria-label="Layout">
          <button
            className={`lt-btn ${layoutMode === "boardOnly" ? "active" : ""}`}
            title="Board only"
            aria-pressed={layoutMode === "boardOnly"}
            onClick={() => onLayoutModeChange?.(layoutMode === "boardOnly" ? "both" : "boardOnly")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>
          </button>
          <button
            className={`lt-btn ${layoutMode === "both" ? "active" : ""}`}
            title="Split"
            aria-pressed={layoutMode === "both"}
            onClick={() => onLayoutModeChange?.("both")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/></svg>
          </button>
          <button
            className={`lt-btn ${layoutMode === "chatOnly" ? "active" : ""}`}
            title="Chat only"
            aria-pressed={layoutMode === "chatOnly"}
            onClick={() => onLayoutModeChange?.(layoutMode === "chatOnly" ? "both" : "chatOnly")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/></svg>
          </button>
        </div>
      </div>
      <Toast message={toast} />
    </div>
  );
}
