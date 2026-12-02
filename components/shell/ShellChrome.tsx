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
