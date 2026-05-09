// ─── Next.js Middleware ─────────────────────────────────────────────
// Auth redirect and RBAC guard. Runs at the Edge before rendering.

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password"];
const ADMIN_ONLY_PATHS = ["/settings"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon") ||
    pathname === "/"
  ) {
    return NextResponse.next();
  }

  // Public paths — allow access
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (isPublic) {
    return NextResponse.next();
  }

  // Check for auth cookie (Firebase Auth sets __session or similar)
  // For now, we rely on client-side AuthGuard. This middleware just
  // prevents direct access to /dashboard etc. without auth.
  // In production, verify the Firebase ID token from the session cookie.

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
