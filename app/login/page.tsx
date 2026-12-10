import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { signIn, guestEnabled } from "@/auth";
import { getSessionUserId } from "@/lib/session";
import { redirect } from "next/navigation";
import { AuthArt, GoogleIcon } from "@/components/auth/AuthArt";

// Session is read at request time, behind Suspense (Next 16 Cache Components
// auth guide: cookie reads can't live in the static shell). The shell — art,
// headings, skeleton — prerenders; only the session check streams in.
export const instant = false;

function LoginSkeleton() {
  return (
    <div className="ad-side center" aria-hidden>
      <div className="ad-top">
        <span className="ad-count">JenyAI</span>
      </div>
      <div className="ad-step">
        <h1 className="ad-h" id="login-title">Sign in to JenyAI</h1>
        <p className="ad-p">One conversation. Your day at a glance. Jeny only acts with your approval.</p>
        <div className="ad-list">
          <div className="ad-row" style={{ background: "#f6f6f7" }}>
            <span className="ad-logo" />
            <span className="t"><b>&nbsp;</b><span>&nbsp;</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}

async function LoginGate() {
  // Prerendering stops here: Auth.js generates request randomness
  // (crypto.getRandomValues) on every auth() call, which must run at
  // request time, not during the static-shell prerender.
  await connection();
  const userId = await getSessionUserId();
  if (userId) redirect("/app");

  const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

  return (
    <div className="ad-side center">
      <div className="ad-top">
        <span className="ad-count">JenyAI</span>
        <Link href="/" className="ad-x" aria-label="Back to home">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
      </div>
      <div className="ad-step" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <h1 className="ad-h" id="login-title">
          Sign in to JenyAI
        </h1>
        <p className="ad-p">
          One conversation. Your day at a glance. Jeny only acts with your approval.
        </p>
        {hasGoogle ? (
          <form
            className="ad-list"
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/app" });
            }}
          >
            <button type="submit" className="ad-row cta">
              <span className="ad-logo">
                <GoogleIcon />
              </span>
              <span className="t">
                <b>Continue with Google</b>
              </span>
            </button>
          </form>
        ) : guestEnabled ? null : (
          <p className="ad-note" style={{ marginTop: 24 }}>
            Google sign-in is not configured yet. Set <code>AUTH_GOOGLE_ID</code>,{" "}
            <code>AUTH_GOOGLE_SECRET</code> and <code>AUTH_SECRET</code> (see infra/.env.example).
          </p>
        )}
        {guestEnabled && (
          <form
            className="ad-list"
            style={{ marginTop: hasGoogle ? 10 : 24 }}
            action={async () => {
              "use server";
              await signIn("guest", { redirectTo: "/app" });
            }}
          >
            <button type="submit" className="ad-row cta guest">
              <span className="ad-logo guest-ic" aria-hidden>
                ?
              </span>
              <span className="t">
                <b>Continue as guest</b>
              </span>
            </button>
            <p className="ad-note" style={{ textAlign: "center", marginTop: 8 }}>
              No account needed. Your guest memory lives in this browser.
            </p>
          </form>
        )}
      </div>
      <p className="ad-note" style={{ paddingBottom: 10 }}>Your connected accounts and memories stay yours. Jeny never trains on your data.</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="ad" style={{ minHeight: "100dvh", background: "var(--bg)" }}>
      <div className="ad-in shell">
        <div className="ad-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
          <AuthArt />
          <Suspense fallback={<LoginSkeleton />}>
            <LoginGate />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
