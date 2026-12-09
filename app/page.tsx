import fs from "fs";
import path from "path";
import Link from "next/link";

export default function LandingPage() {
  // NOTE: keep the filenames as string literals. A helper taking the path as
  // a parameter makes the path statically unknown, and Next's file tracer
  // then sweeps the whole project tree — including backend/src/mastra/public/
  // mastra.duckdb.wal, which the running backend locks (build FATAL os error
  // 32). Literals trace exactly these three files. The extracts live under
  // app/extracts/ (not root) so Tailwind's scoped scan (globals.css @source)
  // picks up their utilities.
  const base = process.cwd();
  let landing = "";
  let question = "";
  let footer = "";
  try {
    landing = fs.readFileSync(path.join(base, "app", "extracts", "landing-extract2.html"), "utf8");
  } catch { /* preview without extract */ }
  try {
    question = fs.readFileSync(path.join(base, "app", "extracts", "question-extract.html"), "utf8");
  } catch { /* preview without extract */ }
  try {
    footer = fs.readFileSync(path.join(base, "app", "extracts", "footer-extract.html"), "utf8");
  } catch { /* preview without extract */ }
  // Home-page presentation overrides live here in React (not in the static
  // extracts): large screens show the Scoreboard caption as a side-by-side
  // row with each item stacked on its own line instead of one inline sentence.
  // Title-agnostic: only the inline sentence is swapped, so title styling
  // stays solely in the extract file.
  const SCOREBOARD_CAPTION_OLD =
    '>Scoreboard - Life at a glance</strong> AI Suggestions • Today\'s Overview • Updates • Tasks • Notes - your whole day, at a glance.</p>';
  const SCOREBOARD_CAPTION_NEW =
    '>Scoreboard - Life at a glance</strong></p>' +
    '<div class="grid grid-cols-2 md:grid-cols-5 gap-x-2 gap-y-1 mt-3 mb-2 text-[13px] font-medium text-[#475569]">' +
    "<div>AI Suggestions</div><div>Today's Overview</div><div>Updates</div><div>Tasks</div><div>Notes</div></div>" +
    '<p class="text-[13px] text-[#64748B] leading-[1.6]">— your whole day, at a glance.</p>';
  const html = (landing + question + footer).replace(SCOREBOARD_CAPTION_OLD, SCOREBOARD_CAPTION_NEW);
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
