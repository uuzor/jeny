"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-context";
import { Shell } from "./Shell";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Preview } from "@/components/preview/Preview";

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
  const router = useRouter();
  useEffect(() => {
    setPathname(window.location.pathname);
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPop);
    // patch pushState/replaceState to catch router.push
    const origPush = window.history.pushState;
    const origReplace = window.history.replaceState;
    // @ts-ignore
    window.history.pushState = function (...args) {
      // @ts-ignore
      origPush.apply(this, args);
      setPathname(window.location.pathname);
    };
    // @ts-ignore
    window.history.replaceState = function (...args) {
      // @ts-ignore
      origReplace.apply(this, args);
      setPathname(window.location.pathname);
    };
    return () => {
      window.removeEventListener("popstate", onPop);
      window.history.pushState = origPush;
      window.history.replaceState = origReplace;
    };
  }, []);

  useEffect(() => {
    const m = window.matchMedia("(max-width: 690px)");
    const sync = () => {
      setShowBoard(!m.matches);
      setIsMobileChrome(m.matches);
    };
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);

  // derive boardOpen from preview or pathname or showBoard
  const isBotsRoute = pathname?.startsWith("/bots");
  const isChatRoute = pathname?.startsWith("/chat");
  const isBotDetail = /^\/bots\/[^/]+/.test(pathname || "");
  const boardOpen = !!previewFile || isBotsRoute || (!isChatRoute && showBoard);
  // on mobile, /chat should be chat-only (board drawer closed)
  const activeView = isBotsRoute ? "bots" : isChatRoute ? "chat" : "board";
  // desktop bot detail shows side-by-side in board, so hide parallel chat to avoid duplicate
  const chatNode = isBotDetail && !isMobileChrome ? null : chat;

  const handleBoardClose = () => {
    if (previewFile) setPreviewFile(null);
    else if (isBotsRoute || isChatRoute) router.push("/app");
    else setShowBoard(false);
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      <Shell
        boardOpen={boardOpen}
        onBoardClose={handleBoardClose}
        toast={toast}
        leftCols={leftCols}
        layoutMode={layoutMode}
        onLeftColsChange={setLeftCols}
        onLayoutModeChange={setLayoutMode}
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
    </>
  );
}
