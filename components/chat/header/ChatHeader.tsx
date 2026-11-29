"use client";
import { HeaderButtons, HistPop, MemoryToggle, TitleButton } from "./ChatHeader.sub";

export function ChatHeader({
  title,
  memory,
  big,
  showHist,
  showMore,
  onToggleHist,
  onToggleMemory,
  onToggleBig,
  onToggleMore,
  onSelectHist,
  onNewChat,
  onClear,
  onToast,
  onShowBoard,
  onClose,
}: {
  title: string;
  memory: boolean;
  big: boolean;
  showHist: boolean;
  showMore: boolean;
  onToggleHist: () => void;
  onToggleMemory: () => void;
  onToggleBig: () => void;
  onToggleMore: () => void;
  onSelectHist: (m: string) => void;
  onNewChat: () => void;
  onClear: () => void;
  onToast: (m: string) => void;
  onShowBoard: () => void;
  onClose: () => void;
}) {
  return (
    <header className="hd">
      <button className="mobile-board-btn" onClick={onShowBoard} aria-label="Open board">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M9 3v18" />
        </svg>
        Board
      </button>
      <TitleButton title={title} expanded={showHist} onClick={onToggleHist} />
      <HistPop open={showHist} onSelect={onSelectHist} />
      <span className="sp" />
      <MemoryToggle checked={memory} onToggle={onToggleMemory} />
      <span className="vr" />
      <HeaderButtons onNewChat={onNewChat} onToast={onToast} big={big} onToggleBig={onToggleBig} showMore={showMore} onToggleMore={onToggleMore} onClear={onClear} />
      <button className="hb x" aria-label="Close" onClick={onClose}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </header>
  );
}
