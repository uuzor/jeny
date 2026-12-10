"use server";

import { signOut, signIn } from "@/auth";

// Sign out from client components (sidebar account menu). Auth.js clears the
// session cookie and lands back on /login.
export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}

// Anonymous guest sign-in (auth.ts GuestCredentials): creates/reuses a
// per-browser guest user row from the httpOnly guest cookie, then lands in
// the app. Google sign-in is never required to use JenyAI.
export async function guestSignInAction() {
  await signIn("guest", { redirectTo: "/app" });
}
