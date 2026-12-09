"use server";

import { signOut } from "@/auth";

// Sign out from client components (sidebar account menu). Auth.js clears the
// session cookie and lands back on /login.
export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
