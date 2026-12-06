import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { upsertUserByEmail } from "@/lib/db";

// Auth.js v5 (next-auth@beta) — P2 (RESEARCH.md §9).
// Free/self-hosted login: Google OAuth only. JWT sessions (no DB adapter
// tables); the user row is upserted into our `users` table at sign-in and
// its UUID becomes session.user.id, which is the ONLY identity API routes
// trust (lib/session.ts). Env: AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET.
const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  providers: hasGoogle ? [Google] : [],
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
