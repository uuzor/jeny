import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { upsertUserByEmail } from "@/lib/db";

// Auth.js v5 (next-auth@beta) — P2 (RESEARCH.md §9).
// Free/self-hosted login: Google OAuth + anonymous guest. JWT sessions (no
// DB adapter tables); the user row is upserted into our `users` table at
// sign-in and its UUID becomes session.user.id, which is the ONLY identity
// API routes trust (lib/session.ts).
// Env: AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET,
//      GUEST_SIGNIN_ENABLED (default true; "false" disables guest sign-in).
const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
export const guestEnabled = process.env.GUEST_SIGNIN_ENABLED !== "false";

// Anonymous guest: a stable per-browser identity held in an httpOnly cookie.
// The synthetic email is derived ONLY from that cookie (never from client
// input), so a guest account is exactly as claimable as its cookie — the
// same trust model as the session cookie itself. Each guest is a normal
// `users` row, so Postgres RLS isolates guests identically to Google users.
const GUEST_COOKIE = "jenyai-guest";
const guestIdRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function guestEmailFromCookie(): Promise<string> {
  const store = await cookies();
  let id = store.get(GUEST_COOKIE)?.value;
  if (!id || !guestIdRe.test(id)) {
    id = randomUUID();
    store.set(GUEST_COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return `guest-${id}@guest.jenyai`;
}

const GuestCredentials = Credentials({
  id: "guest",
  name: "Guest",
  credentials: {},
  async authorize() {
    const email = await guestEmailFromCookie();
    const dbUser = await upsertUserByEmail(email, "Guest", null);
    return { id: dbUser.id, email, name: "Guest" };
  },
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [...(hasGoogle ? [Google] : []), ...(guestEnabled ? [GuestCredentials] : [])],
  callbacks: {
    async signIn({ user }) {
      return Boolean(user?.email);
    },
    async jwt({ token, user }) {
      if (user?.email) {
        try {
          const dbUser = await upsertUserByEmail(user.email, user.name, user.image);
          token.userId = dbUser.id;
        } catch (err) {
          // DB not configured yet (local UI dev): fall back to provider sub.
          // Tools/chat APIs still refuse until a real UUID user exists.
          console.warn("[auth] user upsert failed, using provider subject:", (err as Error).message);
          token.userId = token.sub;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.userId === "string") {
        (session.user as { id?: string }).id = token.userId;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
});
