import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { KbSettings } from "@/components/settings/KbSettings";
import "@/components/settings/kb.css";

// Full-screen settings replicating settings.html (kb layout). Session read
// behind Suspense with connection() first — same Cache Components pattern
// as /login, so Auth.js request randomness never runs during prerender.
export const instant = false;

async function SettingsGate() {
  await connection();
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return (
    <QueryProvider>
      <KbSettings />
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
