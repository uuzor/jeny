import "../chat.css";
import "../board.css";
import "../scoreboard.css";
import "../shell.css";
import "../thinking.css";
import { Suspense } from "react";
import { AppProvider } from "@/lib/app-context";
import { ShellChrome } from "@/components/shell/ShellChrome";

export default function AppLayout({
  children,
  board,
  chat,
  modal,
}: LayoutProps<"/app"> & { board: React.ReactNode; chat: React.ReactNode; modal: React.ReactNode }) {
  return (
    <AppProvider>
      <Suspense fallback={null}>
        <ShellChrome board={board} chat={chat} modal={modal}>
          {children}
        </ShellChrome>
      </Suspense>
    </AppProvider>
  );
}
