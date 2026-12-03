import fs from "fs";
import path from "path";
import Link from "next/link";

export default function LandingPage() {
  const htmlPath = path.join(process.cwd(), "landing-extract2.html");
  let html = "";
  try {
    html = fs.readFileSync(htmlPath, "utf8");
  } catch {
    html = '<div style="padding:48px;text-align:center">Landing not found</div>';
  }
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
