"use client";
import { useAppState } from "@/lib/app-context";
import { Board } from "@/components/board/Board";

export default function BoardDefault() {
  const { setPreviewFile, showToast } = useAppState();
  return <Board open={true} onClose={() => {}} onPreview={setPreviewFile} onToast={showToast} />;
}
