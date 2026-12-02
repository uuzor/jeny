import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#FCFCF9] text-[#111111] selection:bg-[#111111] selection:text-white">
      {/* Header — minimal, like cuedesign.space */}
      <header className="max-w-[1120px] mx-auto px-6 md:px-8 h-[64px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-[8px] bg-[#111111] text-white grid place-items-center">
            <svg width="16" height="13" viewBox="0 0 52 44" aria-hidden="true">
              <path d="M2 20a17 17 0 0 1 34 0z" fill="white" />
              <path d="M50 24a17 17 0 0 1-34 0z" fill="white" />
            </svg>
          </span>
          <span className="text-[15px] font-medium tracking-[-0.2px]">Lumi</span>
        </Link>
        <nav className="hidden md:flex items-center gap-7 text-[13.5px] text-[#6b6b6b]">
          <Link href="/app" className="hover:text-[#111] transition-colors">App</Link>
          <Link href="/app/bots" className="hover:text-[#111] transition-colors">Bots</Link>
          <a href="#" className="hover:text-[#111] transition-colors">Manifesto</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/app" className="hidden md:inline-flex h-8 px-4 rounded-full bg-[#111111] text-white text-[13px] font-medium hover:bg-black transition-colors">
            Open app
          </Link>
          <Link href="/app" className="md:hidden w-8 h-8 rounded-full bg-[#111111] text-white grid place-items-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
          </Link>
        </div>
      </header>

      {/* Hero — huge whitespace, like cuedesign.space */}
      <section className="max-w-[1120px] mx-auto px-6 md:px-8 pt-16 md:pt-24 pb-16">
        <div className="max-w-[720px]">
          <p className="text-[13px] tracking-[0.16em] uppercase text-[#9a9a9a] mb-6">Personal AI • One chat</p>
          <h1 className="text-[40px] md:text-[56px] font-[380] leading-[0.95] tracking-[-1.5px] text-[#111]">
            Your second brain,
            <br />
            <span className="text-[#9a9a9a]">without the noise.</span>
          </h1>
          <p className="mt-6 text-[17px] leading-[1.6] text-[#4a4a4a] max-w-[560px]">
            One continuous chat, a calm Scoreboard, and bots that handle the busywork. No bento, no clutter — just what matters today.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link href="/app" className="h-10 px-6 rounded-full bg-[#111111] text-white text-[14px] font-medium inline-flex items-center gap-2 hover:bg-black transition-colors">
              Start chatting
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><path d="M7 12h10M13 7l5 5-5 5" /></svg>
            </Link>
            <Link href="/app/bots" className="h-10 px-6 rounded-full bg-white border border-[#e8e8e6] text-[14px] font-medium inline-flex items-center hover:bg-[#f5f5f3] transition-colors">
              Meet bots
            </Link>
          </div>
          <div className="mt-10 flex items-center gap-4 text-[12.5px] text-[#9a9a9a]">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#0ea5e9]"/>2 bots active</span>
            <span>·</span>
            <span>No credit card</span>
            <span>·</span>
            <span>Private by default</span>
          </div>
        </div>

        {/* Minimal preview — single card, not bento */}
        <div className="mt-16 md:mt-20 grid md:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          <div className="rounded-[24px] bg-white border border-[#ececec] shadow-[0_1px_2px_rgba(0,0,0,.04),0_16px_32px_-16px_rgba(0,0,0,.12)] overflow-hidden">
            <div className="h-[52px] px-5 flex items-center justify-between border-b border-[#f0f0f0]">
              <span className="text-[13px] font-medium">Today</span>
              <span className="text-[12px] text-[#9a9a9a]">3 open • 2 done</span>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-[14px] bg-[#fcfcf9] border border-[#f0f0f0]">
                <span className="w-8 h-8 rounded-full bg-[#111] text-white grid place-items-center text-[12px]">✓</span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium leading-none">Dentist — 10:00 AM</div>
                  <div className="text-[12px] text-[#8a8a8a]">Smile clinic • done</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-[14px] bg-white border border-[#ececec]">
                <span className="w-8 h-8 rounded-full bg-[#eef2ff] grid place-items-center">◐</span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium leading-none">Client meeting — 1:00 PM</div>
                  <div className="text-[12px] text-[#8a8a8a]">Zoom • in 2h</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-[14px] bg-white border border-[#ececec] opacity-60">
                <span className="w-8 h-8 rounded-full bg-[#f3f3f3] grid place-items-center">○</span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium leading-none">Reminder — Sara’s birthday</div>
                  <div className="text-[12px] text-[#8a8a8a]">8:00 PM</div>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-[24px] bg-[#111111] text-white p-6 md:p-7 flex flex-col min-h-[280px]">
            <div className="w-8 h-8 rounded-full bg-white/10 grid place-items-center mb-6">✦</div>
            <h3 className="text-[20px] font-medium leading-[1.2] tracking-[-0.3px]">One chat. Everywhere.</h3>
            <p className="mt-3 text-[14px] leading-[1.6] text-white/60">Ask, attach, generate. Your bots share the same memory — no switching.</p>
            <div className="mt-auto pt-6 flex items-center gap-2 text-[12.5px] text-white/50">
              <span className="w-6 h-6 rounded-full bg-white text-[#111] grid place-items-center text-[10px] font-medium">A</span>
              Christine • 2 min ago
            </div>
          </div>
        </div>
      </section>

      {/* Footer meta — cuedesign minimal */}
      <footer className="max-w-[1120px] mx-auto px-6 md:px-8 py-10 border-t border-[#ececec] flex flex-col md:flex-row gap-4 items-start md:items-center justify-between text-[12.5px] text-[#9a9a9a]">
        <span>© 2026 Lumi — Built for focus.</span>
        <span className="flex items-center gap-4">
          <a href="#" className="hover:text-[#111]">Privacy</a>
          <a href="#" className="hover:text-[#111]">Changelog</a>
          <a href="#" className="hover:text-[#111]">X</a>
        </span>
      </footer>
    </main>
  );
}
