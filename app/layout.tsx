import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./theme.css";
import "./chat.css";
import "./board.css";
import "./scoreboard.css";
import "./shell.css";
import "./thinking.css";
import { Suspense } from "react";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AppProvider } from "@/lib/app-context";
import { ShellChrome } from "@/components/shell/ShellChrome";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lumi — Personal AI",
  description: "One continuous chat + Scoreboard",
};

export default function RootLayout({
  children,
  board,
  chat,
  modal,
}: LayoutProps<"/"> & { board: React.ReactNode; chat: React.ReactNode; modal: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('lumitheme')||'system';var r=t==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):t;document.documentElement.dataset.theme=r}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AppProvider>
            <Suspense fallback={null}>
              <ShellChrome board={board} chat={chat} modal={modal}>
                {children}
              </ShellChrome>
            </Suspense>
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
