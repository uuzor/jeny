import fs from "fs";
import path from "path";
import Link from "next/link";

export default function LandingPage() {
  const base = process.cwd();
  const read = (p: string) => {
    try {
      return fs.readFileSync(path.join(base, /*turbopackIgnore: true*/ p), "utf8");
    } catch {
      return "";
    }
  };
  const landing = read("landing-extract2.html");
  const question = read("question-extract.html");
  const footer = read("footer-extract.html");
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
