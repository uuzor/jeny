import { signIn } from "@/auth";
import { getSessionUserId } from "@/lib/session";
import { redirect } from "next/navigation";

// Session is read at request time — blocking page under Cache Components
// (Next 16 auth guide: opt out with instant=false, adopt streaming later).
export const instant = false;

export default async function LoginPage() {
  const userId = await getSessionUserId();
  if (userId) redirect("/app");

  const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

  return (
    <main className="min-h-dvh grid place-items-center p-6" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div
        className="w-full max-w-sm rounded-3xl p-6"
        style={{ background: "var(--card)", boxShadow: "var(--shadow)", border: "1px solid var(--line)" }}
      >
        <h1 className="text-xl font-semibold tracking-tight">Sign in to JenyAI</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
          One conversation. Your day at a glance. Jeny only acts with your approval.
        </p>

        {hasGoogle ? (
          <form
            className="mt-6"
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/app" });
            }}
          >
            <button
              type="submit"
              className="w-full h-11 rounded-full text-sm font-medium text-white"
              style={{ background: "var(--pill)" }}
            >
              Continue with Google
            </button>
          </form>
        ) : (
          <p className="mt-6 text-sm rounded-2xl p-3" style={{ background: "var(--soft)", color: "var(--muted)" }}>
            Google sign-in is not configured yet. Set <code>AUTH_GOOGLE_ID</code>,{" "}
            <code>AUTH_GOOGLE_SECRET</code> and <code>AUTH_SECRET</code> (see infra/.env.example).
          </p>
        )}

        <p className="mt-4 text-xs" style={{ color: "var(--faint)" }}>
          Your connected accounts and memories stay yours. Jeny never trains on your data.
        </p>
      </div>
    </main>
  );
}
