"use client";
import { BoardBar } from "./Board.sub";
import { JobsPanel } from "./JobsPanel";
import { Scoreboard } from "./Scoreboard";
import type { AiFile } from "@/lib/types";

export function Board({ open, onClose, onPreview, onToast }: { open: boolean; onClose: () => void; onPreview?: (f: AiFile) => void; onToast?: (m: string) => void }) {
  return (
    <section className={`aip-card aip-app ${open ? "open" : ""}`} aria-label="Scoreboard">
      <BoardBar onClose={onClose} />
      <JobsPanel onToast={onToast} />
      <Scoreboard onPreview={(f) => onPreview?.(f)} onToast={onToast} />
    </section>
  );
}
