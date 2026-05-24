/**
 * Next.js Middleware — Authentication Guard
 *
 * Uses NextAuth's `withAuth` helper which reads the JWT directly from the
 * session cookie, so it works correctly in both development and production
 * without needing to hard-code cookie names.
 *
 * Rules:
 *  - Unauthenticated users can only access /login and /register.
 *    Any other route redirects to /login.
 *  - Authenticated users visiting /login or /register are sent to /dashboard.
 *  - API routes are excluded — they handle auth via getServerSession themselves.
 *  - Next.js internals and static assets are excluded.
 */
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const isAuthenticated = !!req.nextauth.token;

    // Redirect authenticated users away from auth pages
    if (isAuthenticated && (pathname === "/login" || pathname === "/register")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Return true to allow the request through to the middleware function above.
      // Return false to redirect to the signIn page (defined in authOptions.pages.signIn).
      authorized({ req, token }) {
        const { pathname } = req.nextUrl;

        // Always allow public auth pages — no token required
        if (pathname === "/login" || pathname === "/register") {
          return true;
        }

        // All other routes require a valid token
        return !!token;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  // Run on all routes except Next.js internals, static files, and API routes
  // (API routes guard themselves with getServerSession)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
