"use client";
import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type Resolved = "light" | "dark";

const Ctx = createContext<{ theme: Theme; resolved: Resolved; setTheme: (t: Theme) => void; toggle: () => void } | null>(null);

function getSystem(): Resolved {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("system");
  const [resolved, setResolved] = useState<Resolved>("light");

  useEffect(() => {
    const saved = (localStorage.getItem("jenyaitheme") || localStorage.getItem("lumitheme")) as Theme | null || "system";
    setTheme(saved);
  }, []);

  useEffect(() => {
    const r: Resolved = theme === "system" ? getSystem() : theme;
    setResolved(r);
    document.documentElement.dataset.theme = r;
    localStorage.setItem("jenyaitheme", theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;
    const m = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setResolved(m.matches ? "dark" : "light");
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  }, [theme]);

  // keep dataset in sync when system changes
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : t === "light" ? "dark" : resolved === "dark" ? "light" : "dark"));

  return <Ctx.Provider value={{ theme, resolved, setTheme, toggle }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTheme outside provider");
  return v;
}
