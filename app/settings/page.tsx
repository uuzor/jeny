import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { SettingsPage } from "@/components/settings/SettingsPage";
import "@/components/settings/settings.css";

// Full-screen settings (kb layout: rail + panel + main). Session read sits
// behind Suspense with connection() first — same Cache Components pattern
// as /login, so Auth.js request randomness never runs during prerender.
export const instant = false;

async function SettingsGate() {
  await connection();
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return (
    <QueryProvider>
      <SettingsPage />
    </QueryProvider>
  );
}

export default function SettingsRoute() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "grid", placeItems: "center", minHeight: "100dvh", color: "var(--muted)", fontSize: 13 }}>
          Loading settings…
        </div>
      }
    >
      <SettingsGate />
    </Suspense>
  );
}
