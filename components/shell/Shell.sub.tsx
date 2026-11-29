export function SidebarTrigger() {
  return <div className="sidebar-trigger" aria-hidden />;
}

export function BoardScrim({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <div className={`board-drawer-scrim ${open ? "open" : ""}`} onClick={onClose} />;
}

export function Toast({ message }: { message: string | null }) {
  return <div className={`toast ${message ? "on" : ""}`}>{message}</div>;
}
