import fs from "fs";
import path from "path";
import Link from "next/link";

export default function LandingPage() {
  // NOTE: keep the filenames as string literals. A helper taking the path as
  // a parameter makes the path statically unknown, and Next's file tracer
  // then sweeps the whole project tree — including backend/src/mastra/public/
  // mastra.duckdb.wal, which the running backend locks (build FATAL os error
  // 32). Literals trace exactly these three files.
  const base = process.cwd();
  let landing = "";
  let question = "";
  let footer = "";
  try {
    landing = fs.readFileSync(path.join(base, "landing-extract2.html"), "utf8");
  } catch { /* preview without extract */ }
  try {
    question = fs.readFileSync(path.join(base, "question-extract.html"), "utf8");
  } catch { /* preview without extract */ }
  try {
    footer = fs.readFileSync(path.join(base, "footer-extract.html"), "utf8");
  } catch { /* preview without extract */ }
  const html = landing + question + footer;
  return (
    <>
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <Link href="/app" className="h-9 px-5 rounded-full bg-[#0F0F0F] text-white text-[13px] font-medium inline-flex items-center hover:bg-black transition-colors">
          Open app →
        </Link>
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
