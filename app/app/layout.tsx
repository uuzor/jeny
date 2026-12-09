import "../chat.css";
import "../board.css";
import "../scoreboard.css";
import "../shell.css";
import "../thinking.css";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { AppProvider } from "@/lib/app-context";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ShellChrome } from "@/components/shell/ShellChrome";

// Auth gate for the whole app. The session read lives behind Suspense (Next 16
// Cache Components auth guide) so the static shell can prerender and only the
// gate streams in at request time. Anonymous visitors go to /login before any
// slot renders (APIs 401 independently).
export const instant = false;

async function AppGate({ children }: { children: React.ReactNode }) {
  // Same as login: stop the prerender before Auth.js request randomness runs.
  await connection();
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return <>{children}</>;
}

export default function AppLayout({
  children,
  board,
  chat,
  modal,
}: LayoutProps<"/app"> & { board: React.ReactNode; chat: React.ReactNode; modal: React.ReactNode }) {
  return (
    <QueryProvider>
      <AppProvider>
        <Suspense fallback={null}>
          <AppGate>
            <ShellChrome board={board} chat={chat} modal={modal}>
              {children}
            </ShellChrome>
          </AppGate>
        </Suspense>
      </AppProvider>
    </QueryProvider>
  );
}
