import { auth } from "@/auth";

// P0/P2 (RESEARCH.md §7.4): the ONLY source of user identity for API routes.
// Reads the Auth.js (JWT) session server-side. NEVER read userId from a
// request body, query param, or client header.
export async function getSessionUserId(): Promise<string | null> {
  try {
    const session = await auth();
    const id = (session?.user as { id?: string } | undefined)?.id;
    return typeof id === "string" && id ? id : null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<{
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
} | null> {
  try {
    const session = await auth();
    const id = (session?.user as { id?: string } | undefined)?.id;
    if (!id) return null;
    return {
      id,
      email: session?.user?.email ?? null,
      name: session?.user?.name ?? null,
      image: session?.user?.image ?? null,
    };
  } catch {
    return null;
  }
}
