"use client";
import { useEffect, useRef, useState } from "react";
import "./image.css";
import { ImageActs, ImageMeta, ImageThink, ImageTool } from "./ImageWidget.sub";

export type ImageGenData = {
  prompt: string;
  imageUrl?: string;
};

export function ImageWidget({ initial, onClose }: { initial?: ImageGenData; onClose?: () => void }) {
  const [prompt, setPrompt] = useState(initial?.prompt || "A serene landscape with mountains at sunset, cinematic lighting");
  const [status, setStatus] = useState("Ready");
  const [progress, setProgress] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | null>(initial?.imageUrl || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [thinkOpen, setThinkOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // dots animation for frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ecebe6";
      for (let y = 0; y < h; y += 18) {
        for (let x = 0; x < w; x += 18) {
          const offset = (t * 0.5 + x * 0.02) % 18;
          if ((x + y) % 36 === 0) {
            ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 0.02 + x * 0.01);
            ctx.beginPath();
            ctx.arc(x + offset, y, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    };
    const tick = () => {
      t += 1;
      draw();
      raf = requestAnimationFrame(tick);
    };
    draw();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleGenerate = () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setStatus("Generating");
    setProgress(0);
    setImageUrl(null);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 18 + 8;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        // mock image - use picsum
        setImageUrl(`https://picsum.photos/seed/${encodeURIComponent(prompt.slice(0, 10))}/600/600`);
        setStatus("Done");
        setIsGenerating(false);
        setProgress(100);
      } else {
        setProgress(p);
        setStatus(`Generating ${Math.round(p)}%`);
      }
    }, 320);
  };

  return (
    <div className="ig" style={{ maxWidth: "100%" }}>
      <div className="ig-col" style={{ maxWidth: "100%" }}>
        <ImageThink expanded={thinkOpen} onToggle={() => setThinkOpen((v) => !v)} />
        {thinkOpen && (
          <ul className="ig-log">
            <li className="done">
              <i />
              Analyzed prompt
            </li>
            <li className={isGenerating ? "now" : "done"}>
              <i />
              {isGenerating ? "Creating image..." : "Ready to generate"}
            </li>
          </ul>
        )}
        <ImageTool />
        <ImageMeta status={status} />
        <div className="ig-frame" role="img" aria-label={imageUrl ? "Generated image" : "No image yet"}>
          <canvas ref={canvasRef} className="ig-dots" aria-hidden="true" width={460} height={460} style={{ opacity: imageUrl ? 0 : 1 }} />
          <div className="ig-img" style={{ opacity: imageUrl ? 1 : 0, backgroundImage: imageUrl ? `url(${imageUrl})` : undefined, filter: isGenerating ? "blur(8px)" : "none" }} />
          {!imageUrl && !isGenerating && (
            <button className="ig-go" onClick={handleGenerate}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" /></svg>
              Generate image
            </button>
          )}
          {imageUrl && <span className="ig-pill">Generated</span>}
          <span className="ig-bar" style={{ opacity: isGenerating ? 1 : 0 }}>
            <i style={{ width: `${progress}%` }} />
          </span>
        </div>
        <ImageActs />
        {onClose && (
          <button onClick={onClose} style={{ marginTop: 8, fontSize: 12, color: "#8c8b86", textAlign: "center", width: "100%" }}>
            Close
          </button>
        )}
      </div>
    </div>
  );
}
