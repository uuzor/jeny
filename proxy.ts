import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Hard outer gate for /app/* and /settings: anonymous browsers get a real
// 307 before any route renders. This checks cookie PRESENCE only (edge-safe:
// no auth/pg imports here) — the layout/page re-validates cryptographically
// via auth() and redirects forged/expired sessions. APIs 401 independently.
export function proxy(request: NextRequest) {
  const hasSession =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");
  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/settings"] };
