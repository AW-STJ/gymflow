export { auth as proxy } from "@/lib/auth";

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - /login (auth page)
     * - /api/auth (NextAuth endpoints)
     * - /_next (Next.js internals)
     * - PWA assets (manifest, service worker, icons, favicon)
     */
    "/((?!login|api/auth|_next|manifest\\.json|sw\\.js|icons/|favicon\\.ico).*)",
  ],
};
