"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAppState } from "@/lib/app-context";
import { Shell } from "./Shell";
import { Sidebar, type SessionUser } from "@/components/sidebar/Sidebar";
import { Preview } from "@/components/preview/Preview";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { signOutAction } from "@/app/actions";

const ONBOARDED_KEY = "jenyai-onboarded";

function PathnameSync({ onChange }: { onChange: (p: string) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onChange(pathname || "/");
  }, [pathname, onChange]);
  return null;
}

export function ShellChrome({
  board,
  chat,
  modal,
  children,
}: {
  board: React.ReactNode;
  chat: React.ReactNode;
  modal: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { toast, leftCols, setLeftCols, layoutMode, setLayoutMode, previewFile, setPreviewFile, bots, showToast } = useAppState();
  const [showBoard, setShowBoard] = useState(true);
  const [pathname, setPathname] = useState("/");
  const [isMobileChrome, setIsMobileChrome] = useState(false);
  const [onboardOpen, setOnboardOpen] = useState(false);
  const onboardCheckedRef = useRef(false);
  const router = useRouter();

  // Identity for the sidebar + first-run onboarding (TanStack-cached). The
  // app layout already guarantees a session server-side; display state only.
  const sessionQuery = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const res = await fetch("/api/session", { credentials: "same-origin" });
      if (!res.ok) throw new Error(`session ${res.status}`);
      return (await res.json()) as { ok: true; user: NonNullable<SessionUser>; isNew: boolean };
    },
    staleTime: 60_000,
    retry: false,
  });
  const sessionUser: SessionUser | undefined = sessionQuery.data?.user ?? undefined;

  useEffect(() => {
    if (onboardCheckedRef.current || !sessionQuery.data) return;
    onboardCheckedRef.current = true;
    if (sessionQuery.data.isNew) {
      try {
        if (!window.localStorage.getItem(ONBOARDED_KEY)) setOnboardOpen(true);
      } catch { /* private mode: show once per load */ setOnboardOpen(true); }
    }
  }, [sessionQuery.data]);

  const finishOnboarding = () => {
    try { window.localStorage.setItem(ONBOARDED_KEY, "1"); } catch { /* ignore */ }
    setOnboardOpen(false);
  };

  useEffect(() => {
    const m = window.matchMedia("(max-width: 690px)");
    const sync = () => setIsMobileChrome(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);

  // derive focus from URL — single source for responsive priority
  const isBotsRoute = pathname?.startsWith("/app/bots");
  const isChatRoute = pathname?.startsWith("/app/chat");
  const isBotDetail = /^\/app\/bots\/[^/]+/.test(pathname || "");
  const isBotProfile = pathname?.includes("/profile");
  // focus: bot-profile > bot-chat > bots > chat > board
  const focusedPanel = isBotDetail ? (isBotProfile ? "bot-profile" : "bot-chat") : isBotsRoute ? "bots" : isChatRoute ? "chat" : "board";
  const boardOpen = !!previewFile || isBotsRoute || (!isChatRoute && showBoard);
  const activeView = isBotsRoute ? "bots" : isChatRoute ? "chat" : "board";
  // desktop bot detail shows side-by-side in board, so hide parallel chat to avoid duplicate
  const chatNode = isBotDetail && !isMobileChrome ? null : chat;

  const handleBoardClose = () => {
    if (previewFile) setPreviewFile(null);
    else if (isBotsRoute || isChatRoute) router.push("/app");
    else setShowBoard(false);
  };

  // bot detail should be the only thing on large screen — make it full width
  useEffect(() => {
    if (isBotDetail && !isMobileChrome) {
      if (layoutMode !== "boardOnly") setLayoutMode("boardOnly");
    } else if (!isBotDetail && layoutMode === "boardOnly" && !isMobileChrome) {
      // leaving bot detail on desktop should restore both
      setLayoutMode("both");
    }
  }, [isBotDetail, isMobileChrome, layoutMode, setLayoutMode]);

  // responsive priority: when shrinking, non-focused panel goes out first
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      if (w <= 900 && w > 690) {
        // tablet: keep both but ensure focused has more cols
        if (focusedPanel === "chat" && leftCols > 4) setLeftCols(3);
        if (focusedPanel !== "chat" && leftCols < 8) setLeftCols(7);
      }
      if (w <= 690) {
        // phone drawer: focused determines open
        if (focusedPanel === "chat" || focusedPanel === "bot-chat") setShowBoard(false);
        else if (focusedPanel === "bot-profile" || focusedPanel === "bots" || focusedPanel === "board") setShowBoard(true);
      }
    };
    window.addEventListener("resize", onResize);
    // also sync on pathname change
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, [focusedPanel, leftCols, setLeftCols]);

  return (
    <>
      <Suspense fallback={null}>
        <PathnameSync onChange={setPathname} />
      </Suspense>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      <Shell
        boardOpen={boardOpen}
        onBoardClose={handleBoardClose}
        toast={toast}
        leftCols={leftCols}
        layoutMode={layoutMode}
        onLeftColsChange={setLeftCols}
        onLayoutModeChange={(m) => {
          setLayoutMode(m);
          // pointer focus → URL
          if (m === "chatOnly") {
            // focus chat
            if (isBotDetail) {
              const id = pathname.split("/")[3];
              if (id) router.push(`/app/bots/${id}`);
              else router.push("/app/chat");
            } else router.push("/app/chat");
          } else if (m === "boardOnly") {
            if (isBotDetail) {
              const id = pathname.split("/")[3];
              if (id) router.push(`/app/bots/${id}/profile`);
              else router.push("/app/bots");
            } else router.push("/app");
          } else {
            // both — stay on current URL, just resize
          }
        }}
        sidebar={
          <Sidebar
            activeView={activeView as any}
            onShowBoard={() => {
              if (layoutMode === "chatOnly") setLayoutMode("both");
              router.push("/app");
              setShowBoard(true);
            }}
            onShowChat={() => {
              if (window.innerWidth <= 690) {
                router.push("/app/chat");
                setShowBoard(false);
              } else {
                const el = document.querySelector<HTMLElement>(".chat-wrap");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }
            }}
            onToast={showToast}
            sessionUser={sessionUser}
            onSignIn={() => router.push("/login")}
            onSignOut={() => signOutAction()}
            onSettings={() => router.push("/settings")}
            bots={bots.map((b) => ({ id: b.id, name: b.name }))}
            onBotClick={(id) => {
              if (layoutMode === "chatOnly") setLayoutMode("both");
              router.push(`/app/bots/${id}`);
              setShowBoard(true);
            }}
            onAddBot={() => {
              if (layoutMode === "chatOnly") setLayoutMode("both");
              router.push("/app/bots");
              setShowBoard(true);
            }}
          />
        }
        board={board}
        preview={previewFile ? <Preview file={previewFile} onClose={() => setPreviewFile(null)} /> : null}
        previewActive={!!previewFile}
        chat={chatNode}
      />
      {modal}
      {children}
      <Onboarding open={onboardOpen} userName={sessionUser?.name} onDone={finishOnboarding} />
    </>
  );
}
