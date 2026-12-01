"use client";
import { useAppState } from "@/lib/app-context";
import { Board } from "@/components/board/Board";

export default function BoardSlot() {
  const { setPreviewFile, showToast } = useAppState();
  // showBoard is managed in layout AppShell, so Board's open always true on desktop, drawer controlled there via CSS
  return <Board open={true} onClose={() => {}} onPreview={setPreviewFile} onToast={showToast} />;
}
