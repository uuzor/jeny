"use client";
import { PreviewBar, PreviewBody } from "./Preview.sub";

export type PreviewFile = import("@/lib/types").AiFile;

export function Preview({ file, onClose }: { file: PreviewFile; onClose: () => void }) {
  return (
    <section className="aip-card aip-app open" aria-label="File preview" style={{ animation: "aip-in .3s ease" }}>
      <PreviewBar name={file.name} meta={file.meta} onClose={onClose} onOpen={() => file.url && window.open(file.url, "_blank")} />
      <PreviewBody file={file} />
    </section>
  );
}
